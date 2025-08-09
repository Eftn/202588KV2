import { debounce, throttle } from 'lodash';
import { LRUCache } from 'lru-cache';

/**
 * Performance optimization utilities for persistence services
 */

// Cache configuration
const CACHE_CONFIG = {
  max: 500, // Maximum number of items
  ttl: 1000 * 60 * 5, // 5 minutes TTL
  updateAgeOnGet: true,
  updateAgeOnHas: true,
};

// Create LRU caches for different data types
const encryptionCache = new LRUCache<string, string>(CACHE_CONFIG);
const decryptionCache = new LRUCache<string, any>(CACHE_CONFIG);
const compressionCache = new LRUCache<string, string>(CACHE_CONFIG);
const decompressionCache = new LRUCache<string, any>(CACHE_CONFIG);

/**
 * Memoization decorator for class methods
 */
export function memoize(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
  const originalMethod = descriptor.value;
  const cache = new Map<string, { result: any; timestamp: number }>();
  const TTL = 60000; // 1 minute

  descriptor.value = function (...args: any[]) {
    const key = JSON.stringify(args);
    const cached = cache.get(key);
    
    if (cached && Date.now() - cached.timestamp < TTL) {
      return cached.result;
    }
    
    const result = originalMethod.apply(this, args);
    cache.set(key, { result, timestamp: Date.now() });
    
    // Clean up old entries
    if (cache.size > 100) {
      const now = Date.now();
      for (const [k, v] of cache.entries()) {
        if (now - v.timestamp > TTL) {
          cache.delete(k);
        }
      }
    }
    
    return result;
  };
  
  return descriptor;
}

/**
 * Batch processor for aggregating operations
 */
export class BatchProcessor<T> {
  private queue: T[] = [];
  private processing = false;
  private batchSize: number;
  private batchDelay: number;
  private processor: (batch: T[]) => Promise<void>;
  private processTimer?: NodeJS.Timeout;

  constructor(
    processor: (batch: T[]) => Promise<void>,
    batchSize: number = 100,
    batchDelay: number = 100
  ) {
    this.processor = processor;
    this.batchSize = batchSize;
    this.batchDelay = batchDelay;
  }

  add(item: T): void {
    this.queue.push(item);
    
    if (this.queue.length >= this.batchSize) {
      this.processBatch();
    } else {
      this.scheduleProcess();
    }
  }

  private scheduleProcess(): void {
    if (this.processTimer) {
      clearTimeout(this.processTimer);
    }
    
    this.processTimer = setTimeout(() => {
      this.processBatch();
    }, this.batchDelay);
  }

  private async processBatch(): Promise<void> {
    if (this.processing || this.queue.length === 0) {
      return;
    }
    
    this.processing = true;
    const batch = this.queue.splice(0, this.batchSize);
    
    try {
      await this.processor(batch);
    } catch (error) {
      console.error('Batch processing error:', error);
      // Re-queue failed items
      this.queue.unshift(...batch);
    } finally {
      this.processing = false;
      
      // Process next batch if queue is not empty
      if (this.queue.length > 0) {
        this.scheduleProcess();
      }
    }
  }

  async flush(): Promise<void> {
    if (this.processTimer) {
      clearTimeout(this.processTimer);
    }
    
    while (this.queue.length > 0) {
      await this.processBatch();
    }
  }
}

/**
 * Lazy loading wrapper for expensive operations
 */
export class LazyLoader<T> {
  private value?: T;
  private loading = false;
  private loader: () => Promise<T>;
  private callbacks: Array<(value: T) => void> = [];

  constructor(loader: () => Promise<T>) {
    this.loader = loader;
  }

  async get(): Promise<T> {
    if (this.value !== undefined) {
      return this.value;
    }
    
    if (this.loading) {
      return new Promise<T>((resolve) => {
        this.callbacks.push(resolve);
      });
    }
    
    this.loading = true;
    
    try {
      this.value = await this.loader();
      this.callbacks.forEach(cb => cb(this.value!));
      this.callbacks = [];
      return this.value;
    } finally {
      this.loading = false;
    }
  }

  reset(): void {
    this.value = undefined;
    this.loading = false;
    this.callbacks = [];
  }
}

/**
 * Extend Performance interface to include memory property
 */
interface PerformanceMemory {
  usedJSHeapSize: number;
  totalJSHeapSize: number;
  jsHeapSizeLimit: number;
}

interface ExtendedPerformance extends Performance {
  memory?: PerformanceMemory;
}

/**
 * Performance monitoring decorator
 */
