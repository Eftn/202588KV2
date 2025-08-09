/**
 * Core type definitions for the ClaimIQ Agent Framework
 * Based on the Agent Orchestration Infrastructure design
 */

import { ConfigContext } from '../../types/config';

/**
 * Agent lifecycle states
 */
export enum AgentState {
    CREATED = 'created',
    INITIALIZING = 'initializing',
    READY = 'ready',
    RUNNING = 'running',
    PAUSED = 'paused',
    STOPPING = 'stopping',
    STOPPED = 'stopped',
    ERROR = 'error',
    RECOVERING = 'recovering',
    FAILED = 'failed',
    SCALING = 'scaling',
    UPDATING = 'updating'
}

/**
 * Agent health status
 */
export enum HealthStatus {
    HEALTHY = 'healthy',
    DEGRADED = 'degraded',
    UNHEALTHY = 'unhealthy',
    UNKNOWN = 'unknown'
}

/**
 * Message priority levels
 */
export enum Priority {
    LOW = 0,
    NORMAL = 1,
    HIGH = 2,
    CRITICAL = 3
}

/**
 * Load balancing strategies
 */
export enum LoadBalancingStrategy {
    ROUND_ROBIN = 'round_robin',
    LEAST_CONNECTIONS = 'least_connections',
    WEIGHTED = 'weighted',
    RANDOM = 'random',
    CONSISTENT_HASH = 'consistent_hash'
}

/**
 * Circuit breaker states
 */
export enum CircuitState {
    CLOSED = 'closed',
    OPEN = 'open',
    HALF_OPEN = 'half_open'
}

/**
 * Retry backoff strategies
 */
export enum BackoffStrategy {
    FIXED = 'fixed',
    LINEAR = 'linear',
    EXPONENTIAL = 'exponential',
    FIBONACCI = 'fibonacci'
}

/**
 * Agent configuration interface
 */
export interface AgentConfig {
    id: string;
    name: string;
    type: string;
    version: string;
    enabled: boolean;
    parameters: Record<string, any>;
    resources: {
        cpu: string;
        memory: string;
        storage?: string;
    };
    scaling?: {
        minInstances: number;
        maxInstances: number;
        targetCPU?: number;
        targetMemory?: number;
    };
    metadata?: Record<string, any>;
}

/**
 * Agent definition for registry
 */
export interface AgentDefinition {
    id: string;
    name: string;
    type: string;
    version: string;
    capabilities: string[];
    requirements: {
        minCPU: string;
        minMemory: string;
        dependencies?: string[];
    };
    contract: AgentContract;
    metadata?: Record<string, any>;
}

/**
 * Agent instance information
 */
export interface AgentInstance {
    id: string;
    definitionId: string;
    instanceId: string;
    host: string;
    port: number;
    state: AgentState;
    healthStatus: HealthStatus;
    lastHeartbeat: Date;
    metrics: AgentMetrics;
    metadata?: Record<string, any>;
}

/**
 * Agent contract definition
 */
export interface AgentContract {
    name: string;
    version: string;
    inputs: InputSchema[];
    outputs: OutputSchema[];
    errors: ErrorDefinition[];
    sla: {
        maxResponseTime: number;
        availability: number;
        throughput: number;
    };
}

/**
 * Input schema definition
 */
export interface InputSchema {
    name: string;
    type: string;
    required: boolean;
    description?: string;
    validation?: any;
}

/**
 * Output schema definition
 */
export interface OutputSchema {
    name: string;
    type: string;
    description?: string;
}

/**
 * Error definition
 */
export interface ErrorDefinition {
    code: string;
    message: string;
    retryable: boolean;
}

/**
 * Agent metrics
 */
export interface AgentMetrics {
    cpuUsage: number;
    memoryUsage: number;
    requestsPerSecond: number;
    averageResponseTime: number;
    errorRate: number;
    activeConnections: number;
    queueLength: number;
    lastUpdated: Date;
}

