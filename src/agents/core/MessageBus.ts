/**
 * Message Bus Integration for agent communication
 * 
 * This component provides:
 * - Kafka client wrapper
 * - Topic subscription management
 * - Message serialization/deserialization
 * - Dead letter queue handling
 */

import { EventEmitter } from 'events';
import {
    MessageBusConfig,
    AgentCommand,
    AgentEvent,
    WorkflowEvent,
    Priority,
    AgentError,
    ValidationError
} from '../types';
import { Logger } from '../utils/Logger';
import { RetryManager } from '../utils/RetryManager';
import { CircuitBreaker } from '../utils/CircuitBreaker';

/**
 * Message types for the bus
 */
export enum MessageType {
    COMMAND = 'command',
    EVENT = 'event',
    WORKFLOW = 'workflow',
    METRIC = 'metric',
    LOG = 'log'
}

/**
 * Message envelope for bus communication
 */
export interface MessageEnvelope<T = any> {
    id: string;
    type: MessageType;
    topic: string;
    key?: string;
    payload: T;
    headers: Record<string, string>;
    timestamp: Date;
    retryCount?: number;
}

/**
 * Subscription handler type
 */
export type MessageHandler<T = any> = (message: MessageEnvelope<T>) => void | Promise<void>;

/**
 * Kafka client interface (abstraction for actual Kafka client)
 */
interface KafkaClient {
    connect(): Promise<void>;
    disconnect(): Promise<void>;
    produce(topic: string, message: any, key?: string): Promise<void>;
    subscribe(topics: string[], handler: (message: any) => void): Promise<void>;
    unsubscribe(topics: string[]): Promise<void>;
    createTopics(topics: string[]): Promise<void>;
}

/**
 * Mock Kafka client for development
 * In production, this would be replaced with actual Kafka client
 */
class MockKafkaClient implements KafkaClient {
    private connected: boolean = false;
    private subscriptions: Map<string, Set<(message: any) => void>> = new Map();
    private logger: Logger;

    constructor() {
        this.logger = new Logger('MockKafkaClient');
    }

    async connect(): Promise<void> {
        this.connected = true;
        this.logger.info('Mock Kafka client connected');
    }

    async disconnect(): Promise<void> {
        this.connected = false;
        this.subscriptions.clear();
        this.logger.info('Mock Kafka client disconnected');
    }

    async produce(topic: string, message: any, key?: string): Promise<void> {
        if (!this.connected) {
            throw new Error('Kafka client not connected');
        }

        // Simulate async message delivery
        setTimeout(() => {
            const handlers = this.subscriptions.get(topic);
            if (handlers) {
                handlers.forEach(handler => {
                    try {
                        handler({ topic, key, value: message, timestamp: Date.now() });
                    } catch (error) {
                        this.logger.error(`Handler error for topic ${topic}:`, error);
                    }
                });
            }
        }, 10);
    }

    async subscribe(topics: string[], handler: (message: any) => void): Promise<void> {
        if (!this.connected) {
            throw new Error('Kafka client not connected');
        }

        for (const topic of topics) {
            if (!this.subscriptions.has(topic)) {
                this.subscriptions.set(topic, new Set());
            }
            this.subscriptions.get(topic)!.add(handler);
        }
    }

    async unsubscribe(topics: string[]): Promise<void> {
        for (const topic of topics) {
            this.subscriptions.delete(topic);
        }
    }

    async createTopics(topics: string[]): Promise<void> {
        this.logger.info(`Created topics: ${topics.join(', ')}`);
    }
}

/**
 * Message Bus class for agent communication
 */
export class MessageBus extends EventEmitter {
    private config: MessageBusConfig;
    private kafkaClient: KafkaClient;
    private logger: Logger;
    private circuitBreaker: CircuitBreaker;
    private retryManager: RetryManager;
    private subscriptions: Map<string, Set<MessageHandler>>;
    private deadLetterQueue: Map<string, MessageEnvelope[]>;
    private connected: boolean = false;
    private messageCounter: number = 0;

