import { encryptionService } from './encryptionService';
class SecureStorage {
    constructor(storage = localStorage, namespace = 'claimiq') {
        Object.defineProperty(this, "namespace", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "storage", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.storage = storage;
        this.namespace = namespace;
    }
    getKey(key) {
        return `${this.namespace}:${key}`;
    }
    async setItem(key, value, options = {}) {
        const { encrypt = true, ttl, namespace } = options;
        const fullKey = namespace ? `${namespace}:${key}` : this.getKey(key);
        let storedValue = value;
        let isEncrypted = false;
        // Encrypt sensitive data
        if (encrypt && value !== null && value !== undefined) {
            try {
                const serialized = JSON.stringify(value);
                const encrypted = await encryptionService.encrypt(serialized);
                storedValue = encrypted;
                isEncrypted = true;
            }
            catch (error) {
                console.error('Encryption failed, storing unencrypted:', error);
                storedValue = value;
            }
        }
        const item = {
            value: storedValue,
            timestamp: Date.now(),
            ttl,
            encrypted: isEncrypted
        };
        try {
            this.storage.setItem(fullKey, JSON.stringify(item));
        }
        catch (error) {
            // Handle storage quota exceeded
            if (error instanceof DOMException && error.name === 'QuotaExceededError') {
                this.cleanup();
                // Retry once after cleanup
                this.storage.setItem(fullKey, JSON.stringify(item));
            }
            else {
                throw error;
            }
        }
    }
    async getItem(key, options = {}) {
        const { namespace } = options;
        const fullKey = namespace ? `${namespace}:${key}` : this.getKey(key);
        const itemStr = this.storage.getItem(fullKey);
        if (!itemStr)
            return null;
        try {
            const item = JSON.parse(itemStr);
            // Check TTL
            if (item.ttl && Date.now() - item.timestamp > item.ttl) {
                this.removeItem(key, options);
                return null;
            }
            // Decrypt if encrypted
            if (item.encrypted) {
                try {
                    const decrypted = await encryptionService.decrypt(item.value);
                    return JSON.parse(decrypted);
                }
                catch (error) {
                    console.error('Decryption failed:', error);
                    return null;
                }
            }
            return item.value;
        }
        catch (error) {
            console.error('Failed to parse stored item:', error);
            return null;
        }
    }
    removeItem(key, options = {}) {
        const { namespace } = options;
        const fullKey = namespace ? `${namespace}:${key}` : this.getKey(key);
        this.storage.removeItem(fullKey);
    }
    clear(namespace) {
        const prefix = namespace || this.namespace;
        const keysToRemove = [];
        for (let i = 0; i < this.storage.length; i++) {
            const key = this.storage.key(i);
            if (key && key.startsWith(`${prefix}:`)) {
                keysToRemove.push(key);
            }
        }
        keysToRemove.forEach(key => this.storage.removeItem(key));
    }
    // Clean up expired items
    cleanup() {
        const keysToRemove = [];
        for (let i = 0; i < this.storage.length; i++) {
            const key = this.storage.key(i);
            if (!key)
                continue;
            try {
                const itemStr = this.storage.getItem(key);
                if (!itemStr)
                    continue;
                const item = JSON.parse(itemStr);
                if (item.ttl && Date.now() - item.timestamp > item.ttl) {
                    keysToRemove.push(key);
                }
            }
            catch (error) {
                // Invalid item, remove it
                keysToRemove.push(key);
            }
        }
        keysToRemove.forEach(key => this.storage.removeItem(key));
    }
    // Get all keys in namespace
    keys(namespace) {
        const prefix = namespace || this.namespace;
        const keys = [];
        for (let i = 0; i < this.storage.length; i++) {
            const key = this.storage.key(i);
            if (key && key.startsWith(`${prefix}:`)) {
                keys.push(key.substring(prefix.length + 1));
            }
        }
        return keys;
    }
    // Get storage size in bytes
    getSize() {
        let size = 0;
        for (let i = 0; i < this.storage.length; i++) {
            const key = this.storage.key(i);
            if (key) {
                const value = this.storage.getItem(key);
                if (value) {
                    size += key.length + value.length;
                }
            }
        }
        return size;
    }
    // Check if storage is available
    isAvailable() {
        try {
            const testKey = '__storage_test__';
            this.storage.setItem(testKey, 'test');
            this.storage.removeItem(testKey);
            return true;
        }
        catch {
            return false;
        }
    }
}
// Create instances for different storage types
export const secureLocalStorage = new SecureStorage(localStorage, 'claimiq');
export const secureSessionStorage = new SecureStorage(sessionStorage, 'claimiq-session');
// Memory storage fallback for when localStorage is not available
class MemoryStorage {
    constructor() {
        Object.defineProperty(this, "data", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
    }
    get length() {
        return this.data.size;
    }
    clear() {
        this.data.clear();
    }
    getItem(key) {
        return this.data.get(key) || null;
    }
    key(index) {
        return Array.from(this.data.keys())[index] || null;
    }
    removeItem(key) {
        this.data.delete(key);
    }
    setItem(key, value) {
        this.data.set(key, value);
    }
}
// Create memory storage instance
const memoryStorage = new MemoryStorage();
export const secureMemoryStorage = new SecureStorage(memoryStorage, 'claimiq-memory');
// Helper functions for common use cases
export const storage = {
    // User preferences (encrypted, persistent)
    async setUserPreference(key, value) {
        await secureLocalStorage.setItem(`pref:${key}`, value, { encrypt: true });
    },
    async getUserPreference(key) {
        return secureLocalStorage.getItem(`pref:${key}`);
    },
    // Session data (encrypted, temporary)
    async setSessionData(key, value) {
        await secureSessionStorage.setItem(key, value, { encrypt: true });
    },
    async getSessionData(key) {
        return secureSessionStorage.getItem(key);
    },
    // Cache data (unencrypted, with TTL)
    async setCacheData(key, value, ttl = 3600000) {
        await secureLocalStorage.setItem(`cache:${key}`, value, { encrypt: false, ttl });
    },
    async getCacheData(key) {
        return secureLocalStorage.getItem(`cache:${key}`);
    },
    // Sensitive data (always encrypted)
    async setSensitiveData(key, value) {
        await secureLocalStorage.setItem(`sensitive:${key}`, value, { encrypt: true });
    },
    async getSensitiveData(key) {
        return secureLocalStorage.getItem(`sensitive:${key}`);
    },
    // Clear all data
    clearAll() {
        secureLocalStorage.clear();
        secureSessionStorage.clear();
        secureMemoryStorage.clear();
    },
    // Clear expired data
    cleanup() {
        secureLocalStorage.cleanup();
        secureSessionStorage.cleanup();
    }
};
export default SecureStorage;
