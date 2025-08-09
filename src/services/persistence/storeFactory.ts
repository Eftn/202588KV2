import { create, StateCreator, StoreApi, StoreMutatorIdentifier } from 'zustand';
import { devtools } from 'zustand/middleware';
import { withPersistence, PersistenceConfig } from './persistenceWrapper';
import { createEncryptedStore, EncryptedStoreOptions } from '../../state/encryptedStore';
import { auditLogger, AuditEventType } from '../security/auditLogger';

export interface StoreConfig<T> {
  name: string;
  version?: number;
  persist?: boolean | PersistenceConfig;
  encrypt?: boolean | EncryptedStoreOptions;
  devtools?: boolean;
  trackChanges?: boolean;
  middleware?: Array<(config: StateCreator<T>) => StateCreator<T>>;
}

interface TrackedChange {
  timestamp: number;
  field: string;
  oldValue: any;
  newValue: any;
  userId?: string;
}

interface StoreWithTracking<T> {
  _changes: TrackedChange[];
  _clearChanges: () => void;
  _getChanges: (field?: string) => TrackedChange[];
}

// Factory function to create stores with various features
export function createStore<T extends object>(
  initialState: StateCreator<T> | T,
  config: StoreConfig<T>
): StoreApi<T & Partial<StoreWithTracking<T>>> {
  let stateCreator: StateCreator<T, [], [], T>;

  // Handle both state creator function and plain object
  if (typeof initialState === 'function') {
    stateCreator = initialState as StateCreator<T, [], [], T>;
  } else {
    // Convert plain object to state creator
    stateCreator = () => initialState as T;
  }

  // Apply tracking middleware if enabled
  if (config.trackChanges) {
    stateCreator = withChangeTracking(stateCreator, config.name) as any;
  }

  // Apply persistence if configured
  if (config.persist) {
    const persistConfig: PersistenceConfig = typeof config.persist === 'object'
      ? config.persist
      : {
          storeId: config.name,
          version: config.version,
          syncInterval: 60000,
          encryptState: !!config.encrypt
        };
    
    stateCreator = withPersistence(persistConfig)(stateCreator as any) as any;
  }

  // Apply custom middleware
  if (config.middleware) {
    for (const middleware of config.middleware) {
      stateCreator = middleware(stateCreator) as any;
    }
  }

  // Apply devtools in development
  if (config.devtools && import.meta.env.DEV) {
    stateCreator = devtools(stateCreator as any, { name: config.name }) as any;
  }

  // Create store based on encryption requirements
  if (config.encrypt) {
    const encryptOptions: EncryptedStoreOptions = typeof config.encrypt === 'object'
      ? config.encrypt
      : {
          name: config.name,
          version: config.version
        };
    
    return createEncryptedStore(stateCreator as any, encryptOptions) as any;
  }

  return create<T & Partial<StoreWithTracking<T>>>(stateCreator as any);
}

// Change tracking middleware
function withChangeTracking<T extends object>(
  stateCreator: StateCreator<T, [], [], T>,
  storeName: string
): StateCreator<T & StoreWithTracking<T>, [], [], T & StoreWithTracking<T>> {
  return (set, get, api) => {
    const changes: TrackedChange[] = [];

    // Wrap set function to track changes
    const trackedSet: typeof set = (partial, replace) => {
      const prevState = get();
      
      // Apply the update
      set(partial, replace);
      
      const newState = get();
      
      // Track changes
      const changedFields = detectChanges(prevState, newState);
      
      for (const field of changedFields) {
        const change: TrackedChange = {
          timestamp: Date.now(),
          field,
          oldValue: (prevState as any)[field],
          newValue: (newState as any)[field],
          userId: getCurrentUserId()
        };
        
        changes.push(change);
        
        // Log significant changes
        if (shouldLogChange(field, change)) {
          auditLogger.log(
            AuditEventType.DATA_UPDATED,
            'success',
            {
              store: storeName,
              field,
              changeType: getChangeType(change.oldValue, change.newValue)
            }
          );
        }
      }
    };

    // Create base state
    const baseState = stateCreator(trackedSet, get, api as any);

    // Add tracking methods
    return {
      ...baseState,
      _changes: changes,
      _clearChanges: () => {
        changes.length = 0;
      },
      _getChanges: (field?: string) => {
        if (field) {
          return changes.filter(c => c.field === field);
        }
        return [...changes];
      }
    } as T & StoreWithTracking<T>;
  };
}

