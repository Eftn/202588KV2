/**
 * Offline Layer Types
 * 
 * This layer handles:
 * - Caching strategies and management
 * - Data synchronization
 * - Local storage operations
 * - Conflict resolution
 */

import { IAgentMessage, MessagePriority } from '../../core/types';
import { OfflineMessageType } from '../../core/MessageTypes';
export { OfflineMessageType } from '../../core/MessageTypes';

/**
 * Cache strategies
 */
export enum CacheStrategy {
    LRU = 'lru', // Least Recently Used
    LFU = 'lfu', // Least Frequently Used
    FIFO = 'fifo', // First In First Out
    TTL = 'ttl', // Time To Live
    ADAPTIVE = 'adaptive' // Adaptive based on usage patterns
}

/**
 * Storage types
 */
export enum StorageType {
    MEMORY = 'memory',
    DISK = 'disk',
    INDEXED_DB = 'indexed_db',
    LOCAL_STORAGE = 'local_storage',
    SESSION_STORAGE = 'session_storage'
}

/**
 * Sync status
 */
export enum SyncStatus {
    PENDING = 'pending',
    IN_PROGRESS = 'in_progress',
    COMPLETED = 'completed',
    FAILED = 'failed',
    CONFLICT = 'conflict'
}

/**
 * Conflict resolution strategies
 */
export enum ConflictResolutionStrategy {
    LAST_WRITE_WINS = 'last_write_wins',
    FIRST_WRITE_WINS = 'first_write_wins',
    MANUAL = 'manual',
    MERGE = 'merge',
    VERSION_VECTOR = 'version_vector',
    CUSTOM = 'custom'
}

/**
 * Cache entry
 */
export interface ICacheEntry {
    key: string;
    value: any;
    metadata: {
        createdAt: Date;
        updatedAt: Date;
        accessedAt: Date;
        accessCount: number;
        size: number;
        ttl?: number;
        tags?: string[];
    };
}

/**
 * Cache configuration
 */
export interface ICacheConfig {
    strategy: CacheStrategy;
    maxSize: number; // bytes
    maxEntries: number;
    ttl?: number; // milliseconds
    evictionPolicy?: {
        threshold: number; // percentage
        batchSize: number;
    };
}

/**
 * Cache statistics
 */
export interface ICacheStats {
    entries: number;
    size: number;
    hits: number;
    misses: number;
    evictions: number;
    hitRate: number;
}

/**
 * Storage configuration
 */
export interface IStorageConfig {
    type: StorageType;
    maxSize: number;
    compression?: boolean;
    encryption?: boolean;
    namespace?: string;
}

/**
 * Storage entry
 */
export interface IStorageEntry {
    id: string;
    key: string;
    value: any;
    metadata: {
        createdAt: Date;
        updatedAt: Date;
        size: number;
        checksum?: string;
        encrypted?: boolean;
        compressed?: boolean;
    };
}

/**
 * Sync configuration
 */
export interface ISyncConfig {
    interval: number; // milliseconds
    batchSize: number;
    retryAttempts: number;
    conflictResolution: ConflictResolutionStrategy;
    priority?: MessagePriority;
}

/**
 * Sync operation
 */
export interface ISyncOperation {
    id: string;
    type: 'upload' | 'download' | 'bidirectional';
    status: SyncStatus;
    items: ISyncItem[];
    startedAt: Date;
    completedAt?: Date;
    error?: string;
    conflicts?: IConflict[];
}

/**
 * Sync item
 */
export interface ISyncItem {
    id: string;
    localVersion: string;
    remoteVersion?: string;
    action: 'create' | 'update' | 'delete';
    data: any;
    status: SyncStatus;
}

/**
 * Conflict
 */
export interface IConflict {
    id: string;
    itemId?: string;
    path?: string;
    type: 'version' | 'delete' | 'schema' | 'type_mismatch' | 'array' | 'value';
    localData?: any;
    remoteData?: any;
    localVersion: any;
    remoteVersion: any;
    baseVersion?: any;
    detectedAt: Date;
    resolution?: {
        strategy: ConflictResolutionStrategy;
        resolvedData: any;
        resolvedAt: Date;
        resolvedBy?: string;
    };
}

/**
 * Conflict resolution result
 */
export interface IConflictResolution {
    id: string;
    conflictId: string;
    strategy: ConflictResolutionStrategy;
    resolvedData: any;
    resolvedAt: Date;
    resolvedBy: string;
    automatic: boolean;
}

/**
 * Version vector for conflict resolution
 */
export interface IVersionVector {
    nodeId: string;
    version: number;
    timestamp: Date;
}

// OfflineMessageType is now imported from MessageTypes.ts

/**
 * Cache set message
 */
export interface ICacheSetMessage extends IAgentMessage {
    type: OfflineMessageType.CACHE_SET;
    data: {
        key: string;
        value: any;
        ttl?: number;
        tags?: string[];
    };
}

/**
 * Cache get message
 */
export interface ICacheGetMessage extends IAgentMessage {
    type: OfflineMessageType.CACHE_GET;
    data: {
        key: string;
    };
}

/**
 * Store data message
 */
export interface IStoreDataMessage extends IAgentMessage {
    type: OfflineMessageType.STORE_DATA;
    data: {
        key: string;
        value: any;
        storage?: StorageType;
        options?: {
            compress?: boolean;
            encrypt?: boolean;
        };
    };
}

/**
 * Start sync message
 */
export interface IStartSyncMessage extends IAgentMessage {
    type: OfflineMessageType.START_SYNC;
    data: {
        scope?: string;
        direction?: 'upload' | 'download' | 'bidirectional';
        force?: boolean;
    };
}

/**
 * Resolve conflict message
 */
export interface IResolveConflictMessage extends IAgentMessage {
    type: OfflineMessageType.RESOLVE_CONFLICT;
    payload: {
        conflict: IConflict;
        strategy?: ConflictResolutionStrategy;
        resolution?: any;
    };
}

/**
 * Offline metrics
 */
export interface IOfflineMetrics {
    timestamp: Date;
    cache: {
        stats: ICacheStats;
        strategy: CacheStrategy;
        utilizationPercent: number;
    };
    storage: {
        totalSize: number;
        availableSpace: number;
        entryCount: number;
        byType: Record<StorageType, number>;
    };
    sync: {
        lastSyncTime?: Date;
        pendingOperations: number;
        failedOperations: number;
        conflicts: number;
    };
}

/**
 * Cache invalidation event
 */
export interface ICacheInvalidationEvent {
    pattern?: string;
    tags?: string[];
    keys?: string[];
    timestamp: Date;
    reason?: string;
}