/**
 * Base Agent Class for KokaviYAH'sGuard System
 * All 93+ agents extend this base class
 */

console.log('[BaseAgent] Module loading started');

import { EventEmitter } from '../../../utils/BrowserEventEmitter';
console.log('[BaseAgent] EventEmitter imported');

import { v4 as uuidv4 } from 'uuid';
console.log('[BaseAgent] uuid imported');

import {
    // @ts-ignore - TODO: Fix missing import

    AgentConfig,
    AgentStatus,
    IAgentMessage,
    MessageType,
    AgentType,
    AgentCategory,
    SystemLayer
} from './MasterOrchestrator';
console.log('[BaseAgent] MasterOrchestrator types imported');

import { MessagePriority } from './types';
console.log('[BaseAgent] MessagePriority imported');

import { ExtendedMessageType } from './MessageTypes';
console.log('[BaseAgent] ExtendedMessageType imported');

export interface AgentContext {
    config: AgentConfig;
    state: any;
    cache: Map<string, any>;
    metrics: AgentMetrics;
}

export interface AgentMetrics {
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    avgProcessingTime: number;
    lastError?: Error;
    lastProcessedAt?: Date;
}

export interface ProcessResult {
    success: boolean;
    data?: any;
    error?: Error;
    processingTime: number;
    confidence?: number;
}

export enum ConfidenceLevel {
    HIGH = 'HIGH',
    MEDIUM = 'MEDIUM',
    LOW = 'LOW'
}

/**
 * Helper function to create agent configuration
 */
export function createAgentConfig(
    id: string,
    name: string,
    type: AgentType,
    category: AgentCategory,
    layer: SystemLayer,
    capabilities: string[],
    dependencies: string[] = [],
    priority: number = 1
): AgentConfig {
    return {
        id,
        name,
        type,
        category,
        layer,
        capabilities,
        dependencies,
        priority,
        status: AgentStatus.INITIALIZING,
        performance: {
            responseTime: 0,
            accuracy: 100,
            successRate: 100,
            errorRate: 0,
            lastActive: new Date(),
            totalProcessed: 0
        }
    };
}

export abstract class BaseAgent extends EventEmitter {
    protected context: AgentContext;
    protected isRunning: boolean = false;
    private processingQueue: any[] = [];
    private heartbeatInterval?: number;

    constructor(config: AgentConfig) {
        super();
        // @ts-ignore - TODO: Fix property access

        this.context = {
            config,
            state: {},
            cache: new Map(),
            metrics: {
                totalRequests: 0,
                successfulRequests: 0,
                failedRequests: 0,
                avgProcessingTime: 0
            }
        };
    }

    /**
     * Initialize the agent
     */
    async initialize(): Promise<void> {
        try {
            console.log(`🚀 Initializing ${this.context.config.name}...`);

            // Register with master orchestrator (lazy load to avoid circular dependency)
            const { getMasterOrchestrator } = await import('./MasterOrchestrator');
            getMasterOrchestrator().registerAgent(this.context.config);

            // Perform agent-specific initialization
            await this.onInitialize();

            // Start heartbeat
            this.startHeartbeat();

            // Update status
            this.updateStatus(AgentStatus.READY);
            this.isRunning = true;

            console.log(`✅ ${this.context.config.name} initialized successfully`);
            this.emit('initialized', this.context.config);
        } catch (error) {
            console.error(`❌ Failed to initialize ${this.context.config.name}:`, error);
            this.updateStatus(AgentStatus.ERROR);
            throw error;
        }
    }

