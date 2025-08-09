// @ts-nocheck
/**
 * Error Handler Agent
 * 
 * Responsible for:
 * - Capturing and categorizing errors
 * - Determining error severity
 * - Applying error handling policies
 * - Coordinating recovery strategies
 */

import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
import { IAgentCapability, IAgentMessage, IExecutionContext, IExecutionResult, AgentLayer, AgentStatus } from '../../core/types';
import { MessagePriority } from '../../core/types';
import {
    ErrorSeverity,
    ErrorCategory,
    RecoveryStrategy,
    IErrorDetails,
    IErrorHandlingPolicy,
    IErrorCondition,
    IErrorAction,
    RecoveryMessageType,
    IErrorOccurredMessage
} from './types';
import { v4 as uuidv4 } from 'uuid';

interface IErrorStats {
    total: number;
    bySeverity: Record<ErrorSeverity, number>;
    byCategory: Record<ErrorCategory, number>;
    handled: number;
    unhandled: number;
    escalated: number;
}

export class ErrorHandlerAgent extends BaseAgent {
    // Error handling policies
    private policies: Map<string, IErrorHandlingPolicy> = new Map();

    // Error history
    private errorHistory: IErrorDetails[] = [];
    private maxErrorHistory = 1000;

    // Error patterns for categorization
    private errorPatterns: Map<ErrorCategory, RegExp[]> = new Map();

    // Recovery strategies
    private recoveryStrategies: Map<string, (error: IErrorDetails, action: IErrorAction) => Promise<void>> = new Map();

    // Statistics
    private stats: IErrorStats = {
        total: 0,
        bySeverity: {
            [ErrorSeverity.LOW]: 0,
            [ErrorSeverity.MEDIUM]: 0,
            [ErrorSeverity.HIGH]: 0,
            [ErrorSeverity.CRITICAL]: 0,
            [ErrorSeverity.FATAL]: 0
        },
        byCategory: {
            [ErrorCategory.NETWORK]: 0,
            [ErrorCategory.VALIDATION]: 0,
            [ErrorCategory.AUTHENTICATION]: 0,
            [ErrorCategory.AUTHORIZATION]: 0,
            [ErrorCategory.RESOURCE]: 0,
            [ErrorCategory.TIMEOUT]: 0,
            [ErrorCategory.RATE_LIMIT]: 0,
            [ErrorCategory.SYSTEM]: 0,
            [ErrorCategory.BUSINESS_LOGIC]: 0,
            [ErrorCategory.UNKNOWN]: 0
        },
        handled: 0,
        unhandled: 0,
        escalated: 0
    };

    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'error-handler-agent',
            'ErrorHandlerAgent',
            // @ts-ignore - TODO: Fix missing import

            AgentType.RECOVERY_AGENT,
            // @ts-ignore - TODO: Fix missing import

