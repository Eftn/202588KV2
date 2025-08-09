// @ts-nocheck
/**
 * API Gateway Agent
 * 
 * Responsible for:
 * - Managing API endpoints and routing
 * - Request/response transformation
 * - API versioning and documentation
 * - Rate limiting and throttling
 */

import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
import { IAgentCapability, IAgentMessage, IExecutionContext, IExecutionResult, AgentLayer, AgentStatus } from '../../core/types';
import { MessagePriority } from '../../core/types';
import {
    ApiMethod,
    IApiEndpoint,
    IApiRequest,
    IApiResponse,
    ExecutionMessageType,
    IApiRequestMessage,
    TaskPriority
} from './types';
import { v4 as uuidv4 } from 'uuid';

interface IApiMetrics {
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    averageResponseTime: number;
    requestsPerMinute: number;
    errorRate: number;
}

interface IEndpointMetrics extends IApiMetrics {
    endpoint: string;
    method: ApiMethod;
    lastAccessed: Date;
}

export class APIGatewayAgent extends BaseAgent {
    // API endpoints registry
    private endpoints: Map<string, Map<ApiMethod, IApiEndpoint>> = new Map();

    // Request handlers
    private handlers: Map<string, (request: IApiRequest) => Promise<any>> = new Map();

    // Active requests
    private activeRequests: Map<string, {
        request: IApiRequest;
        startTime: number;
        timeout?: NodeJS.Timeout;
    }> = new Map();

    // API metrics
    private globalMetrics: IApiMetrics = {
        totalRequests: 0,
        successfulRequests: 0,
        failedRequests: 0,
        averageResponseTime: 0,
        requestsPerMinute: 0,
        errorRate: 0
    };

    // Endpoint-specific metrics
    private endpointMetrics: Map<string, IEndpointMetrics> = new Map();

    // Rate limiting
    private rateLimitStore: Map<string, {
        requests: number;
        windowStart: Date;
    }> = new Map();

    // API configuration
    private config = {
        defaultTimeout: 30000, // 30 seconds
        maxRequestSize: 10 * 1024 * 1024, // 10MB
        enableCors: true,
        corsOrigins: ['*'],
        enableCompression: true,
        enableMetrics: true,
        enableRateLimiting: true,
        globalRateLimit: {
            requests: 1000,
            window: 60 // seconds
        }
    };

    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'api-gateway-agent',
            'APIGatewayAgent',
            // @ts-ignore - TODO: Fix missing import

            AgentType.EXECUTION_AGENT,
            // @ts-ignore - TODO: Fix missing import

