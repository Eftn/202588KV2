import { encryptionService } from './encryptionService';

interface StorageOptions {
  encrypt?: boolean;
  ttl?: number; // Time to live in milliseconds
  namespace?: string;
}

interface StoredItem<T = any> {
  value: T;
  timestamp: number;
  ttl?: number;
  encrypted?: boolean;
}

class SecureStorage {
  private namespace: string;
  private storage: Storage;

  constructor(storage: Storage = localStorage, namespace: string = 'claimiq') {
    this.storage = storage;
    this.namespace = namespace;
  }

  private getKey(key: string): string {
    return `${this.namespace}:${key}`;
  }

  async setItem<T>(key: string, value: T, options: StorageOptions = {}): Promise<void> {
    const { encrypt = true, ttl, namespace } = options;
    const fullKey = namespace ? `${namespace}:${key}` : this.getKey(key);

    let storedValue: any = value;
    let isEncrypted = false;

    // Encrypt sensitive data
    if (encrypt && value !== null && value !== undefined) {
      try {
        const serialized = JSON.stringify(value);
        const encrypted = await encryptionService.encrypt(serialized);
        storedValue = encrypted;
        isEncrypted = true;
      } catch (error) {
        console.error('Encryption failed, storing unencrypted:', error);
        storedValue = value;
      }
    }

    const item: StoredItem<T> = {
      value: storedValue,
      timestamp: Date.now(),
      ttl,
      encrypted: isEncrypted
    };

    try {
      this.storage.setItem(fullKey, JSON.stringify(item));
    } catch (error) {
      // Handle storage quota exceeded
      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        this.cleanup();
        // Retry once after cleanup
        this.storage.setItem(fullKey, JSON.stringify(item));
      } else {
        throw error;
      }
    }
  }

  async getItem<T>(key: string, options: StorageOptions = {}): Promise<T | null> {
    const { namespace } = options;
    const fullKey = namespace ? `${namespace}:${key}` : this.getKey(key);

    const itemStr = this.storage.getItem(fullKey);
    if (!itemStr) return null;

    try {
      const item: StoredItem<T> = JSON.parse(itemStr);

      // Check TTL
      if (item.ttl && Date.now() - item.timestamp > item.ttl) {
        this.removeItem(key, options);
        return null;
      }

      // Decrypt if encrypted
      if (item.encrypted) {
        try {
          const decrypted = await encryptionService.decrypt(item.value as any);
          return JSON.parse(decrypted);
        } catch (error) {
          console.error('Decryption failed:', error);
          return null;
        }
      }

      return item.value;
    } catch (error) {
      console.error('Failed to parse stored item:', error);
      return null;
    }
  }

  removeItem(key: string, options: StorageOptions = {}): void {
    const { namespace } = options;
    const fullKey = namespace ? `${namespace}:${key}` : this.getKey(key);
    this.storage.removeItem(fullKey);
  }

  clear(namespace?: string): void {
    const prefix = namespace || this.namespace;
    const keysToRemove: string[] = [];

    for (let i = 0; i < this.storage.length; i++) {
      const key = this.storage.key(i);
      if (key && key.startsWith(`${prefix}:`)) {
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach(key => this.storage.removeItem(key));
  }

  // Clean up expired items
  cleanup(): void {
    const keysToRemove: string[] = [];

    for (let i = 0; i < this.storage.length; i++) {
      const key = this.storage.key(i);
      if (!key) continue;

      try {
        const itemStr = this.storage.getItem(key);
        if (!itemStr) continue;

        const item: StoredItem = JSON.parse(itemStr);
        if (item.ttl && Date.now() - item.timestamp > item.ttl) {
          keysToRemove.push(key);
        }
      } catch (error) {
        // Invalid item, remove it
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach(key => this.storage.removeItem(key));
  }

  // Get all keys in namespace
  keys(namespace?: string): string[] {
    const prefix = namespace || this.namespace;
    const keys: string[] = [];

    for (let i = 0; i < this.storage.length; i++) {
      const key = this.storage.key(i);
      if (key && key.startsWith(`${prefix}:`)) {
        keys.push(key.substring(prefix.length + 1));
      }
    }

    return keys;
  }

  // Get storage size in bytes
  getSize(): number {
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
  isAvailable(): boolean {
    try {
      const testKey = '__storage_test__';
      this.storage.setItem(testKey, 'test');
      this.storage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  }
}

// Create instances for different storage types
export const secureLocalStorage = new SecureStorage(localStorage, 'claimiq');
export const secureSessionStorage = new SecureStorage(sessionStorage, 'claimiq-session');

// Memory storage fallback for when localStorage is not available
class MemoryStorage implements Storage {
  private data: Map<string, string> = new Map();

  get length(): number {
    return this.data.size;
  }

  clear(): void {
    this.data.clear();
  }

  getItem(key: string): string | null {
    return this.data.get(key) || null;
  }

  key(index: number): string | null {
    return Array.from(this.data.keys())[index] || null;
  }

  removeItem(key: string): void {
    this.data.delete(key);
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
}

// Create memory storage instance
const memoryStorage = new MemoryStorage();
export const secureMemoryStorage = new SecureStorage(memoryStorage, 'claimiq-memory');

// Helper functions for common use cases
export const storage = {
  // User preferences (encrypted, persistent)
  async setUserPreference(key: string, value: any): Promise<void> {
    await secureLocalStorage.setItem(`pref:${key}`, value, { encrypt: true });
  },

  async getUserPreference<T>(key: string): Promise<T | null> {
    return secureLocalStorage.getItem<T>(`pref:${key}`);
  },

  // Session data (encrypted, temporary)
  async setSessionData(key: string, value: any): Promise<void> {
    await secureSessionStorage.setItem(key, value, { encrypt: true });
  },

  async getSessionData<T>(key: string): Promise<T | null> {
    return secureSessionStorage.getItem<T>(key);
  },

  // Cache data (unencrypted, with TTL)
  async setCacheData(key: string, value: any, ttl: number = 3600000): Promise<void> {
    await secureLocalStorage.setItem(`cache:${key}`, value, { encrypt: false, ttl });
  },

  async getCacheData<T>(key: string): Promise<T | null> {
    return secureLocalStorage.getItem<T>(`cache:${key}`);
  },

  // Sensitive data (always encrypted)
  async setSensitiveData(key: string, value: any): Promise<void> {
    await secureLocalStorage.setItem(`sensitive:${key}`, value, { encrypt: true });
  },

  async getSensitiveData<T>(key: string): Promise<T | null> {
    return secureLocalStorage.getItem<T>(`sensitive:${key}`);
  },

  // Clear all data
  clearAll(): void {
    secureLocalStorage.clear();
    secureSessionStorage.clear();
    secureMemoryStorage.clear();
  },

  // Clear expired data
  cleanup(): void {
    secureLocalStorage.cleanup();
    secureSessionStorage.cleanup();
  }
};

export default SecureStorage;