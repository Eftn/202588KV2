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
import { AgentError, ValidationError } from '../types';
import { Logger } from '../utils/Logger';
import { RetryManager } from '../utils/RetryManager';
import { CircuitBreaker } from '../utils/CircuitBreaker';
/**
 * Message types for the bus
 */
export var MessageType;
(function (MessageType) {
    MessageType["COMMAND"] = "command";
    MessageType["EVENT"] = "event";
    MessageType["WORKFLOW"] = "workflow";
    MessageType["METRIC"] = "metric";
    MessageType["LOG"] = "log";
})(MessageType || (MessageType = {}));
/**
 * Mock Kafka client for development
 * In production, this would be replaced with actual Kafka client
 */
class MockKafkaClient {
    constructor() {
        Object.defineProperty(this, "connected", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "subscriptions", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "logger", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.logger = new Logger('MockKafkaClient');
    }
    async connect() {
        this.connected = true;
        this.logger.info('Mock Kafka client connected');
    }
    async disconnect() {
        this.connected = false;
        this.subscriptions.clear();
        this.logger.info('Mock Kafka client disconnected');
    }
    async produce(topic, message, key) {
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
                    }
                    catch (error) {
                        this.logger.error(`Handler error for topic ${topic}:`, error);
                    }
                });
            }
        }, 10);
    }
    async subscribe(topics, handler) {
        if (!this.connected) {
            throw new Error('Kafka client not connected');
        }
        for (const topic of topics) {
            if (!this.subscriptions.has(topic)) {
                this.subscriptions.set(topic, new Set());
            }
            this.subscriptions.get(topic).add(handler);
        }
    }
    async unsubscribe(topics) {
        for (const topic of topics) {
            this.subscriptions.delete(topic);
        }
    }
    async createTopics(topics) {
        this.logger.info(`Created topics: ${topics.join(', ')}`);
    }
}
/**
 * Message Bus class for agent communication
 */