    /**
     * Process a request
     */
    async process(request: any): Promise<ProcessResult> {
        const startTime = Date.now();
        // @ts-ignore - TODO: Fix property access

        this.context.metrics.totalRequests++;

        try {
            this.updateStatus(AgentStatus.PROCESSING);

            // Validate request
            const validationResult = await this.validateRequest(request);
            if (!validationResult.isValid) {
                throw new Error(`Invalid request: ${validationResult.error}`);
            }

            // Process with agent-specific logic
            const result = await this.onProcess(request);

            // Calculate confidence
            const confidence = this.calculateConfidence(result);

            // Update metrics
            const processingTime = Date.now() - startTime;
            this.updateMetrics(true, processingTime);

            // Cache result if needed
            if (this.shouldCache(request, result)) {
                this.cacheResult(request, result);
            }

            this.updateStatus(AgentStatus.READY);

            return {
                success: true,
                data: result,
                processingTime,
                confidence
            };
        } catch (error) {
            const processingTime = Date.now() - startTime;
            this.updateMetrics(false, processingTime, error as Error);
            this.updateStatus(AgentStatus.ERROR);

            return {
                success: false,
                error: error as Error,
                processingTime
            };
        }
    }

    /**
     * Send message to another agent
     */
    async sendMessage(
        to: string | string[],
        type: ExtendedMessageType,
        payload: any,
        priority: MessagePriority = MessagePriority.NORMAL
    ): Promise<any> {
        // Convert extended message type to base MessageType for orchestrator
        let baseType: MessageType;
        if (Object.values(MessageType).includes(type as MessageType)) {
            baseType = type as MessageType;
        } else {
            // For custom message types, use EVENT as the base type
            baseType = MessageType.EVENT;
        }

        // Lazy load to avoid circular dependency
        const { getMasterOrchestrator } = await import('./MasterOrchestrator');
        return getMasterOrchestrator().sendMessage({
            from: this.context.config.id,
            to,
            type: baseType,
            priority,
            payload: {
                ...payload,
                extendedType: type // Include the original extended type in payload
            },
            requiresResponse: baseType === MessageType.QUERY
        });
    }

    /**
     * Handle incoming message
     */
    async handleMessage(message: IAgentMessage): Promise<any> {
        try {
            switch (message.type) {
                case MessageType.COMMAND:
                    return await this.handleCommand(message.payload);
                case MessageType.QUERY:
                    return await this.handleQuery(message.payload);
                case MessageType.EVENT:
                    return await this.handleEvent(message.payload);
                default:
                    console.warn(`Unknown message type: ${message.type}`);
            }
        } catch (error) {
            console.error(`Error handling message in ${this.context.config.name}:`, error);
            throw error;
        }
    }

    /**
     * Shutdown the agent
     */
    async shutdown(): Promise<void> {
        console.log(`🛑 Shutting down ${this.context.config.name}...`);

        this.isRunning = false;

        // Stop heartbeat
        if (this.heartbeatInterval) {
            window.clearInterval(this.heartbeatInterval);
        }

        // Clear processing queue
        this.processingQueue = [];

        // Perform agent-specific shutdown
        await this.onShutdown();

        // Update status
        this.updateStatus(AgentStatus.OFFLINE);

        console.log(`✅ ${this.context.config.name} shutdown complete`);
        this.emit('shutdown');
    }

    /**
     * Abstract methods to be implemented by specific agents
     */
    protected abstract onInitialize(): Promise<void>;
    protected abstract onProcess(request: any): Promise<any>;
    protected abstract validateRequest(request: any): Promise<{ isValid: boolean; error?: string }>;
    protected abstract calculateConfidence(result: any): number;

    /**
     * Optional methods that can be overridden
     */
    protected async onShutdown(): Promise<void> {
        // Default: no additional shutdown logic
    }

    protected shouldCache(request: any, result: any): boolean {
        // Default: cache all successful results
        return true;
    }

    protected async handleCommand(payload: any): Promise<any> {
        // Default command handling
        if (payload.command === 'SHUTDOWN') {
            await this.shutdown();
        }
    }

    protected async handleQuery(payload: any): Promise<any> {
        // Default query handling
        return { status: this.context.config.status, metrics: this.context.metrics };
    }

    protected async handleEvent(payload: any): Promise<void> {
        // Default event handling
        this.emit('externalEvent', payload);
    }

    /**
     * Helper methods
     */
    protected updateStatus(status: AgentStatus): void {
        // @ts-ignore - TODO: Fix property access

        this.context.config.status = status;
        // Lazy load to avoid circular dependency
        import('./MasterOrchestrator').then(({ getMasterOrchestrator }) => {
            getMasterOrchestrator().updateAgentStatus(this.context.config.id, status);
        });
    }

