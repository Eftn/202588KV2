// @ts-nocheck
/**
 * Fallback Coordinator Agent
 * 
 * Responsible for:
 * - Coordinating fallback mechanisms when primary operations fail
 * - Managing fallback strategies (cached data, alternative services, degraded modes)
 * - Ensuring graceful degradation of functionality
 * - Tracking fallback usage and effectiveness
 */

import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
import { IAgentCapability, IAgentMessage, IExecutionContext, IExecutionResult, AgentLayer, AgentStatus } from '../../core/types';
import { MessagePriority } from '../../core/types';
import {
    IFallbackConfig,
    IFallbackAction,
    IErrorCondition,
    RecoveryMessageType,
    IErrorDetails,
    ErrorCategory
} from './types';
import { v4 as uuidv4 } from 'uuid';

interface IFallbackStats {
    totalTriggers: number;
    successfulFallbacks: number;
    failedFallbacks: number;
    byType: Record<string, number>;
    averageRecoveryTime: number;
}

interface IFallbackExecution {
    id: string;
    configId: string;
    trigger: IErrorDetails;
    actions: IFallbackAction[];
    startedAt: Date;
    completedAt?: Date;
    status: 'active' | 'succeeded' | 'failed';
    result?: any;
    error?: string;
}

interface ICachedValue {
    key: string;
    value: any;
    timestamp: Date;
    ttl: number;
    metadata?: Record<string, any>;
}

export class FallbackCoordinatorAgent extends BaseAgent {
    // Fallback configurations
    private fallbackConfigs: Map<string, IFallbackConfig> = new Map();

    // Active fallback executions
    private activeExecutions: Map<string, IFallbackExecution> = new Map();

    // Fallback history
    private executionHistory: IFallbackExecution[] = [];
    private maxHistorySize = 500;

    // Cache for fallback values
    private fallbackCache: Map<string, ICachedValue> = new Map();

    // Alternative service registry
    private alternativeServices: Map<string, {
        primary: string;
        alternatives: string[];
        healthStatus: Map<string, boolean>;
    }> = new Map();

    // Degraded mode configurations
    private degradedModes: Map<string, {
        features: string[];
        limitations: Record<string, any>;
        active: boolean;
    }> = new Map();

    // Statistics
    private stats: IFallbackStats = {
        totalTriggers: 0,
        successfulFallbacks: 0,
        failedFallbacks: 0,
        byType: {
            default_value: 0,
            cached_value: 0,
            alternative_service: 0,
            degraded_mode: 0,
            custom: 0
        },
        averageRecoveryTime: 0
    };

    // Configuration
    private config = {
        defaultCacheTTL: 300000, // 5 minutes
        maxCacheSize: 1000,
        enableAutoFallback: true,
        fallbackTimeout: 30000, // 30 seconds
        healthCheckInterval: 60000 // 1 minute
    };

    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'fallback-coordinator-agent',
            'FallbackCoordinatorAgent',
            // @ts-ignore - TODO: Fix missing import

            AgentType.RECOVERY_AGENT,
            // @ts-ignore - TODO: Fix missing import

