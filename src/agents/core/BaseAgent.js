/**
 * Base Agent Class for ClaimIQ Agent Framework
 *
 * This abstract class provides the foundation for all specialized agents
 * with lifecycle management, message handling, configuration loading,
 * metrics, logging, and error handling capabilities.
 */
import { EventEmitter } from 'events';
import { AgentState, HealthStatus, AgentError, TimeoutError, ValidationError } from '../types';
import { CircuitBreaker } from '../utils/CircuitBreaker';
import { RetryManager } from '../utils/RetryManager';
import { MetricsCollector } from '../utils/MetricsCollector';
import { Logger } from '../utils/Logger';
/**
 * Abstract base class for all agents in the ClaimIQ system
 */
export class BaseAgent extends EventEmitter {
    /**
     * Creates a new BaseAgent instance
     * @param config - Agent configuration
     * @param configContext - Configuration context for dynamic config loading
     */
    constructor(config, configContext = {}) {
        super();
        Object.defineProperty(this, "id", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "name", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "type", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "version", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "state", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "config", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "metrics", {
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
        Object.defineProperty(this, "healthCheckInterval", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "configContext", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "startTime", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.id = config.id;
        this.name = config.name;
        this.type = config.type;
        this.version = config.version;
        this.config = config;
        this.configContext = configContext;
        this.state = AgentState.CREATED;
        this.subscriptions = new Map();
        // Initialize utilities
        this.logger = new Logger(`Agent:${this.name}`);
        this.metrics = new MetricsCollector(this.id);
        this.circuitBreaker = new CircuitBreaker(this.getCircuitBreakerConfig());
        this.retryManager = new RetryManager();
        // Set up error handling
        this.setupErrorHandling();
    }
    /**
     * Initialize the agent
     * @param config - Optional configuration override
     */
    async initialize(config) {
        try {
            this.setState(AgentState.INITIALIZING);
            this.logger.info(`Initializing agent ${this.name} (${this.id})`);
            // Merge configuration if provided
            if (config) {
                this.config = { ...this.config, ...config };
            }
            // Load configuration from Configuration Management System
            await this.loadConfiguration();
            // Validate configuration
            await this.validateConfiguration();
            // Initialize agent-specific resources
            await this.onInitialize();
            // Set up health check
            this.setupHealthCheck();
            this.setState(AgentState.READY);
            this.logger.info(`Agent ${this.name} initialized successfully`);
        }
        catch (error) {
            this.setState(AgentState.ERROR);
            this.logger.error(`Failed to initialize agent ${this.name}:`, error);
            throw new AgentError(`Agent initialization failed: ${error.message}`, 'INIT_ERROR', false, { agentId: this.id, error });
        }
    }
    /**
     * Start the agent
     */
    async start() {
        if (this.state !== AgentState.READY) {
            throw new AgentError(`Cannot start agent in state ${this.state}`, 'INVALID_STATE', false, { currentState: this.state, requiredState: AgentState.READY });
        }
        try {
            this.setState(AgentState.RUNNING);
            this.startTime = new Date();
            this.logger.info(`Starting agent ${this.name}`);
            // Start agent-specific operations
            await this.onStart();
            // Start metrics collection
            this.metrics.start();
            this.emit('started', { agentId: this.id, timestamp: new Date() });
            this.logger.info(`Agent ${this.name} started successfully`);
        }
        catch (error) {
            this.setState(AgentState.ERROR);
            this.logger.error(`Failed to start agent ${this.name}:`, error);
            throw new AgentError(`Agent start failed: ${error.message}`, 'START_ERROR', false, { agentId: this.id, error });
        }
    }
    /**
     * Stop the agent
     * @param graceful - Whether to perform graceful shutdown
     */
    async stop(graceful = true) {
        try {
            this.setState(AgentState.STOPPING);
            this.logger.info(`Stopping agent ${this.name} (graceful: ${graceful})`);
            // Clear health check interval
            if (this.healthCheckInterval) {
                clearInterval(this.healthCheckInterval);
            }
            // Stop metrics collection
            this.metrics.stop();
            // Unsubscribe from all subscriptions
            for (const [id, subscription] of this.subscriptions) {
                subscription.unsubscribe();
            }
            this.subscriptions.clear();
            // Stop agent-specific operations
            await this.onStop(graceful);
            this.setState(AgentState.STOPPED);
            this.emit('stopped', { agentId: this.id, timestamp: new Date() });
            this.logger.info(`Agent ${this.name} stopped successfully`);
        }
        catch (error) {
            this.setState(AgentState.ERROR);
            this.logger.error(`Failed to stop agent ${this.name}:`, error);
            throw new AgentError(`Agent stop failed: ${error.message}`, 'STOP_ERROR', false, { agentId: this.id, error });
        }
    }
    /**
     * Shutdown the agent and cleanup resources
     */
    async shutdown() {
        await this.stop(true);
        // Cleanup resources
        await this.onShutdown();
        // Remove all event listeners
        this.removeAllListeners();
        this.logger.info(`Agent ${this.name} shutdown complete`);
    }
    /**
     * Receive and process a command
     * @param command - The command to process
     * @returns Command result
     */
    async receiveCommand(command) {
        const startTime = Date.now();
        try {
            // Validate command
            this.validateCommand(command);
            // Check circuit breaker
            return await this.circuitBreaker.execute(async () => {
                // Process with retry logic
                return await this.retryManager.executeWithRetry(async () => {
                    // Record metric
                    this.metrics.recordCommand(command.commandType);
                    // Process command
                    const result = await this.processCommand(command);
                    // Record success
                    this.metrics.recordSuccess(command.commandType, Date.now() - startTime);
                    return {
                        commandId: command.commandId,
                        success: true,
                        result,
                        executionTime: Date.now() - startTime
                    };
                }, this.getRetryPolicy(command.commandType));
            });
        }
        catch (error) {
            // Record failure
            this.metrics.recordError(command.commandType, error);
            return {
                commandId: command.commandId,
                success: false,
                error,
                executionTime: Date.now() - startTime
            };
        }
    }
    /**
     * Send an event
     * @param event - The event to send
     */
    async sendEvent(event) {
        try {
            // Validate event
            this.validateEvent(event);
            // Emit event locally
            this.emit('agent:event', event);
            // Send to message bus (implemented by subclasses)
            await this.publishEvent(event);
            // Record metric
            this.metrics.recordEvent(event.eventType);
        }
        catch (error) {
            this.logger.error(`Failed to send event:`, error);
            throw new AgentError(`Event send failed: ${error.message}`, 'EVENT_SEND_ERROR', true, { event, error });
        }
    }
    /**
     * Subscribe to events
     * @param topic - Topic or pattern to subscribe to
     * @param handler - Event handler function
     * @returns Subscription object
     */
    async subscribe(topic, handler) {
        const subscriptionId = `${topic}-${Date.now()}`;
        const subscription = {
            id: subscriptionId,
            unsubscribe: () => {
                this.subscriptions.delete(subscriptionId);
                // Additional cleanup implemented by subclasses
            }
        };
        this.subscriptions.set(subscriptionId, subscription);
        // Subscribe to message bus (implemented by subclasses)
        await this.subscribeToTopic(topic, handler);
        return subscription;
    }
    /**
     * Perform health check
     * @returns Health status
     */
    async healthCheck() {
        try {
            // Check agent state
            if (this.state === AgentState.ERROR || this.state === AgentState.FAILED) {
                return HealthStatus.UNHEALTHY;
            }
            // Check circuit breaker
            if (this.circuitBreaker.getState() === 'open') {
                return HealthStatus.DEGRADED;
            }
            // Perform agent-specific health checks
            const specificHealth = await this.performHealthCheck();
            // Check metrics thresholds
            const metrics = await this.getMetrics();
            if (metrics.errorRate > 0.1) { // 10% error rate threshold
                return HealthStatus.DEGRADED;
            }
            return specificHealth;
        }
        catch (error) {
            this.logger.error(`Health check failed:`, error);
            return HealthStatus.UNHEALTHY;
        }
    }
    /**
     * Get agent metrics
     * @returns Current metrics
     */
    async getMetrics() {
        const metrics = this.metrics.getMetrics();
        const uptime = this.startTime ? Date.now() - this.startTime.getTime() : 0;
        return {
            cpuUsage: await this.getCPUUsage(),
            memoryUsage: await this.getMemoryUsage(),
            requestsPerSecond: metrics.requestsPerSecond,
            averageResponseTime: metrics.averageResponseTime,
            errorRate: metrics.errorRate,
            activeConnections: this.subscriptions.size,
            queueLength: await this.getQueueLength(),
            lastUpdated: new Date()
        };
    }
    /**
     * Get agent capabilities
     * @returns List of capabilities
     */
    async getCapabilities() {
        return this.config.metadata?.capabilities || [];
    }
    /**
     * Execute a synchronous operation
     * @param request - Execution request
     * @returns Execution response
     */
    async execute(request) {
        const startTime = Date.now();
        try {
            // Set timeout if specified
            const timeoutPromise = request.timeout
                ? new Promise((_, reject) => setTimeout(() => reject(new TimeoutError('Operation timed out', request.timeout)), request.timeout))
                : null;
            // Execute operation
            const operationPromise = this.executeOperation(request);
            // Race between operation and timeout
            const result = timeoutPromise
                ? await Promise.race([operationPromise, timeoutPromise])
                : await operationPromise;
            return {
                requestId: request.requestId,
                success: true,
                result,
                executionTime: Date.now() - startTime
            };
        }
        catch (error) {
            return {
                requestId: request.requestId,
                success: false,
                errors: [error],
                executionTime: Date.now() - startTime
            };
        }
    }
    // Private helper methods
    /**
     * Set agent state
     * @param state - New state
     */
    setState(state) {
        const previousState = this.state;
        this.state = state;
        this.emit('stateChange', { previousState, newState: state, timestamp: new Date() });
        this.logger.info(`Agent state changed: ${previousState} -> ${state}`);
    }
    /**
     * Load configuration from Configuration Management System
     */
    async loadConfiguration() {
        // This would integrate with the Configuration Management System
        // For now, using the provided config
        this.logger.info(`Loading configuration for agent ${this.name}`);
        // In a real implementation, this would:
        // 1. Connect to Configuration Service
        // 2. Load agent-specific configuration
        // 3. Apply environment/role/org overrides
        // 4. Watch for configuration changes
    }
    /**
     * Validate agent configuration
     */
    async validateConfiguration() {
        if (!this.config.id || !this.config.name || !this.config.type) {
            throw new ValidationError('Invalid agent configuration: missing required fields');
        }
        if (!this.config.resources?.cpu || !this.config.resources?.memory) {
            throw new ValidationError('Invalid agent configuration: missing resource requirements');
        }
    }
    /**
     * Validate command
     * @param command - Command to validate
     */
    validateCommand(command) {
        if (!command.commandId || !command.commandType) {
            throw new ValidationError('Invalid command: missing required fields');
        }
    }
    /**
     * Validate event
     * @param event - Event to validate
     */
    validateEvent(event) {
        if (!event.eventId || !event.eventType) {
            throw new ValidationError('Invalid event: missing required fields');
        }
    }
    /**
     * Set up error handling
     */
    setupErrorHandling() {
        this.on('error', (error) => {
            this.logger.error(`Agent error:`, error);
            this.metrics.recordError('agent_error', error);
        });
        process.on('unhandledRejection', (reason, promise) => {
            this.logger.error(`Unhandled Rejection: ${reason}`, { promise, reason });
        });
    }
    /**
     * Set up health check interval
     */
    setupHealthCheck() {
        const interval = this.config.metadata?.healthCheckInterval || 30000; // 30 seconds default
        this.healthCheckInterval = setInterval(async () => {
            const health = await this.healthCheck();
            this.emit('healthCheck', { health, timestamp: new Date() });
            if (health === HealthStatus.UNHEALTHY) {
                this.logger.warn(`Agent ${this.name} is unhealthy`);
            }
        }, interval);
    }
    /**
     * Get circuit breaker configuration
     * @returns Circuit breaker config
     */
    getCircuitBreakerConfig() {
        return {
            failureThreshold: this.config.metadata?.circuitBreaker?.failureThreshold || 5,
            successThreshold: this.config.metadata?.circuitBreaker?.successThreshold || 2,
            timeout: this.config.metadata?.circuitBreaker?.timeout || 60000,
            halfOpenRequests: this.config.metadata?.circuitBreaker?.halfOpenRequests || 3
        };
    }
    /**
     * Get retry policy for a command type
     * @param commandType - Type of command
     * @returns Retry policy
     */
    getRetryPolicy(commandType) {
        const defaultPolicy = {
            maxAttempts: 3,
            backoffStrategy: 'exponential',
            retryableErrors: ['TIMEOUT_ERROR', 'NETWORK_ERROR'],
            timeout: 30000
        };
        return this.config.metadata?.retryPolicies?.[commandType] || defaultPolicy;
    }
    /**
     * Get CPU usage
     * @returns CPU usage percentage
     */
    async getCPUUsage() {
        // In a real implementation, this would use system metrics
        // For now, returning a mock value
        return Math.random() * 100;
    }
    /**
     * Get memory usage
     * @returns Memory usage percentage
     */
    async getMemoryUsage() {
        // In a real implementation, this would use process.memoryUsage()
        // For now, returning a mock value
        return Math.random() * 100;
    }
}
