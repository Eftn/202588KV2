import { createSecureWebSocket } from '../websocket/secureWebSocket';
import { persistenceManager } from '../persistence/persistenceWrapper';
import { eventInterceptor } from '../events/eventInterceptor';
import { auditLogger, AuditEventType } from '../security/auditLogger';
import { encryptionService } from '../encryption/encryptionService';
class WebSocketSyncManager {
    constructor(config) {
        Object.defineProperty(this, "config", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "socket", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "syncQueue", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "conflicts", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "syncTimers", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "conflictResolvers", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "stateTransformers", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "status", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: {
                connected: false,
                syncing: false,
                pendingChanges: 0,
                conflicts: 0,
                errors: 0
            }
        });
        Object.defineProperty(this, "listeners", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        this.config = {
            syncInterval: 5000,
            batchSize: 10,
            enableConflictResolution: true,
            enableCompression: true,
            enableEncryption: true,
            retryAttempts: 3,
            retryDelay: 1000,
            ...config
        };
    }
    // Connect to sync server
    async connect() {
        if (this.socket?.isConnected()) {
            console.warn('WebSocket sync already connected');
            return;
        }
        try {
            this.socket = createSecureWebSocket({
                url: this.config.url,
                namespace: this.config.namespace || '/sync',
                encrypt: this.config.enableEncryption,
                compress: this.config.enableCompression,
                onConnect: () => this.handleConnect(),
                onDisconnect: (reason) => this.handleDisconnect(reason),
                onError: (error) => this.handleError(error)
            });
            await this.socket.connect();
            this.setupSocketHandlers();
        }
        catch (error) {
            console.error('Failed to connect sync manager:', error);
            throw error;
        }
    }
    // Disconnect from sync server
    async disconnect() {
        if (!this.socket)
            return;
        // Clear all timers
        this.syncTimers.forEach(timer => clearInterval(timer));
        this.syncTimers.clear();
        // Flush pending changes
        await this.flushPendingChanges();
        await this.socket.disconnect();
        this.socket = null;
        this.updateStatus({ connected: false });
    }
    // Register store for synchronization
    async registerStore(storeId, options) {
        const { syncInterval = this.config.syncInterval, conflictResolver, stateTransformer, initialSync = true } = options || {};
        // Register conflict resolver if provided
        if (conflictResolver) {
            this.conflictResolvers.set(storeId, conflictResolver);
        }
        // Register state transformer if provided
        if (stateTransformer) {
            this.stateTransformers.set(storeId, stateTransformer);
        }
        // Perform initial sync if requested
        if (initialSync && this.socket?.isConnected()) {
            await this.syncStore(storeId);
        }
        // Set up periodic sync
        const timer = setInterval(() => {
            if (this.socket?.isConnected()) {
                this.syncStore(storeId).catch(error => {
                    console.error(`Sync failed for store ${storeId}:`, error);
                });
            }
        }, syncInterval);
        this.syncTimers.set(storeId, timer);
        await auditLogger.log(AuditEventType.CONFIGURATION_CHANGED, 'success', {
            action: 'store_registered',
            storeId,
            syncInterval
        });
    }
    // Unregister store from synchronization
    unregisterStore(storeId) {
        const timer = this.syncTimers.get(storeId);
        if (timer) {
            clearInterval(timer);
            this.syncTimers.delete(storeId);
        }
        this.conflictResolvers.delete(storeId);
        this.stateTransformers.delete(storeId);
        this.listeners.delete(storeId);
    }
    // Sync specific store
    async syncStore(storeId) {
        if (!this.socket?.isConnected()) {
            throw new Error('Not connected to sync server');
        }
        try {
            this.updateStatus({ syncing: true });
            // Get current state
            const snapshots = await persistenceManager.getSnapshots(storeId);
            if (!snapshots || snapshots.length === 0) {
                console.warn(`No snapshot found for store ${storeId}`);
                return;
            }
            const latestSnapshot = snapshots[0]; // Already sorted by timestamp descending
            // Transform state if transformer is registered
            const transformer = this.stateTransformers.get(storeId);
            const stateToSync = transformer ? transformer(latestSnapshot.state) : latestSnapshot.state;
            // Create sync state
            const syncState = {
                storeId,
                version: latestSnapshot.version,
                timestamp: latestSnapshot.timestamp,
                data: stateToSync,
                checksum: encryptionService.hash(JSON.stringify(stateToSync)),
                userId: this.getCurrentUserId(),
                deviceId: this.getDeviceId()
            };
            // Add to sync queue
            this.syncQueue.set(storeId, syncState);
            this.updateStatus({ pendingChanges: this.syncQueue.size });
            // Send sync request
            await this.socket.send('sync:push', syncState);
        }
        catch (error) {
            console.error(`Failed to sync store ${storeId}:`, error);
            this.updateStatus({ errors: this.status.errors + 1 });
            throw error;
        }
        finally {
            this.updateStatus({ syncing: false });
        }
    }
    // Force sync all registered stores
    async syncAll() {
        const stores = Array.from(this.syncTimers.keys());
        await Promise.all(stores.map(storeId => this.syncStore(storeId)));
    }
    // Subscribe to store updates
    subscribe(storeId, callback) {
        if (!this.listeners.has(storeId)) {
            this.listeners.set(storeId, new Set());
        }
        this.listeners.get(storeId).add(callback);
        // Return unsubscribe function
        return () => {
            const listeners = this.listeners.get(storeId);
            if (listeners) {
                listeners.delete(callback);
                if (listeners.size === 0) {
                    this.listeners.delete(storeId);
                }
            }
        };
    }
    // Get sync status
    getStatus() {
        return { ...this.status };
    }
    // Get conflicts
    getConflicts(storeId) {
        if (storeId) {
            const conflict = this.conflicts.get(storeId);
            return conflict ? [conflict] : [];
        }
        return Array.from(this.conflicts.values());
    }
    // Resolve conflict manually
    async resolveConflict(conflictId, resolution) {
        const conflict = Array.from(this.conflicts.values()).find(c => c.id === conflictId);
        if (!conflict) {
            throw new Error(`Conflict ${conflictId} not found`);
        }
        conflict.resolved = true;
        conflict.resolution = resolution;
        // Apply resolution
        await this.applyConflictResolution(conflict);
        // Remove from conflicts
        this.conflicts.delete(conflict.storeId);
        this.updateStatus({ conflicts: this.conflicts.size });
    }
    // Private methods
    setupSocketHandlers() {
        if (!this.socket)
            return;
        // Handle sync pull (remote state update)
        this.socket.on('sync:pull', async (data) => {
            await this.handleRemoteUpdate(data);
        });
        // Handle sync acknowledgment
        this.socket.on('sync:ack', (data) => {
            if (data.success) {
                this.syncQueue.delete(data.storeId);
                this.updateStatus({
                    pendingChanges: this.syncQueue.size,
                    lastSync: Date.now()
                });
            }
            else {
                console.error(`Sync failed for ${data.storeId}:`, data.error);
                this.updateStatus({ errors: this.status.errors + 1 });
            }
        });
        // Handle conflict notification
        this.socket.on('sync:conflict', async (conflict) => {
            await this.handleConflict(conflict);
        });
        // Handle batch updates
        this.socket.on('sync:batch', async (updates) => {
            for (const update of updates) {
                await this.handleRemoteUpdate(update);
            }
        });
    }
    async handleRemoteUpdate(remoteState) {
        try {
            // Get local state
            const localSnapshots = await persistenceManager.getSnapshots(remoteState.storeId);
            if (!localSnapshots || localSnapshots.length === 0) {
                // No local state, accept remote state
                await this.applyRemoteState(remoteState);
                return;
            }
            const localSnapshot = localSnapshots[0]; // Latest snapshot
            const localChecksum = encryptionService.hash(JSON.stringify(localSnapshot.state));
            // Check if states are different
            if (localChecksum === remoteState.checksum) {
                return; // States are identical
            }
            // Check timestamps for conflict
            if (localSnapshot.timestamp > remoteState.timestamp) {
                // Local state is newer, potential conflict
                if (this.config.enableConflictResolution) {
                    await this.handleConflict({
                        id: `conflict_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                        storeId: remoteState.storeId,
                        localState: {
                            storeId: remoteState.storeId,
                            version: localSnapshot.version,
                            timestamp: localSnapshot.timestamp,
                            data: localSnapshot.state,
                            checksum: localChecksum
                        },
                        remoteState
                    });
                }
            }
            else {
                // Remote state is newer, apply it
                await this.applyRemoteState(remoteState);
            }
        }
        catch (error) {
            console.error('Failed to handle remote update:', error);
            this.updateStatus({ errors: this.status.errors + 1 });
        }
    }
    async handleConflict(conflict) {
        // Check if custom resolver exists
        const resolver = this.conflictResolvers.get(conflict.storeId);
        if (resolver) {
            try {
                const resolution = await resolver(conflict);
                conflict.resolved = true;
                conflict.resolution = resolution;
                conflict.strategy = 'manual';
                await this.applyConflictResolution(conflict);
                return;
            }
            catch (error) {
                console.error('Conflict resolver failed:', error);
            }
        }
        // Use default strategy
        conflict.strategy = this.getDefaultConflictStrategy(conflict);
        if (conflict.strategy === 'manual') {
            // Store conflict for manual resolution
            this.conflicts.set(conflict.storeId, conflict);
            this.updateStatus({ conflicts: this.conflicts.size });
            // Emit conflict event
            eventInterceptor.emit({
                type: 'sync:conflict',
                category: 'system',
                source: 'WebSocketSyncManager',
                data: conflict
            });
        }
        else {
            // Auto-resolve
            await this.applyConflictResolution(conflict);
        }
    }
    getDefaultConflictStrategy(conflict) {
        // Simple strategy based on timestamps and user
        if (conflict.localState.userId === conflict.remoteState.userId) {
            // Same user, prefer latest
            return conflict.localState.timestamp > conflict.remoteState.timestamp ? 'local' : 'remote';
        }
        // Different users, require manual resolution
        return 'manual';
    }
    async applyConflictResolution(conflict) {
        let resolvedState;
        switch (conflict.strategy) {
            case 'local':
                resolvedState = conflict.localState.data;
                break;
            case 'remote':
                resolvedState = conflict.remoteState.data;
                break;
            case 'merge':
                resolvedState = this.mergeStates(conflict.localState.data, conflict.remoteState.data);
                break;
            case 'manual':
                resolvedState = conflict.resolution;
                break;
            default:
                throw new Error(`Unknown conflict strategy: ${conflict.strategy}`);
        }
        // Apply resolved state
        await persistenceManager.saveSnapshot(conflict.storeId, resolvedState, {
            storeId: conflict.storeId,
            version: Math.max(conflict.localState.version, conflict.remoteState.version) + 1
        });
        // Notify listeners
        this.notifyListeners(conflict.storeId, resolvedState);
        // Log resolution
        await auditLogger.log(AuditEventType.DATA_UPDATED, 'success', {
            action: 'conflict_resolved',
            storeId: conflict.storeId,
            strategy: conflict.strategy
        });
    }
    async applyRemoteState(remoteState) {
        // Save to persistence
        await persistenceManager.saveSnapshot(remoteState.storeId, remoteState.data, {
            storeId: remoteState.storeId,
            version: remoteState.version
        });
        // Notify listeners
        this.notifyListeners(remoteState.storeId, remoteState.data);
        // Log update
        await auditLogger.log(AuditEventType.DATA_UPDATED, 'success', {
            action: 'remote_state_applied',
            storeId: remoteState.storeId,
            version: remoteState.version
        });
    }
    mergeStates(localState, remoteState) {
        // Simple deep merge - in production, use a more sophisticated strategy
        const merged = { ...localState };
        for (const key in remoteState) {
            if (typeof remoteState[key] === 'object' && !Array.isArray(remoteState[key])) {
                merged[key] = this.mergeStates(localState[key] || {}, remoteState[key]);
            }
            else {
                // For arrays and primitives, prefer remote state
                merged[key] = remoteState[key];
            }
        }
        return merged;
    }
    notifyListeners(storeId, state) {
        const listeners = this.listeners.get(storeId);
        if (listeners) {
            listeners.forEach(callback => {
                try {
                    callback(state);
                }
                catch (error) {
                    console.error('Listener error:', error);
                }
            });
        }
    }
    async flushPendingChanges() {
        if (this.syncQueue.size === 0)
            return;
        const batch = Array.from(this.syncQueue.values()).slice(0, this.config.batchSize);
        if (this.socket?.isConnected()) {
            try {
                await this.socket.send('sync:batch', batch);
                batch.forEach(state => this.syncQueue.delete(state.storeId));
                this.updateStatus({ pendingChanges: this.syncQueue.size });
            }
            catch (error) {
                console.error('Failed to flush pending changes:', error);
            }
        }
    }
    handleConnect() {
        this.updateStatus({ connected: true });
        // Sync all registered stores on reconnect
        this.syncAll().catch(error => {
            console.error('Failed to sync on reconnect:', error);
        });
    }
    handleDisconnect(reason) {
        this.updateStatus({ connected: false });
        console.log('Sync disconnected:', reason);
    }
    handleError(error) {
        console.error('Sync error:', error);
        this.updateStatus({ errors: this.status.errors + 1 });
    }
    updateStatus(partial) {
        this.status = { ...this.status, ...partial };
        // Emit status change event
        eventInterceptor.emit({
            type: 'sync:status',
            category: 'system',
            source: 'WebSocketSyncManager',
            data: this.status
        });
    }
    getCurrentUserId() {
        try {
            const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
            return user.userId;
        }
        catch {
            return undefined;
        }
    }
    getDeviceId() {
        let deviceId = localStorage.getItem('deviceId');
        if (!deviceId) {
            deviceId = `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            localStorage.setItem('deviceId', deviceId);
        }
        return deviceId;
    }
}
// Create singleton instance
export const webSocketSyncManager = new WebSocketSyncManager({
    url: import.meta.env.VITE_SYNC_URL || 'ws://localhost:3001'
});
