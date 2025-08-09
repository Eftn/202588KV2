/**
 * Execution Layer Types
 * 
 * This layer handles:
 * - Task execution and management
 * - API gateway functionality
 * - Workflow orchestration
 * - Resource management and allocation
 */

import { IAgentMessage, MessagePriority } from '../../core/types';

/**
 * Task status enumeration
 */
export enum TaskStatus {
    PENDING = 'pending',
    QUEUED = 'queued',
    RUNNING = 'running',
    COMPLETED = 'completed',
    FAILED = 'failed',
    CANCELLED = 'cancelled',
    TIMEOUT = 'timeout'
}

/**
 * Task priority levels
 */
export enum TaskPriority {
    LOW = 0,
    NORMAL = 1,
    HIGH = 2,
    CRITICAL = 3,
    EMERGENCY = 4
}

/**
 * API method types
 */
export enum ApiMethod {
    GET = 'GET',
    POST = 'POST',
    PUT = 'PUT',
    DELETE = 'DELETE',
    PATCH = 'PATCH',
    HEAD = 'HEAD',
    OPTIONS = 'OPTIONS'
}

/**
 * Workflow status
 */
export enum WorkflowStatus {
    DRAFT = 'draft',
    ACTIVE = 'active',
    PAUSED = 'paused',
    COMPLETED = 'completed',
    FAILED = 'failed',
    CANCELLED = 'cancelled'
}

/**
 * Resource types
 */
export enum ResourceType {
    CPU = 'cpu',
    MEMORY = 'memory',
    STORAGE = 'storage',
    NETWORK = 'network',
    API_QUOTA = 'api_quota',
    CUSTOM = 'custom'
}

/**
 * Task definition
 */
export interface ITask {
    id: string;
    name: string;
    description?: string;
    type: string;
    priority: TaskPriority;
    status: TaskStatus;
    payload: any;
    metadata?: {
        createdBy: string;
        createdAt: Date;
        scheduledFor?: Date;
        timeout?: number; // milliseconds
        retryCount?: number;
        maxRetries?: number;
        dependencies?: string[]; // task IDs
    };
    result?: any;
    error?: string;
    startedAt?: Date;
    completedAt?: Date;
}

/**
 * Task execution context
 */
export interface ITaskExecutionContext {
    task: ITask;
    resources: IResourceAllocation;
    environment: Record<string, any>;
    cancellationToken?: AbortSignal;
}

/**
 * Task execution result
 */
export interface ITaskExecutionResult {
    taskId: string;
    status: TaskStatus;
    result?: any;
    error?: string;
    duration: number;
    resourceUsage: IResourceUsage;
}

/**
 * API endpoint definition
 */
export interface IApiEndpoint {
    path: string;
    method: ApiMethod;
    handler: string;
    description?: string;
    authentication?: boolean;
    authorization?: string[];
    rateLimit?: {
        requests: number;
        window: number; // seconds
    };
    validation?: {
        params?: any;
        query?: any;
        body?: any;
    };
    timeout?: number;
}

/**
 * API request
 */
export interface IApiRequest {
    id: string;
    endpoint: string;
    method: ApiMethod;
    headers: Record<string, string>;
    params?: Record<string, any>;
    query?: Record<string, any>;
    body?: any;
    user?: {
        id: string;
        roles: string[];
    };
    timestamp: Date;
}

/**
 * API response
 */
export interface IApiResponse {
    requestId: string;
    status: number;
    headers: Record<string, string>;
    body: any;
    duration: number;
    timestamp: Date;
}

/**
 * Workflow definition
 */
export interface IWorkflow {
    id: string;
    name: string;
    description?: string;
    version: number;
    status: WorkflowStatus;
    steps: IWorkflowStep[];
    triggers?: IWorkflowTrigger[];
    variables?: Record<string, any>;
    metadata?: {
        createdBy: string;
        createdAt: Date;
        updatedAt: Date;
        tags?: string[];
    };
}

/**
 * Workflow step
 */
export interface IWorkflowStep {
    id: string;
    name: string;
    type: 'task' | 'condition' | 'parallel' | 'loop' | 'subworkflow';
    config: any;
    inputs?: Record<string, any>;
    outputs?: Record<string, any>;
    next?: string | string[]; // step IDs
    onError?: 'fail' | 'continue' | 'retry' | 'goto';
    errorHandler?: string; // step ID
}

/**
 * Workflow trigger
 */
export interface IWorkflowTrigger {
    type: 'manual' | 'schedule' | 'event' | 'api' | 'condition';
    config: any;
    enabled: boolean;
}

/**
 * Workflow instance
 */
export interface IWorkflowInstance {
    id: string;
    workflowId: string;
    status: WorkflowStatus;
    currentStep?: string;
    variables: Record<string, any>;
    startedAt: Date;
    completedAt?: Date;
    error?: string;
    steps: IWorkflowStepExecution[];
}

/**
 * Workflow step execution
 */
export interface IWorkflowStepExecution {
    stepId: string;
    status: TaskStatus;
    startedAt?: Date;
    completedAt?: Date;
    inputs: Record<string, any>;
    outputs?: Record<string, any>;
    error?: string;
}

