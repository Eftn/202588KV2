/**
 * Agent Communication Protocol - Defines message types and communication patterns
 */

import { EventEmitter } from 'events';
import { v4 as uuidv4 } from 'uuid';
import {
    IAgentMessage,
    MessagePriority,
    IAgent,
    ILogger
} from './types';

/**
 * Standard message types for agent communication
 */
export enum MessageType {
    // System messages
    PING = 'system.ping',
    PONG = 'system.pong',
    HEARTBEAT = 'system.heartbeat',
    STATUS_REQUEST = 'system.status.request',
    STATUS_RESPONSE = 'system.status.response',

    // Coordination messages
    TASK_REQUEST = 'task.request',
    TASK_RESPONSE = 'task.response',
    TASK_PROGRESS = 'task.progress',
    TASK_COMPLETE = 'task.complete',
    TASK_ERROR = 'task.error',

    // Data messages
    DATA_REQUEST = 'data.request',
    DATA_RESPONSE = 'data.response',
    DATA_UPDATE = 'data.update',
    DATA_SYNC = 'data.sync',

    // Control messages
    INITIALIZE = 'control.initialize',
    SHUTDOWN = 'control.shutdown',
    PAUSE = 'control.pause',
    RESUME = 'control.resume',

    // Discovery messages
    DISCOVER_REQUEST = 'discover.request',
    DISCOVER_RESPONSE = 'discover.response',
    CAPABILITY_ANNOUNCE = 'capability.announce',

    // Error messages
    ERROR = 'error',
    WARNING = 'warning',

    // Custom messages
    CUSTOM = 'custom'
}

/**
 * Message router for handling message distribution
 */
export class MessageRouter extends EventEmitter {
    private agents: Map<string, IAgent> = new Map();
    private messageQueue: Map<string, IAgentMessage[]> = new Map();
    private logger: ILogger | null = null;

    /**
     * Register an agent with the router
     */
    registerAgent(agent: IAgent): void {
        this.agents.set(agent.id, agent);

        // Process any queued messages for this agent
        const queuedMessages = this.messageQueue.get(agent.id);
        if (queuedMessages && queuedMessages.length > 0) {
            queuedMessages.forEach(message => {
                this.deliverMessage(agent, message);
            });
            this.messageQueue.delete(agent.id);
        }
    }

    /**
     * Unregister an agent from the router
     */
    unregisterAgent(agentId: string): void {
        this.agents.delete(agentId);
        this.messageQueue.delete(agentId);
    }

    /**
     * Route a message to its destination(s)
     */
    async routeMessage(message: IAgentMessage): Promise<void> {
        const destinations = Array.isArray(message.to) ? message.to : [message.to];

        for (const destination of destinations) {
            if (destination === '*') {
                // Broadcast to all agents
                this.broadcastMessage(message);
            } else {
                const agent = this.agents.get(destination);
                if (agent) {
                    await this.deliverMessage(agent, message);
                } else {
                    // Queue message if agent not available
                    this.queueMessage(destination, message);
                }
            }
        }
    }

    /**
     * Broadcast a message to all agents
     */
    private broadcastMessage(message: IAgentMessage): void {
        this.agents.forEach(agent => {
            if (agent.id !== message.from) {
                this.deliverMessage(agent, message);
            }
        });
    }

    /**
     * Deliver a message to an agent
     */
    private async deliverMessage(agent: IAgent, message: IAgentMessage): Promise<void> {
        try {
            await agent.communicate(message);
            this.emit('message-delivered', { agentId: agent.id, message });
        } catch (error) {
            this.emit('message-delivery-failed', { agentId: agent.id, message, error });
            if (this.logger) {
                this.logger.error(`Failed to deliver message to agent ${agent.id}`, error as Error, { message });
            }
        }
    }

    /**
     * Queue a message for later delivery
     */
    private queueMessage(agentId: string, message: IAgentMessage): void {
        const queue = this.messageQueue.get(agentId) || [];
        queue.push(message);
        this.messageQueue.set(agentId, queue);

        this.emit('message-queued', { agentId, message });
    }

    /**
     * Set logger
     */
    setLogger(logger: ILogger): void {
        this.logger = logger;
    }

    /**
     * Get queue size for an agent
     */
    getQueueSize(agentId: string): number {
        const queue = this.messageQueue.get(agentId);
        return queue ? queue.length : 0;
    }

    /**
     * Clear message queue for an agent
     */
    clearQueue(agentId: string): void {
        this.messageQueue.delete(agentId);
    }
}