/**
 * Agent command structure
 */
export interface AgentCommand {
    commandId: string;
    agentId: string;
    commandType: string;
    payload: any;
    timestamp: Date;
    metadata?: Record<string, string>;
    priority: Priority;
    timeout?: number;
}

/**
 * Agent event structure
 */
export interface AgentEvent {
    eventId: string;
    agentId: string;
    eventType: string;
    data: any;
    timestamp: Date;
    status: EventStatus;
    correlationId?: string;
    metadata?: Record<string, string>;
}

/**
 * Event status
 */
export enum EventStatus {
    STARTED = 'started',
    IN_PROGRESS = 'in_progress',
    COMPLETED = 'completed',
    FAILED = 'failed',
    CANCELLED = 'cancelled'
}

/**
 * Command result
 */
export interface CommandResult {
    commandId: string;
    success: boolean;
    result?: any;
    error?: Error;
    executionTime: number;
    metadata?: Record<string, string>;
}

/**
 * Execution request
 */
export interface ExecutionRequest {
    requestId: string;
    operation: string;
    parameters: any;
    context: Record<string, string>;
    timeout?: number;
}

/**
 * Execution response
 */
export interface ExecutionResponse {
    requestId: string;
    success: boolean;
    result?: any;
    errors?: Error[];
    executionTime: number;
    metadata?: Record<string, string>;
}

/**
 * Task submission
 */
export interface TaskSubmission {
    submissionId: string;
    taskId: string;
    status: TaskStatus;
    message?: string;
    estimatedCompletion?: Date;
}

/**
 * Task status
 */
export enum TaskStatus {
    QUEUED = 'queued',
    RUNNING = 'running',
    COMPLETED = 'completed',
    FAILED = 'failed',
    CANCELLED = 'cancelled'
}

/**
 * Workflow event
 */
export interface WorkflowEvent {
    workflowId: string;
    executionId: string;
    stepId: string;
    eventType: string;
    payload: any;
    timestamp: Date;
    context: Record<string, string>;
}

/**
 * Agent registration
 */
export interface AgentRegistration {
    agentId: string;
    instanceId: string;
    registeredAt: Date;
    expiresAt: Date;
    renewalToken: string;
}

/**
 * Service discovery criteria
 */
export interface AgentCriteria {
    type?: string;
    capabilities?: string[];
    minVersion?: string;
    healthStatus?: HealthStatus;
    tags?: string[];
}

/**
 * Resource allocation request
 */
export interface ResourceRequest {
    agentId: string;
    cpu: string;
    memory: string;
    storage?: string;
    duration?: number;
}

/**
 * Resource allocation response
 */
export interface ResourceAllocation {
    allocationId: string;
    agentId: string;
    allocated: {
        cpu: string;
        memory: string;
        storage?: string;
    };
    expiresAt?: Date;
}

/**
 * Circuit breaker configuration
 */
export interface CircuitBreakerConfig {
    failureThreshold: number;
    successThreshold: number;
    timeout: number;
    halfOpenRequests: number;
}

/**
 * Retry policy configuration
 */
export interface RetryPolicy {
    maxAttempts: number;
    backoffStrategy: BackoffStrategy;
    retryableErrors: string[];
    timeout: number;
    initialDelay?: number;
    maxDelay?: number;
}

/**
 * Message bus configuration
 */
export interface MessageBusConfig {
    brokers: string[];
    clientId: string;
    groupId?: string;
    topics: {
        commands: string;
        events: string;
        metrics: string;
        logs: string;
    };
    compression?: 'none' | 'gzip' | 'snappy' | 'lz4';
    retries?: number;
    requestTimeout?: number;
}

/**
 * gRPC service configuration
 */
export interface GrpcConfig {
    host: string;
    port: number;
    maxMessageSize?: number;
    keepAlive?: {
        time: number;
        timeout: number;
    };
    tls?: {
        enabled: boolean;
        certPath?: string;
        keyPath?: string;
        caPath?: string;
    };
}

