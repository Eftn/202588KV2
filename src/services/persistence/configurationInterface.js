import { z } from 'zod';
import React from 'react';
/**
 * Configuration schema for persistence services
 */
export const PersistenceConfigSchema = z.object({
    // Storage Configuration
    storage: z.object({
        type: z.enum(['localStorage', 'sessionStorage', 'indexedDB', 'hybrid']).default('hybrid'),
        prefix: z.string().default('claimiq_'),
        ttl: z.number().optional().describe('Default TTL in milliseconds'),
        maxSize: z.number().default(50 * 1024 * 1024).describe('Max storage size in bytes'),
        compression: z.boolean().default(true),
        encryption: z.boolean().default(true),
    }),
    // Encryption Configuration
    encryption: z.object({
        enabled: z.boolean().default(true),
        algorithm: z.enum(['AES-256-GCM', 'AES-256-CBC']).default('AES-256-GCM'),
        keyRotationInterval: z.number().default(7 * 24 * 60 * 60 * 1000).describe('Key rotation interval in ms'),
        piiDetection: z.boolean().default(true),
        fieldLevelEncryption: z.boolean().default(true),
        encryptedFields: z.array(z.string()).default(['ssn', 'creditCard', 'bankAccount', 'medicalRecord']),
    }),
    // Session Configuration
    session: z.object({
        timeout: z.number().default(30 * 60 * 1000).describe('Session timeout in milliseconds'),
        renewalThreshold: z.number().default(5 * 60 * 1000).describe('Renewal threshold in ms'),
        maxConcurrentSessions: z.number().default(3),
        deviceFingerprinting: z.boolean().default(true),
        persistAcrossReloads: z.boolean().default(true),
    }),
    // Sync Configuration
    sync: z.object({
        enabled: z.boolean().default(true),
        interval: z.number().default(5000).describe('Sync interval in milliseconds'),
        batchSize: z.number().default(100),
        conflictResolution: z.enum(['lastWrite', 'merge', 'manual']).default('merge'),
        offlineQueue: z.boolean().default(true),
        maxRetries: z.number().default(3),
        retryDelay: z.number().default(1000),
    }),
    // WebSocket Configuration
    webSocket: z.object({
        enabled: z.boolean().default(true),
        url: z.string().optional(),
        reconnectInterval: z.number().default(5000),
        maxReconnectAttempts: z.number().default(10),
        heartbeatInterval: z.number().default(30000),
        messageTimeout: z.number().default(10000),
    }),
    // Audit Configuration
    audit: z.object({
        enabled: z.boolean().default(true),
        logLevel: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
        retentionDays: z.number().default(90),
        complianceMode: z.boolean().default(true),
        sensitiveDataMasking: z.boolean().default(true),
        eventTypes: z.array(z.string()).default(['security', 'data', 'user', 'system']),
    }),
    // Performance Configuration
    performance: z.object({
        enableCaching: z.boolean().default(true),
        cacheSize: z.number().default(100),
        enableIndexing: z.boolean().default(true),
        lazyLoading: z.boolean().default(true),
        debounceDelay: z.number().default(300),
        throttleDelay: z.number().default(1000),
    }),
    // Migration Configuration
    migration: z.object({
        autoMigrate: z.boolean().default(true),
        backupBeforeMigration: z.boolean().default(true),
        validateAfterMigration: z.boolean().default(true),
        maxBackups: z.number().default(5),
    }),
    // Error Recovery Configuration
    errorRecovery: z.object({
        enabled: z.boolean().default(true),
        strategies: z.array(z.enum(['retry', 'fallback', 'reset', 'ignore'])).default(['retry', 'fallback']),
        maxRecoveryAttempts: z.number().default(3),
        recoveryDelay: z.number().default(1000),
        autoReportErrors: z.boolean().default(true),
    }),
    // Privacy Configuration
    privacy: z.object({
        consentRequired: z.boolean().default(true),
        anonymizeData: z.boolean().default(false),
        dataRetentionDays: z.number().default(365),
        allowDataExport: z.boolean().default(true),
        allowDataDeletion: z.boolean().default(true),
        gdprCompliant: z.boolean().default(true),
    }),
});
/**
 * Default configuration
 */
