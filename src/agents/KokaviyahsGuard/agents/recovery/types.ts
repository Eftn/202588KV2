/**
 * Recovery & Resilience Layer Types
 * 
 * This layer handles:
 * - Error handling and recovery
 * - Retry logic and backoff strategies
 * - Fallback mechanisms
 * - State recovery after failures
 */

import { IAgentMessage, MessagePriority } from '../../core/types';
import { RecoveryMessageType } from '../../core/MessageTypes';
export { RecoveryMessageType } from '../../core/MessageTypes';

/**
 * Error severity levels
 */
export enum ErrorSeverity {
    LOW = 'low',
    MEDIUM = 'medium',
    HIGH = 'high',
    CRITICAL = 'critical',
    FATAL = 'fatal'
}

/**
 * Error categories
 */
export enum ErrorCategory {
    NETWORK = 'network',
    VALIDATION = 'validation',
    AUTHENTICATION = 'authentication',
    AUTHORIZATION = 'authorization',
    RESOURCE = 'resource',
    TIMEOUT = 'timeout',
    RATE_LIMIT = 'rate_limit',
    SYSTEM = 'system',
    BUSINESS_LOGIC = 'business_logic',
    UNKNOWN = 'unknown'
}

/**
 * Recovery strategy types
 */
export enum RecoveryStrategy {
    RETRY = 'retry',
    FALLBACK = 'fallback',
    CIRCUIT_BREAK = 'circuit_break',
    COMPENSATE = 'compensate',
    IGNORE = 'ignore',
    ESCALATE = 'escalate'
}

/**
 * Retry strategies
 */
export enum RetryStrategy {
    FIXED_DELAY = 'fixed_delay',
    EXPONENTIAL_BACKOFF = 'exponential_backoff',
    LINEAR_BACKOFF = 'linear_backoff',
    RANDOM_JITTER = 'random_jitter',
    FIBONACCI_BACKOFF = 'fibonacci_backoff'
}

/**
 * Circuit breaker states
 */
export enum CircuitBreakerState {
    CLOSED = 'closed',
    OPEN = 'open',
    HALF_OPEN = 'half_open'
}

/**
 * Error details
 */
export interface IErrorDetails {
    id: string;
    timestamp: Date;
    severity: ErrorSeverity;
    category: ErrorCategory;
    code?: string;
    message: string;
    stack?: string;
    source: {
        agent: string;
        operation?: string;
        context?: any;
    };
    metadata?: Record<string, any>;
}

/**
 * Error handling policy
 */
export interface IErrorHandlingPolicy {
    id: string;
    name: string;
    conditions: IErrorCondition[];
    actions: IErrorAction[];
    priority: number;
    enabled: boolean;
}

/**
 * Error condition
 */
export interface IErrorCondition {
    type: 'severity' | 'category' | 'code' | 'message' | 'source' | 'custom';
    operator: 'equals' | 'contains' | 'matches' | 'greater_than' | 'less_than';
    value: any;
}

/**
 * Error action
 */
export interface IErrorAction {
    type: RecoveryStrategy;
    config: any;
    order: number;
}

/**
 * Retry configuration
 */
export interface IRetryConfig {
    strategy: RetryStrategy;
    maxAttempts: number;
    initialDelay: number; // milliseconds
    maxDelay?: number;
    multiplier?: number;
    jitterFactor?: number;
    retryableErrors?: ErrorCategory[];
    nonRetryableErrors?: ErrorCategory[];
}

/**
 * Retry attempt
 */
export interface IRetryAttempt {
    attemptNumber: number;
    delay: number;
    timestamp: Date;
    error?: IErrorDetails;
    result?: any;
}

/**
 * Retry context
 */
export interface IRetryContext {
    id: string;
    operation: string;
    config: IRetryConfig;
    attempts: IRetryAttempt[];
    startedAt: Date;
    completedAt?: Date;
    status: 'active' | 'succeeded' | 'failed' | 'cancelled';
}

/**
 * Fallback configuration
 */
export interface IFallbackConfig {
    id: string;
    name: string;
    trigger: IErrorCondition[];
    actions: IFallbackAction[];
    priority: number;
}

