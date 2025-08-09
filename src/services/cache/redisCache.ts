// Redis Cache Service (Simulated for browser environment)
// In production, this would connect to an actual Redis server

// Types
export interface CacheOptions {
  ttl?: number; // Time to live in seconds
  namespace?: string;
  compress?: boolean;
}

export interface CacheEntry<T = any> {
  key: string;
  value: T;
  metadata: {
    createdAt: Date;
    expiresAt?: Date;
    accessCount: number;
    lastAccessed: Date;
    size: number;
  };
}

export interface CacheStats {
  hits: number;
  misses: number;
  sets: number;
  deletes: number;
  evictions: number;
  size: number;
  keys: number;
}

// Redis-like Cache Implementation
export class RedisCache {
  private static instance: RedisCache;
  private cache: Map<string, CacheEntry> = new Map();
  private stats: CacheStats = {
    hits: 0,
    misses: 0,
    sets: 0,
    deletes: 0,
    evictions: 0,
    size: 0,
    keys: 0
  };
  private maxSize: number = 100 * 1024 * 1024; // 100MB
  private evictionPolicy: 'lru' | 'lfu' | 'fifo' = 'lru';
  private cleanupInterval: any;
  
  private constructor() {
    this.startCleanupProcess();
  }
  
  static getInstance(): RedisCache {
    if (!RedisCache.instance) {
      RedisCache.instance = new RedisCache();
    }
    return RedisCache.instance;
  }
  
  // Core Operations
  async get<T = any>(key: string, namespace?: string): Promise<T | null> {
    const fullKey = this.buildKey(key, namespace);
    const entry = this.cache.get(fullKey);
    
    if (!entry) {
      this.stats.misses++;
      return null;
    }
    
    // Check expiration
    if (entry.metadata.expiresAt && entry.metadata.expiresAt < new Date()) {
      this.delete(key, namespace);
      this.stats.misses++;
      return null;
    }
    
    // Update access metadata
    entry.metadata.accessCount++;
    entry.metadata.lastAccessed = new Date();
    
    this.stats.hits++;
    return entry.value as T;
  }
  
  async set<T = any>(
    key: string,
    value: T,
    options: CacheOptions = {}
  ): Promise<void> {
    const fullKey = this.buildKey(key, options.namespace);
    const size = this.calculateSize(value);
    
    // Check if we need to evict
    if (this.stats.size + size > this.maxSize) {
      this.evict(size);
    }
    
    const entry: CacheEntry<T> = {
      key: fullKey,
      value,
      metadata: {
        createdAt: new Date(),
        expiresAt: options.ttl ? new Date(Date.now() + options.ttl * 1000) : undefined,
        accessCount: 0,
        lastAccessed: new Date(),
        size
      }
    };
    
    // Update stats
    if (this.cache.has(fullKey)) {
      const oldEntry = this.cache.get(fullKey)!;
      this.stats.size -= oldEntry.metadata.size;
    } else {
      this.stats.keys++;
    }
    
    this.cache.set(fullKey, entry);
    this.stats.sets++;
    this.stats.size += size;
  }
  
  async delete(key: string, namespace?: string): Promise<boolean> {
    const fullKey = this.buildKey(key, namespace);
    const entry = this.cache.get(fullKey);
    
    if (!entry) {
      return false;
    }
    
    this.cache.delete(fullKey);
    this.stats.deletes++;
    this.stats.keys--;
    this.stats.size -= entry.metadata.size;
    
    return true;
  }
  
  async exists(key: string, namespace?: string): Promise<boolean> {
    const fullKey = this.buildKey(key, namespace);
    const entry = this.cache.get(fullKey);
    
    if (!entry) return false;
    
    // Check expiration
    if (entry.metadata.expiresAt && entry.metadata.expiresAt < new Date()) {
      this.delete(key, namespace);
      return false;
    }
    
    return true;
  }
  
  // Batch Operations
  async mget<T = any>(keys: string[], namespace?: string): Promise<(T | null)[]> {
    return Promise.all(keys.map(key => this.get<T>(key, namespace)));
  }
  
  async mset(
    items: Array<{ key: string; value: any }>,
    options: CacheOptions = {}
  ): Promise<void> {
    for (const item of items) {
      await this.set(item.key, item.value, options);
    }
  }
  