export const defaultConfig = {
    storage: {
        type: 'hybrid',
        prefix: 'claimiq_',
        ttl: undefined,
        maxSize: 50 * 1024 * 1024,
        compression: true,
        encryption: true,
    },
    encryption: {
        enabled: true,
        algorithm: 'AES-256-GCM',
        keyRotationInterval: 7 * 24 * 60 * 60 * 1000,
        piiDetection: true,
        fieldLevelEncryption: true,
        encryptedFields: ['ssn', 'creditCard', 'bankAccount', 'medicalRecord'],
    },
    session: {
        timeout: 30 * 60 * 1000,
        renewalThreshold: 5 * 60 * 1000,
        maxConcurrentSessions: 3,
        deviceFingerprinting: true,
        persistAcrossReloads: true,
    },
    sync: {
        enabled: true,
        interval: 5000,
        batchSize: 100,
        conflictResolution: 'merge',
        offlineQueue: true,
        maxRetries: 3,
        retryDelay: 1000,
    },
    webSocket: {
        enabled: true,
        url: undefined,
        reconnectInterval: 5000,
        maxReconnectAttempts: 10,
        heartbeatInterval: 30000,
        messageTimeout: 10000,
    },
    audit: {
        enabled: true,
        logLevel: 'info',
        retentionDays: 90,
        complianceMode: true,
        sensitiveDataMasking: true,
        eventTypes: ['security', 'data', 'user', 'system'],
    },
    performance: {
        enableCaching: true,
        cacheSize: 100,
        enableIndexing: true,
        lazyLoading: true,
        debounceDelay: 300,
        throttleDelay: 1000,
    },
    migration: {
        autoMigrate: true,
        backupBeforeMigration: true,
        validateAfterMigration: true,
        maxBackups: 5,
    },
    errorRecovery: {
        enabled: true,
        strategies: ['retry', 'fallback'],
        maxRecoveryAttempts: 3,
        recoveryDelay: 1000,
        autoReportErrors: true,
    },
    privacy: {
        consentRequired: true,
        anonymizeData: false,
        dataRetentionDays: 365,
        allowDataExport: true,
        allowDataDeletion: true,
        gdprCompliant: true,
    },
};
/**
 * Configuration manager class
 */
