import React from 'react';
import {
  BatchProcessor,
  LazyLoader,
  WorkerPool,
  RequestDeduplicator,
  StateDiffer,
  OptimizedEventEmitter,
  ObjectPool,
  CompressionUtils,
  performanceMonitor,
  measurePerformance,
  memoize
} from './performanceOptimizations';
import { persistenceManager } from './persistenceWrapper';
import { encryptionService } from '../encryption/encryptionService';
import { configManager } from './configurationInterface';

/**
 * Performance-optimized persistence service
 */
export class OptimizedPersistenceService {
  private static instance: OptimizedPersistenceService;
  
  // Batch processors for different operations
  private saveBatcher: BatchProcessor<{ key: string; value: any }>;
  private deleteBatcher: BatchProcessor<string>;
  private syncBatcher: BatchProcessor<{ storeId: string; data: any }>;
  
  // Request deduplicator
  private deduplicator = new RequestDeduplicator();
  
  // Event emitter for optimized events
  private eventEmitter = new OptimizedEventEmitter();
  
  // Object pools for frequently created objects
  private statePool: ObjectPool<any>;
  private eventPool: ObjectPool<any>;
  
  // Lazy loaders for expensive operations
  private encryptionLoader: LazyLoader<typeof encryptionService>;
  private persistenceLoader: LazyLoader<typeof persistenceManager>;
  
  // Worker pool for CPU-intensive tasks
  private workerPool?: WorkerPool;

