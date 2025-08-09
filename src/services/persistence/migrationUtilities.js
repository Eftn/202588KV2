import { persistenceManager } from './persistenceWrapper';
import { auditLogger, AuditEventType } from '../security/auditLogger';
import { encryptionService } from '../encryption/encryptionService';
class MigrationManager {
    constructor() {
        Object.defineProperty(this, "migrations", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "currentVersion", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 1
        });
        Object.defineProperty(this, "MIGRATION_HISTORY_KEY", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 'migration-history'
        });
    }
    // Register a migration
    registerMigration(migration) {
        if (this.migrations.has(migration.version)) {
            throw new Error(`Migration version ${migration.version} already exists`);
        }
        this.migrations.set(migration.version, migration);
    }
    // Get current schema version
    async getCurrentVersion() {
        try {
            const history = await this.getMigrationHistory();
            if (history.length > 0) {
                return history[history.length - 1].toVersion;
            }
        }
        catch (error) {
            console.error('Failed to get migration history:', error);
        }
        return this.currentVersion;
    }
    // Set target version
    setTargetVersion(version) {
        this.currentVersion = version;
    }
    // Run migrations for a specific store
    async migrateStore(storeId, targetVersion) {
        const target = targetVersion || this.currentVersion;
        const result = {
            success: true,
            fromVersion: 0,
            toVersion: target,
            migratedStores: [],
            errors: [],
            timestamp: Date.now()
        };
        try {
            // Get current store data
            const snapshots = await persistenceManager.getSnapshots(storeId);
            if (!snapshots || snapshots.length === 0) {
                console.log(`No data to migrate for store: ${storeId}`);
                return result;
            }
            const latestSnapshot = snapshots[0];
            const currentVersion = latestSnapshot.version || 1;
            result.fromVersion = currentVersion;
            // Check if migration is needed
            if (currentVersion === target) {
                console.log(`Store ${storeId} is already at version ${target}`);
                return result;
            }
            // Determine migration path
            const migrationPath = this.getMigrationPath(currentVersion, target);
            if (migrationPath.length === 0) {
                throw new Error(`No migration path from version ${currentVersion} to ${target}`);
            }
            // Apply migrations
            let migratedData = latestSnapshot.state;
            for (const version of migrationPath) {
                const migration = this.migrations.get(version);
                if (!migration) {
                    throw new Error(`Migration not found for version ${version}`);
                }
                console.log(`Applying migration: ${migration.name} (v${version})`);
                // Validate before migration if validator exists
                if (migration.validate && !migration.validate(migratedData)) {
                    throw new Error(`Data validation failed before migration to v${version}`);
                }
                // Apply migration
                migratedData = currentVersion < target
                    ? await migration.up(migratedData)
                    : await migration.down(migratedData);
            }
            // Save migrated data
            await persistenceManager.saveSnapshot(storeId, migratedData, {
                storeId,
                version: target
            });
            result.migratedStores.push(storeId);
            // Log successful migration
            await auditLogger.log(AuditEventType.DATA_UPDATED, 'success', {
                action: 'store_migrated',
                storeId,
                fromVersion: currentVersion,
                toVersion: target
            });
        }
        catch (error) {
            result.success = false;
            result.errors.push({
                store: storeId,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
            await auditLogger.log(AuditEventType.SYSTEM_ERROR, 'failure', {
                action: 'migration_failed',
                storeId,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
        return result;
    }
    // Run migrations for all stores
    async migrateAll(targetVersion) {
        const target = targetVersion || this.currentVersion;
        const result = {
            success: true,
            fromVersion: await this.getCurrentVersion(),
            toVersion: target,
            migratedStores: [],
            errors: [],
            timestamp: Date.now()
        };
        // Get all store IDs from IndexedDB
        const storeIds = await this.getAllStoreIds();
        for (const storeId of storeIds) {
            const storeResult = await this.migrateStore(storeId, target);
            if (storeResult.success) {
                result.migratedStores.push(...storeResult.migratedStores);
            }
            else {
                result.success = false;
                result.errors.push(...storeResult.errors);
            }
        }
        // Save migration history
        if (result.success) {
            await this.saveMigrationHistory(result);
        }
        return result;
    }
    // Get migration path between versions
    getMigrationPath(fromVersion, toVersion) {
        const path = [];
        if (fromVersion < toVersion) {
            // Forward migration
            for (let v = fromVersion + 1; v <= toVersion; v++) {
                if (this.migrations.has(v)) {
                    path.push(v);
                }
            }
        }
        else {
            // Backward migration (rollback)
            for (let v = fromVersion; v > toVersion; v--) {
                if (this.migrations.has(v)) {
                    path.push(v);
                }
            }
        }
        return path;
    }
    // Get all store IDs
    async getAllStoreIds() {
        // This would need to be implemented based on your IndexedDB structure
        // For now, returning a placeholder
        return ['useCaseStore', 'authStore', 'demoStore'];
    }
    // Get migration history
    async getMigrationHistory() {
        try {
            const history = localStorage.getItem(this.MIGRATION_HISTORY_KEY);
            return history ? JSON.parse(history) : [];
        }
        catch {
            return [];
        }
    }
    // Save migration history
    async saveMigrationHistory(result) {
        try {
            const history = await this.getMigrationHistory();
            history.push(result);
            // Keep only last 50 migrations
            if (history.length > 50) {
                history.splice(0, history.length - 50);
            }
            localStorage.setItem(this.MIGRATION_HISTORY_KEY, JSON.stringify(history));
        }
        catch (error) {
            console.error('Failed to save migration history:', error);
        }
    }
    // Create backup before migration
    async createBackup(storeId) {
        const snapshots = await persistenceManager.getSnapshots(storeId);
        const backup = {
            storeId,
            timestamp: Date.now(),
            snapshots,
            version: await this.getCurrentVersion()
        };
        const encrypted = await encryptionService.encrypt(JSON.stringify(backup));
        const backupId = `backup_${storeId}_${Date.now()}`;
        localStorage.setItem(backupId, JSON.stringify(encrypted));
        return backupId;
    }
    // Restore from backup
    async restoreFromBackup(backupId) {
        const encryptedString = localStorage.getItem(backupId);
        if (!encryptedString) {
            throw new Error(`Backup ${backupId} not found`);
        }
        const encrypted = JSON.parse(encryptedString);
        const decrypted = await encryptionService.decrypt(encrypted);
        const backup = JSON.parse(decrypted);
        // Clear current snapshots
        await persistenceManager.clearSnapshots(backup.storeId);
        // Restore snapshots
        for (const snapshot of backup.snapshots) {
            await persistenceManager.saveSnapshot(backup.storeId, snapshot.state, { storeId: backup.storeId, version: snapshot.version });
        }
        await auditLogger.log(AuditEventType.DATA_UPDATED, 'success', {
            action: 'backup_restored',
            backupId,
            storeId: backup.storeId
        });
    }
    // Validate migration integrity
    async validateMigration(storeId, version) {
        const migration = this.migrations.get(version);
        if (!migration || !migration.validate) {
            return true; // No validation required
        }
        const snapshots = await persistenceManager.getSnapshots(storeId);
        if (!snapshots || snapshots.length === 0) {
            return false;
        }
        return migration.validate(snapshots[0].state);
    }
}
// Create singleton instance
export const migrationManager = new MigrationManager();
// Example migrations
migrationManager.registerMigration({
    version: 2,
    name: 'Add user preferences',
    description: 'Adds user preferences object to auth store',
    up: async (data) => {
        return {
            ...data,
            preferences: {
                theme: 'dark',
                notifications: true,
                language: 'en'
            }
        };
    },
    down: async (data) => {
        const { preferences, ...rest } = data;
        return rest;
    },
    validate: (data) => {
        return typeof data === 'object' && data !== null;
    }
});
migrationManager.registerMigration({
    version: 3,
    name: 'Restructure claims data',
    description: 'Restructures claims data for better performance',
    up: async (data) => {
        if (data.claims && Array.isArray(data.claims)) {
            const claimsMap = new Map();
            data.claims.forEach(claim => {
                claimsMap.set(claim.id, claim);
            });
            return {
                ...data,
                claims: Object.fromEntries(claimsMap),
                claimIds: Array.from(claimsMap.keys())
            };
        }
        return data;
    },
    down: async (data) => {
        if (data.claims && typeof data.claims === 'object' && !Array.isArray(data.claims)) {
            const claimsArray = Object.values(data.claims);
            const { claimIds, ...rest } = data;
            return {
                ...rest,
                claims: claimsArray
            };
        }
        return data;
    }
});
