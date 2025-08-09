/**
 * Base Agent Class for KokaviYAH'sGuard System
 * All 93+ agents extend this base class
 */
import { EventEmitter } from '../../../utils/BrowserEventEmitter';
import { AgentStatus, MessageType, masterOrchestrator } from './MasterOrchestrator';
import { MessagePriority } from './types';
export var ConfidenceLevel;
(function (ConfidenceLevel) {
    ConfidenceLevel["HIGH"] = "HIGH";
    ConfidenceLevel["MEDIUM"] = "MEDIUM";
    ConfidenceLevel["LOW"] = "LOW";
})(ConfidenceLevel || (ConfidenceLevel = {}));
/**
 * Helper function to create agent configuration
 */
export function createAgentConfig(id, name, type, category, layer, capabilities, dependencies = [], priority = 1) {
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
export class BaseAgent extends EventEmitter {
    constructor(config) {
        super();
        Object.defineProperty(this, "context", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "isRunning", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "processingQueue", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "heartbeatInterval", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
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
    async initialize() {
        try {
            console.log(`🚀 Initializing ${this.context.config.name}...`);
            // Register with master orchestrator
            masterOrchestrator.registerAgent(this.context.config);
            // Perform agent-specific initialization
            await this.onInitialize();
            // Start heartbeat
            this.startHeartbeat();
            // Update status
            this.updateStatus(AgentStatus.READY);
            this.isRunning = true;
            console.log(`✅ ${this.context.config.name} initialized successfully`);
            this.emit('initialized', this.context.config);
        }
        catch (error) {
            console.error(`❌ Failed to initialize ${this.context.config.name}:`, error);
            this.updateStatus(AgentStatus.ERROR);
            throw error;
        }
    }
    /**
     * Process a request
     */
    async process(request) {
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
        }
        catch (error) {
            const processingTime = Date.now() - startTime;
            this.updateMetrics(false, processingTime, error);
            this.updateStatus(AgentStatus.ERROR);
            return {
                success: false,
                error: error,
                processingTime
            };
        }
    }
    /**
     * Send message to another agent
     */
    async sendMessage(to, type, payload, priority = MessagePriority.NORMAL) {
        // Convert extended message type to base MessageType for orchestrator
        let baseType;
        if (Object.values(MessageType).includes(type)) {
            baseType = type;
        }
        else {
            // For custom message types, use EVENT as the base type
            baseType = MessageType.EVENT;
        }
        return masterOrchestrator.sendMessage({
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
    async handleMessage(message) {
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
        }
        catch (error) {
            console.error(`Error handling message in ${this.context.config.name}:`, error);
            throw error;
        }
    }
    /**
     * Shutdown the agent
     */
    async shutdown() {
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
     * Optional methods that can be overridden
     */
    async onShutdown() {
        // Default: no additional shutdown logic
    }
    shouldCache(request, result) {
        // Default: cache all successful results
        return true;
    }
    async handleCommand(payload) {
        // Default command handling
        if (payload.command === 'SHUTDOWN') {
            await this.shutdown();
        }
    }
    async handleQuery(payload) {
        // Default query handling
        return { status: this.context.config.status, metrics: this.context.metrics };
    }
    async handleEvent(payload) {
        // Default event handling
        this.emit('externalEvent', payload);
    }
    /**
     * Helper methods
     */
    updateStatus(status) {
        // @ts-ignore - TODO: Fix property access
        this.context.config.status = status;
        masterOrchestrator.updateAgentStatus(this.context.config.id, status);
    }
    updateMetrics(success, processingTime, error) {
        const metrics = this.context.metrics;
        if (success) {
            metrics.successfulRequests++;
        }
        else {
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
    cacheResult(request, result) {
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
    getCachedResult(request) {
        const cacheKey = this.generateCacheKey(request);
        const cached = this.context.cache.get(cacheKey);
        if (cached) {
            // Check if cache is still valid (default: 5 minutes)
            const cacheAge = Date.now() - cached.timestamp.getTime();
            if (cacheAge < 5 * 60 * 1000) {
                cached.hits++;
                return cached.result;
            }
            else {
                // @ts-ignore - TODO: Fix property access
                this.context.cache.delete(cacheKey);
            }
        }
        return null;
    }
    generateCacheKey(request) {
        return `${this.context.config.id}:${JSON.stringify(request)}`;
    }
    startHeartbeat() {
        this.heartbeatInterval = window.setInterval(() => {
            this.sendMessage('MASTER_ORCHESTRATOR', MessageType.HEARTBEAT, {
                agentId: this.context.config.id,
                status: this.context.config.status,
                metrics: this.context.metrics
            }, MessagePriority.LOW);
        }, 30000); // Every 30 seconds
    }
    /**
     * Get confidence level from numeric confidence
     */
    getConfidenceLevel(confidence) {
        if (confidence >= 90)
            return ConfidenceLevel.HIGH;
        if (confidence >= 70)
            return ConfidenceLevel.MEDIUM;
        return ConfidenceLevel.LOW;
    }
    /**
     * Log agent activity
     */
    log(level, message, data) {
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
export { AgentStatus, AgentType, AgentCategory, SystemLayer, MessageType } from './MasterOrchestrator';
export { MessagePriority } from './types';