    constructor(config: MessageBusConfig) {
        super();
        this.config = config;
        this.logger = new Logger('MessageBus');
        this.subscriptions = new Map();
        this.deadLetterQueue = new Map();

        // Initialize Kafka client (using mock for now)
        this.kafkaClient = new MockKafkaClient();

        // Initialize fault tolerance
        this.circuitBreaker = new CircuitBreaker({
            failureThreshold: 5,
            successThreshold: 2,
            timeout: 60000,
            halfOpenRequests: 3
        });

        this.retryManager = new RetryManager();
    }

    /**
     * Connect to the message bus
     */
    async connect(): Promise<void> {
        try {
            await this.kafkaClient.connect();
            await this.createTopics();
            this.connected = true;
            this.emit('connected');
            this.logger.info('Connected to message bus');
        } catch (error) {
            this.logger.error('Failed to connect to message bus:', error);
            throw new AgentError(
                'Failed to connect to message bus',
                'CONNECTION_ERROR',
                true,
                { error }
            );
        }
    }

    /**
     * Disconnect from the message bus
     */
    async disconnect(): Promise<void> {
        try {
            this.connected = false;
            await this.kafkaClient.disconnect();
            this.emit('disconnected');
            this.logger.info('Disconnected from message bus');
        } catch (error) {
            this.logger.error('Failed to disconnect from message bus:', error);
            throw new AgentError(
                'Failed to disconnect from message bus',
                'DISCONNECTION_ERROR',
                false,
                { error }
            );
        }
    }

    /**
     * Publish an agent command
     * @param command - Command to publish
     */
    async publishCommand(command: AgentCommand): Promise<void> {
        const envelope = this.createEnvelope(
            MessageType.COMMAND,
            this.config.topics.commands,
            command,
            command.agentId
        );

        await this.publish(envelope);
    }

    /**
     * Publish an agent event
     * @param event - Event to publish
     */
    async publishEvent(event: AgentEvent): Promise<void> {
        const envelope = this.createEnvelope(
            MessageType.EVENT,
            this.config.topics.events,
            event,
            event.agentId
        );

        await this.publish(envelope);
    }

    /**
     * Publish a workflow event
     * @param event - Workflow event to publish
     */
    async publishWorkflowEvent(event: WorkflowEvent): Promise<void> {
        const envelope = this.createEnvelope(
            MessageType.WORKFLOW,
            this.config.topics.events,
            event,
            event.workflowId
        );

        await this.publish(envelope);
    }

    /**
     * Subscribe to commands
     * @param agentId - Agent ID to filter commands
     * @param handler - Command handler
     */
    async subscribeToCommands(
        agentId: string,
        handler: MessageHandler<AgentCommand>
    ): Promise<void> {
        const topic = this.config.topics.commands;

        // Create filtered handler
        const filteredHandler: MessageHandler = async (envelope) => {
            if (envelope.payload.agentId === agentId) {
                await handler(envelope);
            }
        };

        await this.subscribe(topic, filteredHandler);
    }

    /**
     * Subscribe to events
     * @param eventTypes: Event types to subscribe to
     * @param handler - Event handler
     */
    async subscribeToEvents(
        eventTypes: string[],
        handler: MessageHandler<AgentEvent>
    ): Promise<void> {
        const topic = this.config.topics.events;

        // Create filtered handler
        const filteredHandler: MessageHandler = async (envelope) => {
            if (eventTypes.includes(envelope.payload.eventType)) {
                await handler(envelope);
            }
        };

        await this.subscribe(topic, filteredHandler);
    }

    /**
     * Subscribe to a topic
     * @param topic - Topic to subscribe to
     * @param handler - Message handler
     */
    async subscribe(topic: string, handler: MessageHandler): Promise<void> {
        if (!this.connected) {
            throw new AgentError('Message bus not connected', 'NOT_CONNECTED', false);
        }

        // Add to local subscriptions
        if (!this.subscriptions.has(topic)) {
            this.subscriptions.set(topic, new Set());

            // Subscribe to Kafka topic
            await this.kafkaClient.subscribe([topic], (kafkaMessage) => {
                this.handleKafkaMessage(topic, kafkaMessage);
            });
        }

        this.subscriptions.get(topic)!.add(handler);
        this.logger.info(`Subscribed to topic: ${topic}`);
    }

