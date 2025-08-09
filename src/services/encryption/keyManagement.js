import { encryptionService } from './encryptionService';
import { secureLocalStorage } from './secureStorage';
class KeyManagementService {
    constructor() {
        Object.defineProperty(this, "KEY_STORAGE_PREFIX", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 'keys'
        });
        Object.defineProperty(this, "METADATA_STORAGE_PREFIX", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 'key-metadata'
        });
        Object.defineProperty(this, "keyCache", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "keyPairCache", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
    }
    // Generate a new encryption key
    async generateKey(type, name) {
        const keyId = this.generateKeyId(type);
        const key = encryptionService.generateToken(32);
        const metadata = {
            id: keyId,
            name,
            type,
            algorithm: 'AES-256-GCM',
            createdAt: Date.now(),
            status: 'active'
        };
        // Set expiration based on key type
        if (type === 'session') {
            metadata.expiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
        }
        else if (type === 'api') {
            metadata.expiresAt = Date.now() + 30 * 24 * 60 * 60 * 1000; // 30 days
        }
        await this.storeKey(keyId, key, metadata);
        return keyId;
    }
    // Generate RSA key pair
    async generateKeyPair(name) {
        const keyId = this.generateKeyId('data');
        const { publicKey, privateKey } = encryptionService.generateKeyPair();
        const metadata = {
            id: keyId,
            name,
            type: 'data',
            algorithm: 'RSA-2048',
            createdAt: Date.now(),
            status: 'active'
        };
        const keyPair = {
            publicKey,
            privateKey,
            metadata
        };
        await this.storeKeyPair(keyId, keyPair);
        return keyId;
    }
    // Store a key securely
    async storeKey(keyId, key, metadata) {
        // Encrypt the key with the master key before storing
        const encryptedKey = await encryptionService.encrypt(key);
        await secureLocalStorage.setItem(`${this.KEY_STORAGE_PREFIX}:${keyId}`, encryptedKey, { encrypt: true });
        await secureLocalStorage.setItem(`${this.METADATA_STORAGE_PREFIX}:${keyId}`, metadata, { encrypt: false });
        this.keyCache.set(keyId, key);
    }
    // Store a key pair securely
    async storeKeyPair(keyId, keyPair) {
        // Encrypt the private key
        const encryptedPrivateKey = await encryptionService.encrypt(keyPair.privateKey);
        const storedKeyPair = {
            publicKey: keyPair.publicKey,
            privateKey: encryptedPrivateKey,
            metadata: keyPair.metadata
        };
        await secureLocalStorage.setItem(`${this.KEY_STORAGE_PREFIX}:pair:${keyId}`, storedKeyPair, { encrypt: true });
        this.keyPairCache.set(keyId, keyPair);
    }
    // Retrieve a key
    async getKey(keyId) {
        // Check cache first
        if (this.keyCache.has(keyId)) {
            return this.keyCache.get(keyId);
        }
        // Check if key is valid
        const metadata = await this.getKeyMetadata(keyId);
        if (!metadata || !this.isKeyValid(metadata)) {
            return null;
        }
        // Retrieve and decrypt the key
        const encryptedKey = await secureLocalStorage.getItem(`${this.KEY_STORAGE_PREFIX}:${keyId}`);
        if (!encryptedKey) {
            return null;
        }
        try {
            const key = await encryptionService.decrypt(encryptedKey);
            this.keyCache.set(keyId, key);
            return key;
        }
        catch (error) {
            console.error('Failed to decrypt key:', error);
            return null;
        }
    }
    // Retrieve a key pair
    async getKeyPair(keyId) {
        // Check cache first
        if (this.keyPairCache.has(keyId)) {
            return this.keyPairCache.get(keyId);
        }
        const storedKeyPair = await secureLocalStorage.getItem(`${this.KEY_STORAGE_PREFIX}:pair:${keyId}`);
        if (!storedKeyPair) {
            return null;
        }
        try {
            const privateKey = await encryptionService.decrypt(storedKeyPair.privateKey);
            const keyPair = {
                publicKey: storedKeyPair.publicKey,
                privateKey,
                metadata: storedKeyPair.metadata
            };
            this.keyPairCache.set(keyId, keyPair);
            return keyPair;
        }
        catch (error) {
            console.error('Failed to decrypt key pair:', error);
            return null;
        }
    }
    // Get key metadata
    async getKeyMetadata(keyId) {
        return secureLocalStorage.getItem(`${this.METADATA_STORAGE_PREFIX}:${keyId}`);
    }
    // Check if a key is valid
    isKeyValid(metadata) {
        if (metadata.status !== 'active') {
            return false;
        }
        if (metadata.expiresAt && Date.now() > metadata.expiresAt) {
            return false;
        }
        return true;
    }
    // Rotate a key
    async rotateKey(oldKeyId) {
        const oldMetadata = await this.getKeyMetadata(oldKeyId);
        if (!oldMetadata) {
            throw new Error('Key not found');
        }
        // Generate new key
        const newKeyId = await this.generateKey(oldMetadata.type, oldMetadata.name);
        // Update old key metadata
        oldMetadata.status = 'rotating';
        await secureLocalStorage.setItem(`${this.METADATA_STORAGE_PREFIX}:${oldKeyId}`, oldMetadata, { encrypt: false });
        // Update new key metadata with rotation info
        const newMetadata = await this.getKeyMetadata(newKeyId);
        if (newMetadata) {
            newMetadata.rotatedFrom = oldKeyId;
            await secureLocalStorage.setItem(`${this.METADATA_STORAGE_PREFIX}:${newKeyId}`, newMetadata, { encrypt: false });
        }
        return newKeyId;
    }
    // Revoke a key
    async revokeKey(keyId) {
        const metadata = await this.getKeyMetadata(keyId);
        if (!metadata) {
            return;
        }
        metadata.status = 'revoked';
        await secureLocalStorage.setItem(`${this.METADATA_STORAGE_PREFIX}:${keyId}`, metadata, { encrypt: false });
        // Remove from cache
        this.keyCache.delete(keyId);
        this.keyPairCache.delete(keyId);
    }
    // List all keys
    async listKeys(type) {
        const keys = secureLocalStorage.keys();
        const metadataKeys = keys.filter(key => key.startsWith(this.METADATA_STORAGE_PREFIX));
        const metadataList = [];
        for (const key of metadataKeys) {
            const metadata = await secureLocalStorage.getItem(key);
            if (metadata && (!type || metadata.type === type)) {
                metadataList.push(metadata);
            }
        }
        return metadataList;
    }
    // Clean up expired keys
    async cleanupExpiredKeys() {
        const allKeys = await this.listKeys();
        for (const metadata of allKeys) {
            if (!this.isKeyValid(metadata)) {
                await this.deleteKey(metadata.id);
            }
        }
    }
    // Delete a key
    async deleteKey(keyId) {
        secureLocalStorage.removeItem(`${this.KEY_STORAGE_PREFIX}:${keyId}`);
        secureLocalStorage.removeItem(`${this.KEY_STORAGE_PREFIX}:pair:${keyId}`);
        secureLocalStorage.removeItem(`${this.METADATA_STORAGE_PREFIX}:${keyId}`);
        this.keyCache.delete(keyId);
        this.keyPairCache.delete(keyId);
    }
    // Generate a unique key ID
    generateKeyId(type) {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 8);
        return `${type}-${timestamp}-${random}`;
    }
    // Export a public key
    async exportPublicKey(keyId) {
        const keyPair = await this.getKeyPair(keyId);
        return keyPair ? keyPair.publicKey : null;
    }
    // Import an external key
    async importKey(key, type, name, algorithm = 'AES-256-GCM') {
        const keyId = this.generateKeyId(type);
        const metadata = {
            id: keyId,
            name,
            type,
            algorithm,
            createdAt: Date.now(),
            status: 'active'
        };
        await this.storeKey(keyId, key, metadata);
        return keyId;
    }
    // Get key statistics
    async getKeyStatistics() {
        const allKeys = await this.listKeys();
        const stats = {
            total: allKeys.length,
            active: 0,
            expired: 0,
            revoked: 0,
            byType: {}
        };
        for (const key of allKeys) {
            // Status counts
            if (key.status === 'active' && this.isKeyValid(key)) {
                stats.active++;
            }
            else if (key.status === 'revoked') {
                stats.revoked++;
            }
            else {
                stats.expired++;
            }
            // Type counts
            stats.byType[key.type] = (stats.byType[key.type] || 0) + 1;
        }
        return stats;
    }
}
// Export singleton instance
export const keyManagementService = new KeyManagementService();
