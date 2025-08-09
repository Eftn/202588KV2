import { encryptionService } from '../encryption/encryptionService';
import { keyManagementService } from '../encryption/keyManagement';
import { auditLogger, AuditEventType } from '../security/auditLogger';
import { persistenceManager } from '../persistence/persistenceWrapper';
class EncryptedBackupService {
    constructor() {
        Object.defineProperty(this, "BACKUP_KEY", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 'claimiq-backups'
        });
        Object.defineProperty(this, "MAX_BACKUPS", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 10
        });
        Object.defineProperty(this, "BACKUP_VERSION", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: '1.0.0'
        });
    }
    // Create a backup of application state
    async createBackup(options = {}) {
        const { encrypt = true, compress = true, includeMetadata = true, description, stores = [], password } = options;
        try {
            // Collect data from all stores
            const backupData = await this.collectBackupData(stores);
            // Create metadata
            const metadata = {
                id: this.generateBackupId(),
                timestamp: Date.now(),
                version: this.BACKUP_VERSION,
                description,
                size: 0, // Will be updated after processing
                checksum: '',
                encrypted: encrypt,
                compressed: compress,
                stores: Object.keys(backupData)
            };
            // Add user info if available
            if (includeMetadata) {
                const userInfo = this.getUserInfo();
                if (userInfo) {
                    metadata.userInfo = userInfo;
                }
            }
            // Serialize data
            let processedData = JSON.stringify(backupData);
            // Compress if requested
            if (compress) {
                processedData = await this.compressData(processedData);
            }
            // Calculate checksum before encryption
            metadata.checksum = encryptionService.hash(processedData);
            metadata.size = new Blob([processedData]).size;
            // Prepare backup object
            const backup = {
                metadata,
                data: backupData
            };
            // Encrypt if requested
            if (encrypt) {
                const encryptionKey = password || await this.getBackupEncryptionKey();
                const encrypted = await encryptionService.encrypt(processedData, encryptionKey);
                backup.data = encrypted.ciphertext;
                backup.encryptionInfo = {
                    algorithm: 'AES-256-GCM',
                    keyId: 'backup-key',
                    iv: encrypted.iv,
                    tag: encrypted.tag
                };
            }
            // Store backup locally
            await this.storeBackup(backup);
            // Log backup creation
            await auditLogger.log(AuditEventType.DATA_EXPORTED, 'success', {
                action: 'backup_created',
                backupId: metadata.id,
                size: metadata.size,
                encrypted: metadata.encrypted,
                stores: metadata.stores
            });
            return backup;
        }
        catch (error) {
            await auditLogger.log(AuditEventType.SYSTEM_ERROR, 'failure', {
                action: 'backup_failed',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
            throw error;
        }
    }
    // Restore from backup
    async restoreBackup(backupId, options = {}) {
        const { password, validateChecksum = true, overwrite = false, stores = [] } = options;
        try {
            // Load backup
            const backup = await this.loadBackup(backupId);
            if (!backup) {
                throw new Error(`Backup ${backupId} not found`);
            }
            let restoredData = backup.data;
            // Decrypt if encrypted
            if (backup.metadata.encrypted && backup.encryptionInfo) {
                const decryptionKey = password || await this.getBackupEncryptionKey();
                const encryptedData = {
                    ciphertext: backup.data,
                    iv: backup.encryptionInfo.iv,
                    tag: backup.encryptionInfo.tag,
                    salt: '' // Will be handled by encryption service
                };
                const decrypted = await encryptionService.decrypt(encryptedData, decryptionKey);
                restoredData = decrypted;
            }
            // Decompress if compressed
            if (backup.metadata.compressed && typeof restoredData === 'string') {
                restoredData = await this.decompressData(restoredData);
            }
            // Validate checksum
            if (validateChecksum) {
                const currentChecksum = encryptionService.hash(typeof restoredData === 'string' ? restoredData : JSON.stringify(restoredData));
                if (currentChecksum !== backup.metadata.checksum) {
                    throw new Error('Backup checksum validation failed');
                }
            }
            // Parse data if it's still a string
            if (typeof restoredData === 'string') {
                restoredData = JSON.parse(restoredData);
            }
            // Restore data to stores
            await this.restoreBackupData(restoredData, stores, overwrite);
            // Log restoration
            await auditLogger.log(AuditEventType.DATA_IMPORTED, 'success', {
                action: 'backup_restored',
                backupId,
                stores: stores.length > 0 ? stores : backup.metadata.stores
            });
        }
        catch (error) {
            await auditLogger.log(AuditEventType.SYSTEM_ERROR, 'failure', {
                action: 'restore_failed',
                backupId,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
            throw error;
        }
    }
    // List available backups
    async listBackups() {
        const backups = await this.loadAllBackups();
        return backups
            .map(b => b.metadata)
            .sort((a, b) => b.timestamp - a.timestamp);
    }
    // Delete a backup
    async deleteBackup(backupId) {
        const backups = await this.loadAllBackups();
        const filtered = backups.filter(b => b.metadata.id !== backupId);
        await this.saveAllBackups(filtered);
        await auditLogger.log(AuditEventType.DATA_DELETED, 'success', {
            action: 'backup_deleted',
            backupId
        });
    }
    // Export backup to file
    async exportBackup(backupId) {
        const backup = await this.loadBackup(backupId);
        if (!backup) {
            throw new Error(`Backup ${backupId} not found`);
        }
        const exportData = {
            ...backup,
            exportMetadata: {
                exportedAt: Date.now(),
                exportVersion: '1.0.0',
                application: 'ClaimIQ'
            }
        };
        const json = JSON.stringify(exportData, null, 2);
        return new Blob([json], { type: 'application/json' });
    }
    // Import backup from file
    async importBackup(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = async (e) => {
                try {
                    const content = e.target?.result;
                    const importData = JSON.parse(content);
                    // Validate import data
                    if (!importData.metadata || !importData.data) {
                        throw new Error('Invalid backup file format');
                    }
                    // Generate new ID for imported backup
                    importData.metadata.id = this.generateBackupId();
                    importData.metadata.description = `Imported: ${importData.metadata.description || 'No description'}`;
                    // Store the backup
                    await this.storeBackup(importData);
                    await auditLogger.log(AuditEventType.DATA_IMPORTED, 'success', {
                        action: 'backup_imported',
                        backupId: importData.metadata.id,
                        originalId: importData.metadata.id
                    });
                    resolve(importData.metadata.id);
                }
                catch (error) {
                    reject(error);
                }
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsText(file);
        });
    }
    // Schedule automatic backups
    scheduleAutoBackup(intervalHours, options) {
        const intervalMs = intervalHours * 60 * 60 * 1000;
        const backupInterval = setInterval(async () => {
            try {
                await this.createBackup({
                    ...options,
                    description: `Automatic backup - ${new Date().toLocaleString()}`
                });
            }
            catch (error) {
                console.error('Auto backup failed:', error);
            }
        }, intervalMs);
        // Return cleanup function
        return () => clearInterval(backupInterval);
    }
    // Private methods
    async collectBackupData(stores) {
        const data = {};
        // If no specific stores requested, backup all
        if (stores.length === 0) {
            // Get all localStorage keys
            const keys = Object.keys(localStorage).filter(key => key.startsWith('claimiq:') || key.startsWith('persist:'));
            for (const key of keys) {
                const value = localStorage.getItem(key);
                if (value) {
                    try {
                        data[key] = JSON.parse(value);
                    }
                    catch {
                        data[key] = value;
                    }
                }
            }
        }
        else {
            // Backup specific stores
            for (const store of stores) {
                const value = localStorage.getItem(store);
                if (value) {
                    try {
                        data[store] = JSON.parse(value);
                    }
                    catch {
                        data[store] = value;
                    }
                }
            }
        }
        // Also backup IndexedDB data
        const indexedDBData = await this.backupIndexedDB();
        if (indexedDBData) {
            data._indexedDB = indexedDBData;
        }
        return data;
    }
    async restoreBackupData(data, stores, overwrite) {
        const storesToRestore = stores.length > 0 ? stores : Object.keys(data);
        for (const key of storesToRestore) {
            if (key === '_indexedDB') {
                // Restore IndexedDB data
                await this.restoreIndexedDB(data[key]);
                continue;
            }
            if (key in data) {
                const exists = localStorage.getItem(key) !== null;
                if (!exists || overwrite) {
                    const value = typeof data[key] === 'string'
                        ? data[key]
                        : JSON.stringify(data[key]);
                    localStorage.setItem(key, value);
                }
            }
        }
    }
    async backupIndexedDB() {
        try {
            const snapshots = await persistenceManager.getSnapshots('global');
            return snapshots;
        }
        catch {
            return null;
        }
    }
    async restoreIndexedDB(data) {
        if (!data || !Array.isArray(data))
            return;
        try {
            // Clear existing snapshots
            await persistenceManager.clearSnapshots('global');
            // Import snapshots
            await persistenceManager.importSnapshots(JSON.stringify(data));
        }
        catch (error) {
            console.error('Failed to restore IndexedDB:', error);
        }
    }
    async compressData(data) {
        // Simple compression using base64 encoding
        // In production, use a proper compression library like pako
        return btoa(data);
    }
    async decompressData(data) {
        // Simple decompression
        return atob(data);
    }
    async getBackupEncryptionKey() {
        // Get or generate backup-specific encryption key
        const keyId = 'backup-encryption-key';
        let key = await keyManagementService.getKey(keyId);
        if (!key) {
            const newKeyId = await keyManagementService.generateKey('data', 'Backup Encryption Key');
            key = await keyManagementService.getKey(newKeyId);
        }
        return key || encryptionService.generateToken(32);
    }
    async storeBackup(backup) {
        const backups = await this.loadAllBackups();
        backups.push(backup);
        // Keep only the most recent backups
        if (backups.length > this.MAX_BACKUPS) {
            backups.sort((a, b) => b.metadata.timestamp - a.metadata.timestamp);
            backups.splice(this.MAX_BACKUPS);
        }
        await this.saveAllBackups(backups);
    }
    async loadBackup(backupId) {
        const backups = await this.loadAllBackups();
        return backups.find(b => b.metadata.id === backupId) || null;
    }
    async loadAllBackups() {
        try {
            const stored = localStorage.getItem(this.BACKUP_KEY);
            return stored ? JSON.parse(stored) : [];
        }
        catch {
            return [];
        }
    }
    async saveAllBackups(backups) {
        localStorage.setItem(this.BACKUP_KEY, JSON.stringify(backups));
    }
    generateBackupId() {
        return `backup_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    getUserInfo() {
        try {
            const user = localStorage.getItem('currentUser');
            return user ? JSON.parse(user) : null;
        }
        catch {
            return null;
        }
    }
}
// Export singleton instance
export const encryptedBackupService = new EncryptedBackupService();