export class MessageBus extends EventEmitter {
    constructor(config) {
        super();
        Object.defineProperty(this, "config", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "kafkaClient", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "logger", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "circuitBreaker", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "retryManager", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "subscriptions", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "deadLetterQueue", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "connected", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "messageCounter", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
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
    async connect() {
        try {
            await this.kafkaClient.connect();
            await this.createTopics();
            this.connected = true;
            this.emit('connected');
            this.logger.info('Connected to message bus');
        }
        catch (error) {
            this.logger.error('Failed to connect to message bus:', error);
            throw new AgentError('Failed to connect to message bus', 'CONNECTION_ERROR', true, { error });
        }
    }
    /**
     * Disconnect from the message bus
     */
    async disconnect() {
        try {
            this.connected = false;
            await this.kafkaClient.disconnect();
            this.emit('disconnected');
            this.logger.info('Disconnected from message bus');
        }
        catch (error) {
            this.logger.error('Failed to disconnect from message bus:', error);
            throw new AgentError('Failed to disconnect from message bus', 'DISCONNECTION_ERROR', false, { error });
        }
    }
    /**
     * Publish an agent command
     * @param command - Command to publish
     */
    async publishCommand(command) {
        const envelope = this.createEnvelope(MessageType.COMMAND, this.config.topics.commands, command, command.agentId);
        await this.publish(envelope);
    }
    /**
     * Publish an agent event
     * @param event - Event to publish
     */
    async publishEvent(event) {
        const envelope = this.createEnvelope(MessageType.EVENT, this.config.topics.events, event, event.agentId);
        await this.publish(envelope);
    }
    /**
     * Publish a workflow event
     * @param event - Workflow event to publish
     */
    async publishWorkflowEvent(event) {
        const envelope = this.createEnvelope(MessageType.WORKFLOW, this.config.topics.events, event, event.workflowId);
        await this.publish(envelope);
    }
    /**
     * Subscribe to commands
     * @param agentId - Agent ID to filter commands
     * @param handler - Command handler
     */
    async subscribeToCommands(agentId, handler) {
        const topic = this.config.topics.commands;
        // Create filtered handler
        const filteredHandler = async (envelope) => {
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
    async subscribeToEvents(eventTypes, handler) {
        const topic = this.config.topics.events;
        // Create filtered handler
        const filteredHandler = async (envelope) => {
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
    async subscribe(topic, handler) {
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
        this.subscriptions.get(topic).add(handler);
        this.logger.info(`Subscribed to topic: ${topic}`);
    }
    /**
     * Unsubscribe from a topic
     * @param topic - Topic to unsubscribe from
     * @param handler - Handler to remove
     */
    async unsubscribe(topic, handler) {
        const handlers = this.subscriptions.get(topic);
        if (!handlers)
            return;
        if (handler) {
            handlers.delete(handler);
        }
        else {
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
    getDeadLetterQueue(topic) {
        if (topic) {
            return this.deadLetterQueue.get(topic) || [];
        }
        // Return all DLQ messages
        const allMessages = [];
        for (const messages of this.deadLetterQueue.values()) {
            allMessages.push(...messages);
        }
        return allMessages;
    }
    /**
     * Retry dead letter queue messages
     * @param topic - Topic to retry messages for
     */
    async retryDeadLetterQueue(topic) {
        const messages = this.deadLetterQueue.get(topic) || [];
        this.deadLetterQueue.set(topic, []);
        for (const message of messages) {
            try {
                message.retryCount = (message.retryCount || 0) + 1;
                await this.publish(message);
            }
            catch (error) {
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
            subscriptions: {},
            deadLetterQueue: {},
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
    createEnvelope(type, topic, payload, key) {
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
    async publish(envelope) {
        if (!this.connected) {
            throw new AgentError('Message bus not connected', 'NOT_CONNECTED', false);
        }
        try {
            await this.circuitBreaker.execute(async () => {
                await this.retryManager.executeWithRetry(async () => {
                    const serialized = this.serialize(envelope);
                    await this.kafkaClient.produce(envelope.topic, serialized, envelope.key);
                    this.messageCounter++;
                    this.emit('message:published', envelope);
                }, {
                    maxAttempts: this.config.retries || 3,
                    backoffStrategy: 'exponential',
                    retryableErrors: ['NETWORK_ERROR', 'TIMEOUT_ERROR'],
                    timeout: this.config.requestTimeout || 30000
                });
            });
        }
        catch (error) {
            this.logger.error(`Failed to publish message to ${envelope.topic}:`, error);
            // Add to dead letter queue if retries exhausted
            if (envelope.retryCount && envelope.retryCount >= (this.config.retries || 3)) {
                this.addToDeadLetterQueue(envelope);
            }
            throw new AgentError(`Failed to publish message: ${error.message}`, 'PUBLISH_ERROR', true, { envelope, error });
        }
    }
    /**
     * Handle Kafka message
     * @param topic - Topic the message came from
     * @param kafkaMessage - Raw Kafka message
     */
    async handleKafkaMessage(topic, kafkaMessage) {
        try {
            const envelope = this.deserialize(kafkaMessage.value);
            envelope.topic = topic;
            const handlers = this.subscriptions.get(topic);
            if (!handlers || handlers.size === 0) {
                return;
            }
            // Process message with all handlers
            const promises = Array.from(handlers).map(handler => this.processMessage(handler, envelope));
            await Promise.allSettled(promises);
            this.emit('message:processed', envelope);
        }
        catch (error) {
            this.logger.error(`Failed to handle Kafka message:`, error);
            this.emit('message:error', { topic, error });
        }
    }
    /**
     * Process a message with a handler
     * @param handler - Message handler
     * @param envelope - Message envelope
     */
    async processMessage(handler, envelope) {
        try {
            await handler(envelope);
        }
        catch (error) {
            this.logger.error(`Handler error for message ${envelope.id}:`, error);
            // Check if message should be retried
            if (this.shouldRetry(envelope, error)) {
                envelope.retryCount = (envelope.retryCount || 0) + 1;
                await this.publish(envelope);
            }
            else {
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
    shouldRetry(envelope, error) {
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
    addToDeadLetterQueue(envelope) {
        const dlqTopic = `${envelope.topic}.dlq`;
        if (!this.deadLetterQueue.has(dlqTopic)) {
            this.deadLetterQueue.set(dlqTopic, []);
        }
        this.deadLetterQueue.get(dlqTopic).push(envelope);
        this.logger.warn(`Added message ${envelope.id} to DLQ for topic ${envelope.topic}`);
        this.emit('message:dlq', envelope);
    }
    /**
     * Create required topics
     */
    async createTopics() {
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
    serialize(envelope) {
        try {
            return JSON.stringify(envelope);
        }
        catch (error) {
            throw new ValidationError(`Failed to serialize message: ${error.message}`);
        }
    }
    /**
     * Deserialize received message
     * @param data - Serialized data
     * @returns Message envelope
     */
    deserialize(data) {
        try {
            const str = typeof data === 'string' ? data : data.toString();
            return JSON.parse(str);
        }
        catch (error) {
            throw new ValidationError(`Failed to deserialize message: ${error.message}`);
        }
    }
    /**
     * Generate unique message ID
     * @returns Message ID
     */
    generateMessageId() {
        return `${this.config.clientId}-${Date.now()}-${Math.random().toString(36).substring(2)}`;
    }
}
