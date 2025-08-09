// @ts-nocheck
/**
 * User Preference Agent
 * 
 * Responsible for:
 * - Managing user preferences and settings
 * - Handling preference validation and defaults
 * - Syncing preferences across sessions
 * - Providing preference-based personalization
 */

import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
import { IAgentCapability, IAgentMessage, IExecutionContext, IExecutionResult, AgentLayer, AgentStatus } from '../../core/types';
import { MessagePriority } from '../../core/types';
import {
    PreferenceCategory,
    IUserPreference,
    IPreferenceSchema,
    FeedbackMessageType,
    ISetPreferenceMessage
} from './types';
import { v4 as uuidv4 } from 'uuid';

interface IPreferenceStats {
    totalUsers: number;
    totalPreferences: number;
    byCategory: Record<PreferenceCategory, number>;
    averagePreferencesPerUser: number;
    mostCommonPreferences: { key: string; count: number }[];
}

interface IPreferenceCache {
    preferences: Map<string, any>;
    lastUpdated: Date;
    version: number;
}

interface IPreferenceHistory {
    preferenceId: string;
    oldValue: any;
    newValue: any;
    changedAt: Date;
    changedBy?: string;
}

export class UserPreferenceAgent extends BaseAgent {
    // User preferences storage
    private userPreferences: Map<string, Map<string, IUserPreference>> = new Map();

    // Preference schemas
    private schemas: Map<string, IPreferenceSchema> = new Map();

    // Preference cache per user
    private preferenceCache: Map<string, IPreferenceCache> = new Map();

    // Preference history
    private history: Map<string, IPreferenceHistory[]> = new Map();
    private maxHistoryPerPreference = 50;

    // Default preferences
    private defaults: Map<string, any> = new Map();

    // Statistics
    private stats: IPreferenceStats = {
        totalUsers: 0,
        totalPreferences: 0,
        byCategory: {
            [PreferenceCategory.DISPLAY]: 0,
            [PreferenceCategory.NOTIFICATIONS]: 0,
            [PreferenceCategory.PRIVACY]: 0,
            [PreferenceCategory.ACCESSIBILITY]: 0,
            [PreferenceCategory.LANGUAGE]: 0,
            [PreferenceCategory.FEATURES]: 0
        },
        averagePreferencesPerUser: 0,
        mostCommonPreferences: []
    };

    // Configuration
    private config = {
        enableCaching: true,
        cacheExpiration: 300000, // 5 minutes
        enableHistory: true,
        enableValidation: true,
        syncInterval: 60000, // 1 minute
        maxPreferencesPerUser: 1000
    };

    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'user-preference-agent',
            'UserPreferenceAgent',
            // @ts-ignore - TODO: Fix missing import

            AgentType.FEEDBACK_AGENT,
            // @ts-ignore - TODO: Fix missing import