/**
 * Fallback action
 */
export interface IFallbackAction {
    type: 'default_value' | 'cached_value' | 'alternative_service' | 'degraded_mode' | 'custom';
    config: any;
    order: number;
}

/**
 * Circuit breaker configuration
 */
export interface ICircuitBreakerConfig {
    id: string;
    name: string;
    failureThreshold: number; // percentage
    successThreshold: number; // percentage
    timeout: number; // milliseconds
    volumeThreshold: number; // minimum requests
    windowSize: number; // milliseconds
}

/**
 * Circuit breaker
 */
export interface ICircuitBreaker {
    id: string;
    config: ICircuitBreakerConfig;
    state: CircuitBreakerState;
    failures: number;
    successes: number;
    lastFailureTime?: Date;
    lastSuccessTime?: Date;
    nextAttemptTime?: Date;
}

/**
 * State snapshot
 */
export interface IStateSnapshot {
    id: string;
    agentId: string;
    timestamp: Date;
    state: any;
    metadata: {
        version: number;
        checksum?: string;
        compressed?: boolean;
        encrypted?: boolean;
    };
}

/**
 * Recovery point
 */
export interface IRecoveryPoint {
    id: string;
    name: string;
    description?: string;
    timestamp: Date;
    snapshots: IStateSnapshot[];
    metadata?: Record<string, any>;
}

/**
 * Recovery plan
 */
export interface IRecoveryPlan {
    id: string;
    name: string;
    trigger: 'manual' | 'automatic';
    conditions?: IErrorCondition[];
    steps: IRecoveryStep[];
    timeout?: number;
}

/**
 * Recovery step
 */
export interface IRecoveryStep {
    id: string;
    type: 'restore_state' | 'restart_agent' | 'clear_cache' | 'reset_connections' | 'custom';
    target: string; // agent ID or resource
    config?: any;
    order: number;
    optional?: boolean;
}

// RecoveryMessageType is now imported from MessageTypes.ts

/**
 * Error occurred message
 */
export interface IErrorOccurredMessage extends IAgentMessage {
    type: RecoveryMessageType.ERROR_OCCURRED;
    data: {
        error: IErrorDetails;
        context?: any;
    };
}

/**
 * Retry operation message
 */
export interface IRetryOperationMessage extends IAgentMessage {
    type: RecoveryMessageType.RETRY_OPERATION;
    data: {
        operation: () => Promise<any>;
        config: IRetryConfig;
        context?: any;
    };
}

/**
 * Create snapshot message
 */
export interface ICreateSnapshotMessage extends IAgentMessage {
    type: RecoveryMessageType.CREATE_SNAPSHOT;
    data: {
        agentId: string;
        state: any;
        metadata?: any;
    };
}

/**
 * Recovery metrics
 */
export interface IRecoveryMetrics {
    timestamp: Date;
    errors: {
        total: number;
        bySeverity: Record<ErrorSeverity, number>;
        byCategory: Record<ErrorCategory, number>;
        handled: number;
        unhandled: number;
    };
    retries: {
        total: number;
        successful: number;
        failed: number;
        averageAttempts: number;
    };
    fallbacks: {
        triggered: number;
        successful: number;
        failed: number;
    };
    circuitBreakers: {
        total: number;
        open: number;
        halfOpen: number;
        closed: number;
    };
    recovery: {
        snapshotsTaken: number;
        statesRestored: number;
        recoveryTime: number; // average milliseconds
    };
}

/**
 * Resilience configuration
 */
export interface IResilienceConfig {
    errorHandling: {
        captureStackTraces: boolean;
        logErrors: boolean;
        notifyOnCritical: boolean;
    };
    retry: {
        defaultStrategy: RetryStrategy;
        defaultMaxAttempts: number;
        defaultInitialDelay: number;
    };
    circuitBreaker: {
        enabled: boolean;
        defaultFailureThreshold: number;
        defaultTimeout: number;
    };
    stateRecovery: {
        autoSnapshot: boolean;
        snapshotInterval: number; // milliseconds
        maxSnapshots: number;
        compressionEnabled: boolean;
    };
}