/**
 * Message builder utility
 */
export class MessageBuilder {
    private message: Partial<IAgentMessage>;

    constructor(from: string) {
        this.message = {
            id: uuidv4(),
            from,
            timestamp: Date.now(),
            priority: MessagePriority.NORMAL
        };
    }

    to(recipient: string | string[]): MessageBuilder {
        this.message.to = recipient;
        return this;
    }

    type(type: string): MessageBuilder {
        this.message.type = type;
        return this;
    }

    payload(payload: any): MessageBuilder {
        this.message.payload = payload;
        return this;
    }

    priority(priority: MessagePriority): MessageBuilder {
        this.message.priority = priority;
        return this;
    }

    correlationId(id: string): MessageBuilder {
        this.message.correlationId = id;
        return this;
    }

    replyTo(messageId: string): MessageBuilder {
        this.message.replyTo = messageId;
        return this;
    }

    build(): IAgentMessage {
        if (!this.message.to || !this.message.type) {
            throw new Error('Message must have "to" and "type" fields');
        }
        return this.message as IAgentMessage;
    }
}

/**
 * Request-Response pattern helper
 */
export class RequestResponseHandler {
    private pendingRequests: Map<string, {
        resolve: (response: IAgentMessage) => void;
        reject: (error: Error) => void;
        timeout: NodeJS.Timeout;
    }> = new Map();

    /**
     * Send a request and wait for response
     */
    async sendRequest(
        router: MessageRouter,
        message: IAgentMessage,
        timeoutMs: number = 5000
    ): Promise<IAgentMessage> {
        return new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
                this.pendingRequests.delete(message.id);
                reject(new Error(`Request timeout: ${message.id}`));
            }, timeoutMs);

            this.pendingRequests.set(message.id, { resolve, reject, timeout });
            router.routeMessage(message);
        });
    }

    /**
     * Handle a response message
     */
    handleResponse(message: IAgentMessage): boolean {
        if (!message.replyTo) return false;

        const pending = this.pendingRequests.get(message.replyTo);
        if (pending) {
            clearTimeout(pending.timeout);
            this.pendingRequests.delete(message.replyTo);
            pending.resolve(message);
            return true;
        }
        return false;
    }

    /**
     * Clear all pending requests
     */
    clearPendingRequests(): void {
        this.pendingRequests.forEach(pending => {
            clearTimeout(pending.timeout);
            pending.reject(new Error('Request cancelled'));
        });
        this.pendingRequests.clear();
    }
}

/**
 * Event broadcasting system
 */
export class EventBroadcaster {
    private router: MessageRouter;
    private agentId: string;

    constructor(router: MessageRouter, agentId: string) {
        this.router = router;
        this.agentId = agentId;
    }

    /**
     * Broadcast an event to all agents
     */
    async broadcast(
        eventType: string,
        data: any,
        priority: MessagePriority = MessagePriority.NORMAL
    ): Promise<void> {
        const message = new MessageBuilder(this.agentId)
            .to('*')
            .type(eventType)
            .payload(data)
            .priority(priority)
            .build();

        await this.router.routeMessage(message);
    }

    /**
     * Broadcast to specific layer
     */
    async broadcastToLayer(
        layer: string,
        eventType: string,
        data: any,
        priority: MessagePriority = MessagePriority.NORMAL
    ): Promise<void> {
        const message = new MessageBuilder(this.agentId)
            .to(`layer:${layer}`)
            .type(eventType)
            .payload(data)
            .priority(priority)
            .build();

        await this.router.routeMessage(message);
    }
}

/**
 * Error propagation helper
 */
export class ErrorPropagator {
    /**
     * Create an error message
     */
    static createErrorMessage(
        from: string,
        error: Error,
        context?: any,
        priority: MessagePriority = MessagePriority.HIGH
    ): IAgentMessage {
        return new MessageBuilder(from)
            .to('*')
            .type(MessageType.ERROR)
            .payload({
                error: {
                    name: error.name,
                    message: error.message,
                    stack: error.stack
                },
                context,
                timestamp: Date.now()
            })
            .priority(priority)
            .build();
    }

    /**
     * Create a warning message
     */
    static createWarningMessage(
        from: string,
        warning: string,
        context?: any,
        priority: MessagePriority = MessagePriority.NORMAL
    ): IAgentMessage {
        return new MessageBuilder(from)
            .to('*')
            .type(MessageType.WARNING)
            .payload({
                warning,
                context,
                timestamp: Date.now()
            })
            .priority(priority)
            .build();
    }
}