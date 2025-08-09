import { StateCreator, StoreApi } from 'zustand';
import { encryptionService } from '../encryption/encryptionService';
import { auditLogger, AuditEventType } from '../security/auditLogger';

// IndexedDB configuration
const DB_NAME = 'ClaimIQPersistence';
const DB_VERSION = 1;
const STORE_NAME = 'stateSnapshots';

interface StateSnapshot<T = any> {
  id: string;
  storeId: string;
  state: T;
  timestamp: number;
  version: number;
  metadata?: Record<string, any>;
}

interface PersistenceConfig {
  storeId: string;
  version?: number;
  syncInterval?: number;
  maxSnapshots?: number;
  encryptState?: boolean;
  debounceDelay?: number;
  onSync?: (state: any) => void;
  onRestore?: (state: any) => void;
  onError?: (error: Error) => void;
}

class PersistenceManager {
  private db: IDBDatabase | null = null;
  private syncIntervals: Map<string, NodeJS.Timeout> = new Map();
  private pendingWrites: Map<string, any> = new Map();
  private writeTimeouts: Map<string, NodeJS.Timeout> = new Map();

  constructor() {
    this.initializeDB();
  }

  // Initialize IndexedDB
  private async initializeDB(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        console.error('Failed to open IndexedDB:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create object store for state snapshots
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('storeId', 'storeId', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
    });
  }

