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
const encryptionCache = new LRUCache(CACHE_CONFIG);
const decryptionCache = new LRUCache(CACHE_CONFIG);
const compressionCache = new LRUCache(CACHE_CONFIG);
const decompressionCache = new LRUCache(CACHE_CONFIG);
/**
 * Memoization decorator for class methods
 */
export function memoize(target, propertyKey, descriptor) {
    const originalMethod = descriptor.value;
    const cache = new Map();
    const TTL = 60000; // 1 minute
    descriptor.value = function (...args) {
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
export class BatchProcessor {
    constructor(processor, batchSize = 100, batchDelay = 100) {
        Object.defineProperty(this, "queue", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "processing", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "batchSize", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "batchDelay", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "processor", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "processTimer", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.processor = processor;
        this.batchSize = batchSize;
        this.batchDelay = batchDelay;
    }
    add(item) {
        this.queue.push(item);
        if (this.queue.length >= this.batchSize) {
            this.processBatch();
        }
        else {
            this.scheduleProcess();
        }
    }
    scheduleProcess() {
        if (this.processTimer) {
            clearTimeout(this.processTimer);
        }
        this.processTimer = setTimeout(() => {
            this.processBatch();
        }, this.batchDelay);
    }
    async processBatch() {
        if (this.processing || this.queue.length === 0) {
            return;
        }
        this.processing = true;
        const batch = this.queue.splice(0, this.batchSize);
        try {
            await this.processor(batch);
        }
        catch (error) {
            console.error('Batch processing error:', error);
            // Re-queue failed items
            this.queue.unshift(...batch);
        }
        finally {
            this.processing = false;
            // Process next batch if queue is not empty
            if (this.queue.length > 0) {
                this.scheduleProcess();
            }
        }
    }
    async flush() {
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
export class LazyLoader {
    constructor(loader) {
        Object.defineProperty(this, "value", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "loading", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "loader", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "callbacks", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        this.loader = loader;
    }
    async get() {
        if (this.value !== undefined) {
            return this.value;
        }
        if (this.loading) {
            return new Promise((resolve) => {
                this.callbacks.push(resolve);
            });
        }
        this.loading = true;
        try {
            this.value = await this.loader();
            this.callbacks.forEach(cb => cb(this.value));
            this.callbacks = [];
            return this.value;
        }
        finally {
            this.loading = false;
        }
    }
    reset() {
        this.value = undefined;
        this.loading = false;
        this.callbacks = [];
    }
}
/**
 * Performance monitoring decorator
 */
export function measurePerformance(target, propertyKey, descriptor) {
    const originalMethod = descriptor.value;
    descriptor.value = async function (...args) {
        const start = performance.now();
        const extPerf = performance;
        const startMemory = extPerf.memory?.usedJSHeapSize;
        try {
            const result = await originalMethod.apply(this, args);
            const duration = performance.now() - start;
            const memoryDelta = startMemory && extPerf.memory ? extPerf.memory.usedJSHeapSize - startMemory : 0;
            if (duration > 100) { // Log slow operations
                console.warn(`[Performance] ${propertyKey} took ${duration.toFixed(2)}ms, memory delta: ${(memoryDelta / 1024 / 1024).toFixed(2)}MB`);
            }
            return result;
        }
        catch (error) {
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
export function cachedEncrypt(data, key) {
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
export function cachedDecrypt(encrypted, key) {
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
    constructor(workerScript, poolSize = navigator.hardwareConcurrency || 4) {
        Object.defineProperty(this, "workers", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "queue", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "busyWorkers", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Set()
        });
        for (let i = 0; i < poolSize; i++) {
            const worker = new Worker(workerScript);
            worker.onmessage = (e) => this.handleWorkerMessage(worker, e);
            worker.onerror = (e) => this.handleWorkerError(worker, e);
            this.workers.push(worker);
        }
    }
    async execute(data) {
        return new Promise((resolve, reject) => {
            const availableWorker = this.getAvailableWorker();
            if (availableWorker) {
                this.busyWorkers.add(availableWorker);
                availableWorker.postMessage({ data, id: Date.now() });
                // Store resolve/reject for later
                availableWorker.currentTask = { resolve, reject };
            }
            else {
                this.queue.push({ data, resolve, reject });
            }
        });
    }
    getAvailableWorker() {
        return this.workers.find(w => !this.busyWorkers.has(w)) || null;
    }
    handleWorkerMessage(worker, event) {
        const task = worker.currentTask;
        if (task) {
            task.resolve(event.data);
            delete worker.currentTask;
            this.busyWorkers.delete(worker);
            // Process queued tasks
            if (this.queue.length > 0) {
                const nextTask = this.queue.shift();
                this.busyWorkers.add(worker);
                worker.postMessage({ data: nextTask.data, id: Date.now() });
                worker.currentTask = nextTask;
            }
        }
    }
    handleWorkerError(worker, error) {
        const task = worker.currentTask;
        if (task) {
            task.reject(error);
            delete worker.currentTask;
            this.busyWorkers.delete(worker);
        }
    }
    terminate() {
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
    constructor() {
        Object.defineProperty(this, "pending", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
    }
    async execute(key, fn) {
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
    static diff(oldState, newState) {
        if (oldState === newState)
            return null;
        if (typeof oldState !== 'object' || typeof newState !== 'object') {
            return newState;
        }
        const changes = {};
        const allKeys = new Set([
            ...Object.keys(oldState || {}),
            ...Object.keys(newState || {})
        ]);
        for (const key of allKeys) {
            if (!(key in newState)) {
                changes[key] = undefined;
            }
            else if (!(key in oldState)) {
                changes[key] = newState[key];
            }
            else if (oldState[key] !== newState[key]) {
                const nestedDiff = this.diff(oldState[key], newState[key]);
                if (nestedDiff !== null) {
                    changes[key] = nestedDiff;
                }
            }
        }
        return Object.keys(changes).length > 0 ? changes : null;
    }
    static patch(state, changes) {
        if (!changes)
            return state;
        const result = { ...state };
        for (const key in changes) {
            if (changes[key] === undefined) {
                delete result[key];
            }
            else if (typeof changes[key] === 'object' && typeof result[key] === 'object') {
                result[key] = this.patch(result[key], changes[key]);
            }
            else {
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
    constructor() {
        Object.defineProperty(this, "events", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "debouncedEmit", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "throttledEmit", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
    }
    on(event, handler) {
        if (!this.events.has(event)) {
            this.events.set(event, new Set());
        }
        this.events.get(event).add(handler);
        return () => {
            this.events.get(event)?.delete(handler);
        };
    }
    emit(event, data) {
        const handlers = this.events.get(event);
        if (!handlers)
            return;
        // Use microtask to batch synchronous emissions
        queueMicrotask(() => {
            handlers.forEach(handler => {
                try {
                    handler(data);
                }
                catch (error) {
                    console.error(`Error in event handler for ${event}:`, error);
                }
            });
        });
    }
    emitDebounced(event, data, delay = 300) {
        if (!this.debouncedEmit.has(event)) {
            this.debouncedEmit.set(event, debounce((d) => this.emit(event, d), delay));
        }
        this.debouncedEmit.get(event)(data);
    }
    emitThrottled(event, data, delay = 100) {
        if (!this.throttledEmit.has(event)) {
            this.throttledEmit.set(event, throttle((d) => this.emit(event, d), delay));
        }
        this.throttledEmit.get(event)(data);
    }
}
/**
 * Memory-efficient object pool
 */
export class ObjectPool {
    constructor(factory, reset, maxSize = 100) {
        Object.defineProperty(this, "pool", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "factory", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "reset", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "maxSize", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.factory = factory;
        this.reset = reset;
        this.maxSize = maxSize;
    }
    acquire() {
        if (this.pool.length > 0) {
            return this.pool.pop();
        }
        return this.factory();
    }
    release(obj) {
        if (this.pool.length < this.maxSize) {
            this.reset(obj);
            this.pool.push(obj);
        }
    }
    clear() {
        this.pool = [];
    }
}
/**
 * Compression utilities
 */
export const CompressionUtils = {
    compress(data) {
        const cached = compressionCache.get(data);
        if (cached)
            return cached;
        // Simple compression using base64 encoding of UTF-16
        // In production, use a proper compression library
        const compressed = btoa(unescape(encodeURIComponent(data)));
        compressionCache.set(data, compressed);
        return compressed;
    },
    decompress(compressed) {
        const cached = decompressionCache.get(compressed);
        if (cached)
            return cached;
        const decompressed = decodeURIComponent(escape(atob(compressed)));
        decompressionCache.set(compressed, decompressed);
        return decompressed;
    }
};
/**
 * Performance monitoring service
 */
export class PerformanceMonitor {
    constructor() {
        Object.defineProperty(this, "metrics", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
    }
    record(operation, duration, error) {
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
        if (error)
            metric.errors++;
        this.metrics.set(operation, metric);
    }
    getMetrics(operation) {
        if (operation) {
            const metric = this.metrics.get(operation);
            if (!metric)
                return null;
            return {
                ...metric,
                avgTime: metric.totalTime / metric.count,
                errorRate: metric.errors / metric.count
            };
        }
        const allMetrics = {};
        this.metrics.forEach((metric, op) => {
            allMetrics[op] = {
                ...metric,
                avgTime: metric.totalTime / metric.count,
                errorRate: metric.errors / metric.count
            };
        });
        return allMetrics;
    }
    reset(operation) {
        if (operation) {
            this.metrics.delete(operation);
        }
        else {
            this.metrics.clear();
        }
    }
}
// Export singleton instance
export const performanceMonitor = new PerformanceMonitor();