            AgentCategory.FEEDBACK,
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.FEEDBACK,
            [
                {
                    name: 'set_preference',
                    description: 'Set a user preference',
                    version: '1.0.0',
                    inputSchema: {
                        userId: 'string',
                        category: 'PreferenceCategory',
                        key: 'string',
                        value: 'any'
                    },
                    outputSchema: {
                        success: 'boolean',
                        preferenceId: 'string'
                    }
                },
                {
                    name: 'get_preference',
                    description: 'Get a user preference',
                    version: '1.0.0',
                    inputSchema: {
                        userId: 'string',
                        category: 'PreferenceCategory',
                        key: 'string'
                    },
                    outputSchema: {
                        value: 'any',
                        metadata: 'object'
                    }
                },
                {
                    name: 'get_all_preferences',
                    description: 'Get all preferences for a user',
                    version: '1.0.0',
                    inputSchema: {
                        userId: 'string',
                        category: 'PreferenceCategory'
                    },
                    outputSchema: {
                        preferences: 'IUserPreference[]'
                    }
                }
            ]
        );

        super(config);

        // Initialize preference schemas
        // @ts-ignore - TODO: Fix property access

        this.initializeSchemas();

        // Initialize default preferences
        // @ts-ignore - TODO: Fix property access

        this.initializeDefaults();
    }
    protected async onInitialize(): Promise<void> {
        this.log('info', 'User Preference Agent initializing...');

        // Start preference sync
        setInterval(() => this.syncPreferences(), this.config.syncInterval);

        // Start cache cleanup
        setInterval(() => this.cleanupCache(), 300000); // Every 5 minutes

        // Start metrics reporter
        setInterval(() => this.reportMetrics(), 300000); // Every 5 minutes

        this.log('info', 'User Preference Agent initialized');
    }

    protected async onExecute(context: IExecutionContext, ...args: any[]): Promise<any> {
        return {
            schemas: Array.from(this.schemas.values()),
            defaults: Object.fromEntries(this.defaults),
            totalUsers: this.userPreferences.size,
            totalPreferences: this.getTotalPreferences(),
            stats: this.stats,
            config: this.config
        };
    }

    protected async onMessage(message: IAgentMessage): Promise<void> {
        switch (message.type) {
            case FeedbackMessageType.SET_PREFERENCE:
                await this.handleSetPreference(message as ISetPreferenceMessage);
                break;

            case FeedbackMessageType.GET_PREFERENCE:
                await this.handleGetPreference(message);
                break;

            case FeedbackMessageType.DELETE_PREFERENCE:
                await this.handleDeletePreference(message);
                break;

            case FeedbackMessageType.GET_ALL_PREFERENCES:
                await this.handleGetAllPreferences(message);
                break;

            case 'RESET_PREFERENCES':
                await this.handleResetPreferences(message);
                break;

            case 'EXPORT_PREFERENCES':
                await this.handleExportPreferences(message);
                break;

            case 'IMPORT_PREFERENCES':
                await this.handleImportPreferences(message);
                break;

            default:
                this.log('warn', `Unhandled message type: ${message.type}`);
        }
    }

    /**
     * Handle set preference request
     */
    private async handleSetPreference(message: ISetPreferenceMessage): Promise<void> {
        const { userId, category, key, value } = message.payload.data;

        try {
            // Create preference key
            const preferenceKey = `${category}.${key}`;

            // Validate preference
            if (this.config.enableValidation) {
                this.validatePreference(preferenceKey, value);
            }

            // Get or create user preferences
            let userPrefs = this.userPreferences.get(userId);
            if (!userPrefs) {
                userPrefs = new Map();
                this.userPreferences.set(userId, userPrefs);
                this.stats.totalUsers++;
            }

            // Check preference limit
            if (userPrefs.size >= this.config.maxPreferencesPerUser) {
                throw new Error(`Maximum preferences limit reached for user ${userId}`);
            }

            // Get existing preference
            const existing = userPrefs.get(preferenceKey);

            // Create or update preference
            const preference: IUserPreference = {
                id: existing?.id || uuidv4(),
                userId,
                category,
                key,
                value,
                metadata: {
                    updatedAt: new Date(),
                    updatedBy: message.from,
                    version: (existing?.metadata?.version || 0) + 1
                }
            };

            // Store preference
            userPrefs.set(preferenceKey, preference);

            // Update history
            if (this.config.enableHistory && existing) {
                this.addToHistory(preference.id, existing.value, value);
            }

            // Invalidate cache
            this.invalidateCache(userId);

            // Update statistics
            if (!existing) {
                this.stats.totalPreferences++;
                this.stats.byCategory[category]++;
            }
            this.updateStatistics();

            // Send success response
            await this.sendMessage(
                message.from,
                'PREFERENCE_SET',
                {
                    success: true,
                    preferenceId: preference.id,
                    version: preference.metadata?.version
                },
                MessagePriority.NORMAL
            );

            // Broadcast preference change
            await this.sendMessage(
                'broadcast',
                'PREFERENCE_CHANGED',
                {
                    userId,
                    category,
                    key,
                    value,
                    oldValue: existing?.value
                },
                MessagePriority.LOW
            );

        } catch (error: any) {
            this.log('error', 'Failed to set preference', { error });

            await this.sendMessage(
                message.from,
                'PREFERENCE_SET',
                {
                    success: false,
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Validate preference value
     */
    private validatePreference(preferenceKey: string, value: any): void {
        const schema = this.schemas.get(preferenceKey);
        if (!schema) {
            throw new Error(`Unknown preference: ${preferenceKey}`);
        }

        // Type validation
        const actualType = Array.isArray(value) ? 'array' : typeof value;
        if (actualType !== schema.type) {
            throw new Error(`Invalid type for ${preferenceKey}: expected ${schema.type}, got ${actualType}`);
        }

        // Additional validation
        if (schema.validation) {
            const { required, min, max, pattern, enum: enumValues } = schema.validation;

            if (required && (value === null || value === undefined)) {
                throw new Error(`${preferenceKey} is required`);
            }

            if (typeof value === 'number') {
                if (min !== undefined && value < min) {
                    throw new Error(`${preferenceKey} must be at least ${min}`);
                }
                if (max !== undefined && value > max) {
                    throw new Error(`${preferenceKey} must be at most ${max}`);
                }
            }

            if (typeof value === 'string') {
                if (pattern && !new RegExp(pattern).test(value)) {
                    throw new Error(`${preferenceKey} does not match pattern ${pattern}`);
                }
            }

            if (enumValues && !enumValues.includes(value)) {
                throw new Error(`${preferenceKey} must be one of: ${enumValues.join(', ')}`);
            }
        }
    }

    /**
     * Handle get preference request
     */
    private async handleGetPreference(message: IAgentMessage): Promise<void> {
        const { userId, category, key } = message.payload;

        try {
            const preferenceKey = `${category}.${key}`;

            // Check cache first
            if (this.config.enableCaching) {
                const cached = this.getCachedPreference(userId, preferenceKey);
                if (cached !== undefined) {
                    await this.sendMessage(
                        message.from,
                        'PREFERENCE_VALUE',
                        {
                            value: cached,
                            metadata: { fromCache: true }
                        },
                        MessagePriority.NORMAL
                    );
                    return;
                }
            }

            // Get from storage
            const userPrefs = this.userPreferences.get(userId);
            const preference = userPrefs?.get(preferenceKey);

            let value: any;
            let metadata: any = {};

            if (preference) {
                value = preference.value;
                metadata = preference.metadata;
            } else {
                // Return default value
                value = this.defaults.get(preferenceKey);
                metadata.isDefault = true;
            }

            // Cache the value
            if (this.config.enableCaching) {
                this.cachePreference(userId, preferenceKey, value);
            }

            await this.sendMessage(
                message.from,
                'PREFERENCE_VALUE',
                {
                    value,
                    metadata
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            await this.sendMessage(
                message.from,
                'PREFERENCE_VALUE',
                {
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Handle delete preference request
     */
    private async handleDeletePreference(message: IAgentMessage): Promise<void> {
        const { userId, category, key } = message.payload;

        try {
            const preferenceKey = `${category}.${key}`;
            const userPrefs = this.userPreferences.get(userId);

            if (!userPrefs || !userPrefs.has(preferenceKey)) {
                throw new Error('Preference not found');
            }

            const preference = userPrefs.get(preferenceKey)!;

            // Add to history before deletion
            if (this.config.enableHistory) {
                this.addToHistory(preference.id, preference.value, null);
            }

            // Delete preference
            userPrefs.delete(preferenceKey);

            // Update statistics
            this.stats.totalPreferences--;
            this.stats.byCategory[category]--;
            this.updateStatistics();

            // Invalidate cache
            this.invalidateCache(userId);

            await this.sendMessage(
                message.from,
                'PREFERENCE_DELETED',
                {
                    success: true
                },
                MessagePriority.NORMAL
            );

            // Broadcast preference deletion
            await this.sendMessage(
                'broadcast',
                'PREFERENCE_CHANGED',
                {
                    userId,
                    category,
                    key,
                    value: this.defaults.get(preferenceKey),
                    oldValue: preference.value,
                    deleted: true
                },
                MessagePriority.LOW
            );

        } catch (error: any) {
            await this.sendMessage(
                message.from,
                'PREFERENCE_DELETED',
                {
                    success: false,
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Handle get all preferences request
     */
    private async handleGetAllPreferences(message: IAgentMessage): Promise<void> {
        const { userId, category } = message.payload;

        try {
            const userPrefs = this.userPreferences.get(userId);
            const preferences: IUserPreference[] = [];

            if (userPrefs) {
                for (const [key, pref] of userPrefs) {
                    if (!category || pref.category === category) {
                        preferences.push(pref);
                    }
                }
            }

            // Add defaults for missing preferences
            for (const [key, schema] of this.schemas) {
                if (!category || schema.category === category) {
                    const exists = preferences.some(p =>
                        p.category === schema.category && p.key === schema.key
                    );

                    if (!exists) {
                        preferences.push({
                            id: uuidv4(),
                            userId,
                            category: schema.category,
                            key: schema.key,
                            value: schema.defaultValue,
                            metadata: {
                                updatedAt: new Date(),
                                version: 0
                            }
                        });
                    }
                }
            }

            await this.sendMessage(
                message.from,
                'ALL_PREFERENCES',
                {
                    preferences,
                    count: preferences.length
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            await this.sendMessage(
                message.from,
                'ALL_PREFERENCES',
                {
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Handle reset preferences request
     */
    private async handleResetPreferences(message: IAgentMessage): Promise<void> {
        const { userId, category } = message.payload;

        try {
            const userPrefs = this.userPreferences.get(userId);

            if (!userPrefs) {
                throw new Error('No preferences found for user');
            }

            const toReset: string[] = [];

            for (const [key, pref] of userPrefs) {
                if (!category || pref.category === category) {
                    toReset.push(key);
                }
            }

            // Reset preferences
            for (const key of toReset) {
                userPrefs.delete(key);
            }

            // Update statistics
            this.stats.totalPreferences -= toReset.length;
            this.updateStatistics();

            // Invalidate cache
            this.invalidateCache(userId);

            await this.sendMessage(
                message.from,
                'PREFERENCES_RESET',
                {
                    success: true,
                    count: toReset.length
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            await this.sendMessage(
                message.from,
                'PREFERENCES_RESET',
                {
                    success: false,
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Handle export preferences request
     */
    private async handleExportPreferences(message: IAgentMessage): Promise<void> {
        const { userId } = message.payload;

        try {
            const userPrefs = this.userPreferences.get(userId);
            const exportData: Record<string, any> = {};

            if (userPrefs) {
                for (const [key, pref] of userPrefs) {
                    exportData[key] = {
                        value: pref.value,
                        metadata: pref.metadata
                    };
                }
            }

            await this.sendMessage(
                message.from,
                'PREFERENCES_EXPORTED',
                {
                    userId,
                    preferences: exportData,
                    exportedAt: new Date()
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            await this.sendMessage(
                message.from,
                'PREFERENCES_EXPORTED',
                {
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Handle import preferences request
     */
    private async handleImportPreferences(message: IAgentMessage): Promise<void> {
        const { userId, preferences } = message.payload;

        try {
            let imported = 0;
            let failed = 0;

            for (const [key, data] of Object.entries(preferences)) {
                try {
                    const [category, prefKey] = key.split('.');
                    const prefData = data as any;

                    // Validate and set preference
                    if (this.config.enableValidation) {
                        this.validatePreference(key, prefData.value);
                    }

                    // Get or create user preferences
                    let userPrefs = this.userPreferences.get(userId);
                    if (!userPrefs) {
                        userPrefs = new Map();
                        this.userPreferences.set(userId, userPrefs);
                    }

                    userPrefs.set(key, {
                        id: uuidv4(),
                        userId,
                        category: category as PreferenceCategory,
                        key: prefKey,
                        value: prefData.value,
                        metadata: {
                            ...prefData.metadata,
                            importedAt: new Date()
                        }
                    });

                    imported++;
                } catch (error) {
                    failed++;
                    this.log('warn', `Failed to import preference ${key}`, { error });
                }
            }

            // Update statistics
            this.updateStatistics();

            // Invalidate cache
            this.invalidateCache(userId);

            await this.sendMessage(
                message.from,
                'PREFERENCES_IMPORTED',
                {
                    success: true,
                    imported,
                    failed
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            await this.sendMessage(
                message.from,
                'PREFERENCES_IMPORTED',
                {
                    success: false,
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Get cached preference
     */
    private getCachedPreference(userId: string, key: string): any {
        const cache = this.preferenceCache.get(userId);

        if (!cache) {
            return undefined;
        }

        // Check if cache is expired
        if (Date.now() - cache.lastUpdated.getTime() > this.config.cacheExpiration) {
            this.preferenceCache.delete(userId);
            return undefined;
        }

        return cache.preferences.get(key);
    }

    /**
     * Cache preference
     */
    private cachePreference(userId: string, key: string, value: any): void {
        let cache = this.preferenceCache.get(userId);

        if (!cache) {
            cache = {
                preferences: new Map(),
                lastUpdated: new Date(),
                version: 1
            };
            this.preferenceCache.set(userId, cache);
        }

        cache.preferences.set(key, value);
        cache.lastUpdated = new Date();
    }

    /**
     * Invalidate cache for user
     */
    private invalidateCache(userId: string): void {
        this.preferenceCache.delete(userId);
    }

    /**
     * Add to preference history
     */
    private addToHistory(preferenceId: string, oldValue: any, newValue: any): void {
        const history = this.history.get(preferenceId) || [];

        history.push({
            preferenceId,
            oldValue,
            newValue,
            changedAt: new Date()
        });

        // Limit history size
        if (history.length > this.maxHistoryPerPreference) {
            history.shift();
        }

        this.history.set(preferenceId, history);
    }

    /**
     * Get total preferences count
     */
    private getTotalPreferences(): number {
        let total = 0;
        for (const userPrefs of this.userPreferences.values()) {
            total += userPrefs.size;
        }
        return total;
    }

    /**
     * Update statistics
     */
    private updateStatistics(): void {
        // Recalculate category counts
        for (const category of Object.values(PreferenceCategory)) {
            this.stats.byCategory[category] = 0;
        }

        for (const userPrefs of this.userPreferences.values()) {
            for (const pref of userPrefs.values()) {
                this.stats.byCategory[pref.category]++;
            }
        }

        // Calculate average preferences per user
        if (this.stats.totalUsers > 0) {
            this.stats.averagePreferencesPerUser =
                this.stats.totalPreferences / this.stats.totalUsers;
        }

        // Find most common preferences
        const preferenceCounts: Map<string, number> = new Map();

        for (const userPrefs of this.userPreferences.values()) {
            for (const [key] of userPrefs) {
                preferenceCounts.set(key, (preferenceCounts.get(key) || 0) + 1);
            }
        }

        this.stats.mostCommonPreferences = Array.from(preferenceCounts.entries())
            .map(([key, count]) => ({ key, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);
    }

    /**
     * Sync preferences (placeholder for external sync)
     */
    private async syncPreferences(): Promise<void> {
        // In production, this would sync with external storage
        this.log('info', 'Preference sync triggered', {
            users: this.userPreferences.size,
            preferences: this.getTotalPreferences()
        });
    }

    /**
     * Clean up expired cache entries
     */
    private cleanupCache(): void {
        const now = Date.now();
        const expired: string[] = [];

        for (const [userId, cache] of this.preferenceCache) {
            if (now - cache.lastUpdated.getTime() > this.config.cacheExpiration) {
                expired.push(userId);
            }
        }

        for (const userId of expired) {
            this.preferenceCache.delete(userId);
        }

        if (expired.length > 0) {
            this.log('info', `Cleaned up ${expired.length} expired cache entries`);
        }
    }

    /**
     * Report metrics
     */
    private async reportMetrics(): Promise<void> {
        this.updateStatistics();

        await this.sendMessage(
            'broadcast',
            FeedbackMessageType.FEEDBACK_METRICS,
            {
                preferences: {
                    totalUsers: this.stats.totalUsers,
                    totalPreferences: this.stats.totalPreferences,
                    byCategory: { ...this.stats.byCategory }
                },
                cacheSize: this.preferenceCache.size,
                historySize: this.history.size,
                averagePreferencesPerUser: this.stats.averagePreferencesPerUser,
                mostCommonPreferences: this.stats.mostCommonPreferences.slice(0, 5),
                timestamp: new Date()
            },
            MessagePriority.LOW
        );
    }

    protected async onShutdown(): Promise<void> {
        // Sync preferences before shutdown
        await this.syncPreferences();

        this.log('info', 'User Preference Agent shut down', {
            stats: this.stats,
            cacheSize: this.preferenceCache.size
        });
    }

    protected async onHealthCheck(): Promise<any> {
        const cacheHitRate = this.preferenceCache.size > 0
            ? (this.preferenceCache.size / this.stats.totalUsers) * 100
            : 0;

        return {
            schemas: this.schemas.size,
            totalUsers: this.stats.totalUsers,
            totalPreferences: this.stats.totalPreferences,
            byCategory: this.stats.byCategory,
            cacheSize: this.preferenceCache.size,
            cacheHitRate: cacheHitRate.toFixed(2) + '%',
            averagePreferencesPerUser: this.stats.averagePreferencesPerUser.toFixed(2),
            mostCommonPreferences: this.stats.mostCommonPreferences.slice(0, 3)
        };
    }

    /**
     * Get agent configuration
     */
    public getConfig(): AgentConfig {
        return this.context.config;
    }

    /**
     * Get agent status
     */
    public getStatus(): string {
        return this.context.config.status;
    }


    protected async onProcess(request: any): Promise<any> {
        // Process the request
        return { success: true, data: request };
    }

    protected async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        // Validate request structure
        if (!request || typeof request !== 'object') {
            return { isValid: false, error: 'Invalid request format' };
        }
        return { isValid: true };
    }

    protected calculateConfidence(result: any): number {
        // Calculate confidence score based on result
        return result && result.success ? 0.95 : 0.5;
    }
}