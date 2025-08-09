/**
 * KokaviyahsConductor - Central orchestrator for the KokaviyahsGuard system
 */

import { EventEmitter } from 'events';
import {
    IOrchestrator,
    IAgent,
    IAgentMessage,
    IExecutionContext,
    IExecutionResult,
    ITaskQueueItem,
    IPerformanceMetrics,
    AgentLayer,
    MessagePriority,
    ConflictResolutionStrategy,
    ILogger,
    AgentStatus
} from './types';
import { AgentRegistry, CapabilityMatcher } from './AgentRegistry';
import { MessageRouter, MessageBuilder, MessageType } from './AgentProtocol';

/**
 * Priority queue implementation for task management
 */
class PriorityQueue<T extends ITaskQueueItem> {
    private items: T[] = [];

    enqueue(item: T): void {
        let added = false;
        for (let i = 0; i < this.items.length; i++) {
            if (item.priority > this.items[i].priority) {
                this.items.splice(i, 0, item);
                added = true;
                break;
            }
        }
        if (!added) {
            this.items.push(item);
        }
    }

    dequeue(): T | undefined {
        return this.items.shift();
    }

    peek(): T | undefined {
        return this.items[0];
    }

    size(): number {
        return this.items.length;
    }

    clear(): void {
        this.items = [];
    }
}

/**
 * The main orchestrator for coordinating all agents
 */
export class KokaviyahsConductor extends EventEmitter implements IOrchestrator {
    private registry: AgentRegistry;
    private router: MessageRouter;
    private taskQueue: PriorityQueue<ITaskQueueItem>;
    private performanceMetrics: Map<string, IPerformanceMetrics>;
    private conflictResolutionStrategy: ConflictResolutionStrategy;
    private logger: ILogger | null = null;
    private isRunning: boolean = false;
    private taskProcessor: NodeJS.Timeout | null = null;

    constructor(
        conflictResolutionStrategy: ConflictResolutionStrategy = ConflictResolutionStrategy.HIGHEST_PRIORITY
    ) {
        super();
        this.registry = new AgentRegistry();
        this.router = new MessageRouter();
        this.taskQueue = new PriorityQueue();
        this.performanceMetrics = new Map();
        this.conflictResolutionStrategy = conflictResolutionStrategy;
    }

    /**
     * Initialize the conductor
     */
    async initialize(): Promise<void> {
        this.log('info', 'Initializing KokaviyahsConductor');

        // Set up message router listeners
        this.router.on('message-delivered', ({ agentId, message }) => {
            this.log('info', `Message delivered to ${agentId}`, { messageType: message.type });
        });

        this.router.on('message-delivery-failed', ({ agentId, message, error }) => {
            this.log('error', `Failed to deliver message to ${agentId}`, { error, message });
        });

        this.router.on('message-queued', ({ agentId, message }) => {
            this.log('info', `Message queued for ${agentId}`, { messageType: message.type });
        });

        // Start task processor
        this.startTaskProcessor();
        this.isRunning = true;

        this.log('info', 'KokaviyahsConductor initialized successfully');
    }

    /**
     * Shutdown the conductor
     */
    async shutdown(): Promise<void> {
        this.log('info', 'Shutting down KokaviyahsConductor');

        this.isRunning = false;

        // Stop task processor
        if (this.taskProcessor) {
            clearInterval(this.taskProcessor);
            this.taskProcessor = null;
        }

        // Shutdown all agents
        const agents = this.registry.getAll();
        await Promise.all(agents.map(agent => agent.shutdown()));

        // Clear registries and queues
        this.registry.clear();
        this.taskQueue.clear();
        this.performanceMetrics.clear();

        this.log('info', 'KokaviyahsConductor shut down successfully');
    }

    /**
     * Register an agent with the conductor
     */
    async registerAgent(agent: IAgent): Promise<void> {
        this.log('info', `Registering agent: ${agent.name} (${agent.id})`);

        // Register with registry
        this.registry.register(agent);

        // Register with message router
        this.router.registerAgent(agent);

        // Set up agent event listeners
        agent.on('message-send', (message: IAgentMessage) => {
            this.routeMessage(message);
        });

        agent.on('executed', (result: IExecutionResult) => {
            this.updatePerformanceMetrics(agent.id, result);
        });

        // Initialize performance metrics
        this.performanceMetrics.set(agent.id, {
            agentId: agent.id,
            executionCount: 0,
            averageExecutionTime: 0,
            errorCount: 0,
            uptime: 0
        });

        // Send initialization message
        await this.routeMessage(
            new MessageBuilder('conductor')
                .to(agent.id)
                .type(MessageType.INITIALIZE)
                .payload({ timestamp: Date.now() })
                .build()
        );

        this.emit('agent-registered', { agentId: agent.id });
    }