  // Pattern Operations
  async keys(pattern: string, namespace?: string): Promise<string[]> {
    const regex = this.patternToRegex(pattern);
    const prefix = namespace ? `${namespace}:` : '';
    const keys: string[] = [];
    
    for (const [key, entry] of this.cache.entries()) {
      if (key.startsWith(prefix) && regex.test(key)) {
        // Check expiration
        if (!entry.metadata.expiresAt || entry.metadata.expiresAt > new Date()) {
          keys.push(key.substring(prefix.length));
        }
      }
    }
    
    return keys;
  }
  
  async deletePattern(pattern: string, namespace?: string): Promise<number> {
    const keys = await this.keys(pattern, namespace);
    let deleted = 0;
    
    for (const key of keys) {
      if (await this.delete(key, namespace)) {
        deleted++;
      }
    }
    
    return deleted;
  }
  
  // TTL Operations
  async ttl(key: string, namespace?: string): Promise<number> {
    const fullKey = this.buildKey(key, namespace);
    const entry = this.cache.get(fullKey);
    
    if (!entry) return -2; // Key doesn't exist
    if (!entry.metadata.expiresAt) return -1; // No expiration
    
    const ttl = Math.floor((entry.metadata.expiresAt.getTime() - Date.now()) / 1000);
    return ttl > 0 ? ttl : -2;
  }
  
  async expire(key: string, seconds: number, namespace?: string): Promise<boolean> {
    const fullKey = this.buildKey(key, namespace);
    const entry = this.cache.get(fullKey);
    
    if (!entry) return false;
    
    entry.metadata.expiresAt = new Date(Date.now() + seconds * 1000);
    return true;
  }
  
  // Hash Operations (Redis-like)
  async hget<T = any>(key: string, field: string, namespace?: string): Promise<T | null> {
    const hash = await this.get<Record<string, T>>(key, namespace);
    return hash && field in hash ? hash[field] : null;
  }
  
  async hset<T = any>(
    key: string,
    field: string,
    value: T,
    options: CacheOptions = {}
  ): Promise<void> {
    const hash = await this.get<Record<string, T>>(key, options.namespace) || {};
    hash[field] = value;
    await this.set(key, hash, options);
  }
  
  async hgetall<T = any>(key: string, namespace?: string): Promise<Record<string, T> | null> {
    return this.get<Record<string, T>>(key, namespace);
  }
  
  // List Operations (Redis-like)
  async lpush<T = any>(key: string, value: T, options: CacheOptions = {}): Promise<number> {
    const list = await this.get<T[]>(key, options.namespace) || [];
    list.unshift(value);
    await this.set(key, list, options);
    return list.length;
  }
  
  async rpush<T = any>(key: string, value: T, options: CacheOptions = {}): Promise<number> {
    const list = await this.get<T[]>(key, options.namespace) || [];
    list.push(value);
    await this.set(key, list, options);
    return list.length;
  }
  
  async lrange<T = any>(
    key: string,
    start: number,
    stop: number,
    namespace?: string
  ): Promise<T[]> {
    const list = await this.get<T[]>(key, namespace) || [];
    return list.slice(start, stop + 1);
  }
  
  // Set Operations (Redis-like)
  async sadd<T = any>(key: string, member: T, options: CacheOptions = {}): Promise<boolean> {
    const set = await this.get<Set<T>>(key, options.namespace) || new Set<T>();
    const sizeBefore = set.size;
    set.add(member);
    await this.set(key, set, options);
    return set.size > sizeBefore;
  }
  
  async sismember<T = any>(key: string, member: T, namespace?: string): Promise<boolean> {
    const set = await this.get<Set<T>>(key, namespace);
    return set ? set.has(member) : false;
  }
  
  async smembers<T = any>(key: string, namespace?: string): Promise<T[]> {
    const set = await this.get<Set<T>>(key, namespace);
    return set ? Array.from(set) : [];
  }
  
  // Utility Methods
  async clear(namespace?: string): Promise<void> {
    if (namespace) {
      const pattern = `${namespace}:*`;
      await this.deletePattern(pattern);
    } else {
      this.cache.clear();
      this.stats = {
        hits: 0,
        misses: 0,
        sets: 0,
        deletes: 0,
        evictions: 0,
        size: 0,
        keys: 0
      };
    }
  }
  