export function measurePerformance(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
  const originalMethod = descriptor.value;
  
  descriptor.value = async function (...args: any[]) {
    const start = performance.now();
    const extPerf = performance as ExtendedPerformance;
    const startMemory = extPerf.memory?.usedJSHeapSize;
    
    try {
      const result = await originalMethod.apply(this, args);
      const duration = performance.now() - start;
      const memoryDelta = startMemory && extPerf.memory ? extPerf.memory.usedJSHeapSize - startMemory : 0;
      
      if (duration > 100) { // Log slow operations
        console.warn(`[Performance] ${propertyKey} took ${duration.toFixed(2)}ms, memory delta: ${(memoryDelta / 1024 / 1024).toFixed(2)}MB`);
      }
      
      return result;
    } catch (error) {
      const duration = performance.now() - start;
      console.error(`[Performance] ${propertyKey} failed after ${duration.toFixed(2)}ms`, error);
      throw error;
    }
  };
  
  return descriptor;
}

/**
 * Optimized encryption with caching
 */
export function cachedEncrypt(data: string, key: string): string {
  const cacheKey = `${key}:${data}`;
  const cached = encryptionCache.get(cacheKey);
  
  if (cached) {
    return cached;
  }
  
  // Actual encryption would happen here
  const encrypted = btoa(data); // Placeholder
  encryptionCache.set(cacheKey, encrypted);
  
  return encrypted;
}

/**
 * Optimized decryption with caching
 */
export function cachedDecrypt(encrypted: string, key: string): any {
  const cacheKey = `${key}:${encrypted}`;
  const cached = decryptionCache.get(cacheKey);
  
  if (cached) {
    return cached;
  }
  
  // Actual decryption would happen here
  const decrypted = atob(encrypted); // Placeholder
  decryptionCache.set(cacheKey, decrypted);
  
  return decrypted;
}

/**
 * Web Worker pool for CPU-intensive operations
 */
export class WorkerPool {
  private workers: Worker[] = [];
  private queue: Array<{
    data: any;
    resolve: (value: any) => void;
    reject: (error: any) => void;
  }> = [];
  private busyWorkers = new Set<Worker>();

  constructor(workerScript: string, poolSize: number = navigator.hardwareConcurrency || 4) {
    for (let i = 0; i < poolSize; i++) {
      const worker = new Worker(workerScript);
      worker.onmessage = (e) => this.handleWorkerMessage(worker, e);
      worker.onerror = (e) => this.handleWorkerError(worker, e);
      this.workers.push(worker);
    }
  }

  async execute<T>(data: any): Promise<T> {
    return new Promise((resolve, reject) => {
      const availableWorker = this.getAvailableWorker();
      
      if (availableWorker) {
        this.busyWorkers.add(availableWorker);
        availableWorker.postMessage({ data, id: Date.now() });
        
        // Store resolve/reject for later
        (availableWorker as any).currentTask = { resolve, reject };
      } else {
        this.queue.push({ data, resolve, reject });
      }
    });
  }

  private getAvailableWorker(): Worker | null {
    return this.workers.find(w => !this.busyWorkers.has(w)) || null;
  }

  private handleWorkerMessage(worker: Worker, event: MessageEvent): void {
    const task = (worker as any).currentTask;
    if (task) {
      task.resolve(event.data);
      delete (worker as any).currentTask;
      this.busyWorkers.delete(worker);
      
      // Process queued tasks
      if (this.queue.length > 0) {
        const nextTask = this.queue.shift()!;
        this.busyWorkers.add(worker);
        worker.postMessage({ data: nextTask.data, id: Date.now() });
        (worker as any).currentTask = nextTask;
      }
    }
  }

  private handleWorkerError(worker: Worker, error: ErrorEvent): void {
    const task = (worker as any).currentTask;
    if (task) {
      task.reject(error);
      delete (worker as any).currentTask;
      this.busyWorkers.delete(worker);
    }
  }

  terminate(): void {
    this.workers.forEach(w => w.terminate());
    this.workers = [];
    this.queue = [];
    this.busyWorkers.clear();
  }
}

/**
 * Request deduplication
 */
export class RequestDeduplicator {
  private pending = new Map<string, Promise<any>>();

  async execute<T>(
    key: string,
    fn: () => Promise<T>
  ): Promise<T> {
    const existing = this.pending.get(key);
    if (existing) {
      return existing;
    }
    
    const promise = fn().finally(() => {
      this.pending.delete(key);
    });
    
    this.pending.set(key, promise);
    return promise;
  }
}

/**
 * Optimized state differ
 */
export class StateDiffer {
  static diff(oldState: any, newState: any): any {
    if (oldState === newState) return null;
    
    if (typeof oldState !== 'object' || typeof newState !== 'object') {
      return newState;
    }
    
    const changes: any = {};
    const allKeys = new Set([
      ...Object.keys(oldState || {}),
      ...Object.keys(newState || {})
    ]);
    
    for (const key of allKeys) {
      if (!(key in newState)) {
        changes[key] = undefined;
      } else if (!(key in oldState)) {
        changes[key] = newState[key];
      } else if (oldState[key] !== newState[key]) {
        const nestedDiff = this.diff(oldState[key], newState[key]);
        if (nestedDiff !== null) {
          changes[key] = nestedDiff;
        }
      }
    }
    
    return Object.keys(changes).length > 0 ? changes : null;
  }

