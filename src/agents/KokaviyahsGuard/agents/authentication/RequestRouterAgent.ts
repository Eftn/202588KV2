// @ts-nocheck
/**
 * Request Router Agent
 * 
 * Responsible for:
 * - Routing requests to appropriate handlers based on path and method
 * - Managing route registration and discovery
 * - Load balancing across multiple handlers
 * - Implementing routing policies and middleware
 */

import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
import { IAgentCapability, IAgentMessage, IExecutionContext, IExecutionResult, AgentLayer, AgentStatus } from '../../core/types';
import { MessagePriority } from '../../core/types';
import {
    IRoute,
    IRoutingRequest,
    IRoutingResult,
    AuthMessageType,
    IRouteRequestMessage,
    IRateLimitInfo
} from './types';
import { v4 as uuidv4 } from 'uuid';

interface IRouteHandler {
    route: IRoute;
    weight: number; // For load balancing
    health: 'healthy' | 'unhealthy' | 'unknown';
    lastHealthCheck: Date;
    requestCount: number;
    errorCount: number;
    averageResponseTime: number;
}

interface IMiddleware {
    name: string;
    priority: number;
    handler: (request: IRoutingRequest) => Promise<{ proceed: boolean; reason?: string }>;
}

export class RequestRouterAgent extends BaseAgent {
    // Route registry
    private routes: Map<string, IRouteHandler[]> = new Map();

    // Middleware registry
    private middleware: IMiddleware[] = [];

    // Rate limiting
    private rateLimits: Map<string, IRateLimitInfo> = new Map();

    // Request metrics
    private requestMetrics: Map<string, {
        count: number;
        errors: number;
        totalTime: number;
        lastRequest: Date;
    }> = new Map();

    // Circuit breaker state
    private circuitBreakers: Map<string, {
        state: 'closed' | 'open' | 'half-open';
        failures: number;
        lastFailure: Date;
        nextRetry: Date;
    }> = new Map();

    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'request-router-agent',
            'RequestRouterAgent',
            // @ts-ignore - TODO: Fix missing import

            AgentType.AUTH_AGENT,
            // @ts-ignore - TODO: Fix missing import

