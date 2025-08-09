/**
 * Agent Communication component for ClaimIQ
 *
 * This component provides:
 * - gRPC service definitions and implementation
 * - REST API client/server
 * - WebSocket support for real-time updates
 * - Request/response correlation
 */
import { EventEmitter } from 'events';
import * as http from 'http';
import * as https from 'https';
import { TaskStatus, HealthStatus, AgentError, ValidationError, TimeoutError } from '../types';
import { Logger } from '../utils/Logger';
import { CircuitBreaker } from '../utils/CircuitBreaker';
import { RetryManager } from '../utils/RetryManager';
/**
 * Communication protocol types
 */
export var Protocol;
(function (Protocol) {
    Protocol["GRPC"] = "grpc";
    Protocol["REST"] = "rest";
    Protocol["WEBSOCKET"] = "websocket";
})(Protocol || (Protocol = {}));
/**
 * Mock gRPC client for development
 */
class MockGrpcClient {
    constructor() {
        Object.defineProperty(this, "logger", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.logger = new Logger('MockGrpcClient');
    }
    async execute(request) {
        this.logger.debug('Mock gRPC execute:', request);
        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 100));
        return {
            requestId: request.requestId,
            success: true,
            result: { mock: true, processed: request.parameters },
            executionTime: 100
        };
    }
    async submitTask(request) {
        return {
            submissionId: `sub-${Date.now()}`,
            taskId: request.taskId,
            status: TaskStatus.QUEUED,
            message: 'Task queued for processing'
        };
    }
    async getTaskStatus(taskId) {
        return TaskStatus.COMPLETED;
    }
    streamCommunication(stream) {
        // Mock implementation
        return stream;
    }
    async healthCheck() {
        return HealthStatus.HEALTHY;
    }
    close() {
        this.logger.info('Mock gRPC client closed');
    }
}
/**
 * Mock WebSocket client for development
 */