    /**
     * Unregister an agent
     */
    async unregisterAgent(agentId: string): Promise<void> {
        const agent = this.registry.get(agentId);
        if (!agent) {
            this.log('warn', `Agent ${agentId} not found`);
            return;
        }

        this.log('info', `Unregistering agent: ${agent.name} (${agentId})`);

        // Send shutdown message
        await this.routeMessage(
            new MessageBuilder('conductor')
                .to(agentId)
                .type(MessageType.SHUTDOWN)
                .payload({ timestamp: Date.now() })
                .build()
        );

        // Unregister from router and registry
        this.router.unregisterAgent(agentId);
        this.registry.unregister(agentId);

        // Remove performance metrics
        this.performanceMetrics.delete(agentId);

        this.emit('agent-unregistered', { agentId });
    }

    /**
     * Get an agent by ID
     */
    getAgent(agentId: string): IAgent | undefined {
        return this.registry.get(agentId);
    }

    /**
     * Get agents by layer
     */
    getAgentsByLayer(layer: AgentLayer): IAgent[] {
        return this.registry.getByLayer(layer);
    }

    /**
     * Get agents by capability
     */
    getAgentsByCapability(capability: string): IAgent[] {
        return this.registry.getByCapability(capability);
    }

    /**
     * Route a message
     */
    async routeMessage(message: IAgentMessage): Promise<void> {
        await this.router.routeMessage(message);
    }

    /**
     * Broadcast a message
     */
    async broadcastMessage(
        type: string,
        payload: any,
        layer?: AgentLayer
    ): Promise<void> {
        const recipients = layer
            ? this.getAgentsByLayer(layer).map(agent => agent.id)
            : '*';

        const message = new MessageBuilder('conductor')
            .to(recipients)
            .type(type)
            .payload(payload)
            .build();

        await this.routeMessage(message);
    }

    /**
     * Execute a task
     */
    async executeTask(
        taskName: string,
        context: IExecutionContext,
        ...args: any[]
    ): Promise<IExecutionResult> {
        return new Promise((resolve, reject) => {
            const taskId = `${taskName}-${Date.now()}`;

            const task: ITaskQueueItem = {
                id: taskId,
                priority: MessagePriority.NORMAL,
                timestamp: Date.now(),
                task: async () => {
                    try {
                        // Find best agent for the task
                        const agent = CapabilityMatcher.findBestAgent(this.registry, taskName);

                        if (!agent) {
                            throw new Error(`No agent found with capability: ${taskName}`);
                        }

                        this.log('info', `Executing task ${taskName} with agent ${agent.id}`);

                        // Execute the task
                        const result = await agent.execute(context, ...args);

                        resolve(result);
                    } catch (error) {
                        reject(error);
                    }
                }
            };

            this.taskQueue.enqueue(task);
        });
    }

    /**
     * Start the task processor
     */
    private startTaskProcessor(): void {
        this.taskProcessor = setInterval(async () => {
            if (!this.isRunning) return;

            const task = this.taskQueue.dequeue();
            if (task) {
                try {
                    await task.task();
                } catch (error) {
                    this.log('error', `Task execution failed: ${task.id}`, { error });
                }
            }
        }, 100); // Process tasks every 100ms
    }

    /**
     * Update performance metrics
     */
    private updatePerformanceMetrics(agentId: string, result: IExecutionResult): void {
        const metrics = this.performanceMetrics.get(agentId);
        if (!metrics) return;

        metrics.executionCount++;

        if (!result.success) {
            metrics.errorCount++;
            metrics.lastError = result.error;
        }

        if (result.duration) {
            metrics.lastExecutionTime = result.duration;
            metrics.averageExecutionTime =
                (metrics.averageExecutionTime * (metrics.executionCount - 1) + result.duration) /
                metrics.executionCount;
        }

        this.performanceMetrics.set(agentId, metrics);
    }

