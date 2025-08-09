// State Synchronization Middleware
// Synchronizes state across multiple clients, tabs, and devices

import { redisCache } from '../cache/redisCache';
import { wsServer } from '../websocket/websocketServer';
import { eventTracker } from '../events/globalEventTracker';

// Types
export interface SyncState {
  id: string;
  type: StateType;
  data: any;
  version: number;
  lastModified: Date;
  modifiedBy?: string;
  checksum?: string;
  metadata?: Record<string, any>;
}

export type StateType = 
  | 'user_preferences'
  | 'app_state'
  | 'form_data'
  | 'ui_state'
  | 'session_data'
  | 'custom';

export interface SyncOptions {
  debounceMs?: number;
  conflictResolution?: ConflictResolutionStrategy;
  persistence?: PersistenceLevel;
  encryption?: boolean;
  compression?: boolean;
  maxVersionHistory?: number;
}

export type ConflictResolutionStrategy = 
  | 'last_write_wins'
  | 'merge'
  | 'manual'
  | 'version_vector';

export type PersistenceLevel = 
  | 'memory'
  | 'session'
  | 'local'
  | 'remote';

export interface SyncConflict {
  id: string;
  stateId: string;
  localVersion: SyncState;
  remoteVersion: SyncState;
  strategy: ConflictResolutionStrategy;
  resolved: boolean;
  resolution?: SyncState;
}

export interface SyncEvent {
  type: 'sync' | 'conflict' | 'resolved' | 'error';
  stateId: string;
  data?: any;
  error?: Error;
  timestamp: Date;
}

// State Sync Middleware Implementation
export class StateSyncMiddleware {
  private static instance: StateSyncMiddleware;
  private states: Map<string, SyncState> = new Map();
  private versionHistory: Map<string, SyncState[]> = new Map();
  private conflicts: Map<string, SyncConflict> = new Map();
  private syncQueue: Map<string, any> = new Map();
  private subscribers: Map<string, Set<SyncSubscriber>> = new Map();
  private syncTimers: Map<string, any> = new Map();
  private defaultOptions: SyncOptions = {
    debounceMs: 500,
    conflictResolution: 'last_write_wins',
    persistence: 'local',
    encryption: false,
    compression: false,
    maxVersionHistory: 10
  };
  
  private constructor() {
    this.initializeSync();
  }
  
  static getInstance(): StateSyncMiddleware {
    if (!StateSyncMiddleware.instance) {
      StateSyncMiddleware.instance = new StateSyncMiddleware();
    }
    return StateSyncMiddleware.instance;
  }
  
  // State Management
  async getState<T = any>(
    id: string,
    options?: { includeHistory?: boolean }
  ): Promise<SyncState | null> {
    // Try memory first
    let state = this.states.get(id);
    
    if (!state) {
      // Try cache
      state = await redisCache.get<SyncState>(`sync:${id}`);
      
      if (state) {
        this.states.set(id, state);
      }
    }
    
    if (options?.includeHistory && state) {
      const history = this.versionHistory.get(id) || [];
      return {
        ...state,
        metadata: {
          ...state.metadata,
          history
        }
      };
    }
    
    return state;
  }
  
  async setState<T = any>(
    id: string,
    data: T,
    options?: SyncOptions & { userId?: string }
  ): Promise<SyncState> {
    const mergedOptions = { ...this.defaultOptions, ...options };
    const existingState = await this.getState(id);
    
    const newState: SyncState = {
      id,
      type: this.inferStateType(id),
      data,
      version: existingState ? existingState.version + 1 : 1,
      lastModified: new Date(),
      modifiedBy: options?.userId,
      checksum: this.calculateChecksum(data),
      metadata: {}
    };
    
    // Check for conflicts
    if (existingState && existingState.checksum !== this.calculateChecksum(existingState.data)) {
      const conflict = await this.handleConflict(existingState, newState, mergedOptions);
      if (conflict && !conflict.resolved) {
        throw new Error(`Sync conflict for state ${id}`);
      }
      if (conflict?.resolution) {
        newState.data = conflict.resolution.data;
        newState.version = conflict.resolution.version;
      }
    }
    
    // Apply compression if enabled
    if (mergedOptions.compression) {
      newState.data = this.compress(newState.data);
      newState.metadata!.compressed = true;
    }
    
    // Apply encryption if enabled
    if (mergedOptions.encryption) {
      newState.data = this.encrypt(newState.data);
      newState.metadata!.encrypted = true;
    }
    
    // Store state
    this.states.set(id, newState);
    
    // Add to version history
    if (existingState) {
      this.addToHistory(id, existingState, mergedOptions.maxVersionHistory!);
    }
    
    // Persist based on level
    await this.persist(newState, mergedOptions.persistence!);
    
    // Queue for sync
    this.queueSync(id, newState, mergedOptions.debounceMs!);
    
    // Track event
    eventTracker.track('state_sync', {
      type: 'custom',
      category: 'system',
      metadata: {
        stateId: id,
        version: newState.version,
        size: JSON.stringify(data).length
      }
    });
    
    return newState;
  }
  
