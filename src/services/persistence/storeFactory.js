import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { withPersistence } from './persistenceWrapper';
import { createEncryptedStore } from '../../state/encryptedStore';
import { auditLogger, AuditEventType } from '../security/auditLogger';
// Factory function to create stores with various features
export function createStore(initialState, config) {
    let stateCreator;
    // Handle both state creator function and plain object
    if (typeof initialState === 'function') {
        stateCreator = initialState;
    }
    else {
        // Convert plain object to state creator
        stateCreator = () => initialState;
    }
    // Apply tracking middleware if enabled
    if (config.trackChanges) {
        stateCreator = withChangeTracking(stateCreator, config.name);
    }
    // Apply persistence if configured
    if (config.persist) {
        const persistConfig = typeof config.persist === 'object'
            ? config.persist
            : {
                storeId: config.name,
                version: config.version,
                syncInterval: 60000,
                encryptState: !!config.encrypt
            };
        stateCreator = withPersistence(persistConfig)(stateCreator);
    }
    // Apply custom middleware
    if (config.middleware) {
        for (const middleware of config.middleware) {
            stateCreator = middleware(stateCreator);
        }
    }
    // Apply devtools in development
    if (config.devtools && import.meta.env.DEV) {
        stateCreator = devtools(stateCreator, { name: config.name });
    }
    // Create store based on encryption requirements
    if (config.encrypt) {
        const encryptOptions = typeof config.encrypt === 'object'
            ? config.encrypt
            : {
                name: config.name,
                version: config.version
            };
        return createEncryptedStore(stateCreator, encryptOptions);
    }
    return create(stateCreator);
}
// Change tracking middleware
function withChangeTracking(stateCreator, storeName) {
    return (set, get, api) => {
        const changes = [];
        // Wrap set function to track changes
        const trackedSet = (partial, replace) => {
            const prevState = get();
            // Apply the update
            set(partial, replace);
            const newState = get();
            // Track changes
            const changedFields = detectChanges(prevState, newState);
            for (const field of changedFields) {
                const change = {
                    timestamp: Date.now(),
                    field,
                    oldValue: prevState[field],
                    newValue: newState[field],
                    userId: getCurrentUserId()
                };
                changes.push(change);
                // Log significant changes
                if (shouldLogChange(field, change)) {
                    auditLogger.log(AuditEventType.DATA_UPDATED, 'success', {
                        store: storeName,
                        field,
                        changeType: getChangeType(change.oldValue, change.newValue)
                    });
                }
            }
        };
        // Create base state
        const baseState = stateCreator(trackedSet, get, api);
        // Add tracking methods
        return {
            ...baseState,
            _changes: changes,
            _clearChanges: () => {
                changes.length = 0;
            },
            _getChanges: (field) => {
                if (field) {
                    return changes.filter(c => c.field === field);
                }
                return [...changes];
            }
        };
    };
}
// Detect which fields changed
function detectChanges(prevState, newState) {
    const changes = [];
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
function shouldLogChange(field, change) {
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
function getChangeType(oldValue, newValue) {
    if (oldValue === null || oldValue === undefined) {
        return 'created';
    }
    if (newValue === null || newValue === undefined) {
        return 'deleted';
    }
    return 'updated';
}
// Get current user ID (integrate with auth system)
function getCurrentUserId() {
    try {
        const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
        return user.userId;
    }
    catch {
        return undefined;
    }
}
// Pre-configured store creators for common use cases
// Create a simple store
export function createSimpleStore(name, initialState) {
    return createStore(initialState, {
        name,
        devtools: true
    });
}
// Create a persisted store
export function createPersistedStore(name, initialState, options) {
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
export function createSecureStore(name, initialState, encryptedFields) {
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
export function createTrackedStore(name, initialState) {
    return createStore(initialState, {
        name,
        trackChanges: true,
        persist: true,
        devtools: true
    });
}
// Utility to combine multiple stores
export function combineStores(stores) {
    return {
        getState: () => {
            const state = {};
            for (const key in stores) {
                state[key] = stores[key].getState();
            }
            return state;
        },
        subscribe: (listener) => {
            const unsubscribes = Object.values(stores).map(store => store.subscribe(listener));
            return () => {
                unsubscribes.forEach(unsub => unsub());
            };
        }
    };
}
// Store registry for managing all stores
class StoreRegistry {
    constructor() {
        Object.defineProperty(this, "stores", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
    }
    register(name, store) {
        if (this.stores.has(name)) {
            console.warn(`Store "${name}" is already registered`);
        }
        this.stores.set(name, store);
    }
    get(name) {
        return this.stores.get(name);
    }
    unregister(name) {
        this.stores.delete(name);
    }
    getAll() {
        return new Map(this.stores);
    }
    // Reset all stores to initial state
    resetAll() {
        this.stores.forEach((store, name) => {
            const state = store.getState();
            if (typeof state.reset === 'function') {
                state.reset();
            }
            else {
                console.warn(`Store "${name}" does not have a reset method`);
            }
        });
    }
    // Get combined state of all stores
    getCombinedState() {
        const combinedState = {};
        this.stores.forEach((store, name) => {
            combinedState[name] = store.getState();
        });
        return combinedState;
    }
}
// Export singleton registry
export const storeRegistry = new StoreRegistry();