    /**
     * Unsubscribe from a topic
     * @param topic - Topic to unsubscribe from
     * @param handler - Handler to remove
     */
    async unsubscribe(topic: string, handler?: MessageHandler): Promise<void> {
        const handlers = this.subscriptions.get(topic);
        if (!handlers) return;

        if (handler) {
            handlers.delete(handler);
        } else {
            handlers.clear();
        }

        if (handlers.size === 0) {
            this.subscriptions.delete(topic);
            await this.kafkaClient.unsubscribe([topic]);
        }

        this.logger.info(`Unsubscribed from topic: ${topic}`);
    }

    /**
     * Get dead letter queue messages
     * @param topic - Topic to get DLQ messages for
     * @returns Dead letter messages
     */
    getDeadLetterQueue(topic?: string): MessageEnvelope[] {
        if (topic) {
            return this.deadLetterQueue.get(topic) || [];
        }

        // Return all DLQ messages
        const allMessages: MessageEnvelope[] = [];
        for (const messages of this.deadLetterQueue.values()) {
            allMessages.push(...messages);
        }
        return allMessages;
    }

    /**
     * Retry dead letter queue messages
     * @param topic - Topic to retry messages for
     */
    async retryDeadLetterQueue(topic: string): Promise<void> {
        const messages = this.deadLetterQueue.get(topic) || [];
        this.deadLetterQueue.set(topic, []);

        for (const message of messages) {
            try {
                message.retryCount = (message.retryCount || 0) + 1;
                await this.publish(message);
            } catch (error) {
                this.logger.error(`Failed to retry DLQ message:`, error);
                this.addToDeadLetterQueue(message);
            }
        }
    }

    /**
     * Get message bus statistics
     * @returns Statistics
     */
    getStats() {
        const stats = {
            connected: this.connected,
            subscriptions: {} as Record<string, number>,
            deadLetterQueue: {} as Record<string, number>,
            totalMessages: this.messageCounter
        };

        for (const [topic, handlers] of this.subscriptions) {
            stats.subscriptions[topic] = handlers.size;
        }

        for (const [topic, messages] of this.deadLetterQueue) {
            stats.deadLetterQueue[topic] = messages.length;
        }

        return stats;
    }

    // Private methods

    /**
     * Create message envelope
     * @param type - Message type
     * @param topic - Topic to publish to
     * @param payload - Message payload
     * @param key - Message key
     * @returns Message envelope
     */
    private createEnvelope<T>(
        type: MessageType,
        topic: string,
        payload: T,
        key?: string
    ): MessageEnvelope<T> {
        return {
            id: this.generateMessageId(),
            type,
            topic,
            key,
            payload,
            headers: {
                'content-type': 'application/json',
                'client-id': this.config.clientId,
                'timestamp': new Date().toISOString()
            },
            timestamp: new Date()
        };
    }

    /**
     * Publish a message
     * @param envelope - Message envelope
     */
    private async publish(envelope: MessageEnvelope): Promise<void> {
        if (!this.connected) {
            throw new AgentError('Message bus not connected', 'NOT_CONNECTED', false);
        }

        try {
            await this.circuitBreaker.execute(async () => {
                await this.retryManager.executeWithRetry(
                    async () => {
                        const serialized = this.serialize(envelope);
                        await this.kafkaClient.produce(
                            envelope.topic,
                            serialized,
                            envelope.key
                        );
                        this.messageCounter++;
                        this.emit('message:published', envelope);
                    },
                    {
                        maxAttempts: this.config.retries || 3,
                        backoffStrategy: 'exponential' as any,
                        retryableErrors: ['NETWORK_ERROR', 'TIMEOUT_ERROR'],
                        timeout: this.config.requestTimeout || 30000
                    }
                );
            });
        } catch (error) {
            this.logger.error(`Failed to publish message to ${envelope.topic}:`, error);

            // Add to dead letter queue if retries exhausted
            if (envelope.retryCount && envelope.retryCount >= (this.config.retries || 3)) {
                this.addToDeadLetterQueue(envelope);
            }

            throw new AgentError(
                `Failed to publish message: ${error.message}`,
                'PUBLISH_ERROR',
                true,
                { envelope, error }
            );
        }
    }

