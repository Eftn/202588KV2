// Redis Cache Service (Simulated for browser environment)
// In production, this would connect to an actual Redis server
// Redis-like Cache Implementation
export class RedisCache {
    constructor() {
        Object.defineProperty(this, "cache", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "stats", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: {
                hits: 0,
                misses: 0,
                sets: 0,
                deletes: 0,
                evictions: 0,
                size: 0,
                keys: 0
            }
        });
        Object.defineProperty(this, "maxSize", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 100 * 1024 * 1024
        }); // 100MB
        Object.defineProperty(this, "evictionPolicy", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 'lru'
        });
        Object.defineProperty(this, "cleanupInterval", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.startCleanupProcess();
    }
    static getInstance() {
        if (!RedisCache.instance) {
            RedisCache.instance = new RedisCache();
        }
        return RedisCache.instance;
    }
    // Core Operations
    async get(key, namespace) {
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
        return entry.value;
    }
    async set(key, value, options = {}) {
        const fullKey = this.buildKey(key, options.namespace);
        const size = this.calculateSize(value);
        // Check if we need to evict
        if (this.stats.size + size > this.maxSize) {
            this.evict(size);
        }
        const entry = {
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
            const oldEntry = this.cache.get(fullKey);
            this.stats.size -= oldEntry.metadata.size;
        }
        else {
            this.stats.keys++;
        }
        this.cache.set(fullKey, entry);
        this.stats.sets++;
        this.stats.size += size;
    }
    async delete(key, namespace) {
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
    async exists(key, namespace) {
        const fullKey = this.buildKey(key, namespace);
        const entry = this.cache.get(fullKey);
        if (!entry)
            return false;
        // Check expiration
        if (entry.metadata.expiresAt && entry.metadata.expiresAt < new Date()) {
            this.delete(key, namespace);
            return false;
        }
        return true;
    }
    // Batch Operations
    async mget(keys, namespace) {
        return Promise.all(keys.map(key => this.get(key, namespace)));
    }
    async mset(items, options = {}) {
        for (const item of items) {
            await this.set(item.key, item.value, options);
        }
    }
    // Pattern Operations
    async keys(pattern, namespace) {
        const regex = this.patternToRegex(pattern);
        const prefix = namespace ? `${namespace}:` : '';
        const keys = [];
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
    async deletePattern(pattern, namespace) {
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
    async ttl(key, namespace) {
        const fullKey = this.buildKey(key, namespace);
        const entry = this.cache.get(fullKey);
        if (!entry)
            return -2; // Key doesn't exist
        if (!entry.metadata.expiresAt)
            return -1; // No expiration
        const ttl = Math.floor((entry.metadata.expiresAt.getTime() - Date.now()) / 1000);
        return ttl > 0 ? ttl : -2;
    }
    async expire(key, seconds, namespace) {
        const fullKey = this.buildKey(key, namespace);
        const entry = this.cache.get(fullKey);
        if (!entry)
            return false;
        entry.metadata.expiresAt = new Date(Date.now() + seconds * 1000);
        return true;
    }
    // Hash Operations (Redis-like)
    async hget(key, field, namespace) {
        const hash = await this.get(key, namespace);
        return hash && field in hash ? hash[field] : null;
    }
    async hset(key, field, value, options = {}) {
        const hash = await this.get(key, options.namespace) || {};
        hash[field] = value;
        await this.set(key, hash, options);
    }
    async hgetall(key, namespace) {
        return this.get(key, namespace);
    }
    // List Operations (Redis-like)
    async lpush(key, value, options = {}) {
        const list = await this.get(key, options.namespace) || [];
        list.unshift(value);
        await this.set(key, list, options);
        return list.length;
    }
    async rpush(key, value, options = {}) {
        const list = await this.get(key, options.namespace) || [];
        list.push(value);
        await this.set(key, list, options);
        return list.length;
    }
    async lrange(key, start, stop, namespace) {
        const list = await this.get(key, namespace) || [];
        return list.slice(start, stop + 1);
    }
    // Set Operations (Redis-like)
    async sadd(key, member, options = {}) {
        const set = await this.get(key, options.namespace) || new Set();
        const sizeBefore = set.size;
        set.add(member);
        await this.set(key, set, options);
        return set.size > sizeBefore;
    }
    async sismember(key, member, namespace) {
        const set = await this.get(key, namespace);
        return set ? set.has(member) : false;
    }
    async smembers(key, namespace) {
        const set = await this.get(key, namespace);
        return set ? Array.from(set) : [];
    }
    // Utility Methods
    async clear(namespace) {
        if (namespace) {
            const pattern = `${namespace}:*`;
            await this.deletePattern(pattern);
        }
        else {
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
    getStats() {
        return { ...this.stats };
    }
    async getInfo() {
        const namespaces = new Set();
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
    buildKey(key, namespace) {
        return namespace ? `${namespace}:${key}` : key;
    }
    calculateSize(value) {
        // Simplified size calculation
        const str = JSON.stringify(value);
        return str.length * 2; // Approximate bytes (UTF-16)
    }
    patternToRegex(pattern) {
        // Convert Redis-like pattern to regex
        const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = escaped.replace(/\*/g, '.*').replace(/\?/g, '.');
        return new RegExp(`^${regex}$`);
    }
    evict(requiredSpace) {
        const entries = Array.from(this.cache.entries());
        let freedSpace = 0;
        // Sort based on eviction policy
        switch (this.evictionPolicy) {
            case 'lru':
                entries.sort((a, b) => a[1].metadata.lastAccessed.getTime() - b[1].metadata.lastAccessed.getTime());
                break;
            case 'lfu':
                entries.sort((a, b) => a[1].metadata.accessCount - b[1].metadata.accessCount);
                break;
            case 'fifo':
                entries.sort((a, b) => a[1].metadata.createdAt.getTime() - b[1].metadata.createdAt.getTime());
                break;
        }
        // Evict until we have enough space
        for (const [key, entry] of entries) {
            if (freedSpace >= requiredSpace)
                break;
            this.cache.delete(key);
            freedSpace += entry.metadata.size;
            this.stats.evictions++;
            this.stats.keys--;
            this.stats.size -= entry.metadata.size;
        }
    }
    startCleanupProcess() {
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
    destroy() {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
        }
        this.cache.clear();
    }
}
// Cache Decorators
export function Cacheable(options = {}) {
    return function (target, propertyKey, descriptor) {
        const originalMethod = descriptor.value;
        descriptor.value = async function (...args) {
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
export function CacheEvict(keyPattern, namespace) {
    return function (target, propertyKey, descriptor) {
        const originalMethod = descriptor.value;
        descriptor.value = async function (...args) {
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
export const cacheGet = (key, namespace) => redisCache.get(key, namespace);
export const cacheSet = (key, value, options) => redisCache.set(key, value, options);
export const cacheDelete = (key, namespace) => redisCache.delete(key, namespace);
export const cacheClear = (namespace) => redisCache.clear(namespace);
