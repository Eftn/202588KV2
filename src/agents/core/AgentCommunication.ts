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
import {
    ExecutionRequest,
    ExecutionResponse,
    TaskSubmission,
    TaskStatus,
    HealthStatus,
    GrpcConfig,
    WebSocketConfig,
    AgentError,
    ValidationError,
    TimeoutError
} from '../types';
import { Logger } from '../utils/Logger';
import { CircuitBreaker } from '../utils/CircuitBreaker';
import { RetryManager } from '../utils/RetryManager';

/**
 * Communication protocol types
 */
export enum Protocol {
    GRPC = 'grpc',
    REST = 'rest',
    WEBSOCKET = 'websocket'
}

/**
 * Request correlation data
 */
interface CorrelationData {
    requestId: string;
    timestamp: Date;
    timeout?: NodeJS.Timeout;
    resolve?: (value: any) => void;
    reject?: (error: any) => void;
}

/**
 * REST API configuration
 */
export interface RestConfig {
    baseUrl: string;
    timeout?: number;
    headers?: Record<string, string>;
    tls?: {
        rejectUnauthorized?: boolean;
        cert?: string;
        key?: string;
        ca?: string;
    };
}

/**
 * gRPC client interface (abstraction)
 */
interface GrpcClient {
    execute(request: ExecutionRequest): Promise<ExecutionResponse>;
    submitTask(request: any): Promise<TaskSubmission>;
    getTaskStatus(taskId: string): Promise<TaskStatus>;
    streamCommunication(stream: any): any;
    healthCheck(): Promise<HealthStatus>;
    close(): void;
}

/**
 * WebSocket client interface (abstraction)
 */
interface WebSocketClient {
    connect(): Promise<void>;
    disconnect(): void;
    send(message: any): void;
    on(event: string, handler: (data: any) => void): void;
    off(event: string, handler?: (data: any) => void): void;
}

/**
 * Mock gRPC client for development
 */
class MockGrpcClient implements GrpcClient {
    private logger: Logger;

    constructor() {
        this.logger = new Logger('MockGrpcClient');
    }

    async execute(request: ExecutionRequest): Promise<ExecutionResponse> {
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

    async submitTask(request: any): Promise<TaskSubmission> {
        return {
            submissionId: `sub-${Date.now()}`,
            taskId: request.taskId,
            status: TaskStatus.QUEUED,
            message: 'Task queued for processing'
        };
    }

    async getTaskStatus(taskId: string): Promise<TaskStatus> {
        return TaskStatus.COMPLETED;
    }

    streamCommunication(stream: any): any {
        // Mock implementation
        return stream;
    }

    async healthCheck(): Promise<HealthStatus> {
        return HealthStatus.HEALTHY;
    }

    close(): void {
        this.logger.info('Mock gRPC client closed');
    }
}

/**
 * Mock WebSocket client for development
 */
class MockWebSocketClient extends EventEmitter implements WebSocketClient {
    private connected: boolean = false;
    private logger: Logger;

    constructor() {
        super();
        this.logger = new Logger('MockWebSocketClient');
    }

    async connect(): Promise<void> {
        this.connected = true;
        this.emit('connect');
        this.logger.info('Mock WebSocket connected');
    }

    disconnect(): void {
        this.connected = false;
        this.emit('disconnect');
        this.logger.info('Mock WebSocket disconnected');
    }