            AgentCategory.EXECUTION,
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.EXECUTION,
            [
                {
                    name: 'register_endpoint',
                    description: 'Register an API endpoint',
                    version: '1.0.0',
                    inputSchema: {
                        endpoint: 'IApiEndpoint'
                    },
                    outputSchema: {
                        success: 'boolean',
                        endpointId: 'string'
                    }
                },
                {
                    name: 'unregister_endpoint',
                    description: 'Unregister an API endpoint',
                    version: '1.0.0',
                    inputSchema: {
                        path: 'string',
                        method: 'ApiMethod'
                    },
                    outputSchema: {
                        success: 'boolean'
                    }
                },
                {
                    name: 'handle_request',
                    description: 'Handle an API request',
                    version: '1.0.0',
                    inputSchema: {
                        request: 'IApiRequest'
                    },
                    outputSchema: {
                        response: 'IApiResponse'
                    }
                }
            ]
        );

        super(config);

        // Register default endpoints
        // @ts-ignore - TODO: Fix property access

        this.registerDefaultEndpoints();
    }
    protected async onInitialize(): Promise<void> {
        this.log('info', 'API Gateway Agent initializing...');

        // Start metrics calculator
        setInterval(() => this.calculateMetrics(), 60000); // Every minute

        // Start rate limit cleanup
        setInterval(() => this.cleanupRateLimits(), 60000); // Every minute

        this.log('info', `API Gateway Agent initialized with ${this.endpoints.size} endpoints`);
    }

    protected async onExecute(context: IExecutionContext, ...args: any[]): Promise<any> {
        return {
            endpoints: this.getEndpointsList(),
            metrics: this.globalMetrics,
            activeRequests: this.activeRequests.size,
            config: this.config
        };
    }

    protected async onMessage(message: IAgentMessage): Promise<void> {
        switch (message.type) {
            case ExecutionMessageType.API_REQUEST:
                await this.handleApiRequest(message as IApiRequestMessage);
                break;

            case ExecutionMessageType.REGISTER_ENDPOINT:
                await this.handleRegisterEndpoint(message);
                break;

            case ExecutionMessageType.UNREGISTER_ENDPOINT:
                await this.handleUnregisterEndpoint(message);
                break;

            default:
                this.log('warn', `Unhandled message type: ${message.type}`);
        }
    }

    /**
     * Handle API request
     */
    private async handleApiRequest(message: IApiRequestMessage): Promise<void> {
        const { request } = message.payload.data;
        const startTime = Date.now();

        // Assign request ID if not provided
        if (!request.id) {
            request.id = uuidv4();
        }

        // Add to active requests
        const timeout = setTimeout(() => {
            this.handleRequestTimeout(request.id);
        }, this.config.defaultTimeout);

        this.activeRequests.set(request.id, {
            request,
            startTime,
            timeout
        });

        try {
            // Check rate limits
            if (this.config.enableRateLimiting) {
                const rateLimitCheck = await this.checkRateLimit(request);
                if (!rateLimitCheck.allowed) {
                    throw new Error(`Rate limit exceeded: ${rateLimitCheck.reason}`);
                }
            }

            // Find matching endpoint
            const endpoint = this.findEndpoint(request.endpoint, request.method);
            if (!endpoint) {
                throw new Error(`Endpoint not found: ${request.method} ${request.endpoint}`);
            }

            // Authentication check
            if (endpoint.authentication) {
                const authCheck = await this.checkAuthentication(request);
                if (!authCheck.authenticated) {
                    throw new Error(`Authentication failed: ${authCheck.reason}`);
                }
            }

            // Authorization check
            if (endpoint.authorization && endpoint.authorization.length > 0) {
                const authzCheck = await this.checkAuthorization(request, endpoint.authorization);
                if (!authzCheck.authorized) {
                    throw new Error(`Authorization failed: ${authzCheck.reason}`);
                }
            }

            // Validation
            if (endpoint.validation) {
                const validationResult = await this.validateRequest(request, endpoint.validation);
                if (!validationResult.valid) {
                    throw new Error(`Validation failed: ${validationResult.errors?.join(', ')}`);
                }
            }

            // Get handler
            const handler = this.handlers.get(endpoint.handler);
            if (!handler) {
                throw new Error(`Handler not found: ${endpoint.handler}`);
            }

            // Execute handler
            const result = await handler(request);

            // Create response
            const response: IApiResponse = {
                requestId: request.id,
                status: 200,
                headers: {
                    'content-type': 'application/json',
                    'x-request-id': request.id
                },
                body: result,
                duration: Date.now() - startTime,
                timestamp: new Date()
            };

            // Update metrics
            this.updateMetrics(endpoint, true, response.duration);

            // Send response
            await this.sendResponse(message.from, response);

        } catch (error: any) {
            // Handle error
            const response: IApiResponse = {
                requestId: request.id,
                status: error.message.includes('not found') ? 404 :
                    error.message.includes('Authentication') ? 401 :
                        error.message.includes('Authorization') ? 403 :
                            error.message.includes('Validation') ? 400 :
                                error.message.includes('Rate limit') ? 429 : 500,
                headers: {
                    'content-type': 'application/json',
                    'x-request-id': request.id
                },
                body: {
                    error: error.message,
                    requestId: request.id
                },
                duration: Date.now() - startTime,
                timestamp: new Date()
            };

            // Update metrics
            const endpoint = this.findEndpoint(request.endpoint, request.method);
            if (endpoint) {
                this.updateMetrics(endpoint, false, response.duration);
            }

            // Send error response
            await this.sendResponse(message.from, response);

        } finally {
            // Cleanup
            clearTimeout(timeout);
            this.activeRequests.delete(request.id);
        }
    }

    /**
     * Handle request timeout
     */
    private async handleRequestTimeout(requestId: string): Promise<void> {
        const activeRequest = this.activeRequests.get(requestId);
        if (!activeRequest) return;

        const response: IApiResponse = {
            requestId,
            status: 504,
            headers: {
                'content-type': 'application/json',
                'x-request-id': requestId
            },
            body: {
                error: 'Request timeout',
                requestId
            },
            duration: Date.now() - activeRequest.startTime,
            timestamp: new Date()
        };

        // Update metrics
        this.globalMetrics.failedRequests++;

        // Clean up
        this.activeRequests.delete(requestId);

        this.log('warn', `Request timeout: ${requestId}`);
    }

    /**
     * Find matching endpoint
     */
    private findEndpoint(path: string, method: ApiMethod): IApiEndpoint | null {
        // Try exact match first
        const exactMatch = this.endpoints.get(path)?.get(method);
        if (exactMatch) return exactMatch;

        // Try pattern matching
        for (const [endpointPath, methods] of this.endpoints) {
            if (this.matchPath(path, endpointPath)) {
                const endpoint = methods.get(method);
                if (endpoint) return endpoint;
            }
        }

        return null;
    }

    /**
     * Match request path with endpoint pattern
     */
    private matchPath(requestPath: string, pattern: string): boolean {
        // Convert pattern to regex
        const regexPattern = pattern
            .replace(/:[^/]+/g, '([^/]+)') // Replace :param with capture group
            .replace(/\*/g, '.*'); // Replace * with wildcard

        const regex = new RegExp(`^${regexPattern}$`);
        return regex.test(requestPath);
    }

    /**
     * Extract path parameters
     */
    private extractPathParams(requestPath: string, pattern: string): Record<string, string> {
        const params: Record<string, string> = {};

        // Extract parameter names
        const paramNames: string[] = [];
        const regexPattern = pattern.replace(/:([^/]+)/g, (match, paramName) => {
            paramNames.push(paramName);
            return '([^/]+)';
        });

        const regex = new RegExp(`^${regexPattern}$`);
        const matches = requestPath.match(regex);

        if (matches) {
            for (let i = 0; i < paramNames.length; i++) {
                params[paramNames[i]] = matches[i + 1];
            }
        }

        return params;
    }

    /**
     * Check rate limits
     */
    private async checkRateLimit(request: IApiRequest): Promise<{ allowed: boolean; reason?: string }> {
        const key = request.user?.id || request.headers['x-forwarded-for'] || 'anonymous';
        const now = new Date();

        let rateLimitData = this.rateLimitStore.get(key);

        if (!rateLimitData ||
            (now.getTime() - rateLimitData.windowStart.getTime()) > this.config.globalRateLimit.window * 1000) {
            // New window
            rateLimitData = {
                requests: 1,
                windowStart: now
            };
            this.rateLimitStore.set(key, rateLimitData);
            return { allowed: true };
        }

        // Check limit
        if (rateLimitData.requests >= this.config.globalRateLimit.requests) {
            return {
                allowed: false,
                reason: `Rate limit exceeded: ${this.config.globalRateLimit.requests} requests per ${this.config.globalRateLimit.window} seconds`
            };
        }

        // Increment counter
        rateLimitData.requests++;
        return { allowed: true };
    }

    /**
     * Check authentication
     */
    private async checkAuthentication(request: IApiRequest): Promise<{ authenticated: boolean; reason?: string }> {
        // Check for auth token
        const authHeader = request.headers['authorization'];
        if (!authHeader) {
            return { authenticated: false, reason: 'Missing authorization header' };
        }

        // Validate token (simplified)
        if (!authHeader.startsWith('Bearer ')) {
            return { authenticated: false, reason: 'Invalid authorization format' };
        }

        // In real implementation, validate with IdentityVerificationAgent
        return { authenticated: true };
    }

    /**
     * Check authorization
     */
    private async checkAuthorization(
        request: IApiRequest,
        requiredRoles: string[]
    ): Promise<{ authorized: boolean; reason?: string }> {
        if (!request.user) {
            return { authorized: false, reason: 'User not authenticated' };
        }

        // Check if user has required roles
        const hasRole = requiredRoles.some(role => request.user!.roles.includes(role));

        if (!hasRole) {
            return {
                authorized: false,
                reason: `Missing required roles: ${requiredRoles.join(', ')}`
            };
        }

        return { authorized: true };
    }

    /**
     * Validate request
     */
    private async validateRequest(
        request: IApiRequest,
        validation: any
    ): Promise<{ valid: boolean; errors?: string[] }> {
        const errors: string[] = [];

        // Validate params
        if (validation.params) {
            const paramErrors = this.validateObject(request.params || {}, validation.params);
            errors.push(...paramErrors);
        }

        // Validate query
        if (validation.query) {
            const queryErrors = this.validateObject(request.query || {}, validation.query);
            errors.push(...queryErrors);
        }

        // Validate body
        if (validation.body) {
            const bodyErrors = this.validateObject(request.body || {}, validation.body);
            errors.push(...bodyErrors);
        }

        return {
            valid: errors.length === 0,
            errors: errors.length > 0 ? errors : undefined
        };
    }

    /**
     * Validate object against schema (simplified)
     */
    private validateObject(obj: any, schema: any): string[] {
        const errors: string[] = [];

        // Check required fields
        if (schema.required) {
            for (const field of schema.required) {
                if (!(field in obj)) {
                    errors.push(`Missing required field: ${field}`);
                }
            }
        }

        // Check field types
        if (schema.properties) {
            for (const [field, fieldSchema] of Object.entries(schema.properties)) {
                if (field in obj) {
                    const value = obj[field];
                    const expectedType = (fieldSchema as any).type;

                    if (expectedType && typeof value !== expectedType) {
                        errors.push(`Invalid type for ${field}: expected ${expectedType}, got ${typeof value}`);
                    }
                }
            }
        }

        return errors;
    }

    /**
     * Update metrics
     */
    private updateMetrics(endpoint: IApiEndpoint, success: boolean, duration: number): void {
        // Update global metrics
        this.globalMetrics.totalRequests++;
        if (success) {
            this.globalMetrics.successfulRequests++;
        } else {
            this.globalMetrics.failedRequests++;
        }

        // Update average response time
        const totalTime = this.globalMetrics.averageResponseTime * (this.globalMetrics.totalRequests - 1) + duration;
        this.globalMetrics.averageResponseTime = totalTime / this.globalMetrics.totalRequests;

        // Update endpoint metrics
        const metricsKey = `${endpoint.method}:${endpoint.path}`;
        const endpointMetric = this.endpointMetrics.get(metricsKey);

        if (endpointMetric) {
            endpointMetric.totalRequests++;
            if (success) {
                endpointMetric.successfulRequests++;
            } else {
                endpointMetric.failedRequests++;
            }

            const endpointTotalTime = endpointMetric.averageResponseTime * (endpointMetric.totalRequests - 1) + duration;
            endpointMetric.averageResponseTime = endpointTotalTime / endpointMetric.totalRequests;
            endpointMetric.lastAccessed = new Date();
        }
    }

    /**
     * Send response
     */
    private async sendResponse(target: string, response: IApiResponse): Promise<void> {
        await this.sendMessage(
            target,
            ExecutionMessageType.API_RESPONSE,
            response,
            MessagePriority.NORMAL
        );
    }

    /**
     * Calculate metrics
     */
    private calculateMetrics(): void {
        // Calculate requests per minute
        const recentRequests = Array.from(this.endpointMetrics.values())
            .reduce((sum, metric) => {
                const minuteAgo = new Date(Date.now() - 60000);
                return sum + (metric.lastAccessed > minuteAgo ? metric.totalRequests : 0);
            }, 0);

        this.globalMetrics.requestsPerMinute = recentRequests;

        // Calculate error rate
        this.globalMetrics.errorRate = this.globalMetrics.totalRequests > 0
            ? (this.globalMetrics.failedRequests / this.globalMetrics.totalRequests) * 100
            : 0;

        // Update endpoint metrics
        for (const metric of this.endpointMetrics.values()) {
            metric.errorRate = metric.totalRequests > 0
                ? (metric.failedRequests / metric.totalRequests) * 100
                : 0;
        }
    }

    /**
     * Clean up old rate limit entries
     */
    private cleanupRateLimits(): void {
        const now = new Date();
        const windowDuration = this.config.globalRateLimit.window * 1000;

        for (const [key, data] of this.rateLimitStore) {
            if (now.getTime() - data.windowStart.getTime() > windowDuration) {
                this.rateLimitStore.delete(key);
            }
        }
    }

    /**
     * Generate API documentation
     */
    private generateApiDocumentation(): any {
        const docs = {
            title: 'KokaviyahsGuard API',
            version: '1.0.0',
            description: 'AI Agent Orchestra API Gateway',
            baseUrl: '/api',
            endpoints: [] as any[]
        };

        for (const [path, methods] of this.endpoints) {
            for (const [method, endpoint] of methods) {
                docs.endpoints.push({
                    path,
                    method,
                    description: endpoint.description,
                    authentication: endpoint.authentication,
                    authorization: endpoint.authorization,
                    rateLimit: endpoint.rateLimit,
                    validation: endpoint.validation,
                    timeout: endpoint.timeout || this.config.defaultTimeout
                });
            }
        }

        return docs;
    }

    /**
     * Get endpoints list
     */
    private getEndpointsList(): any[] {
        const endpoints: any[] = [];

        for (const [path, methods] of this.endpoints) {
            for (const [method, endpoint] of methods) {
                endpoints.push({
                    path,
                    method,
                    handler: endpoint.handler,
                    authentication: endpoint.authentication,
                    authorization: endpoint.authorization
                });
            }
        }

        return endpoints;
    }

    /**
     * Request agent status
     */
    private async requestAgentStatus(agentId: string): Promise<any> {
        // In real implementation, query the agent
        return {
            agentId,
            status: 'active',
            health: { healthy: true }
        };
    }

    /**
     * Handle endpoint registration
     */
    private async handleRegisterEndpoint(message: IAgentMessage): Promise<void> {
        const { endpoint } = message.payload;

        // @ts-ignore - TODO: Fix property access


        this.registerEndpoint(endpoint);

        await this.sendMessage(
            message.from,
            ExecutionMessageType.API_RESPONSE,
            {
                success: true,
                endpointId: `${endpoint.method}:${endpoint.path}`
            },
            MessagePriority.NORMAL
        );
    }

    /**
     * Handle endpoint unregistration
     */
    private async handleUnregisterEndpoint(message: IAgentMessage): Promise<void> {
        const { path, method } = message.payload;

        const methods = this.endpoints.get(path);
        if (methods) {
            methods.delete(method);
            if (methods.size === 0) {
                this.endpoints.delete(path);
            }
        }

        await this.sendMessage(
            message.from,
            ExecutionMessageType.API_RESPONSE,
            { success: true },
            MessagePriority.NORMAL
        );
    }

    protected async onShutdown(): Promise<void> {
        // Cancel all active requests
        for (const [requestId, activeRequest] of this.activeRequests) {
            if (activeRequest.timeout) {
                clearTimeout(activeRequest.timeout);
            }
        }

        this.activeRequests.clear();

        this.log('info', 'API Gateway Agent shut down', {
            totalRequests: this.globalMetrics.totalRequests,
            endpoints: this.endpoints.size
        });
    }

    protected async onHealthCheck(): Promise<any> {
        return {
            endpoints: this.endpoints.size,
            activeRequests: this.activeRequests.size,
            metrics: this.globalMetrics,
            rateLimitEntries: this.rateLimitStore.size
        };
    }

    /**
     * Get agent configuration
     */
    public getConfig(): AgentConfig {
        return this.context.config;
    }

    /**
     * Get agent status
     */
    public getStatus(): string {
        return this.context.config.status;
    }


    protected async onProcess(request: any): Promise<any> {
        // Process the request
        return { success: true, data: request };
    }

    protected calculateConfidence(result: any): number {
        // Calculate confidence score based on result
        return result && result.success ? 0.95 : 0.5;
    }
}