  async deleteState(id: string): Promise<void> {
    this.states.delete(id);
    this.versionHistory.delete(id);
    this.conflicts.delete(id);
    
    // Clear from cache
    await redisCache.delete(`sync:${id}`);
    
    // Notify subscribers
    this.notifySubscribers(id, {
      type: 'sync',
      stateId: id,
      data: null,
      timestamp: new Date()
    });
  }
  
  // Subscription Management
  subscribe<T = any>(
    stateId: string,
    callback: (state: SyncState | null, event: SyncEvent) => void,
    options?: { immediate?: boolean }
  ): () => void {
    if (!this.subscribers.has(stateId)) {
      this.subscribers.set(stateId, new Set());
    }
    
    const subscriber: SyncSubscriber = {
      id: this.generateId(),
      callback: callback as any,
      options: options || {}
    };
    
    this.subscribers.get(stateId)!.add(subscriber);
    
    // Send immediate update if requested
    if (options?.immediate) {
      this.getState(stateId).then(state => {
        callback(state, {
          type: 'sync',
          stateId,
          data: state?.data,
          timestamp: new Date()
        });
      });
    }
    
    // Return unsubscribe function
    return () => {
      this.subscribers.get(stateId)?.delete(subscriber);
    };
  }
  
  // Conflict Resolution
  async resolveConflict(
    conflictId: string,
    resolution: SyncState
  ): Promise<void> {
    const conflict = this.conflicts.get(conflictId);
    if (!conflict) {
      throw new Error(`Conflict ${conflictId} not found`);
    }
    
    conflict.resolved = true;
    conflict.resolution = resolution;
    
    // Apply resolution
    await this.setState(conflict.stateId, resolution.data);
    
    // Remove conflict
    this.conflicts.delete(conflictId);
    
    // Notify
    this.notifySubscribers(conflict.stateId, {
      type: 'resolved',
      stateId: conflict.stateId,
      data: resolution,
      timestamp: new Date()
    });
  }
  
  getConflicts(stateId?: string): SyncConflict[] {
    if (stateId) {
      const conflict = Array.from(this.conflicts.values())
        .find(c => c.stateId === stateId);
      return conflict ? [conflict] : [];
    }
    
    return Array.from(this.conflicts.values());
  }
  
  // Batch Operations
  async batchGetStates(ids: string[]): Promise<Map<string, SyncState | null>> {
    const results = new Map<string, SyncState | null>();
    
    await Promise.all(
      ids.map(async id => {
        const state = await this.getState(id);
        results.set(id, state);
      })
    );
    
    return results;
  }
  
  async batchSetStates(
    updates: Array<{ id: string; data: any }>,
    options?: SyncOptions
  ): Promise<Map<string, SyncState>> {
    const results = new Map<string, SyncState>();
    
    await Promise.all(
      updates.map(async update => {
        const state = await this.setState(update.id, update.data, options);
        results.set(update.id, state);
      })
    );
    
    return results;
  }
  