  static patch(state: any, changes: any): any {
    if (!changes) return state;
    
    const result = { ...state };
    
    for (const key in changes) {
      if (changes[key] === undefined) {
        delete result[key];
      } else if (typeof changes[key] === 'object' && typeof result[key] === 'object') {
        result[key] = this.patch(result[key], changes[key]);
      } else {
        result[key] = changes[key];
      }
    }
    
    return result;
  }
}

/**
 * Performance-optimized event emitter
 */
export class OptimizedEventEmitter {
  private events = new Map<string, Set<Function>>();
  private debouncedEmit: Map<string, Function> = new Map();
  private throttledEmit: Map<string, Function> = new Map();

  on(event: string, handler: Function): () => void {
    if (!this.events.has(event)) {
      this.events.set(event, new Set());
    }
    
    this.events.get(event)!.add(handler);
    
    return () => {
      this.events.get(event)?.delete(handler);
    };
  }

  emit(event: string, data?: any): void {
    const handlers = this.events.get(event);
    if (!handlers) return;
    
    // Use microtask to batch synchronous emissions
    queueMicrotask(() => {
      handlers.forEach(handler => {
        try {
          handler(data);
        } catch (error) {
          console.error(`Error in event handler for ${event}:`, error);
        }
      });
    });
  }

  emitDebounced(event: string, data: any, delay: number = 300): void {
    if (!this.debouncedEmit.has(event)) {
      this.debouncedEmit.set(event, debounce((d: any) => this.emit(event, d), delay));
    }
    
    this.debouncedEmit.get(event)!(data);
  }

  emitThrottled(event: string, data: any, delay: number = 100): void {
    if (!this.throttledEmit.has(event)) {
      this.throttledEmit.set(event, throttle((d: any) => this.emit(event, d), delay));
    }
    
    this.throttledEmit.get(event)!(data);
  }
}

/**
 * Memory-efficient object pool
 */
export class ObjectPool<T> {
  private pool: T[] = [];
  private factory: () => T;
  private reset: (obj: T) => void;
  private maxSize: number;

  constructor(
    factory: () => T,
    reset: (obj: T) => void,
    maxSize: number = 100
  ) {
    this.factory = factory;
    this.reset = reset;
    this.maxSize = maxSize;
  }

  acquire(): T {
    if (this.pool.length > 0) {
      return this.pool.pop()!;
    }
    return this.factory();
  }

  release(obj: T): void {
    if (this.pool.length < this.maxSize) {
      this.reset(obj);
      this.pool.push(obj);
    }
  }

  clear(): void {
    this.pool = [];
  }
}

/**
 * Compression utilities
 */
export const CompressionUtils = {
  compress(data: string): string {
    const cached = compressionCache.get(data);
    if (cached) return cached;
    
    // Simple compression using base64 encoding of UTF-16
    // In production, use a proper compression library
    const compressed = btoa(unescape(encodeURIComponent(data)));
    compressionCache.set(data, compressed);
    
    return compressed;
  },

  decompress(compressed: string): string {
    const cached = decompressionCache.get(compressed);
    if (cached) return cached;
    
    const decompressed = decodeURIComponent(escape(atob(compressed)));
    decompressionCache.set(compressed, decompressed);
    
    return decompressed;
  }
};

/**
 * Performance monitoring service
 */
export class PerformanceMonitor {
  private metrics = new Map<string, {
    count: number;
    totalTime: number;
    minTime: number;
    maxTime: number;
    errors: number;
  }>();

  record(operation: string, duration: number, error?: boolean): void {
    const metric = this.metrics.get(operation) || {
      count: 0,
      totalTime: 0,
      minTime: Infinity,
      maxTime: 0,
      errors: 0
    };
    
    metric.count++;
    metric.totalTime += duration;
    metric.minTime = Math.min(metric.minTime, duration);
    metric.maxTime = Math.max(metric.maxTime, duration);
    if (error) metric.errors++;
    
    this.metrics.set(operation, metric);
  }

  getMetrics(operation?: string): any {
    if (operation) {
      const metric = this.metrics.get(operation);
      if (!metric) return null;
      
      return {
        ...metric,
        avgTime: metric.totalTime / metric.count,
        errorRate: metric.errors / metric.count
      };
    }
    
    const allMetrics: any = {};
    this.metrics.forEach((metric, op) => {
      allMetrics[op] = {
        ...metric,
        avgTime: metric.totalTime / metric.count,
        errorRate: metric.errors / metric.count
      };
    });
    
    return allMetrics;
  }

  reset(operation?: string): void {
    if (operation) {
      this.metrics.delete(operation);
    } else {
      this.metrics.clear();
    }
  }
}

// Export singleton instance
export const performanceMonitor = new PerformanceMonitor();