/**
 * WebSocket configuration
 */
export interface WebSocketConfig {
    url: string;
    reconnect: boolean;
    reconnectInterval: number;
    maxReconnectAttempts: number;
    pingInterval?: number;
    pongTimeout?: number;
}

/**
 * Workflow definition
 */
export interface WorkflowDefinition {
    id: string;
    name: string;
    version: string;
    description?: string;
    inputs: WorkflowInput[];
    steps: WorkflowStep[];
    outputs?: WorkflowOutput[];
    timeout?: number;
    retryPolicy?: RetryPolicy;
}

/**
 * Workflow input
 */
export interface WorkflowInput {
    name: string;
    type: string;
    required: boolean;
    default?: any;
    description?: string;
}

/**
 * Workflow step
 */
export interface WorkflowStep {
    id: string;
    type: 'agent' | 'parallel' | 'switch' | 'loop';
    agent?: string;
    inputs?: Record<string, any>;
    outputs?: Record<string, string>;
    retry?: RetryPolicy;
    timeout?: number;
    condition?: string;
    branches?: WorkflowStep[];
    cases?: WorkflowCase[];
}

/**
 * Workflow case for switch steps
 */
export interface WorkflowCase {
    case: string;
    steps: WorkflowStep[];
}

/**
 * Workflow output
 */
export interface WorkflowOutput {
    name: string;
    type: string;
    source: string;
    description?: string;
}

/**
 * Workflow execution
 */
export interface WorkflowExecution {
    id: string;
    workflowId: string;
    executionId: string;
    status: WorkflowStatus;
    inputs: Record<string, any>;
    outputs?: Record<string, any>;
    context: Record<string, any>;
    startedAt: Date;
    completedAt?: Date;
    error?: string;
}

/**
 * Workflow status
 */
export enum WorkflowStatus {
    PENDING = 'pending',
    RUNNING = 'running',
    PAUSED = 'paused',
    COMPLETED = 'completed',
    FAILED = 'failed',
    CANCELLED = 'cancelled',
    TIMEOUT = 'timeout'
}

/**
 * Auto-scaling policy
 */
export interface AutoScalePolicy {
    minInstances: number;
    maxInstances: number;
    targetCPU?: number;
    targetMemory?: number;
    targetQueueLength?: number;
    scaleUpThreshold: number;
    scaleDownThreshold: number;
    cooldownPeriod: number;
}

/**
 * Health check configuration
 */
export interface HealthCheckConfig {
    endpoint: string;
    interval: number;
    timeout: number;
    unhealthyThreshold: number;
    healthyThreshold: number;
}

/**
 * Subscription interface for event handling
 */
export interface Subscription {
    id: string;
    unsubscribe: () => void;
}

/**
 * Event handler type
 */
export type EventHandler = (event: AgentEvent) => void | Promise<void>;

/**
 * Config update handler type
 */
export type ConfigUpdateHandler = (config: any, context: ConfigContext) => void | Promise<void>;

/**
 * Error types
 */
export class AgentError extends Error {
    constructor(
        message: string,
        public code: string,
        public retryable: boolean = false,
        public details?: any
    ) {
        super(message);
        this.name = 'AgentError';
    }
}

export class ValidationError extends AgentError {
    constructor(message: string, details?: any) {
        super(message, 'VALIDATION_ERROR', false, details);
        this.name = 'ValidationError';
    }
}

export class TimeoutError extends AgentError {
    constructor(message: string, timeout: number) {
        super(message, 'TIMEOUT_ERROR', true, { timeout });
        this.name = 'TimeoutError';
    }
}

export class CircuitBreakerError extends AgentError {
    constructor(message: string, state: CircuitState) {
        super(message, 'CIRCUIT_BREAKER_ERROR', false, { state });
        this.name = 'CircuitBreakerError';
    }
}