  // Synchronization
  private async sync(stateId: string, state: SyncState): Promise<void> {
    try {
      // Broadcast via WebSocket
      wsServer.broadcast('state-sync', {
        type: 'event',
        event: 'state.updated',
        data: {
          stateId,
          state,
          source: 'sync-middleware'
        }
      });
      
      // Sync to remote if configured
      if (state.metadata?.syncRemote) {
        await this.syncToRemote(state);
      }
      
      // Notify local subscribers
      this.notifySubscribers(stateId, {
        type: 'sync',
        stateId,
        data: state.data,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Sync error:', error);
      
      this.notifySubscribers(stateId, {
        type: 'error',
        stateId,
        error: error as Error,
        timestamp: new Date()
      });
    }
  }
  
  private queueSync(stateId: string, state: SyncState, debounceMs: number): void {
    // Clear existing timer
    if (this.syncTimers.has(stateId)) {
      clearTimeout(this.syncTimers.get(stateId));
    }
    
    // Set new timer
    const timer = setTimeout(() => {
      this.sync(stateId, state);
      this.syncTimers.delete(stateId);
    }, debounceMs);
    
    this.syncTimers.set(stateId, timer);
  }
  
  // Conflict Handling
  private async handleConflict(
    local: SyncState,
    remote: SyncState,
    options: SyncOptions
  ): Promise<SyncConflict | null> {
    const strategy = options.conflictResolution!;
    
    const conflict: SyncConflict = {
      id: this.generateId(),
      stateId: local.id,
      localVersion: local,
      remoteVersion: remote,
      strategy,
      resolved: false
    };
    
    switch (strategy) {
      case 'last_write_wins':
        conflict.resolved = true;
        conflict.resolution = remote.lastModified > local.lastModified ? remote : local;
        break;
        
      case 'merge':
        try {
          const merged = this.mergeStates(local, remote);
          conflict.resolved = true;
          conflict.resolution = merged;
        } catch (error) {
          // Merge failed, keep conflict unresolved
        }
        break;
        
      case 'version_vector':
        // Implement vector clock comparison
        conflict.resolved = true;
        conflict.resolution = this.compareVersionVectors(local, remote);
        break;
        
      case 'manual':
        // Keep unresolved for manual resolution
        this.conflicts.set(conflict.id, conflict);
        
        this.notifySubscribers(local.id, {
          type: 'conflict',
          stateId: local.id,
          data: conflict,
          timestamp: new Date()
        });
        break;
    }
    
    return conflict;
  }
  
  private mergeStates(local: SyncState, remote: SyncState): SyncState {
    // Simple deep merge - in production would use more sophisticated algorithm
    const merged = {
      ...local,
      data: this.deepMerge(local.data, remote.data),
      version: Math.max(local.version, remote.version) + 1,
      lastModified: new Date(),
      metadata: {
        ...local.metadata,
        ...remote.metadata,
        mergedFrom: [local.version, remote.version]
      }
    };
    
    merged.checksum = this.calculateChecksum(merged.data);
    return merged;
  }
  
  private deepMerge(obj1: any, obj2: any): any {
    if (obj1 === obj2) return obj1;
    if (!obj1 || !obj2) return obj2 || obj1;
    if (typeof obj1 !== 'object' || typeof obj2 !== 'object') return obj2;
    
    if (Array.isArray(obj1) && Array.isArray(obj2)) {
      // For arrays, concatenate and remove duplicates
      return [...new Set([...obj1, ...obj2])];
    }
    
    const result: any = { ...obj1 };
    
    for (const key in obj2) {
      if (obj2.hasOwnProperty(key)) {
        if (key in obj1 && typeof obj1[key] === 'object' && typeof obj2[key] === 'object') {
          result[key] = this.deepMerge(obj1[key], obj2[key]);
        } else {
          result[key] = obj2[key];
        }
      }
    }
    
    return result;
  }
  
  private compareVersionVectors(local: SyncState, remote: SyncState): SyncState {
    // Simplified version vector comparison
    // In production, would implement proper vector clock algorithm
    return remote.version > local.version ? remote : local;
  }
  
  // Persistence
  private async persist(state: SyncState, level: PersistenceLevel): Promise<void> {
    switch (level) {
      case 'memory':
        // Already in memory
        break;
        
      case 'session':
        sessionStorage.setItem(`sync:${state.id}`, JSON.stringify(state));
        break;
        
      case 'local':
        localStorage.setItem(`sync:${state.id}`, JSON.stringify(state));
        await redisCache.set(`sync:${state.id}`, state, { ttl: 3600 });
        break;
        
      case 'remote':
        await redisCache.set(`sync:${state.id}`, state);
        await this.syncToRemote(state);
        break;
    }
  }
  
  private async syncToRemote(state: SyncState): Promise<void> {
    // In production, would sync to backend API
    console.log('Syncing to remote:', state.id);
  }
  
  // Utilities
  private initializeSync(): void {
    // Listen for WebSocket sync events
    wsServer.on('state.sync', async (message, client) => {
      const { stateId, state } = message.data;
      
      // Check if we have a newer version
      const localState = await this.getState(stateId);
      
      if (!localState || state.version > localState.version) {
        // Apply remote state
        this.states.set(stateId, state);
        
        // Notify subscribers
        this.notifySubscribers(stateId, {
          type: 'sync',
          stateId,
          data: state.data,
          timestamp: new Date()
        });
      } else if (state.version < localState.version) {
        // Send our version
        wsServer.sendToClient(client.id, {
          id: this.generateId(),
          type: 'event',
          event: 'state.update',
          data: {
            stateId,
            state: localState
          },
          timestamp: new Date()
        });
      }
    });
    
    // Listen for storage events (cross-tab sync)
    window.addEventListener('storage', (e) => {
      if (e.key?.startsWith('sync:')) {
        const stateId = e.key.substring(5);
        const state = e.newValue ? JSON.parse(e.newValue) : null;
        
        if (state) {
          this.states.set(stateId, state);
          this.notifySubscribers(stateId, {
            type: 'sync',
            stateId,
            data: state.data,
            timestamp: new Date()
          });
        }
      }
    });
  }
  
  private notifySubscribers(stateId: string, event: SyncEvent): void {
    const subscribers = this.subscribers.get(stateId);
    if (!subscribers) return;
    
    const state = this.states.get(stateId) || null;
    
    subscribers.forEach(subscriber => {
      try {
        subscriber.callback(state, event);
      } catch (error) {
        console.error('Subscriber error:', error);
      }
    });
  }
  
  private addToHistory(
    stateId: string,
    state: SyncState,
    maxHistory: number
  ): void {
    if (!this.versionHistory.has(stateId)) {
      this.versionHistory.set(stateId, []);
    }
    
    const history = this.versionHistory.get(stateId)!;
    history.push(state);
    
    // Limit history size
    if (history.length > maxHistory) {
      history.shift();
    }
  }
  
  private inferStateType(id: string): StateType {
    if (id.includes('preference')) return 'user_preferences';
    if (id.includes('form')) return 'form_data';
    if (id.includes('ui')) return 'ui_state';
    if (id.includes('session')) return 'session_data';
    if (id.includes('app')) return 'app_state';
    return 'custom';
  }
  
  private calculateChecksum(data: any): string {
    // Simple checksum - in production would use proper hash
    const str = JSON.stringify(data);
    let hash = 0;
    
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    
    return hash.toString(16);
  }
  
  private compress(data: any): any {
    // In production, would use actual compression
    return data;
  }
  
  private encrypt(data: any): any {
    // In production, would use actual encryption
    return data;
  }
  
  private generateId(): string {
    return `sync_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Cleanup
  destroy(): void {
    // Clear all timers
    this.syncTimers.forEach(timer => clearTimeout(timer));
    this.syncTimers.clear();
    
    // Clear all data
    this.states.clear();
    this.versionHistory.clear();
    this.conflicts.clear();
    this.subscribers.clear();
  }
}

// Supporting Types
interface SyncSubscriber {
  id: string;
  callback: (state: SyncState | null, event: SyncEvent) => void;
  options: {
    immediate?: boolean;
  };
}

// Export singleton instance
export const stateSync = StateSyncMiddleware.getInstance();

// Export helper functions
export const syncState = <T = any>(id: string, data: T, options?: SyncOptions) =>
  stateSync.setState(id, data, options);

export const getSyncState = <T = any>(id: string) =>
  stateSync.getState<T>(id);

export const subscribeToState = <T = any>(
  stateId: string,
  callback: (state: SyncState | null, event: SyncEvent) => void,
  options?: { immediate?: boolean }
) => stateSync.subscribe(stateId, callback, options);

// React Hook
export function useSyncState<T = any>(
  stateId: string,
  initialValue?: T,
  options?: SyncOptions
): [T | undefined, (value: T) => Promise<void>, boolean] {
  const [value, setValue] = React.useState<T | undefined>(initialValue);
  const [loading, setLoading] = React.useState(true);
  
  React.useEffect(() => {
    // Get initial value
    stateSync.getState(stateId).then(state => {
      if (state) {
        setValue(state.data as T);
      }
      setLoading(false);
    });
    
    // Subscribe to updates
    const unsubscribe = stateSync.subscribe(
      stateId,
      (state) => {
        if (state) {
          setValue(state.data as T);
        }
      }
    );
    
    return unsubscribe;
  }, [stateId]);
  
  const updateValue = React.useCallback(async (newValue: T) => {
    await stateSync.setState(stateId, newValue, options);
  }, [stateId, options]);
  
  return [value, updateValue, loading];
}

// Import React for the hook
import * as React from 'react';