    send(message: any): void {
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
    private logger: Logger;
    private grpcClient?: GrpcClient;
    private wsClient?: WebSocketClient;
    private circuitBreaker: CircuitBreaker;
    private retryManager: RetryManager;
    private correlations: Map<string, CorrelationData>;
    private requestCounter: number = 0;

    constructor() {
        super();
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
    async initializeGrpc(config: GrpcConfig): Promise<void> {
        try {
            // In production, this would initialize actual gRPC client
            this.grpcClient = new MockGrpcClient();
            this.logger.info('gRPC communication initialized');
        } catch (error) {
            this.logger.error('Failed to initialize gRPC:', error);
            throw new AgentError(
                'Failed to initialize gRPC communication',
                'GRPC_INIT_ERROR',
                false,
                { config, error }
            );
        }
    }

    /**
     * Initialize WebSocket communication
     * @param config - WebSocket configuration
     */
    async initializeWebSocket(config: WebSocketConfig): Promise<void> {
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
        } catch (error) {
            this.logger.error('Failed to initialize WebSocket:', error);
            throw new AgentError(
                'Failed to initialize WebSocket communication',
                'WEBSOCKET_INIT_ERROR',
                false,
                { config, error }
            );
        }
    }

    /**
     * Execute a synchronous operation via gRPC
     * @param request - Execution request
     * @returns Execution response
     */
    async executeGrpc(request: ExecutionRequest): Promise<ExecutionResponse> {
        if (!this.grpcClient) {
            throw new AgentError('gRPC client not initialized', 'GRPC_NOT_INITIALIZED', false);
        }

        return this.circuitBreaker.execute(async () => {
            return this.retryManager.executeWithRetry(
                async () => {
                    const response = await this.grpcClient!.execute(request);
                    this.emit('grpc:response', { request, response });
                    return response;
                },
                {
                    maxAttempts: 3,
                    backoffStrategy: 'exponential' as any,
                    retryableErrors: ['UNAVAILABLE', 'DEADLINE_EXCEEDED'],
                    timeout: request.timeout || 30000
                }
            );
        });
    }

    /**
     * Submit an asynchronous task via gRPC
     * @param task - Task to submit
     * @returns Task submission result
     */
    async submitTaskGrpc(task: any): Promise<TaskSubmission> {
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
    async getTaskStatusGrpc(taskId: string): Promise<TaskStatus> {
        if (!this.grpcClient) {
            throw new AgentError('gRPC client not initialized', 'GRPC_NOT_INITIALIZED', false);
        }

        return this.grpcClient.getTaskStatus(taskId);
    }

    /**
     * Perform health check via gRPC
     * @returns Health status
     */
    async healthCheckGrpc(): Promise<HealthStatus> {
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
    async restRequest(
        config: RestConfig,
        method: string,
        path: string,
        data?: any
    ): Promise<any> {
        const url = new URL(path, config.baseUrl);
        const isHttps = url.protocol === 'https:';

        const options: http.RequestOptions = {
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
                        } else {
                            reject(new AgentError(
                                `REST request failed with status ${res.statusCode}`,
                                'REST_ERROR',
                                res.statusCode >= 500,
                                { status: res.statusCode, data: parsed }
                            ));
                        }
                    } catch (error) {
                        reject(new ValidationError(`Failed to parse response: ${error.message}`));
                    }
                });
            });

            req.on('error', (error) => {
                reject(new AgentError(
                    `REST request failed: ${error.message}`,
                    'NETWORK_ERROR',
                    true,
                    { error }
                ));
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
    sendWebSocketMessage(message: any): void {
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
    async sendAndWait(
        protocol: Protocol,
        request: any,
        timeout: number = 30000
    ): Promise<any> {
        const requestId = this.generateRequestId();
        const correlatedRequest = { ...request, requestId };

        return new Promise((resolve, reject) => {
            // Set up correlation
            const correlation: CorrelationData = {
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
            } catch (error) {
                this.correlations.delete(requestId);
                clearTimeout(correlation.timeout);
                reject(error);
            }
        });
    }

    /**
     * Close all communication channels
     */
    async close(): Promise<void> {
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
    private handleWsConnect(): void {
        this.logger.info('WebSocket connected');
        this.emit('websocket:connected');
    }

    /**
     * Handle WebSocket disconnection
     */
    private handleWsDisconnect(): void {
        this.logger.warn('WebSocket disconnected');
        this.emit('websocket:disconnected');
    }

    /**
     * Handle WebSocket message
     * @param data - Message data
     */
    private handleWsMessage(data: any): void {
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
    private handleWsError(error: any): void {
        this.logger.error('WebSocket error:', error);
        this.emit('websocket:error', error);
    }

    /**
     * Set up WebSocket reconnection logic
     * @param config - WebSocket configuration
     */
    private setupReconnection(config: WebSocketConfig): void {
        let reconnectAttempts = 0;

        this.wsClient!.on('disconnect', async () => {
            if (reconnectAttempts >= config.maxReconnectAttempts) {
                this.logger.error('Max reconnection attempts reached');
                return;
            }

            reconnectAttempts++;
            const delay = config.reconnectInterval * reconnectAttempts;

            this.logger.info(`Attempting reconnection ${reconnectAttempts}/${config.maxReconnectAttempts} in ${delay}ms`);

            setTimeout(async () => {
                try {
                    await this.wsClient!.connect();
                    reconnectAttempts = 0;
                } catch (error) {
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
    private handleCorrelatedResponse(requestId: string, response: any): void {
        const correlation = this.correlations.get(requestId);
        if (!correlation) return;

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
    private handleCorrelatedError(requestId: string, error: any): void {
        const correlation = this.correlations.get(requestId);
        if (!correlation) return;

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
    private cleanupCorrelations(): void {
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
    private generateRequestId(): string {
        this.requestCounter++;
        return `req-${Date.now()}-${this.requestCounter}-${Math.random().toString(36).substring(2)}`;
    }
}