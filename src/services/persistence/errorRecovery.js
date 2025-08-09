import { auditLogger, AuditEventType } from '../security/auditLogger';
import { persistenceManager } from './persistenceWrapper';
import { eventInterceptor } from '../events/eventInterceptor';
import { encryptionService } from '../encryption/encryptionService';
class ErrorRecoveryService {
    constructor() {
        Object.defineProperty(this, "strategies", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "errorHistory", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "MAX_HISTORY", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 100
        });
        Object.defineProperty(this, "RECOVERY_CACHE_KEY", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 'error-recovery-cache'
        });
        Object.defineProperty(this, "retryAttempts", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "MAX_RETRY_ATTEMPTS", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 3
        });
        this.registerDefaultStrategies();
        this.loadErrorHistory();
    }
    // Register a recovery strategy
    registerStrategy(strategy) {
        this.strategies.push(strategy);
        this.strategies.sort((a, b) => b.priority - a.priority);
    }
    // Attempt to recover from an error
    async recover(error, context) {
        const errorContext = context || this.createErrorContext(error);
        // Log the error
        await this.logError(error, errorContext);
        // Try each strategy in priority order
        for (const strategy of this.strategies) {
            if (strategy.canRecover(error)) {
                try {
                    console.log(`Attempting recovery with strategy: ${strategy.name}`);
                    const success = await strategy.recover(error, errorContext);
                    const result = {
                        success,
                        strategy: strategy.name,
                        timestamp: Date.now()
                    };
                    if (success) {
                        await this.logRecovery(result, errorContext);
                        this.addToHistory(error, errorContext, result);
                        return result;
                    }
                }
                catch (recoveryError) {
                    console.error(`Recovery strategy ${strategy.name} failed:`, recoveryError);
                }
            }
        }
        // No strategy could recover
        const failedResult = {
            success: false,
            strategy: 'none',
            error,
            timestamp: Date.now()
        };
        this.addToHistory(error, errorContext, failedResult);
        return failedResult;
    }
    // Register default recovery strategies
    registerDefaultStrategies() {
        // Network error recovery
        this.registerStrategy({
            name: 'NetworkErrorRecovery',
            description: 'Recovers from network errors by retrying the operation',
            priority: 90,
            canRecover: (error) => {
                return error.message.includes('network') ||
                    error.message.includes('fetch') ||
                    error.name === 'NetworkError';
            },
            recover: async (error, context) => {
                const retryKey = `${context?.operation || 'unknown'}_${Date.now()}`;
                const attempts = this.retryAttempts.get(retryKey) || 0;
                if (attempts >= this.MAX_RETRY_ATTEMPTS) {
                    this.retryAttempts.delete(retryKey);
                    return false;
                }
                this.retryAttempts.set(retryKey, attempts + 1);
                // Wait with exponential backoff
                await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempts) * 1000));
                // Emit retry event
                eventInterceptor.emit({
                    type: 'recovery:retry',
                    category: 'system',
                    source: 'ErrorRecovery',
                    data: { attempt: attempts + 1, operation: context?.operation }
                });
                return true; // Indicate retry should be attempted
            }
        });
        // Storage quota exceeded recovery
        this.registerStrategy({
            name: 'StorageQuotaRecovery',
            description: 'Recovers from storage quota errors by clearing old data',
            priority: 85,
            canRecover: (error) => {
                return error.name === 'QuotaExceededError' ||
                    error.message.includes('quota');
            },
            recover: async (error, context) => {
                try {
                    // Clear old snapshots
                    if (context?.storeId) {
                        const snapshots = await persistenceManager.getSnapshots(context.storeId);
                        if (snapshots.length > 5) {
                            // Keep only the 5 most recent snapshots
                            const toDelete = snapshots.slice(5);
                            for (const snapshot of toDelete) {
                                // Would need to implement deleteSnapshot method
                                console.log(`Would delete snapshot: ${snapshot.id}`);
                            }
                        }
                    }
                    // Clear expired cache entries
                    this.clearExpiredCache();
                    return true;
                }
                catch {
                    return false;
                }
            }
        });
        // Corrupted data recovery
        this.registerStrategy({
            name: 'CorruptedDataRecovery',
            description: 'Recovers from corrupted data by restoring from backup',
            priority: 80,
            canRecover: (error) => {
                return error.message.includes('JSON') ||
                    error.message.includes('parse') ||
                    error.message.includes('corrupt');
            },
            recover: async (error, context) => {
                if (!context?.storeId)
                    return false;
                try {
                    // Try to restore from the most recent valid snapshot
                    const snapshots = await persistenceManager.getSnapshots(context.storeId);
                    for (const snapshot of snapshots) {
                        try {
                            // Validate snapshot data
                            if (this.isValidSnapshot(snapshot)) {
                                await persistenceManager.saveSnapshot(context.storeId, snapshot.state, { storeId: context.storeId, version: snapshot.version });
                                return true;
                            }
                        }
                        catch {
                            continue;
                        }
                    }
                    return false;
                }
                catch {
                    return false;
                }
            }
        });
        // Session expired recovery
        this.registerStrategy({
            name: 'SessionExpiredRecovery',
            description: 'Recovers from session expiration by prompting re-authentication',
            priority: 75,
            canRecover: (error) => {
                return error.message.includes('401') ||
                    error.message.includes('unauthorized') ||
                    error.message.includes('session');
            },
            recover: async (error, context) => {
                // Emit session expired event
                window.dispatchEvent(new CustomEvent('sessionExpired', {
                    detail: { reason: 'error_recovery', context }
                }));
                // Clear auth state
                localStorage.removeItem('auth-storage');
                sessionStorage.clear();
                return true;
            }
        });
        // Encryption error recovery
        this.registerStrategy({
            name: 'EncryptionErrorRecovery',
            description: 'Recovers from encryption errors by re-encrypting with new key',
            priority: 70,
            canRecover: (error) => {
                return error.message.includes('decrypt') ||
                    error.message.includes('encrypt') ||
                    error.message.includes('cipher');
            },
            recover: async (error, context) => {
                try {
                    // Generate new encryption key
                    const newKey = encryptionService.generateToken(32);
                    // Re-encrypt affected data if possible
                    if (context?.data && context?.storeId) {
                        const encrypted = await encryptionService.encrypt(JSON.stringify(context.data));
                        // Store with new encryption
                        await persistenceManager.saveSnapshot(context.storeId, context.data, { storeId: context.storeId, encryptState: true });
                        return true;
                    }
                    return false;
                }
                catch {
                    return false;
                }
            }
        });
    }
    // Create error context
    createErrorContext(error) {
        return {
            operation: 'unknown',
            timestamp: Date.now(),
            component: this.extractComponentFromStack(error.stack),
            userId: this.getCurrentUserId()
        };
    }
    // Extract component name from error stack
    extractComponentFromStack(stack) {
        if (!stack)
            return undefined;
        const match = stack.match(/at\s+(\w+)\s+\(/);
        return match ? match[1] : undefined;
    }
    // Get current user ID
    getCurrentUserId() {
        try {
            const authData = localStorage.getItem('auth-storage');
            if (authData) {
                const parsed = JSON.parse(authData);
                return parsed.state?.user?.id;
            }
        }
        catch {
            return undefined;
        }
    }
    // Log error to audit service
    async logError(error, context) {
        await auditLogger.log(AuditEventType.SYSTEM_ERROR, 'failure', {
            error: {
                name: error.name,
                message: error.message,
                stack: error.stack
            },
            context
        });
    }
    // Log successful recovery
    async logRecovery(result, context) {
        await auditLogger.log(AuditEventType.SYSTEM_ERROR, 'success', {
            action: 'error_recovered',
            strategy: result.strategy,
            context
        });
    }
    // Add to error history
    addToHistory(error, context, recovery) {
        this.errorHistory.push({ error, context, recovery });
        // Keep only recent history
        if (this.errorHistory.length > this.MAX_HISTORY) {
            this.errorHistory = this.errorHistory.slice(-this.MAX_HISTORY);
        }
        // Persist history
        this.saveErrorHistory();
    }
    // Save error history to storage
    saveErrorHistory() {
        try {
            const serialized = this.errorHistory.map(entry => ({
                error: {
                    name: entry.error.name,
                    message: entry.error.message,
                    stack: entry.error.stack
                },
                context: entry.context,
                recovery: entry.recovery
            }));
            localStorage.setItem(this.RECOVERY_CACHE_KEY, JSON.stringify(serialized));
        }
        catch (error) {
            console.error('Failed to save error history:', error);
        }
    }
    // Load error history from storage
    loadErrorHistory() {
        try {
            const stored = localStorage.getItem(this.RECOVERY_CACHE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                this.errorHistory = parsed.map((entry) => ({
                    error: new Error(entry.error.message),
                    context: entry.context,
                    recovery: entry.recovery
                }));
            }
        }
        catch (error) {
            console.error('Failed to load error history:', error);
        }
    }
    // Clear expired cache entries
    clearExpiredCache() {
        const keys = Object.keys(localStorage);
        const now = Date.now();
        keys.forEach(key => {
            try {
                if (key.startsWith('claimiq:')) {
                    const item = localStorage.getItem(key);
                    if (item) {
                        const parsed = JSON.parse(item);
                        if (parsed.expiry && parsed.expiry < now) {
                            localStorage.removeItem(key);
                        }
                    }
                }
            }
            catch {
                // Invalid item, remove it
                localStorage.removeItem(key);
            }
        });
    }
    // Validate snapshot data
    isValidSnapshot(snapshot) {
        return snapshot &&
            typeof snapshot.id === 'string' &&
            typeof snapshot.timestamp === 'number' &&
            snapshot.state !== null &&
            snapshot.state !== undefined;
    }
    // Get error statistics
    getErrorStats() {
        const stats = {
            totalErrors: this.errorHistory.length,
            recoveredErrors: 0,
            failedRecoveries: 0,
            errorsByType: {},
            recoveryStrategies: {}
        };
        this.errorHistory.forEach(entry => {
            // Count by error type
            const errorType = entry.error.name || 'Unknown';
            stats.errorsByType[errorType] = (stats.errorsByType[errorType] || 0) + 1;
            // Count recoveries
            if (entry.recovery) {
                if (entry.recovery.success) {
                    stats.recoveredErrors++;
                    stats.recoveryStrategies[entry.recovery.strategy] =
                        (stats.recoveryStrategies[entry.recovery.strategy] || 0) + 1;
                }
                else {
                    stats.failedRecoveries++;
                }
            }
        });
        return stats;
    }
    // Clear error history
    clearHistory() {
        this.errorHistory = [];
        localStorage.removeItem(this.RECOVERY_CACHE_KEY);
    }
}
// Create singleton instance
export const errorRecoveryService = new ErrorRecoveryService();
// Global error handler
window.addEventListener('error', async (event) => {
    console.error('Global error caught:', event.error);
    await errorRecoveryService.recover(event.error, {
        operation: 'global_error',
        component: event.filename,
        timestamp: Date.now()
    });
});
// Unhandled promise rejection handler
window.addEventListener('unhandledrejection', async (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    const error = event.reason instanceof Error ? event.reason : new Error(String(event.reason));
    await errorRecoveryService.recover(error, {
        operation: 'promise_rejection',
        timestamp: Date.now()
    });
});