  // Save state snapshot
  async saveSnapshot<T>(
    storeId: string,
    state: T,
    config: PersistenceConfig
  ): Promise<void> {
    if (!this.db) {
      await this.initializeDB();
    }

    const snapshot: StateSnapshot<T> = {
      id: `${storeId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      storeId,
      state: config.encryptState ? await this.encryptState(state) : state,
      timestamp: Date.now(),
      version: config.version || 1,
      metadata: {
        encrypted: config.encryptState,
        userAgent: navigator.userAgent
      }
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.add(snapshot);

      request.onsuccess = () => {
        this.cleanupOldSnapshots(storeId, config.maxSnapshots || 10);
        resolve();
      };

      request.onerror = () => {
        console.error('Failed to save snapshot:', request.error);
        reject(request.error);
      };
    });
  }

  // Load latest snapshot
  async loadSnapshot<T>(
    storeId: string,
    config: PersistenceConfig
  ): Promise<T | null> {
    if (!this.db) {
      await this.initializeDB();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const index = store.index('storeId');
      const request = index.openCursor(IDBKeyRange.only(storeId), 'prev');

      request.onsuccess = async () => {
        const cursor = request.result;
        if (cursor) {
          const snapshot = cursor.value as StateSnapshot<T>;
          
          // Check version compatibility
          if (snapshot.version !== (config.version || 1)) {
            console.warn(`Version mismatch for store ${storeId}:`, {
              stored: snapshot.version,
              current: config.version
            });
          }

          let state = snapshot.state;
          if (snapshot.metadata?.encrypted) {
            state = await this.decryptState(state);
          }

          resolve(state);
        } else {
          resolve(null);
        }
      };

      request.onerror = () => {
        console.error('Failed to load snapshot:', request.error);
        reject(request.error);
      };
    });
  }

  // Clean up old snapshots
  private async cleanupOldSnapshots(
    storeId: string,
    maxSnapshots: number
  ): Promise<void> {
    const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index('storeId');
    
    const snapshots: StateSnapshot[] = [];
    const request = index.openCursor(IDBKeyRange.only(storeId));

    request.onsuccess = () => {
      const cursor = request.result;
      if (cursor) {
        snapshots.push(cursor.value);
        cursor.continue();
      } else {
        // Sort by timestamp descending
        snapshots.sort((a, b) => b.timestamp - a.timestamp);
        
        // Delete old snapshots
        const toDelete = snapshots.slice(maxSnapshots);
        toDelete.forEach(snapshot => {
          store.delete(snapshot.id);
        });
      }
    };
  }

  // Encrypt state
  private async encryptState(state: any): Promise<any> {
    const serialized = JSON.stringify(state);
    return encryptionService.encrypt(serialized);
  }

  // Decrypt state
  private async decryptState(encryptedState: any): Promise<any> {
    const decrypted = await encryptionService.decrypt(encryptedState);
    return JSON.parse(decrypted);
  }

  // Start auto-sync for a store
  startAutoSync<T>(
    storeId: string,
    getState: () => T,
    config: PersistenceConfig
  ): void {
    // Clear existing interval
    this.stopAutoSync(storeId);

    const interval = setInterval(async () => {
      try {
        const state = getState();
        await this.saveSnapshot(storeId, state, config);
        
        if (config.onSync) {
          config.onSync(state);
        }

        await auditLogger.log(
          AuditEventType.DATA_UPDATED,
          'success',
          { action: 'auto_sync', storeId }
        );
      } catch (error) {
        console.error('Auto-sync failed:', error);
        if (config.onError) {
          config.onError(error as Error);
        }
      }
    }, config.syncInterval || 60000); // Default 1 minute

    this.syncIntervals.set(storeId, interval);
  }

  // Stop auto-sync
  stopAutoSync(storeId: string): void {
    const interval = this.syncIntervals.get(storeId);
    if (interval) {
      clearInterval(interval);
      this.syncIntervals.delete(storeId);
    }
  }

  // Debounced write
  debouncedWrite<T>(
    storeId: string,
    state: T,
    config: PersistenceConfig
  ): void {
    // Clear existing timeout
    const existingTimeout = this.writeTimeouts.get(storeId);
    if (existingTimeout) {
      clearTimeout(existingTimeout);
    }

    // Store pending write
    this.pendingWrites.set(storeId, state);

    // Set new timeout
    const timeout = setTimeout(async () => {
      const pendingState = this.pendingWrites.get(storeId);
      if (pendingState) {
        try {
          await this.saveSnapshot(storeId, pendingState, config);
          this.pendingWrites.delete(storeId);
        } catch (error) {
          console.error('Debounced write failed:', error);
          if (config.onError) {
            config.onError(error as Error);
          }
        }
      }
      this.writeTimeouts.delete(storeId);
    }, config.debounceDelay || 1000);

    this.writeTimeouts.set(storeId, timeout);
  }

  // Get all snapshots for a store
  async getSnapshots(storeId: string): Promise<StateSnapshot[]> {
    if (!this.db) {
      await this.initializeDB();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const index = store.index('storeId');
      
      const snapshots: StateSnapshot[] = [];
      const request = index.openCursor(IDBKeyRange.only(storeId));

      request.onsuccess = () => {
        const cursor = request.result;
        if (cursor) {
          snapshots.push(cursor.value);
          cursor.continue();
        } else {
          resolve(snapshots.sort((a, b) => b.timestamp - a.timestamp));
        }
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  // Clear all snapshots for a store
  async clearSnapshots(storeId: string): Promise<void> {
    const snapshots = await this.getSnapshots(storeId);
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      
      snapshots.forEach(snapshot => {
        store.delete(snapshot.id);
      });

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }

  // Export snapshots
  async exportSnapshots(storeId: string): Promise<string> {
    const snapshots = await this.getSnapshots(storeId);
    return JSON.stringify(snapshots, null, 2);
  }

  // Import snapshots
  async importSnapshots(data: string): Promise<void> {
    const snapshots: StateSnapshot[] = JSON.parse(data);
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      
      snapshots.forEach(snapshot => {
        store.add(snapshot);
      });

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }
}

// Create singleton instance
const persistenceManager = new PersistenceManager();

// Persistence wrapper for Zustand stores
export function withPersistence<T extends object>(
  config: PersistenceConfig
): (stateCreator: StateCreator<T>) => StateCreator<T> {
  return (stateCreator) => (set, get, api) => {
    // Load initial state
    persistenceManager.loadSnapshot<T>(config.storeId, config).then(savedState => {
      if (savedState) {
        set(savedState as T);
        if (config.onRestore) {
          config.onRestore(savedState);
        }
      }
    }).catch(error => {
      console.error('Failed to restore state:', error);
      if (config.onError) {
        config.onError(error);
      }
    });

    // Wrap set function to persist state
    const persistentSet: typeof set = (partial, replace) => {
      set(partial, replace);
      
      // Debounced persistence
      const state = get();
      persistenceManager.debouncedWrite(config.storeId, state, config);
    };

    // Start auto-sync if configured
    if (config.syncInterval) {
      persistenceManager.startAutoSync(config.storeId, get, config);
    }

    // Create state with persistent set
    const state = stateCreator(persistentSet, get, api);

    // Add persistence methods to the store
    return {
      ...state,
      _persist: {
        save: () => persistenceManager.saveSnapshot(config.storeId, get(), config),
        load: () => persistenceManager.loadSnapshot(config.storeId, config),
        clear: () => persistenceManager.clearSnapshots(config.storeId),
        getSnapshots: () => persistenceManager.getSnapshots(config.storeId),
        export: () => persistenceManager.exportSnapshots(config.storeId),
        import: (data: string) => persistenceManager.importSnapshots(data)
      }
    };
  };
}

// Hook for manual persistence control
export function usePersistence<T>(
  store: StoreApi<T>,
  config: PersistenceConfig
) {
  return {
    save: async () => {
      const state = store.getState();
      await persistenceManager.saveSnapshot(config.storeId, state, config);
    },
    load: async () => {
      const state = await persistenceManager.loadSnapshot<T>(config.storeId, config);
      if (state) {
        store.setState(state);
      }
      return state;
    },
    clear: () => persistenceManager.clearSnapshots(config.storeId),
    getSnapshots: () => persistenceManager.getSnapshots(config.storeId),
    startAutoSync: () => {
      persistenceManager.startAutoSync(config.storeId, store.getState, config);
    },
    stopAutoSync: () => {
      persistenceManager.stopAutoSync(config.storeId);
    }
  };
}

// Export manager instance and types
export { persistenceManager };
export type { StateSnapshot, PersistenceConfig };