    /**
     * Get performance metrics for an agent
     */
    getPerformanceMetrics(agentId: string): IPerformanceMetrics | undefined {
        const metrics = this.performanceMetrics.get(agentId);
        if (!metrics) return undefined;

        const registrationInfo = this.registry.getRegistrationInfo(agentId);
        if (registrationInfo) {
            metrics.uptime = registrationInfo.uptime;
        }

        return metrics;
    }

    /**
     * Get all performance metrics
     */
    getAllPerformanceMetrics(): Map<string, IPerformanceMetrics> {
        // Update uptime for all agents
        this.performanceMetrics.forEach((metrics, agentId) => {
            const registrationInfo = this.registry.getRegistrationInfo(agentId);
            if (registrationInfo) {
                metrics.uptime = registrationInfo.uptime;
            }
        });

        return new Map(this.performanceMetrics);
    }

    /**
     * Resolve conflicts between agents
     */
    async resolveConflict(
        agents: IAgent[],
        context: any
    ): Promise<IAgent> {
        switch (this.conflictResolutionStrategy) {
            case ConflictResolutionStrategy.FIRST_WINS:
                return agents[0];

            case ConflictResolutionStrategy.LAST_WINS:
                return agents[agents.length - 1];

            case ConflictResolutionStrategy.HIGHEST_PRIORITY:
                // For now, use the agent with the best health
                return this.selectHealthiestAgent(agents);

            case ConflictResolutionStrategy.MERGE:
                // This would require custom logic based on context
                throw new Error('MERGE strategy requires custom implementation');

            case ConflictResolutionStrategy.CUSTOM:
                // This would require a custom resolver function
                throw new Error('CUSTOM strategy requires custom implementation');

            default:
                return agents[0];
        }
    }

    /**
     * Select the healthiest agent
     */
    private selectHealthiestAgent(agents: IAgent[]): IAgent {
        let bestAgent = agents[0];
        let bestScore = -1;

        for (const agent of agents) {
            const metrics = this.performanceMetrics.get(agent.id);
            if (!metrics) continue;

            // Calculate health score (lower error rate is better)
            const errorRate = metrics.executionCount > 0
                ? metrics.errorCount / metrics.executionCount
                : 0;
            const score = (1 - errorRate) * 100;

            if (score > bestScore) {
                bestScore = score;
                bestAgent = agent;
            }
        }

        return bestAgent;
    }

    /**
     * Get system status
     */
    getSystemStatus(): {
        isRunning: boolean;
        totalAgents: number;
        agentsByStatus: Record<string, number>;
        taskQueueSize: number;
        registryStats: any;
    } {
        const agentsByStatus: Record<string, number> = {};

        this.registry.getAll().forEach(agent => {
            const status = agent.getStatus();
            agentsByStatus[status] = (agentsByStatus[status] || 0) + 1;
        });

        return {
            isRunning: this.isRunning,
            totalAgents: this.registry.getAll().length,
            agentsByStatus,
            taskQueueSize: this.taskQueue.size(),
            registryStats: this.registry.getStats()
        };
    }

    /**
     * Set logger
     */
    setLogger(logger: ILogger): void {
        this.logger = logger;
        this.registry.setLogger(logger);
        this.router.setLogger(logger);
    }

    /**
     * Log a message
     */
    private log(level: 'debug' | 'info' | 'warn' | 'error', message: string, meta?: any): void {
        if (!this.logger) {
            const timestamp = new Date().toISOString();
            const logMessage = `[${timestamp}] [KokaviyahsConductor] ${message}`;

            switch (level) {
                case 'debug':
                    console.debug(logMessage, meta);
                    break;
                case 'info':
                    console.info(logMessage, meta);
                    break;
                case 'warn':
                    console.warn(logMessage, meta);
                    break;
                case 'error':
                    console.error(logMessage, meta);
                    break;
            }
            return;
        }

        switch (level) {
            case 'debug':
                this.logger.debug(message, meta);
                break;
            case 'info':
                this.logger.info(message, meta);
                break;
            case 'warn':
                this.logger.warn(message, meta);
                break;
            case 'error':
                this.logger.error(message, meta);
                break;
        }
    }
}