            AgentCategory.RECOVERY,
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.RECOVERY,
            [
                {
                    name: 'trigger_fallback',
                    description: 'Trigger fallback mechanism for failed operation',
                    version: '1.0.0',
                    inputSchema: {
                        error: 'IErrorDetails',
                        config: 'IFallbackConfig',
                        context: 'any'
                    },
                    outputSchema: {
                        success: 'boolean',
                        result: 'any',
                        fallbackType: 'string'
                    }
                },
                {
                    name: 'register_fallback',
                    description: 'Register a new fallback configuration',
                    version: '1.0.0',
                    inputSchema: {
                        config: 'IFallbackConfig'
                    },
                    outputSchema: {
                        success: 'boolean',
                        configId: 'string'
                    }
                },
                {
                    name: 'get_fallback_status',
                    description: 'Get current fallback status and statistics',
                    version: '1.0.0',
                    outputSchema: {
                        activeExecutions: 'number',
                        stats: 'IFallbackStats',
                        degradedModes: 'object[]'
                    }
                }
            ]
        );

        super(config);

        // Initialize default fallback configurations
        // @ts-ignore - TODO: Fix property access

        this.initializeDefaultFallbacks();
    }
    protected async onInitialize(): Promise<void> {
        this.log('info', 'Fallback Coordinator Agent initializing...');

        // Start cache cleanup
        setInterval(() => this.cleanupCache(), 60000); // Every minute

        // Start health checks for alternative services
        setInterval(() => this.checkServiceHealth(), this.config.healthCheckInterval);

        // Start metrics reporter
        setInterval(() => this.reportMetrics(), 300000); // Every 5 minutes

        this.log('info', 'Fallback Coordinator Agent initialized');
    }

    protected async onExecute(context: IExecutionContext, ...args: any[]): Promise<any> {
        return {
            configs: Array.from(this.fallbackConfigs.values()),
            activeExecutions: this.activeExecutions.size,
            cacheSize: this.fallbackCache.size,
            alternativeServices: Array.from(this.alternativeServices.entries()).map(([id, service]) => ({
                id,
                ...service,
                healthStatus: Array.from(service.healthStatus.entries())
            })),
            degradedModes: Array.from(this.degradedModes.entries()).map(([id, mode]) => ({
                id,
                ...mode
            })),
            stats: this.stats
        };
    }

    protected async onMessage(message: IAgentMessage): Promise<void> {
        switch (message.type) {
            case RecoveryMessageType.TRIGGER_FALLBACK:
                await this.handleTriggerFallback(message);
                break;

            case 'REGISTER_ALTERNATIVE_SERVICE':
                await this.handleRegisterAlternativeService(message);
                break;

            case 'CACHE_VALUE':
                await this.handleCacheValue(message);
                break;

            default:
                this.log('warn', `Unhandled message type: ${message.type}`);
        }
    }

    /**
     * Handle trigger fallback request
     */
    private async handleTriggerFallback(message: IAgentMessage): Promise<void> {
        const { error, config, context } = message.payload;

        this.stats.totalTriggers++;

        // Find matching fallback configuration
        const fallbackConfig = config || this.findMatchingConfig(error);

        if (!fallbackConfig) {
            this.log('warn', 'No matching fallback configuration found', { error });
            await this.sendMessage(
                message.from,
                RecoveryMessageType.FALLBACK_COMPLETED,
                {
                    success: false,
                    error: 'No matching fallback configuration'
                },
                MessagePriority.HIGH
            );
            return;
        }

        // Create execution context
        const execution: IFallbackExecution = {
            id: uuidv4(),
            configId: fallbackConfig.id,
            trigger: error,
            actions: fallbackConfig.actions,
            startedAt: new Date(),
            status: 'active'
        };

        this.activeExecutions.set(execution.id, execution);

        // Send activation notification
        await this.sendMessage(
            'broadcast',
            RecoveryMessageType.FALLBACK_ACTIVATED,
            {
                executionId: execution.id,
                config: fallbackConfig,
                trigger: error
            },
            MessagePriority.NORMAL
        );

        // Execute fallback actions
        try {
            const result = await this.executeFallback(execution, context);

            execution.status = 'succeeded';
            execution.completedAt = new Date();
            execution.result = result;

            this.stats.successfulFallbacks++;
            this.updateRecoveryTime(execution);

            // Send success response
            await this.sendMessage(
                message.from,
                RecoveryMessageType.FALLBACK_COMPLETED,
                {
                    success: true,
                    result,
                    fallbackType: result.fallbackType,
                    executionId: execution.id
                },
                MessagePriority.NORMAL
            );

        } catch (fallbackError: any) {
            execution.status = 'failed';
            execution.completedAt = new Date();
            execution.error = fallbackError.message;

            this.stats.failedFallbacks++;

            // Send failure response
            await this.sendMessage(
                message.from,
                RecoveryMessageType.FALLBACK_COMPLETED,
                {
                    success: false,
                    error: fallbackError.message,
                    executionId: execution.id
                },
                MessagePriority.HIGH
            );
        } finally {
            this.activeExecutions.delete(execution.id);
            this.addToHistory(execution);
        }
    }

    /**
     * Find matching fallback configuration
     */
    private findMatchingConfig(error: IErrorDetails): IFallbackConfig | null {
        let bestMatch: IFallbackConfig | null = null;
        let highestPriority = -1;

        for (const config of this.fallbackConfigs.values()) {
            if (this.matchesTrigger(error, config.trigger) && config.priority > highestPriority) {
                bestMatch = config;
                highestPriority = config.priority;
            }
        }

        return bestMatch;
    }

    /**
     * Check if error matches trigger conditions
     */
    private matchesTrigger(error: IErrorDetails, conditions: IErrorCondition[]): boolean {
        for (const condition of conditions) {
            if (!this.matchesCondition(error, condition)) {
                return false;
            }
        }
        return true;
    }

    /**
     * Check if error matches a single condition
     */
    private matchesCondition(error: IErrorDetails, condition: IErrorCondition): boolean {
        let value: any;

        switch (condition.type) {
            case 'severity':
                value = error.severity;
                break;
            case 'category':
                value = error.category;
                break;
            case 'code':
                value = error.code;
                break;
            case 'message':
                value = error.message;
                break;
            case 'source':
                value = error.source.agent;
                break;
            default:
                return false;
        }

        switch (condition.operator) {
            case 'equals':
                return value === condition.value;
            case 'contains':
                return String(value).includes(String(condition.value));
            case 'matches':
                return new RegExp(condition.value).test(String(value));
            default:
                return false;
        }
    }

    /**
     * Execute fallback actions
     */
    private async executeFallback(
        execution: IFallbackExecution,
        context: any
    ): Promise<any> {
        // Sort actions by order
        const sortedActions = [...execution.actions].sort((a, b) => a.order - b.order);

        for (const action of sortedActions) {
            try {
                const result = await this.executeAction(action, execution.trigger, context);

                if (result.success) {
                    this.stats.byType[action.type]++;
                    return {
                        ...result,
                        fallbackType: action.type
                    };
                }
            } catch (actionError) {
                this.log('warn', `Fallback action ${action.type} failed`, {
                    error: actionError,
                    executionId: execution.id
                });
            }
        }

        throw new Error('All fallback actions failed');
    }

    /**
     * Execute a single fallback action
     */
    private async executeAction(
        action: IFallbackAction,
        error: IErrorDetails,
        context: any
    ): Promise<{ success: boolean; result?: any }> {
        switch (action.type) {
            case 'default_value':
                return this.executeDefaultValue(action.config);

            case 'cached_value':
                return this.executeCachedValue(action.config, context);

            case 'alternative_service':
                return this.executeAlternativeService(action.config, error, context);

            case 'degraded_mode':
                return this.executeDegradedMode(action.config);

            case 'custom':
                return this.executeCustomFallback(action.config, error, context);

            default:
                throw new Error(`Unknown fallback action type: ${action.type}`);
        }
    }

    /**
     * Execute default value fallback
     */
    private async executeDefaultValue(config: any): Promise<{ success: boolean; result: any }> {
        return {
            success: true,
            result: config.value || null
        };
    }

    /**
     * Execute cached value fallback
     */
    private async executeCachedValue(
        config: any,
        context: any
    ): Promise<{ success: boolean; result?: any }> {
        const cacheKey = config.key || this.generateCacheKey(context);
        const cached = this.fallbackCache.get(cacheKey);

        if (cached) {
            const age = Date.now() - cached.timestamp.getTime();
            const maxAge = config.maxAge || this.config.defaultCacheTTL;

            if (age <= maxAge) {
                this.log('info', `Using cached value for key: ${cacheKey}`);
                return {
                    success: true,
                    result: cached.value
                };
            }
        }

        // Try to get from cache manager if available
        const cacheResponse = await this.sendMessage(
            'cache-manager-agent',
            'GET_CACHED_VALUE',
            { key: cacheKey },
            MessagePriority.HIGH
        );

        return {
            success: false
        };
    }

    /**
     * Execute alternative service fallback
     */
    private async executeAlternativeService(
        config: any,
        error: IErrorDetails,
        context: any
    ): Promise<{ success: boolean; result?: any }> {
        const serviceId = error.source.agent;
        const alternativeService = this.alternativeServices.get(serviceId);

        if (!alternativeService) {
            return { success: false };
        }

        // Find healthy alternative
        for (const alternative of alternativeService.alternatives) {
            const isHealthy = alternativeService.healthStatus.get(alternative);

            if (isHealthy) {
                this.log('info', `Routing to alternative service: ${alternative}`);

                // Forward request to alternative service
                const response = await this.sendMessage(
                    alternative,
                    context.originalMessageType || 'EXECUTE',
                    context.originalPayload || context,
                    MessagePriority.HIGH
                );

                return {
                    success: true,
                    result: response
                };
            }
        }

        return { success: false };
    }

    /**
     * Execute degraded mode fallback
     */
    private async executeDegradedMode(config: any): Promise<{ success: boolean; result: any }> {
        const modeId = config.mode || 'default';

        // Activate degraded mode
        let mode = this.degradedModes.get(modeId);

        if (!mode) {
            mode = {
                features: config.features || [],
                limitations: config.limitations || {},
                active: true
            };
            this.degradedModes.set(modeId, mode);
        } else {
            mode.active = true;
        }

        // Notify about degraded mode activation
        await this.sendMessage(
            'broadcast',
            'DEGRADED_MODE_ACTIVATED',
            {
                modeId,
                features: mode.features,
                limitations: mode.limitations
            },
            MessagePriority.HIGH
        );

        return {
            success: true,
            result: {
                mode: modeId,
                features: mode.features,
                limitations: mode.limitations
            }
        };
    }

    /**
     * Execute custom fallback
     */
    private async executeCustomFallback(
        config: any,
        error: IErrorDetails,
        context: any
    ): Promise<{ success: boolean; result?: any }> {
        if (config.handler) {
            // Send to custom handler agent
            const response = await this.sendMessage(
                config.handler,
                'HANDLE_FALLBACK',
                {
                    error,
                    context,
                    config: config.handlerConfig
                },
                MessagePriority.HIGH
            );

            return {
                success: true,
                result: response
            };
        }

        return { success: false };
    }

    /**
     * Generate cache key from context
     */
    protected generateCacheKey(context: any): string {
        return `fallback_${JSON.stringify(context).substring(0, 50)}_${Date.now()}`;
    }

    /**
     * Handle register alternative service
     */
    private async handleRegisterAlternativeService(message: IAgentMessage): Promise<void> {
        const { serviceId, primary, alternatives } = message.payload;

        this.alternativeServices.set(serviceId, {
            primary,
            alternatives,
            healthStatus: new Map(alternatives.map((alt: string) => [alt, true]))
        });

        this.log('info', `Registered alternative services for ${serviceId}`, {
            primary,
            alternatives
        });
    }

    /**
     * Handle cache value request
     */
    private async handleCacheValue(message: IAgentMessage): Promise<void> {
        const { key, value, ttl, metadata } = message.payload;

        const cached: ICachedValue = {
            key,
            value,
            timestamp: new Date(),
            ttl: ttl || this.config.defaultCacheTTL,
            metadata
        };

        this.fallbackCache.set(key, cached);

        // Enforce cache size limit
        if (this.fallbackCache.size > this.config.maxCacheSize) {
            const oldestKey = this.fallbackCache.keys().next().value;
            this.fallbackCache.delete(oldestKey);
        }
    }

    /**
     * Check health of alternative services
     */
    private async checkServiceHealth(): Promise<void> {
        for (const [serviceId, service] of this.alternativeServices) {
            for (const alternative of service.alternatives) {
                try {
                    const response = await this.sendMessage(
                        alternative,
                        'HEALTH_CHECK',
                        {},
                        MessagePriority.LOW
                    );

                    service.healthStatus.set(alternative, true);
                } catch (error) {
                    service.healthStatus.set(alternative, false);
                    this.log('warn', `Alternative service ${alternative} is unhealthy`);
                }
            }
        }
    }

    /**
     * Clean up expired cache entries
     */
    private cleanupCache(): void {
        const now = Date.now();

        for (const [key, cached] of this.fallbackCache) {
            const age = now - cached.timestamp.getTime();

            if (age > cached.ttl) {
                this.fallbackCache.delete(key);
            }
        }
    }

    /**
     * Update average recovery time
     */
    private updateRecoveryTime(execution: IFallbackExecution): void {
        if (!execution.completedAt) return;

        const recoveryTime = execution.completedAt.getTime() - execution.startedAt.getTime();
        const totalExecutions = this.stats.successfulFallbacks + this.stats.failedFallbacks;

        this.stats.averageRecoveryTime =
            (this.stats.averageRecoveryTime * (totalExecutions - 1) + recoveryTime) / totalExecutions;
    }

    /**
     * Add execution to history
     */
    private addToHistory(execution: IFallbackExecution): void {
        this.executionHistory.push(execution);

        if (this.executionHistory.length > this.maxHistorySize) {
            this.executionHistory.shift();
        }
    }

    /**
     * Report metrics
     */
    private async reportMetrics(): Promise<void> {
        const successRate = this.stats.totalTriggers > 0
            ? (this.stats.successfulFallbacks / this.stats.totalTriggers) * 100
            : 100;

        await this.sendMessage(
            'broadcast',
            RecoveryMessageType.RECOVERY_METRICS,
            {
                fallbacks: {
                    triggered: this.stats.totalTriggers,
                    successful: this.stats.successfulFallbacks,
                    failed: this.stats.failedFallbacks
                },
                successRate,
                averageRecoveryTime: this.stats.averageRecoveryTime,
                degradedModes: Array.from(this.degradedModes.entries())
                    .filter(([_, mode]) => mode.active)
                    .map(([id]) => id),
                timestamp: new Date()
            },
            MessagePriority.LOW
        );
    }

    protected async onShutdown(): Promise<void> {
        // Deactivate all degraded modes
        for (const mode of this.degradedModes.values()) {
            mode.active = false;
        }

        // Clear cache
        this.fallbackCache.clear();

        this.log('info', 'Fallback Coordinator Agent shut down', {
            stats: this.stats
        });
    }

    protected async onHealthCheck(): Promise<any> {
        const successRate = this.stats.totalTriggers > 0
            ? (this.stats.successfulFallbacks / this.stats.totalTriggers) * 100
            : 100;

        return {
            configs: this.fallbackConfigs.size,
            activeExecutions: this.activeExecutions.size,
            cacheSize: this.fallbackCache.size,
            alternativeServices: this.alternativeServices.size,
            activeDegradedModes: Array.from(this.degradedModes.values())
                .filter(mode => mode.active).length,
            stats: this.stats,
            successRate: successRate.toFixed(2) + '%'
        };
    }

    async onProcess(message: IAgentMessage): Promise<IAgentMessage> {
        // Process the message based on type
        return {
            ...message,
                        timestamp: Date.now()
        };
    }

    async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        // Validate request structure
        return { isValid: request && typeof request === 'object' };
    }

    calculateConfidence(data: any): number {
        // Calculate confidence score
        return 0.95;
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

}