/**
 * Resource allocation
 */
export interface IResourceAllocation {
    cpu?: number; // percentage
    memory?: number; // MB
    storage?: number; // MB
    network?: number; // Mbps
    custom?: Record<string, number>;
}

/**
 * Resource usage
 */
export interface IResourceUsage {
    cpu: {
        average: number;
        peak: number;
    };
    memory: {
        average: number;
        peak: number;
    };
    storage: {
        read: number;
        write: number;
    };
    network: {
        inbound: number;
        outbound: number;
    };
    duration: number;
}

/**
 * Resource pool
 */
export interface IResourcePool {
    id: string;
    name: string;
    type: ResourceType;
    capacity: number;
    available: number;
    allocated: number;
    reservations: IResourceReservation[];
}

/**
 * Resource reservation
 */
export interface IResourceReservation {
    id: string;
    resourcePoolId: string;
    taskId?: string;
    amount: number;
    priority: TaskPriority;
    createdAt: Date;
    expiresAt?: Date;
}

/**
 * Execution Layer Message Types
 */
export enum ExecutionMessageType {
    // Task Execution
    EXECUTE_TASK = 'EXECUTE_TASK',
    TASK_STARTED = 'TASK_STARTED',
    TASK_COMPLETED = 'TASK_COMPLETED',
    TASK_FAILED = 'TASK_FAILED',
    CANCEL_TASK = 'CANCEL_TASK',
    TASK_CANCELLED = 'TASK_CANCELLED',

    // API Gateway
    API_REQUEST = 'API_REQUEST',
    API_RESPONSE = 'API_RESPONSE',
    API_ERROR = 'API_ERROR',
    REGISTER_ENDPOINT = 'REGISTER_ENDPOINT',
    UNREGISTER_ENDPOINT = 'UNREGISTER_ENDPOINT',

    // Workflow
    START_WORKFLOW = 'START_WORKFLOW',
    WORKFLOW_STARTED = 'WORKFLOW_STARTED',
    WORKFLOW_STEP_COMPLETED = 'WORKFLOW_STEP_COMPLETED',
    WORKFLOW_COMPLETED = 'WORKFLOW_COMPLETED',
    WORKFLOW_FAILED = 'WORKFLOW_FAILED',
    PAUSE_WORKFLOW = 'PAUSE_WORKFLOW',
    RESUME_WORKFLOW = 'RESUME_WORKFLOW',

    // Resource Management
    ALLOCATE_RESOURCES = 'ALLOCATE_RESOURCES',
    RESOURCES_ALLOCATED = 'RESOURCES_ALLOCATED',
    RELEASE_RESOURCES = 'RELEASE_RESOURCES',
    RESOURCES_RELEASED = 'RESOURCES_RELEASED',
    RESOURCE_SHORTAGE = 'RESOURCE_SHORTAGE',

    // Monitoring
    EXECUTION_METRICS = 'EXECUTION_METRICS',
    PERFORMANCE_ALERT = 'PERFORMANCE_ALERT'
}

/**
 * Task execution message
 */
export interface ITaskExecutionMessage extends IAgentMessage {
    type: ExecutionMessageType.EXECUTE_TASK;
    data: {
        task: ITask;
        options?: {
            priority?: TaskPriority;
            timeout?: number;
            resources?: IResourceAllocation;
        };
    };
}

/**
 * API request message
 */
export interface IApiRequestMessage extends IAgentMessage {
    type: ExecutionMessageType.API_REQUEST;
    data: {
        request: IApiRequest;
    };
}

/**
 * Workflow start message
 */
export interface IWorkflowStartMessage extends IAgentMessage {
    type: ExecutionMessageType.START_WORKFLOW;
    data: {
        workflowId: string;
        inputs?: Record<string, any>;
        options?: {
            priority?: TaskPriority;
            timeout?: number;
        };
    };
}

/**
 * Resource allocation message
 */
export interface IResourceAllocationMessage extends IAgentMessage {
    type: ExecutionMessageType.ALLOCATE_RESOURCES;
    data: {
        taskId: string;
        resources: IResourceAllocation;
        priority: TaskPriority;
        duration?: number; // expected duration in ms
    };
}

/**
 * Execution metrics
 */
export interface IExecutionMetrics {
    timestamp: Date;
    tasks: {
        total: number;
        running: number;
        completed: number;
        failed: number;
        queued: number;
    };
    performance: {
        averageExecutionTime: number;
        successRate: number;
        throughput: number; // tasks per second
    };
    resources: {
        cpuUtilization: number;
        memoryUtilization: number;
        storageUtilization: number;
        networkUtilization: number;
    };
}

/**
 * Execution policy
 */
export interface IExecutionPolicy {
    maxConcurrentTasks: number;
    defaultTimeout: number;
    retryPolicy: {
        maxRetries: number;
        backoffMultiplier: number;
        maxBackoff: number;
    };
    priorityWeights: Record<TaskPriority, number>;
    resourceLimits: IResourceAllocation;
    quotas?: {
        tasksPerMinute?: number;
        apiCallsPerMinute?: number;
    };
}