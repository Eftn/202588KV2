import { SimpleLRUCache } from './simpleLRUCache';
// Multi-tier cache implementation
export class MultiTierCache {
    constructor(options = {}) {
        Object.defineProperty(this, "options", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: options
        });
        Object.defineProperty(this, "memoryCache", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "stats", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "subscribers", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        this.memoryCache = new SimpleLRUCache({
            max: options.maxSize || 1000,
            ttl: options.ttl || 5 * 60 * 1000, // 5 minutes default
        });
        this.stats = {
            hits: 0,
            misses: 0,
            sets: 0,
            deletes: 0,
            clears: 0,
            size: 0,
            maxSize: options.maxSize || 1000,
            hitRate: 0
        };
    }
    // Get value from cache
    get(key) {
        const entry = this.memoryCache.get(key);
        if (entry) {
            this.stats.hits++;
            this.updateHitRate();
            return entry.data;
        }
        this.stats.misses++;
        this.updateHitRate();
        return null;
    }
    // Get multiple values
    getMany(keys) {
        const results = new Map();
        keys.forEach(key => {
            results.set(key, this.get(key));
        });
        return results;
    }
    // Set value in cache
    set(key, data, options) {
        const entry = {
            data,
            timestamp: Date.now(),
            ttl: options?.ttl,
            tags: options?.tags,
            metadata: options?.metadata
        };
        this.memoryCache.set(key, entry);
        this.stats.sets++;
        this.stats.size = this.memoryCache.size;
        // Notify subscribers
        this.notifySubscribers(key, data);
    }
    // Set multiple values
    setMany(entries) {
        entries.forEach(({ key, data, options }) => {
            this.set(key, data, options);
        });
    }
    // Check if key exists
    has(key) {
        return this.memoryCache.has(key);
    }
    // Delete value from cache
    delete(key) {
        const result = this.memoryCache.delete(key);
        if (result) {
            this.stats.deletes++;
            this.stats.size = this.memoryCache.size;
            this.notifySubscribers(key, null);
        }
        return result;
    }
    // Delete multiple values
    deleteMany(keys) {
        let deleted = 0;
        keys.forEach(key => {
            if (this.delete(key)) {
                deleted++;
            }
        });
        return deleted;
    }
    // Delete by tags
    deleteByTags(tags) {
        const keysToDelete = [];
        this.memoryCache.forEach((entry, key) => {
            if (entry.tags && tags.some(tag => entry.tags.includes(tag))) {
                keysToDelete.push(key);
            }
        });
        return this.deleteMany(keysToDelete);
    }
    // Clear all cache
    clear() {
        this.memoryCache.clear();
        this.stats.clears++;
        this.stats.size = 0;
        // Notify all subscribers
        this.subscribers.forEach((callbacks, key) => {
            callbacks.forEach(callback => callback(null));
        });
    }
    // Get cache statistics
    getStats() {
        return { ...this.stats };
    }
    // Reset statistics
    resetStats() {
        this.stats = {
            ...this.stats,
            hits: 0,
            misses: 0,
            sets: 0,
            deletes: 0,
            clears: 0,
            hitRate: 0
        };
    }
    // Subscribe to cache changes
    subscribe(key, callback) {
        if (!this.subscribers.has(key)) {
            this.subscribers.set(key, new Set());
        }
        this.subscribers.get(key).add(callback);
        // Return unsubscribe function
        return () => {
            const callbacks = this.subscribers.get(key);
            if (callbacks) {
                callbacks.delete(callback);
                if (callbacks.size === 0) {
                    this.subscribers.delete(key);
                }
            }
        };
    }
    // Get all keys
    keys() {
        return Array.from(this.memoryCache.keys());
    }
    // Get all entries
    entries() {
        const entries = [];
        this.memoryCache.forEach((entry, key) => {
            entries.push([key, entry.data]);
        });
        return entries;
    }
    // Get entries by pattern
    getByPattern(pattern) {
        const results = new Map();
        this.memoryCache.forEach((entry, key) => {
            if (pattern.test(key)) {
                results.set(key, entry.data);
            }
        });
        return results;
    }
    // Prune expired entries
    prune() {
        const sizeBefore = this.memoryCache.size;
        this.memoryCache.purgeStale();
        const sizeAfter = this.memoryCache.size;
        this.stats.size = sizeAfter;
        return sizeBefore - sizeAfter;
    }
    // Private methods
    updateHitRate() {
        const total = this.stats.hits + this.stats.misses;
        this.stats.hitRate = total > 0 ? this.stats.hits / total : 0;
    }
    notifySubscribers(key, data) {
        const callbacks = this.subscribers.get(key);
        if (callbacks) {
            callbacks.forEach(callback => {
                try {
                    callback(data);
                }
                catch (error) {
                    console.error('Cache subscriber error:', error);
                }
            });
        }
    }
}
// Specialized caches
export class ClaimCache extends MultiTierCache {
    constructor() {
        super({
            maxSize: 5000,
            ttl: 10 * 60 * 1000, // 10 minutes
            updateAgeOnGet: true
        });
    }
    // Get claims by status
    getByStatus(status) {
        return this.getByPattern(new RegExp(`claim:.*:${status}$`));
    }
    // Get claims by patient
    getByPatient(patientId) {
        return this.getByPattern(new RegExp(`claim:${patientId}:`));
    }
}
export class MetricsCache extends MultiTierCache {
    constructor() {
        super({
            maxSize: 10000,
            ttl: 60 * 1000, // 1 minute
            updateAgeOnGet: false
        });
    }
    // Increment metric
    increment(key, amount = 1) {
        const current = this.get(key) || 0;
        const newValue = current + amount;
        this.set(key, newValue);
        return newValue;
    }
    // Get metric average
    getAverage(pattern) {
        const metrics = this.getByPattern(pattern);
        if (metrics.size === 0)
            return 0;
        let sum = 0;
        metrics.forEach(value => {
            sum += value;
        });
        return sum / metrics.size;
    }
}
// Cache manager singleton
export class CacheManager {
    constructor() {
        Object.defineProperty(this, "caches", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        // Initialize default caches
        this.registerCache('claims', new ClaimCache());
        this.registerCache('metrics', new MetricsCache());
        this.registerCache('general', new MultiTierCache({
            maxSize: 1000,
            ttl: 5 * 60 * 1000
        }));
    }
    static getInstance() {
        if (!CacheManager.instance) {
            CacheManager.instance = new CacheManager();
        }
        return CacheManager.instance;
    }
    // Register a cache
    registerCache(name, cache) {
        this.caches.set(name, cache);
    }
    // Get a cache
    getCache(name) {
        return this.caches.get(name) || null;
    }
    // Get or create cache
    getOrCreateCache(name, options) {
        let cache = this.caches.get(name);
        if (!cache) {
            cache = new MultiTierCache(options);
            this.caches.set(name, cache);
        }
        return cache;
    }
    // Clear all caches
    clearAll() {
        this.caches.forEach(cache => cache.clear());
    }
    // Get statistics for all caches
    getAllStats() {
        const stats = new Map();
        this.caches.forEach((cache, name) => {
            stats.set(name, cache.getStats());
        });
        return stats;
    }
    // Prune all caches
    pruneAll() {
        let totalPruned = 0;
        this.caches.forEach(cache => {
            totalPruned += cache.prune();
        });
        return totalPruned;
    }
}
// Export singleton instance
export const cacheManager = CacheManager.getInstance();
// React hooks
import * as React from 'react';
export function useCache(cacheName, key, fetcher, options) {
    const [data, setData] = React.useState(null);
    const [isLoading, setIsLoading] = React.useState(false);
    const [error, setError] = React.useState(null);
    const cache = React.useMemo(() => cacheManager.getOrCreateCache(cacheName), [cacheName]);
    const refresh = React.useCallback(async () => {
        if (!fetcher)
            return;
        setIsLoading(true);
        setError(null);
        try {
            const result = await fetcher();
            cache.set(key, result, { ttl: options?.ttl });
            setData(result);
        }
        catch (err) {
            const error = err instanceof Error ? err : new Error('Unknown error');
            setError(error);
            options?.onError?.(error);
        }
        finally {
            setIsLoading(false);
        }
    }, [cache, key, fetcher, options]);
    React.useEffect(() => {
        // Check cache first
        const cached = cache.get(key);
        if (cached !== null) {
            setData(cached);
            // Stale while revalidate
            if (options?.staleWhileRevalidate && fetcher) {
                refresh();
            }
        }
        else if (fetcher) {
            refresh();
        }
        // Subscribe to cache updates
        const unsubscribe = cache.subscribe(key, (newData) => {
            setData(newData);
        });
        return unsubscribe;
    }, [cache, key, options?.staleWhileRevalidate]);
    return { data, isLoading, error, refresh };
}
export function useCacheStats(cacheName) {
    const [stats, setStats] = React.useState(cacheName
        ? cacheManager.getCache(cacheName)?.getStats() || {}
        : cacheManager.getAllStats());
    React.useEffect(() => {
        const interval = setInterval(() => {
            if (cacheName) {
                const cache = cacheManager.getCache(cacheName);
                if (cache) {
                    setStats(cache.getStats());
                }
            }
            else {
                setStats(cacheManager.getAllStats());
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [cacheName]);
    return stats;
}