class MockWebSocketClient extends EventEmitter {
    constructor() {
        super();
        Object.defineProperty(this, "connected", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "logger", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.logger = new Logger('MockWebSocketClient');
    }
    async connect() {
        this.connected = true;
        this.emit('connect');
        this.logger.info('Mock WebSocket connected');
    }
    disconnect() {
        this.connected = false;
        this.emit('disconnect');
        this.logger.info('Mock WebSocket disconnected');
    }
    send(message) {
        if (!this.connected) {
            throw new Error('WebSocket not connected');
        }
        // Echo back for testing
        setTimeout(() => {
            this.emit('message', { echo: message });
        }, 10);
    }
}
/**
 * Agent Communication class
 */
export class AgentCommunication extends EventEmitter {
    constructor() {
        super();
        Object.defineProperty(this, "logger", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "grpcClient", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "wsClient", {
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
        Object.defineProperty(this, "correlations", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "requestCounter", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        this.logger = new Logger('AgentCommunication');
        this.correlations = new Map();
        // Initialize fault tolerance
        this.circuitBreaker = new CircuitBreaker({
            failureThreshold: 5,
            successThreshold: 2,
            timeout: 60000,
            halfOpenRequests: 3
        });
        this.retryManager = new RetryManager();
        // Clean up expired correlations periodically
        setInterval(() => this.cleanupCorrelations(), 60000); // Every minute
    }
    /**
     * Initialize gRPC communication
     * @param config - gRPC configuration
     */
    async initializeGrpc(config) {
        try {
            // In production, this would initialize actual gRPC client
            this.grpcClient = new MockGrpcClient();
            this.logger.info('gRPC communication initialized');
        }
        catch (error) {
            this.logger.error('Failed to initialize gRPC:', error);
            throw new AgentError('Failed to initialize gRPC communication', 'GRPC_INIT_ERROR', false, { config, error });
        }
    }
    /**
     * Initialize WebSocket communication
     * @param config - WebSocket configuration
     */
    async initializeWebSocket(config) {
        try {
            // In production, this would initialize actual WebSocket client
            this.wsClient = new MockWebSocketClient();
            // Set up event handlers
            this.wsClient.on('connect', () => this.handleWsConnect());
            this.wsClient.on('disconnect', () => this.handleWsDisconnect());
            this.wsClient.on('message', (data) => this.handleWsMessage(data));
            this.wsClient.on('error', (error) => this.handleWsError(error));
            // Connect
            await this.wsClient.connect();
            // Set up reconnection logic
            if (config.reconnect) {
                this.setupReconnection(config);
            }
            this.logger.info('WebSocket communication initialized');
        }
        catch (error) {
            this.logger.error('Failed to initialize WebSocket:', error);
            throw new AgentError('Failed to initialize WebSocket communication', 'WEBSOCKET_INIT_ERROR', false, { config, error });
        }
    }
    /**
     * Execute a synchronous operation via gRPC
     * @param request - Execution request
     * @returns Execution response
     */
    async executeGrpc(request) {
        if (!this.grpcClient) {
            throw new AgentError('gRPC client not initialized', 'GRPC_NOT_INITIALIZED', false);
        }
        return this.circuitBreaker.execute(async () => {
            return this.retryManager.executeWithRetry(async () => {
                const response = await this.grpcClient.execute(request);
                this.emit('grpc:response', { request, response });
                return response;
            }, {
                maxAttempts: 3,
                backoffStrategy: 'exponential',
                retryableErrors: ['UNAVAILABLE', 'DEADLINE_EXCEEDED'],
                timeout: request.timeout || 30000
            });
        });
    }
    /**
     * Submit an asynchronous task via gRPC
     * @param task - Task to submit
     * @returns Task submission result
     */
    async submitTaskGrpc(task) {
        if (!this.grpcClient) {
            throw new AgentError('gRPC client not initialized', 'GRPC_NOT_INITIALIZED', false);
        }
        return this.grpcClient.submitTask(task);
    }
    /**
     * Get task status via gRPC
     * @param taskId - Task ID
     * @returns Task status
     */
    async getTaskStatusGrpc(taskId) {
        if (!this.grpcClient) {
            throw new AgentError('gRPC client not initialized', 'GRPC_NOT_INITIALIZED', false);
        }
        return this.grpcClient.getTaskStatus(taskId);
    }
    /**
     * Perform health check via gRPC
     * @returns Health status
     */
    async healthCheckGrpc() {
        if (!this.grpcClient) {
            throw new AgentError('gRPC client not initialized', 'GRPC_NOT_INITIALIZED', false);
        }
        return this.grpcClient.healthCheck();
    }
    /**
     * Make a REST API request
     * @param config - REST configuration
     * @param method - HTTP method
     * @param path - API path
     * @param data - Request data
     * @returns Response data
     */
    async restRequest(config, method, path, data) {
        const url = new URL(path, config.baseUrl);
        const isHttps = url.protocol === 'https:';
        const options = {
            method,
            hostname: url.hostname,
            port: url.port,
            path: url.pathname + url.search,
            headers: {
                'Content-Type': 'application/json',
                ...config.headers
            },
            timeout: config.timeout || 30000
        };
        // Add TLS options if HTTPS
        if (isHttps && config.tls) {
            Object.assign(options, {
                rejectUnauthorized: config.tls.rejectUnauthorized,
                cert: config.tls.cert,
                key: config.tls.key,
                ca: config.tls.ca
            });
        }
        return new Promise((resolve, reject) => {
            const httpModule = isHttps ? https : http;
            const req = httpModule.request(options, (res) => {
                let responseData = '';
                res.on('data', (chunk) => {
                    responseData += chunk;
                });
                res.on('end', () => {
                    try {
                        const parsed = JSON.parse(responseData);
                        if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
                            resolve(parsed);
                        }
                        else {
                            reject(new AgentError(`REST request failed with status ${res.statusCode}`, 'REST_ERROR', res.statusCode >= 500, { status: res.statusCode, data: parsed }));
                        }
                    }
                    catch (error) {
                        reject(new ValidationError(`Failed to parse response: ${error.message}`));
                    }
                });
            });
            req.on('error', (error) => {
                reject(new AgentError(`REST request failed: ${error.message}`, 'NETWORK_ERROR', true, { error }));
            });
            req.on('timeout', () => {
                req.destroy();
                reject(new TimeoutError('REST request timed out', config.timeout || 30000));
            });
            if (data) {
                req.write(JSON.stringify(data));
            }
            req.end();
        });
    }
    /**
     * Send a message via WebSocket
     * @param message - Message to send
     */
    sendWebSocketMessage(message) {
        if (!this.wsClient) {
            throw new AgentError('WebSocket client not initialized', 'WEBSOCKET_NOT_INITIALIZED', false);
        }
        this.wsClient.send(message);
        this.emit('websocket:sent', message);
    }
    /**
     * Send a request and wait for correlated response
     * @param protocol - Communication protocol
     * @param request - Request data
     * @param timeout - Response timeout
     * @returns Response data
     */
    async sendAndWait(protocol, request, timeout = 30000) {
        const requestId = this.generateRequestId();
        const correlatedRequest = { ...request, requestId };
        return new Promise((resolve, reject) => {
            // Set up correlation
            const correlation = {
                requestId,
                timestamp: new Date(),
                resolve,
                reject
            };
            // Set timeout
            correlation.timeout = setTimeout(() => {
                this.correlations.delete(requestId);
                reject(new TimeoutError(`Request ${requestId} timed out`, timeout));
            }, timeout);
            this.correlations.set(requestId, correlation);
            // Send request based on protocol
            try {
                switch (protocol) {
                    case Protocol.GRPC:
                        this.executeGrpc(correlatedRequest)
                            .then(response => this.handleCorrelatedResponse(requestId, response))
                            .catch(error => this.handleCorrelatedError(requestId, error));
                        break;
                    case Protocol.WEBSOCKET:
                        this.sendWebSocketMessage(correlatedRequest);
                        break;
                    default:
                        throw new ValidationError(`Unsupported protocol: ${protocol}`);
                }
            }
            catch (error) {
                this.correlations.delete(requestId);
                clearTimeout(correlation.timeout);
                reject(error);
            }
        });
    }
    /**
     * Close all communication channels
     */
    async close() {
        // Close gRPC
        if (this.grpcClient) {
            this.grpcClient.close();
            this.grpcClient = undefined;
        }
        // Close WebSocket
        if (this.wsClient) {
            this.wsClient.disconnect();
            this.wsClient = undefined;
        }
        // Clear correlations
        for (const [id, correlation] of this.correlations) {
            if (correlation.timeout) {
                clearTimeout(correlation.timeout);
            }
            if (correlation.reject) {
                correlation.reject(new AgentError('Communication closed', 'CLOSED', false));
            }
        }
        this.correlations.clear();
        this.logger.info('Agent communication closed');
    }
    /**
     * Get communication statistics
     * @returns Statistics
     */
    getStats() {
        return {
            pendingCorrelations: this.correlations.size,
            totalRequests: this.requestCounter,
            circuitBreakerState: this.circuitBreaker.getState(),
            protocols: {
                grpc: this.grpcClient ? 'initialized' : 'not initialized',
                websocket: this.wsClient ? 'initialized' : 'not initialized'
            }
        };
    }
    // Private methods
    /**
     * Handle WebSocket connection
     */
    handleWsConnect() {
        this.logger.info('WebSocket connected');
        this.emit('websocket:connected');
    }
    /**
     * Handle WebSocket disconnection
     */
    handleWsDisconnect() {
        this.logger.warn('WebSocket disconnected');
        this.emit('websocket:disconnected');
    }
    /**
     * Handle WebSocket message
     * @param data - Message data
     */
    handleWsMessage(data) {
        this.emit('websocket:message', data);
        // Check for correlated response
        if (data.requestId && this.correlations.has(data.requestId)) {
            this.handleCorrelatedResponse(data.requestId, data);
        }
    }
    /**
     * Handle WebSocket error
     * @param error - Error object
     */
    handleWsError(error) {
        this.logger.error('WebSocket error:', error);
        this.emit('websocket:error', error);
    }
    /**
     * Set up WebSocket reconnection logic
     * @param config - WebSocket configuration
     */
    setupReconnection(config) {
        let reconnectAttempts = 0;
        this.wsClient.on('disconnect', async () => {
            if (reconnectAttempts >= config.maxReconnectAttempts) {
                this.logger.error('Max reconnection attempts reached');
                return;
            }
            reconnectAttempts++;
            const delay = config.reconnectInterval * reconnectAttempts;
            this.logger.info(`Attempting reconnection ${reconnectAttempts}/${config.maxReconnectAttempts} in ${delay}ms`);
            setTimeout(async () => {
                try {
                    await this.wsClient.connect();
                    reconnectAttempts = 0;
                }
                catch (error) {
                    this.logger.error('Reconnection failed:', error);
                }
            }, delay);
        });
    }
    /**
     * Handle correlated response
     * @param requestId - Request ID
     * @param response - Response data
     */
    handleCorrelatedResponse(requestId, response) {
        const correlation = this.correlations.get(requestId);
        if (!correlation)
            return;
        this.correlations.delete(requestId);
        if (correlation.timeout) {
            clearTimeout(correlation.timeout);
        }
        if (correlation.resolve) {
            correlation.resolve(response);
        }
    }
    /**
     * Handle correlated error
     * @param requestId - Request ID
     * @param error - Error object
     */
    handleCorrelatedError(requestId, error) {
        const correlation = this.correlations.get(requestId);
        if (!correlation)
            return;
        this.correlations.delete(requestId);
        if (correlation.timeout) {
            clearTimeout(correlation.timeout);
        }
        if (correlation.reject) {
            correlation.reject(error);
        }
    }
    /**
     * Clean up expired correlations
     */
    cleanupCorrelations() {
        const now = Date.now();
        const maxAge = 300000; // 5 minutes
        for (const [id, correlation] of this.correlations) {
            const age = now - correlation.timestamp.getTime();
            if (age > maxAge) {
                this.correlations.delete(id);
                if (correlation.timeout) {
                    clearTimeout(correlation.timeout);
                }
                if (correlation.reject) {
                    correlation.reject(new TimeoutError('Correlation expired', maxAge));
                }
            }
        }
    }
    /**
     * Generate unique request ID
     * @returns Request ID
     */
    generateRequestId() {
        this.requestCounter++;
        return `req-${Date.now()}-${this.requestCounter}-${Math.random().toString(36).substring(2)}`;
    }
}
