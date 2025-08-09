// @ts-nocheck
/**
 * Retry Manager Agent
 * 
 * Responsible for:
 * - Managing retry logic for failed operations
 * - Implementing various backoff strategies
 * - Tracking retry attempts and success rates
 * - Preventing retry storms
 */

import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
import { IAgentCapability, IAgentMessage, IExecutionContext, IExecutionResult, AgentLayer, AgentStatus } from '../../core/types';
import { MessagePriority } from '../../core/types';
import {
    RetryStrategy,
    IRetryConfig,
    IRetryAttempt,
    IRetryContext,
    RecoveryMessageType,
    IRetryOperationMessage,
    ErrorCategory,
    IErrorDetails
} from './types';
import { v4 as uuidv4 } from 'uuid';

interface IRetryStats {
    totalRetries: number;
    successfulRetries: number;
    failedRetries: number;
    exhaustedRetries: number;
    averageAttempts: number;
    byStrategy: Record<RetryStrategy, number>;
}

interface IRetryOperation {
    id: string;
    operation: () => Promise<any>;
    config: IRetryConfig;
    context: IRetryContext;
    resolve: (value: any) => void;
    reject: (error: any) => void;
    timeoutId?: NodeJS.Timeout;
}

export class RetryManagerAgent extends BaseAgent {
    // Active retry operations
    private activeOperations: Map<string, IRetryOperation> = new Map();

    // Retry history
    private retryHistory: Map<string, IRetryContext> = new Map();
    private maxHistorySize = 1000;

    // Default retry configurations
    private defaultConfigs: Map<string, IRetryConfig> = new Map();

    // Statistics
    private stats: IRetryStats = {
        totalRetries: 0,
        successfulRetries: 0,
        failedRetries: 0,
        exhaustedRetries: 0,
        averageAttempts: 0,
        byStrategy: {
            [RetryStrategy.FIXED_DELAY]: 0,
            [RetryStrategy.EXPONENTIAL_BACKOFF]: 0,
            [RetryStrategy.LINEAR_BACKOFF]: 0,
            [RetryStrategy.RANDOM_JITTER]: 0,
            [RetryStrategy.FIBONACCI_BACKOFF]: 0
        }
    };

    // Fibonacci sequence cache
    private fibonacciCache: number[] = [0, 1];

    // Configuration
    private config = {
        maxConcurrentRetries: 100,
        defaultMaxAttempts: 3,
        defaultInitialDelay: 1000,
        defaultMaxDelay: 60000,
        enableJitter: true,
        jitterFactor: 0.1
    };

    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'retry-manager-agent',
            'RetryManagerAgent',
            // @ts-ignore - TODO: Fix missing import

            AgentType.RECOVERY_AGENT,
            // @ts-ignore - TODO: Fix missing import