export class ConfigurationManager {
    constructor() {
        Object.defineProperty(this, "config", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "listeners", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        this.config = this.loadConfig();
    }
    static getInstance() {
        if (!ConfigurationManager.instance) {
            ConfigurationManager.instance = new ConfigurationManager();
        }
        return ConfigurationManager.instance;
    }
    /**
     * Load configuration from storage or use defaults
     */
    loadConfig() {
        try {
            const stored = localStorage.getItem('claimiq_persistence_config');
            if (stored) {
                const parsed = JSON.parse(stored);
                return PersistenceConfigSchema.parse(parsed);
            }
        }
        catch (error) {
            console.warn('Failed to load configuration, using defaults:', error);
        }
        return defaultConfig;
    }
    /**
     * Save configuration to storage
     */
    saveConfig() {
        try {
            localStorage.setItem('claimiq_persistence_config', JSON.stringify(this.config));
        }
        catch (error) {
            console.error('Failed to save configuration:', error);
        }
    }
    /**
     * Get current configuration
     */
    getConfig() {
        return { ...this.config };
    }
    /**
     * Update configuration
     */
    updateConfig(updates) {
        const newConfig = {
            ...this.config,
            ...updates,
        };
        // Validate the new configuration
        const validated = PersistenceConfigSchema.parse(newConfig);
        this.config = validated;
        this.saveConfig();
        // Notify listeners
        this.notifyListeners();
    }
    /**
     * Update nested configuration
     */
    updateNestedConfig(section, updates) {
        this.updateConfig({
            [section]: {
                ...this.config[section],
                ...updates,
            },
        });
    }
    /**
     * Reset configuration to defaults
     */
    resetConfig() {
        this.config = defaultConfig;
        this.saveConfig();
        this.notifyListeners();
    }
    /**
     * Subscribe to configuration changes
     */
    subscribe(listener) {
        const id = Math.random().toString(36);
        if (!this.listeners.has(id)) {
            this.listeners.set(id, new Set());
        }
        this.listeners.get(id).add(listener);
        // Return unsubscribe function
        return () => {
            this.listeners.get(id)?.delete(listener);
            if (this.listeners.get(id)?.size === 0) {
                this.listeners.delete(id);
            }
        };
    }
    /**
     * Notify all listeners of configuration changes
     */
    notifyListeners() {
        this.listeners.forEach(listeners => {
            listeners.forEach(listener => {
                try {
                    listener(this.getConfig());
                }
                catch (error) {
                    console.error('Error in configuration listener:', error);
                }
            });
        });
    }
    /**
     * Export configuration
     */
    exportConfig() {
        return JSON.stringify(this.config, null, 2);
    }
    /**
     * Import configuration
     */
    importConfig(configString) {
        try {
            const parsed = JSON.parse(configString);
            const validated = PersistenceConfigSchema.parse(parsed);
            this.config = validated;
            this.saveConfig();
            this.notifyListeners();
        }
        catch (error) {
            throw new Error(`Invalid configuration: ${error}`);
        }
    }
    /**
     * Validate configuration
     */
    validateConfig(config) {
        try {
            PersistenceConfigSchema.parse(config);
            return true;
        }
        catch {
            return false;
        }
    }
    /**
     * Get configuration for a specific service
     */
    getServiceConfig(service) {
        return { ...this.config[service] };
    }
    /**
     * Check if a feature is enabled
     */
    isFeatureEnabled(feature) {
        const featureMap = {
            encryption: this.config.encryption.enabled,
            sync: this.config.sync.enabled,
            webSocket: this.config.webSocket.enabled,
            audit: this.config.audit.enabled,
            caching: this.config.performance.enableCaching,
            errorRecovery: this.config.errorRecovery.enabled,
            gdpr: this.config.privacy.gdprCompliant,
        };
        return featureMap[feature] ?? false;
    }
}
/**
 * Configuration hooks for React
 */
export function useConfiguration() {
    const [config, setConfig] = React.useState(() => ConfigurationManager.getInstance().getConfig());
    React.useEffect(() => {
        const unsubscribe = ConfigurationManager.getInstance().subscribe(setConfig);
        return unsubscribe;
    }, []);
    const updateConfig = React.useCallback((updates) => {
        ConfigurationManager.getInstance().updateConfig(updates);
    }, []);
    const updateNestedConfig = React.useCallback((section, updates) => {
        ConfigurationManager.getInstance().updateNestedConfig(section, updates);
    }, []);
    const resetConfig = React.useCallback(() => {
        ConfigurationManager.getInstance().resetConfig();
    }, []);
    return {
        config,
        updateConfig,
        updateNestedConfig,
        resetConfig,
    };
}
/**
 * Configuration provider for React
 */
const ConfigurationContext = React.createContext(null);
export function ConfigurationProvider({ children }) {
    const configState = useConfiguration();
    return React.createElement(ConfigurationContext.Provider, { value: configState }, children);
}
export function useConfigContext() {
    const context = React.useContext(ConfigurationContext);
    if (!context) {
        throw new Error('useConfigContext must be used within ConfigurationProvider');
    }
    return context;
}
// Export singleton instance
export const configManager = ConfigurationManager.getInstance();