  private constructor() {
    // Initialize batch processors
    this.saveBatcher = new BatchProcessor(
      this.processSaveBatch.bind(this),
      configManager.getConfig().performance.cacheSize,
      configManager.getConfig().performance.debounceDelay
    );
    
    this.deleteBatcher = new BatchProcessor(
      this.processDeleteBatch.bind(this),
      50,
      100
    );
    
    this.syncBatcher = new BatchProcessor(
      this.processSyncBatch.bind(this),
      configManager.getConfig().sync.batchSize,
      configManager.getConfig().sync.interval
    );
    
    // Initialize object pools
    this.statePool = new ObjectPool(
      () => ({}),
      (obj) => {
        // Clear all properties
        for (const key in obj) {
          delete obj[key];
        }
      },
      100
    );
    
    this.eventPool = new ObjectPool(
      () => ({ type: '', data: null, timestamp: 0 }),
      (obj) => {
        obj.type = '';
        obj.data = null;
        obj.timestamp = 0;
      },
      200
    );
    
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
      } catch (error) {
        console.warn('Failed to initialize worker pool:', error);
      }
    }
  }

  static getInstance(): OptimizedPersistenceService {
    if (!OptimizedPersistenceService.instance) {
      OptimizedPersistenceService.instance = new OptimizedPersistenceService();
    }
    return OptimizedPersistenceService.instance;
  }

  /**
   * Save data with optimizations
   */
  async save(key: string, value: any): Promise<void> {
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
  async load(key: string): Promise<any> {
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
  async delete(key: string): Promise<void> {
    this.deleteBatcher.add(key);
    this.eventEmitter.emitDebounced('delete', { key });
  }

  /**
   * Sync data with optimizations
   */
  async sync(storeId: string, data: any): Promise<void> {
    const config = configManager.getConfig();
    
    if (!config.sync.enabled) return;
    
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
  private async processSaveBatch(batch: Array<{ key: string; value: any }>): Promise<void> {
    const persistence = await this.persistenceLoader.get();
    const encryption = await this.encryptionLoader.get();
    
    // Group by encryption requirement
    const encrypted: Array<{ key: string; value: any }> = [];
    const unencrypted: Array<{ key: string; value: any }> = [];
    
    for (const item of batch) {
      if (this.shouldEncrypt(item.key)) {
        encrypted.push(item);
      } else {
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
  private async processEncryptedBatch(
    batch: Array<{ key: string; value: any }>,
    persistence: typeof persistenceManager,
    encryption: typeof encryptionService
  ): Promise<void> {
    if (batch.length === 0) return;
    
    // Use worker pool if available
    if (this.workerPool) {
      const promises = batch.map(item => 
        this.workerPool!.execute({
          action: 'encrypt',
          data: item.value
        }).then(encrypted => ({
          key: item.key,
          value: encrypted
        }))
      );
      
      const encrypted = await Promise.all(promises);
      // Save each encrypted item
      for (const item of encrypted) {
        await persistence.saveSnapshot(item.key, item.value, { storeId: item.key, encryptState: false });
      }
    } else {
      // Fallback to main thread
      const encrypted = await Promise.all(
        batch.map(async item => ({
          key: item.key,
          value: await encryption.encrypt(JSON.stringify(item.value))
        }))
      );
      // Save each encrypted item
      for (const item of encrypted) {
        await persistence.saveSnapshot(item.key, item.value, { storeId: item.key, encryptState: false });
      }
    }
  }

  /**
   * Process unencrypted batch
   */
  private async processUnencryptedBatch(
    batch: Array<{ key: string; value: any }>,
    persistence: typeof persistenceManager
  ): Promise<void> {
    if (batch.length === 0) return;
    // Save each item
    for (const item of batch) {
      await persistence.saveSnapshot(item.key, item.value, { storeId: item.key });
    }
  }

  /**
   * Process delete batch
   */
  private async processDeleteBatch(keys: string[]): Promise<void> {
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
  private async processSyncBatch(batch: Array<{ storeId: string; data: any }>): Promise<void> {
    const persistence = await this.persistenceLoader.get();
    
    // Merge diffs for same store
    const merged = new Map<string, any>();
    
    for (const item of batch) {
      const existing = merged.get(item.storeId);
      if (existing) {
        // Merge diffs
        merged.set(item.storeId, StateDiffer.patch(existing, item.data));
      } else {
        merged.set(item.storeId, item.data);
      }
    }
    
    // Save merged states
    const savePromises = Array.from(merged.entries()).map(([storeId, data]) =>
      persistence.saveSnapshot(`sync:${storeId}`, data, { storeId: `sync:${storeId}` })
    );
    
    await Promise.all(savePromises);
    performanceMonitor.record('batch-sync', batch.length);
  }

  /**
   * Compress data
   */
  private async compress(data: any): Promise<string> {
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
  private async decompress(data: string): Promise<any> {
    const compressed = data.substring('compressed:'.length);
    
    if (this.workerPool) {
      const decompressed = await this.workerPool.execute({
        action: 'decompress',
        data: compressed
      });
      return JSON.parse(decompressed as string);
    }
    
    return JSON.parse(CompressionUtils.decompress(compressed));
  }

  /**
   * Check if key should be encrypted
   */
  private shouldEncrypt(key: string): boolean {
    const config = configManager.getConfig();
    if (!config.encryption.enabled) return false;
    
    // Check if key matches encrypted fields
    return config.encryption.encryptedFields.some(field => 
      key.includes(field) || key.endsWith(`:${field}`)
    );
  }

  /**
   * Subscribe to events
   */
  on(event: string, handler: Function): () => void {
    return this.eventEmitter.on(event, handler);
  }

  /**
   * Get performance metrics
   */
  getMetrics(): any {
    return {
      performance: performanceMonitor.getMetrics(),
      batching: {
        savePending: (this.saveBatcher as any).queue?.length || 0,
        deletePending: (this.deleteBatcher as any).queue?.length || 0,
        syncPending: (this.syncBatcher as any).queue?.length || 0
      },
      pools: {
        statePoolSize: (this.statePool as any).pool?.length || 0,
        eventPoolSize: (this.eventPool as any).pool?.length || 0
      },
      deduplication: {
        pendingRequests: (this.deduplicator as any).pending?.size || 0
      }
    };
  }

  /**
   * Flush all pending operations
   */
  async flush(): Promise<void> {
    await Promise.all([
      this.saveBatcher.flush(),
      this.deleteBatcher.flush(),
      this.syncBatcher.flush()
    ]);
  }

  /**
   * Cleanup resources
   */
  async cleanup(): Promise<void> {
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
  const [metrics, setMetrics] = React.useState<any>({});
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

  const save = React.useCallback(async (key: string, value: any) => {
    await service.current.save(key, value);
  }, []);

  const load = React.useCallback(async (key: string) => {
    return await service.current.load(key);
  }, []);

  const remove = React.useCallback(async (key: string) => {
    await service.current.delete(key);
  }, []);

  const sync = React.useCallback(async (storeId: string, data: any) => {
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