            AgentCategory.RECOVERY,
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.RECOVERY,
            [
                {
                    name: 'retry_operation',
                    description: 'Retry a failed operation with specified strategy',
                    version: '1.0.0',
                    inputSchema: {
                        operation: 'function',
                        config: 'IRetryConfig',
                        context: 'any'
                    },
                    outputSchema: {
                        success: 'boolean',
                        result: 'any',
                        attempts: 'number'
                    }
                },
                {
                    name: 'cancel_retry',
                    description: 'Cancel an active retry operation',
                    version: '1.0.0',
                    inputSchema: {
                        operationId: 'string'
                    },
                    outputSchema: {
                        success: 'boolean'
                    }
                },
                {
                    name: 'get_retry_status',
                    description: 'Get status of retry operations',
                    version: '1.0.0',
                    outputSchema: {
                        active: 'number',
                        stats: 'IRetryStats',
                        recentRetries: 'IRetryContext[]'
                    }
                }
            ]
        );

        super(config);

        // Initialize default configurations
        // @ts-ignore - TODO: Fix property access

        this.initializeDefaultConfigs();
    }
    protected async onInitialize(): Promise<void> {
        this.log('info', 'Retry Manager Agent initializing...');

        // Start metrics reporter
        setInterval(() => this.reportMetrics(), 60000); // Every minute

        // Start cleanup task
        setInterval(() => this.cleanupHistory(), 300000); // Every 5 minutes

        this.log('info', 'Retry Manager Agent initialized');
    }

    protected async onExecute(context: IExecutionContext, ...args: any[]): Promise<any> {
        return {
            activeOperations: this.activeOperations.size,
            stats: this.stats,
            defaultConfigs: Array.from(this.defaultConfigs.entries()).map(([name, config]) => ({
                name,
                config
            })),
            config: this.config
        };
    }

    protected async onMessage(message: IAgentMessage): Promise<void> {
        switch (message.type) {
            case RecoveryMessageType.RETRY_OPERATION:
                await this.handleRetryOperation(message as IRetryOperationMessage);
                break;

            case RecoveryMessageType.RETRY_EXHAUSTED:
                await this.handleRetryExhausted(message);
                break;

            default:
                this.log('warn', `Unhandled message type: ${message.type}`);
        }
    }

    /**
     * Handle retry operation request
     */
    private async handleRetryOperation(message: IRetryOperationMessage): Promise<void> {
        const { operation, config, context } = message.payload.data;

        // Check concurrent retry limit
        if (this.activeOperations.size >= this.config.maxConcurrentRetries) {
            await this.sendMessage(
                message.from,
                RecoveryMessageType.RETRY_FAILED,
                {
                    error: 'Maximum concurrent retries reached',
                    config
                },
                MessagePriority.HIGH
            );
            return;
        }

        // Create retry context
        const retryContext: IRetryContext = {
            id: uuidv4(),
            operation: message.from,
            config: this.mergeWithDefaultConfig(config, context?.error),
            attempts: [],
            startedAt: new Date(),
            status: 'active'
        };

        // Create operation wrapper
        const retryOperation = new Promise<any>((resolve, reject) => {
            const op: IRetryOperation = {
                id: retryContext.id,
                operation,
                config: retryContext.config,
                context: retryContext,
                resolve,
                reject
            };

            this.activeOperations.set(retryContext.id, op);

            // Start retry process
            this.executeRetry(op);
        });

        // Handle completion
        try {
            const result = await retryOperation;

            await this.sendMessage(
                message.from,
                RecoveryMessageType.RETRY_SUCCEEDED,
                {
                    operationId: retryContext.id,
                    result,
                    attempts: retryContext.attempts.length
                },
                MessagePriority.NORMAL
            );
        } catch (error) {
            await this.sendMessage(
                message.from,
                RecoveryMessageType.RETRY_FAILED,
                {
                    operationId: retryContext.id,
                    error,
                    attempts: retryContext.attempts.length
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Merge with default configuration
     */
    private mergeWithDefaultConfig(config: IRetryConfig, error?: IErrorDetails): IRetryConfig {
        let defaultConfig = this.defaultConfigs.get('default')!;

        // Select appropriate default based on error category
        if (error?.category) {
            switch (error.category) {
                case ErrorCategory.NETWORK:
                case ErrorCategory.TIMEOUT:
                    defaultConfig = this.defaultConfigs.get('network')!;
                    break;
                case ErrorCategory.RATE_LIMIT:
                    defaultConfig = this.defaultConfigs.get('rate_limit')!;
                    break;
                case ErrorCategory.RESOURCE:
                    defaultConfig = this.defaultConfigs.get('resource')!;
                    break;
            }
        }

        return {
            ...defaultConfig,
            ...config,
            maxDelay: config.maxDelay || defaultConfig.maxDelay || this.config.defaultMaxDelay
        };
    }

    /**
     * Execute retry operation
     */
    private async executeRetry(operation: IRetryOperation): Promise<void> {
        const { config, context } = operation;
        let attemptNumber = 0;

        while (attemptNumber < config.maxAttempts) {
            attemptNumber++;
            const attempt: IRetryAttempt = {
                attemptNumber,
                delay: 0,
                timestamp: new Date()
            };

            // Calculate delay
            if (attemptNumber > 1) {
                attempt.delay = this.calculateDelay(attemptNumber - 1, config);
                await this.delay(attempt.delay);
            }

            try {
                // Send attempt notification
                await this.sendMessage(
                    'broadcast',
                    RecoveryMessageType.RETRY_ATTEMPT,
                    {
                        operationId: context.id,
                        attemptNumber,
                        maxAttempts: config.maxAttempts,
                        delay: attempt.delay
                    },
                    MessagePriority.LOW
                );

                // Execute operation
                const result = await operation.operation();

                // Success!
                attempt.result = result;
                context.attempts.push(attempt);
                context.status = 'succeeded';
                context.completedAt = new Date();

                this.updateStats(true, config.strategy, attemptNumber);
                this.activeOperations.delete(operation.id);
                this.addToHistory(context);

                operation.resolve(result);
                return;

            } catch (error: any) {
                attempt.error = this.createErrorDetails(error);
                context.attempts.push(attempt);

                // Check if error is retryable
                if (!this.isRetryableError(error, config)) {
                    context.status = 'failed';
                    context.completedAt = new Date();

                    this.updateStats(false, config.strategy, attemptNumber);
                    this.activeOperations.delete(operation.id);
                    this.addToHistory(context);

                    operation.reject(error);
                    return;
                }

                // Log retry attempt
                this.log('info', `Retry attempt ${attemptNumber}/${config.maxAttempts} failed`, {
                    operationId: context.id,
                    error: error.message,
                    nextDelay: attemptNumber < config.maxAttempts ?
                        this.calculateDelay(attemptNumber, config) : 0
                });
            }
        }

        // Retries exhausted
        context.status = 'failed';
        context.completedAt = new Date();

        this.stats.exhaustedRetries++;
        this.updateStats(false, config.strategy, attemptNumber);
        this.activeOperations.delete(operation.id);
        this.addToHistory(context);

        // Send exhausted notification
        await this.sendMessage(
            'broadcast',
            RecoveryMessageType.RETRY_EXHAUSTED,
            {
                operationId: context.id,
                attempts: context.attempts,
                config
            },
            MessagePriority.HIGH
        );

        operation.reject(new Error(`Retry exhausted after ${attemptNumber} attempts`));
    }

    /**
     * Calculate delay based on strategy
     */
    private calculateDelay(attemptNumber: number, config: IRetryConfig): number {
        let delay = config.initialDelay;

        switch (config.strategy) {
            case RetryStrategy.FIXED_DELAY:
                delay = config.initialDelay;
                break;

            case RetryStrategy.EXPONENTIAL_BACKOFF:
                delay = config.initialDelay * Math.pow(config.multiplier || 2, attemptNumber);
                break;

            case RetryStrategy.LINEAR_BACKOFF:
                delay = config.initialDelay * (attemptNumber + 1);
                break;

            case RetryStrategy.FIBONACCI_BACKOFF:
                delay = config.initialDelay * this.getFibonacci(attemptNumber + 1);
                break;

            case RetryStrategy.RANDOM_JITTER:
                delay = config.initialDelay;
                if (this.config.enableJitter) {
                    const jitter = delay * (config.jitterFactor || this.config.jitterFactor);
                    delay += (Math.random() * 2 - 1) * jitter;
                }
                break;
        }

        // Apply jitter to other strategies if enabled
        if (config.strategy !== RetryStrategy.RANDOM_JITTER && this.config.enableJitter) {
            const jitter = delay * this.config.jitterFactor;
            delay += (Math.random() * 2 - 1) * jitter;
        }

        // Cap at max delay
        return Math.min(delay, config.maxDelay || this.config.defaultMaxDelay);
    }

    /**
     * Get Fibonacci number (cached)
     */
    private getFibonacci(n: number): number {
        if (n < this.fibonacciCache.length) {
            return this.fibonacciCache[n];
        }

        for (let i = this.fibonacciCache.length; i <= n; i++) {
            this.fibonacciCache[i] = this.fibonacciCache[i - 1] + this.fibonacciCache[i - 2];
        }

        return this.fibonacciCache[n];
    }

    /**
     * Check if error is retryable
     */
    private isRetryableError(error: any, config: IRetryConfig): boolean {
        // Check non-retryable errors first
        if (config.nonRetryableErrors) {
            const errorCategory = this.getErrorCategory(error);
            if (errorCategory && config.nonRetryableErrors.includes(errorCategory)) {
                return false;
            }
        }

        // Check retryable errors
        if (config.retryableErrors) {
            const errorCategory = this.getErrorCategory(error);
            return errorCategory ? config.retryableErrors.includes(errorCategory) : false;
        }

        // Default: retry all errors
        return true;
    }

    /**
     * Get error category from error object
     */
    private getErrorCategory(error: any): ErrorCategory | null {
        if (error.category) {
            return error.category;
        }

        // Try to infer from error message/code
        const errorString = `${error.message || ''} ${error.code || ''}`.toLowerCase();

        if (errorString.includes('network') || errorString.includes('econnrefused')) {
            return ErrorCategory.NETWORK;
        }
        if (errorString.includes('timeout')) {
            return ErrorCategory.TIMEOUT;
        }
        if (errorString.includes('rate') || errorString.includes('429')) {
            return ErrorCategory.RATE_LIMIT;
        }
        if (errorString.includes('resource') || errorString.includes('404')) {
            return ErrorCategory.RESOURCE;
        }

        return null;
    }

    /**
     * Create error details from error object
     */
    private createErrorDetails(error: any): IErrorDetails {
        return {
            id: uuidv4(),
            timestamp: new Date(),
            severity: error.severity || 'medium',
            category: this.getErrorCategory(error) || ErrorCategory.UNKNOWN,
            message: error.message || 'Unknown error',
            code: error.code,
            stack: error.stack,
            source: {
                agent: this.context.config.id,
                operation: 'retry'
            }
        };
    }

    /**
     * Update statistics
     */
    private updateStats(success: boolean, strategy: RetryStrategy, attempts: number): void {
        this.stats.totalRetries++;
        this.stats.byStrategy[strategy]++;

        if (success) {
            this.stats.successfulRetries++;
        } else {
            this.stats.failedRetries++;
        }

        // Update average attempts
        const totalAttempts = this.stats.successfulRetries + this.stats.failedRetries;
        this.stats.averageAttempts =
            (this.stats.averageAttempts * (totalAttempts - 1) + attempts) / totalAttempts;
    }

    /**
     * Add to history
     */
    private addToHistory(context: IRetryContext): void {
        this.retryHistory.set(context.id, context);

        // Limit history size
        if (this.retryHistory.size > this.maxHistorySize) {
            const oldestKey = this.retryHistory.keys().next().value;
            this.retryHistory.delete(oldestKey);
        }
    }

    /**
     * Delay helper
     */
    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Handle retry exhausted
     */
    private async handleRetryExhausted(message: IAgentMessage): Promise<void> {
        const { operationId } = message.payload;

        // Cancel if still active
        const operation = this.activeOperations.get(operationId);
        if (operation) {
            if (operation.timeoutId) {
                clearTimeout(operation.timeoutId);
            }
            this.activeOperations.delete(operationId);
            operation.reject(new Error('Retry cancelled due to exhaustion'));
        }
    }

    /**
     * Report metrics
     */
    private async reportMetrics(): Promise<void> {
        const successRate = this.stats.totalRetries > 0
            ? (this.stats.successfulRetries / this.stats.totalRetries) * 100
            : 100;

        await this.sendMessage(
            'broadcast',
            RecoveryMessageType.RECOVERY_METRICS,
            {
                retries: {
                    total: this.stats.totalRetries,
                    successful: this.stats.successfulRetries,
                    failed: this.stats.failedRetries,
                    averageAttempts: this.stats.averageAttempts
                },
                activeOperations: this.activeOperations.size,
                successRate,
                timestamp: new Date()
            },
            MessagePriority.LOW
        );
    }

    /**
     * Cleanup old history entries
     */
    private cleanupHistory(): void {
        const cutoffTime = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24 hours

        for (const [id, context] of this.retryHistory) {
            if (context.completedAt && context.completedAt < cutoffTime) {
                this.retryHistory.delete(id);
            }
        }
    }

    protected async onShutdown(): Promise<void> {
        // Cancel all active operations
        for (const operation of this.activeOperations.values()) {
            if (operation.timeoutId) {
                clearTimeout(operation.timeoutId);
            }
            operation.reject(new Error('Retry manager shutting down'));
        }

        this.activeOperations.clear();

        this.log('info', 'Retry Manager Agent shut down', {
            stats: this.stats
        });
    }

    protected async onHealthCheck(): Promise<any> {
        const successRate = this.stats.totalRetries > 0
            ? (this.stats.successfulRetries / this.stats.totalRetries) * 100
            : 100;

        return {
            activeOperations: this.activeOperations.size,
            historySize: this.retryHistory.size,
            stats: this.stats,
            successRate: successRate.toFixed(2) + '%',
            exhaustionRate: this.stats.totalRetries > 0
                ? ((this.stats.exhaustedRetries / this.stats.totalRetries) * 100).toFixed(2) + '%'
                : '0%'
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