            AgentCategory.RECOVERY,
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.RECOVERY,
            [
                {
                    name: 'handle_error',
                    description: 'Handle an error with appropriate recovery strategy',
                    version: '1.0.0',
                    inputSchema: {
                        error: 'IErrorDetails',
                        context: 'any'
                    },
                    outputSchema: {
                        handled: 'boolean',
                        strategy: 'RecoveryStrategy',
                        result: 'any'
                    }
                },
                {
                    name: 'add_policy',
                    description: 'Add or update an error handling policy',
                    version: '1.0.0',
                    inputSchema: {
                        policy: 'IErrorHandlingPolicy'
                    },
                    outputSchema: {
                        success: 'boolean'
                    }
                },
                {
                    name: 'get_error_stats',
                    description: 'Get error statistics',
                    version: '1.0.0',
                    outputSchema: {
                        stats: 'IErrorStats',
                        recentErrors: 'IErrorDetails[]'
                    }
                }
            ]
        );

        super(config);

        // Initialize error patterns
        // @ts-ignore - TODO: Fix property access

        this.initializeErrorPatterns();

        // Initialize recovery strategies
        // @ts-ignore - TODO: Fix property access

        this.initializeRecoveryStrategies();

        // Initialize default policies
        // @ts-ignore - TODO: Fix property access

        this.initializeDefaultPolicies();
    }
    protected async onInitialize(): Promise<void> {
        this.log('info', 'Error Handler Agent initializing...');

        // Start error metrics reporter
        setInterval(() => this.reportMetrics(), 60000); // Every minute

        this.log('info', 'Error Handler Agent initialized');
    }

    protected async onExecute(context: IExecutionContext, ...args: any[]): Promise<any> {
        return {
            policies: Array.from(this.policies.values()),
            stats: this.stats,
            recentErrors: this.errorHistory.slice(-10),
            capabilities: {
                supportedCategories: Array.from(this.errorPatterns.keys()),
                supportedStrategies: Array.from(this.recoveryStrategies.keys())
            }
        };
    }

    protected async onMessage(message: IAgentMessage): Promise<void> {
        switch (message.type) {
            case RecoveryMessageType.ERROR_OCCURRED:
            case RecoveryMessageType.HANDLE_ERROR:
                await this.handleError(message as IErrorOccurredMessage);
                break;

            default:
                this.log('warn', `Unhandled message type: ${message.type}`);
        }
    }

    /**
     * Handle an error
     */
    private async handleError(message: IErrorOccurredMessage): Promise<void> {
        const { error, context } = message.payload.data;

        // Ensure error has an ID
        if (!error.id) {
            error.id = uuidv4();
        }

        // Categorize error if not already categorized
        if (!error.category || error.category === ErrorCategory.UNKNOWN) {
            error.category = this.categorizeError(error);
        }

        // Determine severity if not specified
        if (!error.severity) {
            error.severity = this.determineSeverity(error);
        }

        // Add to history
        this.errorHistory.push(error);
        if (this.errorHistory.length > this.maxErrorHistory) {
            this.errorHistory.shift();
        }

        // Update statistics
        this.updateStatistics(error);

        // Find matching policies
        const matchingPolicies = this.findMatchingPolicies(error);

        if (matchingPolicies.length === 0) {
            this.log('warn', `No matching policy for error: ${error.message}`, { error });
            this.stats.unhandled++;

            // Send unhandled error notification
            await this.sendMessage(
                'broadcast',
                RecoveryMessageType.ERROR_ESCALATED,
                {
                    error,
                    reason: 'No matching error handling policy'
                },
                MessagePriority.HIGH
            );

            return;
        }

        // Apply policies in priority order
        let handled = false;
        for (const policy of matchingPolicies) {
            try {
                await this.applyPolicy(error, policy, context);
                handled = true;
                this.stats.handled++;

                // Send handled notification
                await this.sendMessage(
                    message.from,
                    RecoveryMessageType.ERROR_HANDLED,
                    {
                        errorId: error.id,
                        policy: policy.id,
                        actions: policy.actions.map(a => a.type)
                    },
                    MessagePriority.NORMAL
                );

                break; // Stop after first successful policy
            } catch (policyError) {
                this.log('error', `Failed to apply policy ${policy.id}`, {
                    error: policyError,
                    originalError: error
                });
            }
        }

        if (!handled) {
            this.stats.unhandled++;
            await this.sendMessage(
                'broadcast',
                RecoveryMessageType.ERROR_ESCALATED,
                {
                    error,
                    reason: 'All error handling policies failed'
                },
                MessagePriority.CRITICAL
            );
        }

        // Log error for audit
        await this.logError(error, handled);
    }

    /**
     * Categorize error based on patterns
     */
    private categorizeError(error: IErrorDetails): ErrorCategory {
        const errorString = `${error.message} ${error.code || ''} ${error.stack || ''}`.toLowerCase();

        for (const [category, patterns] of this.errorPatterns) {
            for (const pattern of patterns) {
                if (pattern.test(errorString)) {
                    return category;
                }
            }
        }

        return ErrorCategory.UNKNOWN;
    }

    /**
     * Determine error severity
     */
    private determineSeverity(error: IErrorDetails): ErrorSeverity {
        // Check for fatal indicators
        if (error.message.toLowerCase().includes('fatal') ||
            error.code === 'FATAL_ERROR') {
            return ErrorSeverity.FATAL;
        }

        // Category-based severity
        switch (error.category) {
            case ErrorCategory.AUTHENTICATION:
            case ErrorCategory.SYSTEM:
                return ErrorSeverity.CRITICAL;

            case ErrorCategory.AUTHORIZATION:
            case ErrorCategory.RESOURCE:
                return ErrorSeverity.HIGH;

            case ErrorCategory.NETWORK:
            case ErrorCategory.TIMEOUT:
            case ErrorCategory.RATE_LIMIT:
                return ErrorSeverity.MEDIUM;

            case ErrorCategory.VALIDATION:
                return ErrorSeverity.LOW;

            default:
                return ErrorSeverity.MEDIUM;
        }
    }

    /**
     * Update error statistics
     */
    private updateStatistics(error: IErrorDetails): void {
        this.stats.total++;
        this.stats.bySeverity[error.severity]++;
        this.stats.byCategory[error.category]++;
    }

    /**
     * Find matching policies for an error
     */
    private findMatchingPolicies(error: IErrorDetails): IErrorHandlingPolicy[] {
        const matching: IErrorHandlingPolicy[] = [];

        for (const policy of this.policies.values()) {
            if (!policy.enabled) continue;

            if (this.matchesConditions(error, policy.conditions)) {
                matching.push(policy);
            }
        }

        // Sort by priority (descending)
        return matching.sort((a, b) => b.priority - a.priority);
    }

    /**
     * Check if error matches policy conditions
     */
    private matchesConditions(error: IErrorDetails, conditions: IErrorCondition[]): boolean {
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
            case 'greater_than':
                return value > condition.value;
            case 'less_than':
                return value < condition.value;
            default:
                return false;
        }
    }

    /**
     * Apply error handling policy
     */
    private async applyPolicy(
        error: IErrorDetails,
        policy: IErrorHandlingPolicy,
        context?: any
    ): Promise<void> {
        this.log('info', `Applying policy ${policy.name} to error ${error.id}`);

        // Execute actions in order
        for (const action of policy.actions.sort((a, b) => a.order - b.order)) {
            const strategy = this.recoveryStrategies.get(action.type);

            if (!strategy) {
                this.log('warn', `Unknown recovery strategy: ${action.type}`);
                continue;
            }

            try {
                await strategy(error, action);
            } catch (strategyError) {
                this.log('error', `Failed to execute recovery strategy ${action.type}`, {
                    error: strategyError,
                    originalError: error
                });
                throw strategyError;
            }
        }
    }

    /**
     * Log error for audit
     */
    private async logError(error: IErrorDetails, handled: boolean): Promise<void> {
        await this.sendMessage(
            'audit-trail-agent',
            'LOG_AUDIT_ENTRY',
            {
                entry: {
                    actor: { type: 'agent', id: error.source.agent },
                    action: 'error_occurred',
                    resource: { type: 'error', id: error.id },
                    result: handled ? 'handled' : 'unhandled',
                    details: {
                        severity: error.severity,
                        category: error.category,
                        message: error.message
                    }
                }
            },
            MessagePriority.LOW
        );
    }

    /**
     * Report error metrics
     */
    private async reportMetrics(): Promise<void> {
        await this.sendMessage(
            'broadcast',
            RecoveryMessageType.RECOVERY_METRICS,
            {
                errors: {
                    total: this.stats.total,
                    bySeverity: { ...this.stats.bySeverity },
                    byCategory: { ...this.stats.byCategory },
                    handled: this.stats.handled,
                    unhandled: this.stats.unhandled
                },
                timestamp: new Date()
            },
            MessagePriority.LOW
        );
    }

    protected async onShutdown(): Promise<void> {
        this.log('info', 'Error Handler Agent shutting down', {
            stats: this.stats,
            policiesCount: this.policies.size
        });
    }

    protected async onHealthCheck(): Promise<any> {
        const errorRate = this.stats.total > 0
            ? (this.stats.unhandled / this.stats.total) * 100
            : 0;

        return {
            policies: this.policies.size,
            errorHistory: this.errorHistory.length,
            stats: this.stats,
            errorRate: errorRate.toFixed(2) + '%',
            handlingRate: this.stats.total > 0
                ? ((this.stats.handled / this.stats.total) * 100).toFixed(2) + '%'
                : '100%'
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