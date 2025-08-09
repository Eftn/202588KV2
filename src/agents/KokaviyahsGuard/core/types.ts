/**
 * Core types and interfaces for the KokaviyahsGuard AI Agent Orchestra
 */

import { EventEmitter } from 'events';

/**
 * Agent status enumeration
 */
export enum AgentStatus {
    IDLE = 'idle',
    INITIALIZING = 'initializing',
    READY = 'ready',
    EXECUTING = 'executing',
    ERROR = 'error',
    SHUTDOWN = 'shutdown'
}

/**
 * Agent layer enumeration matching the 8-layer architecture
 */
export enum AgentLayer {
    PERCEPTION = 'perception',
    INTELLIGENCE = 'intelligence',
    AUTHENTICATION_ROUTING = 'authentication_routing',
    DATA_INTEGRITY = 'data_integrity',
    EXECUTION = 'execution',
    RECOVERY_RESILIENCE = 'recovery_resilience',
    FEEDBACK = 'feedback',
    OFFLINE = 'offline'
}

/**
 * Message priority levels
 */
export enum MessagePriority {
    LOW = 0,
    NORMAL = 1,
    HIGH = 2,
    CRITICAL = 3
}

/**
 * Base message interface for inter-agent communication
 */
export interface IAgentMessage {
    id: string;
    from: string;
    to: string | string[];
    type: string;
    priority: MessagePriority;
    timestamp: number;
    payload: any;
    correlationId?: string;
    replyTo?: string;
}

/**
 * Agent capability definition
 */
export interface IAgentCapability {
    name: string;
    description: string;
    version: string;
    inputSchema?: any;
    outputSchema?: any;
}

/**
 * Agent metadata
 */
export interface IAgentMetadata {
    id: string;
    name: string;
    description: string;
    version: string;
    layer: AgentLayer;
    capabilities: IAgentCapability[];
    dependencies?: string[];
}

/**
 * Agent configuration
 */
export interface IAgentConfig {
    metadata: IAgentMetadata;
    settings?: Record<string, any>;
    resources?: {
        maxMemory?: number;
        maxCpu?: number;
        timeout?: number;
    };
}

/**
 * Agent execution context
 */
export interface IExecutionContext {
    requestId: string;
    timestamp: number;
    caller?: string;
    metadata?: Record<string, any>;
}

/**
 * Agent execution result
 */
export interface IExecutionResult {
    success: boolean;
    data?: any;
    error?: Error;
    duration?: number;
    metadata?: Record<string, any>;
}

/**
 * Base agent interface
 */
export interface IAgent extends EventEmitter {
    // Properties
    readonly id: string;
    readonly name: string;
    readonly layer: AgentLayer;
    readonly status: AgentStatus;
    readonly capabilities: IAgentCapability[];

    // Core methods
    initialize(config?: IAgentConfig): Promise<void>;
    execute(context: IExecutionContext, ...args: any[]): Promise<IExecutionResult>;
    communicate(message: IAgentMessage): Promise<void>;
    shutdown(): Promise<void>;

    // Status methods
    getStatus(): AgentStatus;
    getHealth(): Promise<{ healthy: boolean; details?: any }>;

    // Communication methods
    sendMessage(to: string | string[], type: string, payload: any, priority?: MessagePriority): Promise<void>;
    handleMessage(message: IAgentMessage): Promise<void>;
}

/**
 * Orchestrator interface
 */
export interface IOrchestrator {
    registerAgent(agent: IAgent): Promise<void>;
    unregisterAgent(agentId: string): Promise<void>;
    getAgent(agentId: string): IAgent | undefined;
    getAgentsByLayer(layer: AgentLayer): IAgent[];
    getAgentsByCapability(capability: string): IAgent[];
    routeMessage(message: IAgentMessage): Promise<void>;
    broadcastMessage(type: string, payload: any, layer?: AgentLayer): Promise<void>;
    executeTask(taskName: string, context: IExecutionContext, ...args: any[]): Promise<IExecutionResult>;
}

/**
 * Agent registry interface
 */
export interface IAgentRegistry {
    register(agent: IAgent): void;
    unregister(agentId: string): void;
    get(agentId: string): IAgent | undefined;
    getAll(): IAgent[];
    getByLayer(layer: AgentLayer): IAgent[];
    getByCapability(capability: string): IAgent[];
    exists(agentId: string): boolean;
    clear(): void;
}

/**
 * Logger interface
 */
export interface ILogger {
    debug(message: string, meta?: any): void;
    info(message: string, meta?: any): void;
    warn(message: string, meta?: any): void;
    error(message: string, error?: Error, meta?: any): void;
}

/**
 * Task priority queue item
 */
export interface ITaskQueueItem {
    id: string;
    priority: MessagePriority;
    task: () => Promise<any>;
    timestamp: number;
    timeout?: number;
}

/**
 * Conflict resolution strategy
 */
export enum ConflictResolutionStrategy {
    FIRST_WINS = 'first_wins',
    LAST_WINS = 'last_wins',
    HIGHEST_PRIORITY = 'highest_priority',
    MERGE = 'merge',
    CUSTOM = 'custom'
}

/**
 * Performance metrics
 */
export interface IPerformanceMetrics {
    agentId: string;
    executionCount: number;
    averageExecutionTime: number;
    errorCount: number;
    lastExecutionTime?: number;
    lastError?: Error;
    uptime: number;
}