    /**
     * Handle Kafka message
     * @param topic - Topic the message came from
     * @param kafkaMessage - Raw Kafka message
     */
    private async handleKafkaMessage(topic: string, kafkaMessage: any): Promise<void> {
        try {
            const envelope = this.deserialize(kafkaMessage.value);
            envelope.topic = topic;

            const handlers = this.subscriptions.get(topic);
            if (!handlers || handlers.size === 0) {
                return;
            }

            // Process message with all handlers
            const promises = Array.from(handlers).map(handler =>
                this.processMessage(handler, envelope)
            );

            await Promise.allSettled(promises);
            this.emit('message:processed', envelope);
        } catch (error) {
            this.logger.error(`Failed to handle Kafka message:`, error);
            this.emit('message:error', { topic, error });
        }
    }

    /**
     * Process a message with a handler
     * @param handler - Message handler
     * @param envelope - Message envelope
     */
    private async processMessage(
        handler: MessageHandler,
        envelope: MessageEnvelope
    ): Promise<void> {
        try {
            await handler(envelope);
        } catch (error) {
            this.logger.error(`Handler error for message ${envelope.id}:`, error);

            // Check if message should be retried
            if (this.shouldRetry(envelope, error)) {
                envelope.retryCount = (envelope.retryCount || 0) + 1;
                await this.publish(envelope);
            } else {
                this.addToDeadLetterQueue(envelope);
            }

            throw error;
        }
    }

    /**
     * Check if message should be retried
     * @param envelope - Message envelope
     * @param error - Error that occurred
     * @returns Whether to retry
     */
    private shouldRetry(envelope: MessageEnvelope, error: any): boolean {
        const maxRetries = this.config.retries || 3;
        const currentRetries = envelope.retryCount || 0;

        if (currentRetries >= maxRetries) {
            return false;
        }

        // Check if error is retryable
        const retryableErrors = ['TIMEOUT_ERROR', 'NETWORK_ERROR', 'TEMPORARY_ERROR'];
        return retryableErrors.includes(error.code) || error.retryable === true;
    }

    /**
     * Add message to dead letter queue
     * @param envelope - Message envelope
     */
    private addToDeadLetterQueue(envelope: MessageEnvelope): void {
        const dlqTopic = `${envelope.topic}.dlq`;

        if (!this.deadLetterQueue.has(dlqTopic)) {
            this.deadLetterQueue.set(dlqTopic, []);
        }

        this.deadLetterQueue.get(dlqTopic)!.push(envelope);
        this.logger.warn(`Added message ${envelope.id} to DLQ for topic ${envelope.topic}`);
        this.emit('message:dlq', envelope);
    }

    /**
     * Create required topics
     */
    private async createTopics(): Promise<void> {
        const topics = Object.values(this.config.topics);
        const dlqTopics = topics.map(topic => `${topic}.dlq`);

        await this.kafkaClient.createTopics([...topics, ...dlqTopics]);
        this.logger.info(`Created topics: ${topics.join(', ')}`);
    }

    /**
     * Serialize message for transmission
     * @param envelope - Message envelope
     * @returns Serialized message
     */
    private serialize(envelope: MessageEnvelope): string {
        try {
            return JSON.stringify(envelope);
        } catch (error) {
            throw new ValidationError(`Failed to serialize message: ${error.message}`);
        }
    }

    /**
     * Deserialize received message
     * @param data - Serialized data
     * @returns Message envelope
     */
    private deserialize(data: string | Buffer): MessageEnvelope {
        try {
            const str = typeof data === 'string' ? data : data.toString();
            return JSON.parse(str);
        } catch (error) {
            throw new ValidationError(`Failed to deserialize message: ${error.message}`);
        }
    }

    /**
     * Generate unique message ID
     * @returns Message ID
     */
    private generateMessageId(): string {
        return `${this.config.clientId}-${Date.now()}-${Math.random().toString(36).substring(2)}`;
    }
}