    protected updateMetrics(success: boolean, processingTime: number, error?: Error): void {
        const metrics = this.context.metrics;

        if (success) {
            metrics.successfulRequests++;
        } else {
            metrics.failedRequests++;
            metrics.lastError = error;
        }

        // Update average processing time
        const totalProcessingTime = metrics.avgProcessingTime * (metrics.totalRequests - 1) + processingTime;
        metrics.avgProcessingTime = totalProcessingTime / metrics.totalRequests;

        metrics.lastProcessedAt = new Date();

        // Update performance in config
        // @ts-ignore - TODO: Fix property access

        this.context.config.performance = {
            responseTime: metrics.avgProcessingTime,
            accuracy: (metrics.successfulRequests / metrics.totalRequests) * 100,
            successRate: (metrics.successfulRequests / metrics.totalRequests) * 100,
            errorRate: (metrics.failedRequests / metrics.totalRequests) * 100,
            lastActive: new Date(),
            totalProcessed: metrics.totalRequests
        };
    }

    protected cacheResult(request: any, result: any): void {
        const cacheKey = this.generateCacheKey(request);
        // @ts-ignore - TODO: Fix property access

        this.context.cache.set(cacheKey, {
            result,
            timestamp: new Date(),
            hits: 0
        });

        // Implement cache eviction if needed
        if (this.context.cache.size > 1000) {
            const oldestKey = this.context.cache.keys().next().value;
            // @ts-ignore - TODO: Fix property access

            this.context.cache.delete(oldestKey);
        }
    }

    protected getCachedResult(request: any): any | null {
        const cacheKey = this.generateCacheKey(request);
        const cached = this.context.cache.get(cacheKey);

        if (cached) {
            // Check if cache is still valid (default: 5 minutes)
            const cacheAge = Date.now() - cached.timestamp.getTime();
            if (cacheAge < 5 * 60 * 1000) {
                cached.hits++;
                return cached.result;
            } else {
                // @ts-ignore - TODO: Fix property access

                this.context.cache.delete(cacheKey);
            }
        }

        return null;
    }

    protected generateCacheKey(request: any): string {
        return `${this.context.config.id}:${JSON.stringify(request)}`;
    }

    private startHeartbeat(): void {
        this.heartbeatInterval = window.setInterval(() => {
            this.sendMessage(
                'MASTER_ORCHESTRATOR',
                MessageType.HEARTBEAT,
                {
                    agentId: this.context.config.id,
                    status: this.context.config.status,
                    metrics: this.context.metrics
                },
                MessagePriority.LOW
            );
        }, 30000); // Every 30 seconds
    }

    /**
     * Get confidence level from numeric confidence
     */
    protected getConfidenceLevel(confidence: number): ConfidenceLevel {
        if (confidence >= 90) return ConfidenceLevel.HIGH;
        if (confidence >= 70) return ConfidenceLevel.MEDIUM;
        return ConfidenceLevel.LOW;
    }

    /**
     * Log agent activity
     */
    protected log(level: 'info' | 'warn' | 'error', message: string, data?: any): void {
        const logEntry = {
            timestamp: new Date(),
            agentId: this.context.config.id,
            agentName: this.context.config.name,
            level,
            message,
            data
        };

        console.log(`[${level.toUpperCase()}] ${this.context.config.name}: ${message}`, data || '');
        this.emit('log', logEntry);
    }
}

// Re-export types from MasterOrchestrator for convenience
export type {
    // @ts-ignore - TODO: Fix missing import

    AgentConfig,
    IAgentMessage
} from './MasterOrchestrator';

export {
    AgentStatus,
    AgentType,
    AgentCategory,
    SystemLayer,
    MessageType
} from './MasterOrchestrator';

export { MessagePriority } from './types';

console.log('[BaseAgent] Module loading completed, BaseAgent class defined');

// Make BaseAgent available globally for debugging
if (typeof window !== 'undefined') {
    (window as any).BaseAgent = BaseAgent;
    console.log('[BaseAgent] BaseAgent attached to window for debugging');
}