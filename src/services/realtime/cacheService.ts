import { SimpleLRUCache } from './simpleLRUCache';

// Cache entry interface
export interface CacheEntry<T = any> {
  data: T;
  timestamp: number;
  ttl?: number;
  tags?: string[];
  metadata?: Record<string, any>;
}

// Cache options
export interface CacheOptions {
  maxSize?: number;
  ttl?: number; // milliseconds
  updateAgeOnGet?: boolean;
  allowStale?: boolean;
  disposeAfter?: number;
  noDisposeOnSet?: boolean;
  updateAgeOnHas?: boolean;
}

// Cache statistics
export interface CacheStats {
  hits: number;
  misses: number;
  sets: number;
  deletes: number;
  clears: number;
  size: number;
  maxSize: number;
  hitRate: number;
}

// Multi-tier cache implementation
export class MultiTierCache<T = any> {
  private memoryCache: SimpleLRUCache<string, CacheEntry<T>>;
  private stats: CacheStats;
  private subscribers: Map<string, Set<(data: T | null) => void>> = new Map();
  
  constructor(private options: CacheOptions = {}) {
    this.memoryCache = new SimpleLRUCache<string, CacheEntry<T>>({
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
  get(key: string): T | null {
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
  getMany(keys: string[]): Map<string, T | null> {
    const results = new Map<string, T | null>();
    
    keys.forEach(key => {
      results.set(key, this.get(key));
    });
    
    return results;
  }
  
  // Set value in cache
  set(key: string, data: T, options?: {
    ttl?: number;
    tags?: string[];
    metadata?: Record<string, any>;
  }): void {
    const entry: CacheEntry<T> = {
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
  setMany(entries: Array<{ key: string; data: T; options?: Parameters<typeof this.set>[2] }>): void {
    entries.forEach(({ key, data, options }) => {
      this.set(key, data, options);
    });
  }
  
  // Check if key exists
  has(key: string): boolean {
    return this.memoryCache.has(key);
  }
  
  // Delete value from cache
  delete(key: string): boolean {
    const result = this.memoryCache.delete(key);
    
    if (result) {
      this.stats.deletes++;
      this.stats.size = this.memoryCache.size;
      this.notifySubscribers(key, null);
    }
    
    return result;
  }
  
  // Delete multiple values
  deleteMany(keys: string[]): number {
    let deleted = 0;
    
    keys.forEach(key => {
      if (this.delete(key)) {
        deleted++;
      }
    });
    
    return deleted;
  }
  
  // Delete by tags
  deleteByTags(tags: string[]): number {
    const keysToDelete: string[] = [];
    
    this.memoryCache.forEach((entry, key) => {
      if (entry.tags && tags.some(tag => entry.tags!.includes(tag))) {
        keysToDelete.push(key);
      }
    });
    
    return this.deleteMany(keysToDelete);
  }
  
  // Clear all cache
  clear(): void {
    this.memoryCache.clear();
    this.stats.clears++;
    this.stats.size = 0;
    
    // Notify all subscribers
    this.subscribers.forEach((callbacks, key) => {
      callbacks.forEach(callback => callback(null));
    });
  }
  
  // Get cache statistics
  getStats(): CacheStats {
    return { ...this.stats };
  }
  
  // Reset statistics
  resetStats(): void {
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
  subscribe(key: string, callback: (data: T | null) => void): () => void {
    if (!this.subscribers.has(key)) {
      this.subscribers.set(key, new Set());
    }
    
    this.subscribers.get(key)!.add(callback);
    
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
  keys(): string[] {
    return Array.from(this.memoryCache.keys());
  }
  
  // Get all entries
  entries(): Array<[string, T]> {
    const entries: Array<[string, T]> = [];
    
    this.memoryCache.forEach((entry, key) => {
      entries.push([key, entry.data]);
    });
    
    return entries;
  }
  
  // Get entries by pattern
  getByPattern(pattern: RegExp): Map<string, T> {
    const results = new Map<string, T>();
    
    this.memoryCache.forEach((entry, key) => {
      if (pattern.test(key)) {
        results.set(key, entry.data);
      }
    });
    
    return results;
  }
  
  // Prune expired entries
  prune(): number {
    const sizeBefore = this.memoryCache.size;
    this.memoryCache.purgeStale();
    const sizeAfter = this.memoryCache.size;
    
    this.stats.size = sizeAfter;
    return sizeBefore - sizeAfter;
  }
  
  // Private methods
  private updateHitRate(): void {
    const total = this.stats.hits + this.stats.misses;
    this.stats.hitRate = total > 0 ? this.stats.hits / total : 0;
  }
  
  private notifySubscribers(key: string, data: T | null): void {
    const callbacks = this.subscribers.get(key);
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Cache subscriber error:', error);
        }
      });
    }
  }
}

// Specialized caches
export class ClaimCache extends MultiTierCache<any> {
  constructor() {
    super({
      maxSize: 5000,
      ttl: 10 * 60 * 1000, // 10 minutes
      updateAgeOnGet: true
    });
  }
  
  // Get claims by status
  getByStatus(status: string): Map<string, any> {
    return this.getByPattern(new RegExp(`claim:.*:${status}$`));
  }
  
  // Get claims by patient
  getByPatient(patientId: string): Map<string, any> {
    return this.getByPattern(new RegExp(`claim:${patientId}:`));
  }
}

export class MetricsCache extends MultiTierCache<number> {
  constructor() {
    super({
      maxSize: 10000,
      ttl: 60 * 1000, // 1 minute
      updateAgeOnGet: false
    });
  }
  
  // Increment metric
  increment(key: string, amount: number = 1): number {
    const current = this.get(key) || 0;
    const newValue = current + amount;
    this.set(key, newValue);
    return newValue;
  }
  
  // Get metric average
  getAverage(pattern: RegExp): number {
    const metrics = this.getByPattern(pattern);
    if (metrics.size === 0) return 0;
    
    let sum = 0;
    metrics.forEach(value => {
      sum += value;
    });
    
    return sum / metrics.size;
  }
}

// Cache manager singleton
export class CacheManager {
  private static instance: CacheManager;
  private caches: Map<string, MultiTierCache> = new Map();
  
  private constructor() {
    // Initialize default caches
    this.registerCache('claims', new ClaimCache());
    this.registerCache('metrics', new MetricsCache());
    this.registerCache('general', new MultiTierCache({
      maxSize: 1000,
      ttl: 5 * 60 * 1000
    }));
  }
  
  static getInstance(): CacheManager {
    if (!CacheManager.instance) {
      CacheManager.instance = new CacheManager();
    }
    return CacheManager.instance;
  }
  
  // Register a cache
  registerCache(name: string, cache: MultiTierCache): void {
    this.caches.set(name, cache);
  }
  
  // Get a cache
  getCache<T = any>(name: string): MultiTierCache<T> | null {
    return this.caches.get(name) as MultiTierCache<T> || null;
  }
  
  // Get or create cache
  getOrCreateCache<T = any>(name: string, options?: CacheOptions): MultiTierCache<T> {
    let cache = this.caches.get(name) as MultiTierCache<T>;
    
    if (!cache) {
      cache = new MultiTierCache<T>(options);
      this.caches.set(name, cache);
    }
    
    return cache;
  }
  
  // Clear all caches
  clearAll(): void {
    this.caches.forEach(cache => cache.clear());
  }
  
  // Get statistics for all caches
  getAllStats(): Map<string, CacheStats> {
    const stats = new Map<string, CacheStats>();
    
    this.caches.forEach((cache, name) => {
      stats.set(name, cache.getStats());
    });
    
    return stats;
  }
  
  // Prune all caches
  pruneAll(): number {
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

export function useCache<T = any>(
  cacheName: string,
  key: string,
  fetcher?: () => Promise<T> | T,
  options?: {
    ttl?: number;
    staleWhileRevalidate?: boolean;
    onError?: (error: Error) => void;
  }
): {
  data: T | null;
  isLoading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
} {
  const [data, setData] = React.useState<T | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<Error | null>(null);
  
  const cache = React.useMemo(
    () => cacheManager.getOrCreateCache<T>(cacheName),
    [cacheName]
  );
  
  const refresh = React.useCallback(async () => {
    if (!fetcher) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await fetcher();
      cache.set(key, result, { ttl: options?.ttl });
      setData(result);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      options?.onError?.(error);
    } finally {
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
    } else if (fetcher) {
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

export function useCacheStats(cacheName?: string): CacheStats | Map<string, CacheStats> {
  const [stats, setStats] = React.useState<CacheStats | Map<string, CacheStats>>(
    cacheName
      ? cacheManager.getCache(cacheName)?.getStats() || {} as CacheStats
      : cacheManager.getAllStats()
  );
  
  React.useEffect(() => {
    const interval = setInterval(() => {
      if (cacheName) {
        const cache = cacheManager.getCache(cacheName);
        if (cache) {
          setStats(cache.getStats());
        }
      } else {
        setStats(cacheManager.getAllStats());
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [cacheName]);
  
  return stats;
}