  getStats(): CacheStats {
    return { ...this.stats };
  }
  
  async getInfo(): Promise<{
    stats: CacheStats;
    config: {
      maxSize: number;
      evictionPolicy: string;
    };
    namespaces: string[];
  }> {
    const namespaces = new Set<string>();
    
    for (const key of this.cache.keys()) {
      const colonIndex = key.indexOf(':');
      if (colonIndex > 0) {
        namespaces.add(key.substring(0, colonIndex));
      }
    }
    
    return {
      stats: this.getStats(),
      config: {
        maxSize: this.maxSize,
        evictionPolicy: this.evictionPolicy
      },
      namespaces: Array.from(namespaces)
    };
  }
  
  // Private Methods
  private buildKey(key: string, namespace?: string): string {
    return namespace ? `${namespace}:${key}` : key;
  }
  
  private calculateSize(value: any): number {
    // Simplified size calculation
    const str = JSON.stringify(value);
    return str.length * 2; // Approximate bytes (UTF-16)
  }
  
  private patternToRegex(pattern: string): RegExp {
    // Convert Redis-like pattern to regex
    const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = escaped.replace(/\*/g, '.*').replace(/\?/g, '.');
    return new RegExp(`^${regex}$`);
  }
  
  private evict(requiredSpace: number): void {
    const entries = Array.from(this.cache.entries());
    let freedSpace = 0;
    
    // Sort based on eviction policy
    switch (this.evictionPolicy) {
      case 'lru':
        entries.sort((a, b) => 
          a[1].metadata.lastAccessed.getTime() - b[1].metadata.lastAccessed.getTime()
        );
        break;
      case 'lfu':
        entries.sort((a, b) => 
          a[1].metadata.accessCount - b[1].metadata.accessCount
        );
        break;
      case 'fifo':
        entries.sort((a, b) => 
          a[1].metadata.createdAt.getTime() - b[1].metadata.createdAt.getTime()
        );
        break;
    }
    
    // Evict until we have enough space
    for (const [key, entry] of entries) {
      if (freedSpace >= requiredSpace) break;
      
      this.cache.delete(key);
      freedSpace += entry.metadata.size;
      this.stats.evictions++;
      this.stats.keys--;
      this.stats.size -= entry.metadata.size;
    }
  }
  
  private startCleanupProcess(): void {
    // Clean up expired entries every minute
    this.cleanupInterval = setInterval(() => {
      const now = new Date();
      
      for (const [key, entry] of this.cache.entries()) {
        if (entry.metadata.expiresAt && entry.metadata.expiresAt < now) {
          this.cache.delete(key);
          this.stats.keys--;
          this.stats.size -= entry.metadata.size;
        }
      }
    }, 60000);
  }
  
  // Cleanup on destroy
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    this.cache.clear();
  }
}

// Cache Decorators
export function Cacheable(options: CacheOptions = {}) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;
    
    descriptor.value = async function (...args: any[]) {
      const cache = RedisCache.getInstance();
      const cacheKey = `${target.constructor.name}:${propertyKey}:${JSON.stringify(args)}`;
      
      // Try to get from cache
      const cached = await cache.get(cacheKey, options.namespace);
      if (cached !== null) {
        return cached;
      }
      
      // Execute method and cache result
      const result = await originalMethod.apply(this, args);
      await cache.set(cacheKey, result, options);
      
      return result;
    };
    
    return descriptor;
  };
}

export function CacheEvict(keyPattern: string, namespace?: string) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;
    
    descriptor.value = async function (...args: any[]) {
      const result = await originalMethod.apply(this, args);
      
      const cache = RedisCache.getInstance();
      await cache.deletePattern(keyPattern, namespace);
      
      return result;
    };
    
    return descriptor;
  };
}

// Export singleton instance
export const redisCache = RedisCache.getInstance();

// Export helper functions
export const cacheGet = <T = any>(key: string, namespace?: string) =>
  redisCache.get<T>(key, namespace);

export const cacheSet = <T = any>(key: string, value: T, options?: CacheOptions) =>
  redisCache.set(key, value, options);

export const cacheDelete = (key: string, namespace?: string) =>
  redisCache.delete(key, namespace);

export const cacheClear = (namespace?: string) =>
  redisCache.clear(namespace);