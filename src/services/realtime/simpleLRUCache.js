// Simple browser-compatible LRU Cache implementation
export class SimpleLRUCache {
    constructor(options) {
        Object.defineProperty(this, "cache", {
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
        Object.defineProperty(this, "ttl", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.cache = new Map();
        this.maxSize = options.max;
        this.ttl = options.ttl || Infinity;
    }
    get(key) {
        const item = this.cache.get(key);
        if (!item)
            return undefined;
        // Check if expired
        if (this.ttl !== Infinity && Date.now() - item.timestamp > this.ttl) {
            this.cache.delete(key);
            return undefined;
        }
        // Move to end (most recently used)
        this.cache.delete(key);
        this.cache.set(key, item);
        return item.value;
    }
    set(key, value) {
        // Remove if exists to update position
        if (this.cache.has(key)) {
            this.cache.delete(key);
        }
        // Add to end
        this.cache.set(key, { value, timestamp: Date.now() });
        // Remove oldest if over capacity
        if (this.cache.size > this.maxSize) {
            const firstKey = this.cache.keys().next().value;
            this.cache.delete(firstKey);
        }
    }
    has(key) {
        const item = this.cache.get(key);
        if (!item)
            return false;
        // Check if expired
        if (this.ttl !== Infinity && Date.now() - item.timestamp > this.ttl) {
            this.cache.delete(key);
            return false;
        }
        return true;
    }
    delete(key) {
        return this.cache.delete(key);
    }
    clear() {
        this.cache.clear();
    }
    get size() {
        // Clean up expired items first
        if (this.ttl !== Infinity) {
            const now = Date.now();
            for (const [key, item] of this.cache.entries()) {
                if (now - item.timestamp > this.ttl) {
                    this.cache.delete(key);
                }
            }
        }
        return this.cache.size;
    }
    keys() {
        return this.cache.keys();
    }
    values() {
        const values = [];
        for (const item of this.cache.values()) {
            values.push(item.value);
        }
        return values[Symbol.iterator]();
    }
    entries() {
        const entries = [];
        for (const [key, item] of this.cache.entries()) {
            entries.push([key, item.value]);
        }
        return entries[Symbol.iterator]();
    }
    forEach(callback) {
        for (const [key, item] of this.cache.entries()) {
            // Skip expired items
            if (this.ttl !== Infinity && Date.now() - item.timestamp > this.ttl) {
                this.cache.delete(key);
                continue;
            }
            callback(item.value, key, new Map());
        }
    }
    purgeStale() {
        if (this.ttl === Infinity)
            return;
        const now = Date.now();
        for (const [key, item] of this.cache.entries()) {
            if (now - item.timestamp > this.ttl) {
                this.cache.delete(key);
            }
        }
    }
}
