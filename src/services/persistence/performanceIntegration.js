import React from 'react';
import { BatchProcessor, LazyLoader, WorkerPool, RequestDeduplicator, StateDiffer, OptimizedEventEmitter, ObjectPool, CompressionUtils, performanceMonitor } from './performanceOptimizations';
import { persistenceManager } from './persistenceWrapper';
import { encryptionService } from '../encryption/encryptionService';
import { configManager } from './configurationInterface';
/**
 * Performance-optimized persistence service
 */
export class OptimizedPersistenceService {
    constructor() {
        // Batch processors for different operations
        Object.defineProperty(this, "saveBatcher", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "deleteBatcher", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "syncBatcher", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        // Request deduplicator
        Object.defineProperty(this, "deduplicator", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new RequestDeduplicator()
        });
        // Event emitter for optimized events
        Object.defineProperty(this, "eventEmitter", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new OptimizedEventEmitter()
        });
        // Object pools for frequently created objects
        Object.defineProperty(this, "statePool", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "eventPool", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        // Lazy loaders for expensive operations
        Object.defineProperty(this, "encryptionLoader", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "persistenceLoader", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        // Worker pool for CPU-intensive tasks
        Object.defineProperty(this, "workerPool", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        // Initialize batch processors
        this.saveBatcher = new BatchProcessor(this.processSaveBatch.bind(this), configManager.getConfig().performance.cacheSize, configManager.getConfig().performance.debounceDelay);
        this.deleteBatcher = new BatchProcessor(this.processDeleteBatch.bind(this), 50, 100);
        this.syncBatcher = new BatchProcessor(this.processSyncBatch.bind(this), configManager.getConfig().sync.batchSize, configManager.getConfig().sync.interval);
        // Initialize object pools
        this.statePool = new ObjectPool(() => ({}), (obj) => {
            // Clear all properties
            for (const key in obj) {
                delete obj[key];
            }
        }, 100);
        this.eventPool = new ObjectPool(() => ({ type: '', data: null, timestamp: 0 }), (obj) => {
            obj.type = '';
            obj.data = null;
            obj.timestamp = 0;
        }, 200);
        // Initialize lazy loaders
        this.encryptionLoader = new LazyLoader(async () => {
            return encryptionService;
        });
        this.persistenceLoader = new LazyLoader(async () => {
            return persistenceManager;
        });
        // Initialize worker pool if available
        if (typeof Worker !== 'undefined') {
            try {
                this.workerPool = new WorkerPool('/workers/crypto.worker.js', 4);
            }
            catch (error) {
                console.warn('Failed to initialize worker pool:', error);
            }
        }
    }
    static getInstance() {
        if (!OptimizedPersistenceService.instance) {
            OptimizedPersistenceService.instance = new OptimizedPersistenceService();
        }
        return OptimizedPersistenceService.instance;
    }
    /**
     * Save data with optimizations
     */
    async save(key, value) {
        const config = configManager.getConfig();
        // Compress if enabled and data is large
        let processedValue = value;
        if (config.storage.compression && JSON.stringify(value).length > 1024) {
            processedValue = await this.compress(value);
        }
        // Add to batch
        this.saveBatcher.add({ key, value: processedValue });
        // Emit throttled event
        this.eventEmitter.emitThrottled('save', { key, size: JSON.stringify(processedValue).length });
    }
    /**
     * Load data with optimizations
     */
    async load(key) {
        return this.deduplicator.execute(`load:${key}`, async () => {
            const persistence = await this.persistenceLoader.get();
            const data = await persistence.loadSnapshot(key, { storeId: key });
            if (data && typeof data === 'string' && data.startsWith('compressed:')) {
                return await this.decompress(data);
            }
            return data;
        });
    }
    /**
     * Delete data with batching
     */
    async delete(key) {
        this.deleteBatcher.add(key);
        this.eventEmitter.emitDebounced('delete', { key });
    }
    /**
     * Sync data with optimizations
     */
    async sync(storeId, data) {
        const config = configManager.getConfig();
        if (!config.sync.enabled)
            return;
        // Calculate diff for efficient sync
        const currentState = await this.load(`sync:${storeId}`);
        const diff = StateDiffer.diff(currentState, data);
        if (diff) {
            this.syncBatcher.add({ storeId, data: diff });
        }
    }
    /**
     * Process save batch
     */
    async processSaveBatch(batch) {
        const persistence = await this.persistenceLoader.get();
        const encryption = await this.encryptionLoader.get();
        // Group by encryption requirement
        const encrypted = [];
        const unencrypted = [];
        for (const item of batch) {
            if (this.shouldEncrypt(item.key)) {
                encrypted.push(item);
            }
            else {
                unencrypted.push(item);
            }
        }
        // Process in parallel
        await Promise.all([
            this.processEncryptedBatch(encrypted, persistence, encryption),
            this.processUnencryptedBatch(unencrypted, persistence)
        ]);
        performanceMonitor.record('batch-save', batch.length);
    }
    /**
     * Process encrypted batch
     */
    async processEncryptedBatch(batch, persistence, encryption) {
        if (batch.length === 0)
            return;
        // Use worker pool if available
        if (this.workerPool) {
            const promises = batch.map(item => this.workerPool.execute({
                action: 'encrypt',
                data: item.value
            }).then(encrypted => ({
                key: item.key,
                value: encrypted
            })));
            const encrypted = await Promise.all(promises);
            // Save each encrypted item
            for (const item of encrypted) {
                await persistence.saveSnapshot(item.key, item.value, { storeId: item.key, encryptState: false });
            }
        }
        else {
            // Fallback to main thread
            const encrypted = await Promise.all(batch.map(async (item) => ({
                key: item.key,
                value: await encryption.encrypt(JSON.stringify(item.value))
            })));
            // Save each encrypted item
            for (const item of encrypted) {
                await persistence.saveSnapshot(item.key, item.value, { storeId: item.key, encryptState: false });
            }
        }
    }
    /**
     * Process unencrypted batch
     */
    async processUnencryptedBatch(batch, persistence) {
        if (batch.length === 0)
            return;
        // Save each item
        for (const item of batch) {
            await persistence.saveSnapshot(item.key, item.value, { storeId: item.key });
        }
    }
    /**
     * Process delete batch
     */
    async processDeleteBatch(keys) {
        const persistence = await this.persistenceLoader.get();
        // Delete each key
        for (const key of keys) {
            await persistence.clearSnapshots(key);
        }
        performanceMonitor.record('batch-delete', keys.length);
    }
    /**
     * Process sync batch
     */
    async processSyncBatch(batch) {
        const persistence = await this.persistenceLoader.get();
        // Merge diffs for same store
        const merged = new Map();
        for (const item of batch) {
            const existing = merged.get(item.storeId);
            if (existing) {
                // Merge diffs
                merged.set(item.storeId, StateDiffer.patch(existing, item.data));
            }
            else {
                merged.set(item.storeId, item.data);
            }
        }
        // Save merged states
        const savePromises = Array.from(merged.entries()).map(([storeId, data]) => persistence.saveSnapshot(`sync:${storeId}`, data, { storeId: `sync:${storeId}` }));
        await Promise.all(savePromises);
        performanceMonitor.record('batch-sync', batch.length);
    }
    /**
     * Compress data
     */
    async compress(data) {
        const serialized = JSON.stringify(data);
        if (this.workerPool) {
            const compressed = await this.workerPool.execute({
                action: 'compress',
                data: serialized
            });
            return `compressed:${compressed}`;
        }
        return `compressed:${CompressionUtils.compress(serialized)}`;
    }
    /**
     * Decompress data
     */
    async decompress(data) {
        const compressed = data.substring('compressed:'.length);
        if (this.workerPool) {
            const decompressed = await this.workerPool.execute({
                action: 'decompress',
                data: compressed
            });
            return JSON.parse(decompressed);
        }
        return JSON.parse(CompressionUtils.decompress(compressed));
    }
    /**
     * Check if key should be encrypted
     */
    shouldEncrypt(key) {
        const config = configManager.getConfig();
        if (!config.encryption.enabled)
            return false;
        // Check if key matches encrypted fields
        return config.encryption.encryptedFields.some(field => key.includes(field) || key.endsWith(`:${field}`));
    }
    /**
     * Subscribe to events
     */
    on(event, handler) {
        return this.eventEmitter.on(event, handler);
    }
    /**
     * Get performance metrics
     */
    getMetrics() {
        return {
            performance: performanceMonitor.getMetrics(),
            batching: {
                savePending: this.saveBatcher.queue?.length || 0,
                deletePending: this.deleteBatcher.queue?.length || 0,
                syncPending: this.syncBatcher.queue?.length || 0
            },
            pools: {
                statePoolSize: this.statePool.pool?.length || 0,
                eventPoolSize: this.eventPool.pool?.length || 0
            },
            deduplication: {
                pendingRequests: this.deduplicator.pending?.size || 0
            }
        };
    }
    /**
     * Flush all pending operations
     */
    async flush() {
        await Promise.all([
            this.saveBatcher.flush(),
            this.deleteBatcher.flush(),
            this.syncBatcher.flush()
        ]);
    }
    /**
     * Cleanup resources
     */
    async cleanup() {
        await this.flush();
        if (this.workerPool) {
            this.workerPool.terminate();
        }
        this.statePool.clear();
        this.eventPool.clear();
        this.encryptionLoader.reset();
        this.persistenceLoader.reset();
        performanceMonitor.reset();
    }
}
/**
 * React hook for optimized persistence
 */
export function useOptimizedPersistence() {
    const [metrics, setMetrics] = React.useState({});
    const service = React.useRef(OptimizedPersistenceService.getInstance());
    React.useEffect(() => {
        const updateMetrics = () => {
            setMetrics(service.current.getMetrics());
        };
        // Update metrics periodically
        const interval = setInterval(updateMetrics, 1000);
        updateMetrics();
        return () => {
            clearInterval(interval);
        };
    }, []);
    const save = React.useCallback(async (key, value) => {
        await service.current.save(key, value);
    }, []);
    const load = React.useCallback(async (key) => {
        return await service.current.load(key);
    }, []);
    const remove = React.useCallback(async (key) => {
        await service.current.delete(key);
    }, []);
    const sync = React.useCallback(async (storeId, data) => {
        await service.current.sync(storeId, data);
    }, []);
    const flush = React.useCallback(async () => {
        await service.current.flush();
    }, []);
    return {
        save,
        load,
        remove,
        sync,
        flush,
        metrics
    };
}
// Export singleton instance
export const optimizedPersistence = OptimizedPersistenceService.getInstance();