// Detect which fields changed
function detectChanges(prevState: any, newState: any): string[] {
  const changes: string[] = [];
  
  // Check all keys in both states
  const allKeys = new Set([
    ...Object.keys(prevState),
    ...Object.keys(newState)
  ]);
  
  for (const key of allKeys) {
    if (prevState[key] !== newState[key]) {
      changes.push(key);
    }
  }
  
  return changes;
}

// Determine if a change should be logged
function shouldLogChange(field: string, change: TrackedChange): boolean {
  // Always log sensitive field changes
  const sensitiveFields = ['permissions', 'role', 'apiKey', 'password'];
  if (sensitiveFields.includes(field)) {
    return true;
  }
  
  // Log significant value changes
  if (change.oldValue === null || change.oldValue === undefined) {
    return true; // New value added
  }
  
  if (change.newValue === null || change.newValue === undefined) {
    return true; // Value removed
  }
  
  // Log type changes
  if (typeof change.oldValue !== typeof change.newValue) {
    return true;
  }
  
  return false;
}

// Get change type for logging
function getChangeType(oldValue: any, newValue: any): string {
  if (oldValue === null || oldValue === undefined) {
    return 'created';
  }
  if (newValue === null || newValue === undefined) {
    return 'deleted';
  }
  return 'updated';
}

// Get current user ID (integrate with auth system)
function getCurrentUserId(): string | undefined {
  try {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    return user.userId;
  } catch {
    return undefined;
  }
}

// Pre-configured store creators for common use cases

// Create a simple store
export function createSimpleStore<T extends object>(
  name: string,
  initialState: T
): StoreApi<T> {
  return createStore(initialState, {
    name,
    devtools: true
  });
}

// Create a persisted store
export function createPersistedStore<T extends object>(
  name: string,
  initialState: T,
  options?: {
    syncInterval?: number;
    version?: number;
  }
): StoreApi<T> {
  return createStore(initialState, {
    name,
    version: options?.version,
    persist: {
      storeId: name,
      syncInterval: options?.syncInterval || 60000,
      version: options?.version || 1
    },
    devtools: true
  });
}

// Create an encrypted store
export function createSecureStore<T extends object>(
  name: string,
  initialState: T,
  encryptedFields?: string[]
): StoreApi<T> {
  return createStore(initialState, {
    name,
    encrypt: {
      name,
      encryptFields: encryptedFields
    },
    persist: true,
    devtools: false // Disable devtools for secure stores
  });
}

// Create a tracked store
export function createTrackedStore<T extends object>(
  name: string,
  initialState: T
): StoreApi<T & StoreWithTracking<T>> {
  return createStore(initialState, {
    name,
    trackChanges: true,
    persist: true,
    devtools: true
  }) as StoreApi<T & StoreWithTracking<T>>;
}

// Utility to combine multiple stores
export function combineStores<T extends Record<string, any>>(
  stores: { [K in keyof T]: StoreApi<T[K]> }
): {
  getState: () => T;
  subscribe: (listener: () => void) => () => void;
} {
  return {
    getState: () => {
      const state = {} as T;
      for (const key in stores) {
        state[key] = stores[key].getState();
      }
      return state;
    },
    subscribe: (listener: () => void) => {
      const unsubscribes = Object.values(stores).map(store =>
        store.subscribe(listener)
      );
      
      return () => {
        unsubscribes.forEach(unsub => unsub());
      };
    }
  };
}

// Store registry for managing all stores
class StoreRegistry {
  private stores: Map<string, StoreApi<any>> = new Map();

  register<T>(name: string, store: StoreApi<T>): void {
    if (this.stores.has(name)) {
      console.warn(`Store "${name}" is already registered`);
    }
    this.stores.set(name, store);
  }

  get<T>(name: string): StoreApi<T> | undefined {
    return this.stores.get(name);
  }

  unregister(name: string): void {
    this.stores.delete(name);
  }

  getAll(): Map<string, StoreApi<any>> {
    return new Map(this.stores);
  }

  // Reset all stores to initial state
  resetAll(): void {
    this.stores.forEach((store, name) => {
      const state = store.getState();
      if (typeof state.reset === 'function') {
        state.reset();
      } else {
        console.warn(`Store "${name}" does not have a reset method`);
      }
    });
  }

  // Get combined state of all stores
  getCombinedState(): Record<string, any> {
    const combinedState: Record<string, any> = {};
    this.stores.forEach((store, name) => {
      combinedState[name] = store.getState();
    });
    return combinedState;
  }
}

// Export singleton registry
export const storeRegistry = new StoreRegistry();

// Export types
export type { TrackedChange, StoreWithTracking };