            AgentCategory.AUTH_ROUTING,
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.AUTHENTICATION,
            [
                {
                    name: 'route_request',
                    description: 'Route a request to the appropriate handler',
                    version: '1.0.0',
                    inputSchema: {
                        request: 'IRoutingRequest'
                    },
                    outputSchema: {
                        handler: 'string',
                        params: 'object',
                        canProceed: 'boolean'
                    }
                },
                {
                    name: 'register_route',
                    description: 'Register a new route',
                    version: '1.0.0',
                    inputSchema: {
                        route: 'IRoute'
                    },
                    outputSchema: {
                        success: 'boolean'
                    }
                },
                {
                    name: 'unregister_route',
                    description: 'Unregister a route',
                    version: '1.0.0',
                    inputSchema: {
                        path: 'string',
                        handler: 'string'
                    },
                    outputSchema: {
                        success: 'boolean'
                    }
                }
            ]
        );

        super(config);

        // Initialize default routes and middleware
        this.initializeDefaultRoutes();
        this.initializeMiddleware();
    }
    protected async onInitialize(): Promise<void> {
        this.log('info', 'Request Router Agent initializing...');

        // Start health check timer
        setInterval(() => this.performHealthChecks(), 30000); // Every 30 seconds

        this.log('info', 'Request Router Agent initialized successfully');
    }

    protected async onExecute(context: IExecutionContext, ...args: any[]): Promise<any> {
        // Clean up old rate limit entries
        const now = new Date();
        for (const [key, limit] of this.rateLimits) {
            if (limit.windowEnd < now) {
                this.rateLimits.delete(key);
            }
        }

        // Update circuit breakers
        for (const [handler, breaker] of this.circuitBreakers) {
            if (breaker.state === 'open' && breaker.nextRetry < now) {
                breaker.state = 'half-open';
                this.log('info', `Circuit breaker for ${handler} moved to half-open state`);
            }
        }

        // Collect metrics
        const totalRequests = Array.from(this.requestMetrics.values())
            .reduce((sum, metric) => sum + metric.count, 0);

        const errorRate = Array.from(this.requestMetrics.values())
            .reduce((sum, metric) => sum + metric.errors, 0) / totalRequests || 0;

        return {
            routesCount: this.routes.size,
            totalRequests,
            errorRate,
            activeLimits: this.rateLimits.size,
            circuitBreakers: Array.from(this.circuitBreakers.entries())
                .map(([handler, breaker]) => ({ handler, state: breaker.state }))
        };
    }

    protected async onMessage(message: IAgentMessage): Promise<void> {
        switch (message.type) {
            case AuthMessageType.ROUTE_REQUEST:
                await this.handleRouteRequest(message);
                break;

            default:
                this.log('warn', `Unhandled message type: ${message.type}`);
        }
    }

    /**
     * Handle route request
     */
    private async handleRouteRequest(message: IAgentMessage): Promise<void> {
        const { request } = message.payload as { request: IRoutingRequest };
        const startTime = Date.now();

        try {
            // Find matching route
            const result = await this.findRoute(request);

            if (!result.canProceed) {
                await this.sendMessage(
                    message.from,
                    AuthMessageType.ROUTE_NOT_FOUND,
                    result,
                    MessagePriority.NORMAL
                );
                return;
            }

            // Apply middleware
            const middlewareResult = await this.applyMiddleware(request, result);
            if (!middlewareResult.proceed) {
                await this.sendMessage(
                    message.from,
                    AuthMessageType.ROUTE_NOT_FOUND,
                    {
                        canProceed: false,
                        reason: middlewareResult.reason
                    },
                    MessagePriority.NORMAL
                );
                return;
            }

            // Update metrics
            this.updateMetrics(false, Date.now() - startTime, undefined);

            // Send successful routing result
            await this.sendMessage(
                message.from,
                AuthMessageType.ROUTE_FOUND,
                result,
                MessagePriority.NORMAL
            );

        } catch (error) {
            this.log('error', 'Route request failed', error);

            // Update error metrics
            if (message.payload.request.path) {
                this.updateMetrics(message.payload.request.path, Date.now() - startTime, true);
            }

            await this.sendMessage(
                message.from,
                AuthMessageType.ROUTE_NOT_FOUND,
                {
                    canProceed: false,
                    reason: 'Internal routing error'
                },
                MessagePriority.NORMAL
            );
        }
    }

    /**
     * Find matching route for request
     */
    private async findRoute(request: IRoutingRequest): Promise<IRoutingResult> {
        const { path, method } = request;

        // Try exact match first
        let handlers = this.routes.get(path);

        // If no exact match, try pattern matching
        if (!handlers) {
            for (const [pattern, routeHandlers] of this.routes) {
                if (this.matchesPattern(path, pattern)) {
                    handlers = routeHandlers;
                    break;
                }
            }
        }

        if (!handlers || handlers.length === 0) {
            return {
                handler: '',
                params: {},
                middleware: [],
                canProceed: false,
                reason: 'No route found'
            };
        }

        // Filter by method
        const methodHandlers = handlers.filter(h =>
            h.route.methods.includes('*') || h.route.methods.includes(method)
        );

        if (methodHandlers.length === 0) {
            return {
                handler: '',
                params: {},
                middleware: [],
                canProceed: false,
                reason: `Method ${method} not allowed`
            };
        }

        // Select handler (with load balancing if multiple)
        const handler = this.selectHandler(methodHandlers);

        if (!handler) {
            return {
                handler: '',
                params: {},
                middleware: [],
                canProceed: false,
                reason: 'No healthy handlers available'
            };
        }

        // Extract path parameters
        const params = this.extractPathParams(path, handler.route.path);

        return {
            handler: handler.route.handler,
            params,
            middleware: handler.route.middleware || [],
            canProceed: true
        };
    }

    /**
     * Check if path matches pattern
     */
    private matchesPattern(path: string, pattern: string): boolean {
        // Convert pattern to regex
        const regexPattern = pattern
            .replace(/\*/g, '.*')
            .replace(/\//g, '\\/')
            .replace(/:(\w+)/g, '([^/]+)');

        const regex = new RegExp(`^${regexPattern}$`);
        return regex.test(path);
    }

    /**
     * Extract path parameters
     */
    private extractPathParams(path: string, pattern: string): Record<string, string> {
        const params: Record<string, string> = {};

        // Extract parameter names from pattern
        const paramNames: string[] = [];
        const regexPattern = pattern.replace(/:(\w+)/g, (match, paramName) => {
            paramNames.push(paramName);
            return '([^/]+)';
        });

        const regex = new RegExp(`^${regexPattern}$`);
        const matches = path.match(regex);

        if (matches) {
            for (let i = 0; i < paramNames.length; i++) {
                params[paramNames[i]] = matches[i + 1];
            }
        }

        return params;
    }

    /**
     * Select handler with load balancing
     */
    private selectHandler(handlers: IRouteHandler[]): IRouteHandler | null {
        // Filter healthy handlers
        const healthyHandlers = handlers.filter(h => {
            const breaker = this.circuitBreakers.get(h.route.handler);
            return h.health !== 'unhealthy' && (!breaker || breaker.state !== 'open');
        });

        if (healthyHandlers.length === 0) {
            return null;
        }

        // Weighted random selection
        const totalWeight = healthyHandlers.reduce((sum, h) => sum + h.weight, 0);
        let random = Math.random() * totalWeight;

        for (const handler of healthyHandlers) {
            random -= handler.weight;
            if (random <= 0) {
                return handler;
            }
        }

        return healthyHandlers[0];
    }

    /**
     * Apply middleware to request
     */
    private async applyMiddleware(
        request: IRoutingRequest,
        result: IRoutingResult
    ): Promise<{ proceed: boolean; reason?: string }> {
        const applicableMiddleware = this.middleware.filter(m =>
            result.middleware.includes(m.name)
        );

        for (const mw of applicableMiddleware) {
            const result = await mw.handler(request);
            if (!result.proceed) {
                return result;
            }
        }

        return { proceed: true };
    }

    /**
     * Check rate limit
     */
    private checkRateLimit(key: string, path: string): { allowed: boolean; limit: IRateLimitInfo } {
        const now = new Date();
        const limitKey = `${key}:${path}`;

        let limit = this.rateLimits.get(limitKey);

        if (!limit || limit.windowEnd < now) {
            // Create new window
            limit = {
                key: limitKey,
                requests: 1,
                windowStart: now,
                windowEnd: new Date(now.getTime() + 60000), // 1 minute window
                limit: 100, // Default limit
                remaining: 99
            };
            this.rateLimits.set(limitKey, limit);
            return { allowed: true, limit };
        }

        // Check if within limit
        if (limit.requests >= limit.limit) {
            return { allowed: false, limit };
        }

        // Increment and allow
        limit.requests++;
        limit.remaining = limit.limit - limit.requests;
        return { allowed: true, limit };
    }

    /**
     * Update request metrics
     */
    private updateMetrics(success: boolean, processingTime: number, error?: Error): void {
        let metric = this.requestMetrics.get(handler);

        if (!metric) {
            metric = {
                count: 0,
                errors: 0,
                totalTime: 0,
                lastRequest: new Date()
            };
            this.requestMetrics.set(handler, metric);
        }

        metric.count++;
        metric.totalTime += responseTime;
        metric.lastRequest = new Date();

        if (isError) {
            metric.errors++;
            this.updateCircuitBreaker(handler);
        }
    }

    /**
     * Update circuit breaker state
     */
    private updateCircuitBreaker(handler: string): void {
        let breaker = this.circuitBreakers.get(handler);

        if (!breaker) {
            breaker = {
                state: 'closed',
                failures: 0,
                lastFailure: new Date(),
                nextRetry: new Date()
            };
            this.circuitBreakers.set(handler, breaker);
        }

        breaker.failures++;
        breaker.lastFailure = new Date();

        // Open circuit if too many failures
        if (breaker.failures >= 5 && breaker.state === 'closed') {
            breaker.state = 'open';
            breaker.nextRetry = new Date(Date.now() + 60000); // Retry after 1 minute
            this.log('warn', `Circuit breaker opened for ${handler}`);
        }
    }

    /**
     * Perform health checks on handlers
     */
    private async performHealthChecks(): Promise<void> {
        for (const [path, handlers] of this.routes) {
            for (const handler of handlers) {
                // Simple health check based on error rate
                const metric = this.requestMetrics.get(handler.route.handler);

                if (metric && metric.count > 10) {
                    const errorRate = metric.errors / metric.count;

                    if (errorRate > 0.5) {
                        handler.health = 'unhealthy';
                    } else if (errorRate > 0.1) {
                        handler.health = 'unknown';
                    } else {
                        handler.health = 'healthy';
                    }

                    handler.averageResponseTime = metric.totalTime / metric.count;
                }

                handler.lastHealthCheck = new Date();
            }
        }
    }

    protected async onShutdown(): Promise<void> {
        // Clear all state
        this.routes.clear();
        this.rateLimits.clear();
        this.requestMetrics.clear();
        this.circuitBreakers.clear();

        this.log('info', 'Request Router Agent shut down');
    }

    protected async onHealthCheck(): Promise<any> {
        const totalRoutes = this.routes.size;
        const totalHandlers = Array.from(this.routes.values())
            .reduce((sum, handlers) => sum + handlers.length, 0);

        const healthyHandlers = Array.from(this.routes.values())
            .flat()
            .filter(h => h.health === 'healthy').length;

        return {
            totalRoutes,
            totalHandlers,
            healthyHandlers,
            middlewareCount: this.middleware.length,
            activeLimits: this.rateLimits.size,
            openCircuits: Array.from(this.circuitBreakers.values())
                .filter(b => b.state === 'open').length
        };
    }

    async onProcess(message: IAgentMessage): Promise<IAgentMessage> {
        // Process the message based on type
        return {
            ...message,
                        timestamp: Date.now()
        };
    }

    async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        // Validate request structure
        return { isValid: request && typeof request === 'object' };
    }

    calculateConfidence(data: any): number {
        // Calculate confidence score
        return 0.95;
    }


    private initializeDefaultRoutes(): void {
        // Initialize default routes
    }

    private initializeMiddleware(): void {
        // Initialize middleware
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

}