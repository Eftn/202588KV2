/**
 * Request Queue Utility for Priority-Based API Loading
 * Manages API request prioritization, deduplication, and background loading
 */

export interface QueuedRequest {
    id: string;
    endpoint: string;
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    data?: any;
    priority: 'critical' | 'high' | 'medium' | 'low';
    retries: number;
    maxRetries: number;
    timestamp: number;
    ttl?: number; // Time to live in milliseconds
    cacheKey?: string;
    onSuccess?: (data: any) => void;
    onError?: (error: Error) => void;
    abortController?: AbortController;
}

export interface RequestQueueConfig {
    maxConcurrentRequests: number;
    maxQueueSize: number;
    defaultTTL: number;
    retryDelay: number;
    enableDeduplication: boolean;
    enableBackgroundProcessing: boolean;
}

export interface RequestMetrics {
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    averageResponseTime: number;
    cacheHitRate: number;
    queueSize: number;
    activeRequests: number;
}

class RequestQueue {
    private queue: QueuedRequest[] = [];
    private activeRequests = new Map<string, Promise<any>>();
    private cache = new Map<string, { data: any; timestamp: number; ttl: number }>();
    private metrics: RequestMetrics = {
        totalRequests: 0,
        successfulRequests: 0,
        failedRequests: 0,
        averageResponseTime: 0,
        cacheHitRate: 0,
        queueSize: 0,
        activeRequests: 0
    };
    private responseTimes: number[] = [];
    private isProcessing = false;
    private config: RequestQueueConfig;

    constructor(config: Partial<RequestQueueConfig> = {}) {
        this.config = {
            maxConcurrentRequests: 6,
            maxQueueSize: 100,
            defaultTTL: 5 * 60 * 1000, // 5 minutes
            retryDelay: 1000,
            enableDeduplication: true,
            enableBackgroundProcessing: true,
            ...config
        };

        // Start background processing if enabled
        if (this.config.enableBackgroundProcessing) {
            this.startBackgroundProcessing();
        }

        // Clean up cache periodically
        setInterval(() => this.cleanupCache(), 60000); // Every minute
    }

    /**
     * Add a request to the queue
     */
    enqueue(request: Omit<QueuedRequest, 'id' | 'timestamp' | 'retries'>): string {
        const id = this.generateRequestId();
        const queuedRequest: QueuedRequest = {
            ...request,
            id,
            timestamp: Date.now(),
            retries: 0,
            maxRetries: request.maxRetries || 3,
            ttl: request.ttl || this.config.defaultTTL
        };

        // Check for duplicate requests if deduplication is enabled
        if (this.config.enableDeduplication && this.isDuplicate(queuedRequest)) {
            console.log(`[RequestQueue] Duplicate request detected: ${request.endpoint}`);
            return this.findDuplicateId(queuedRequest) || id;
        }

        // Check cache first
        const cacheKey = this.generateCacheKey(queuedRequest);
        const cachedData = this.getFromCache(cacheKey);
        if (cachedData) {
            this.metrics.cacheHitRate = this.calculateCacheHitRate(true);
            queuedRequest.onSuccess?.(cachedData);
            return id;
        }

        // Add to queue if not at capacity
        if (this.queue.length >= this.config.maxQueueSize) {
            // Remove lowest priority items to make room
            this.evictLowPriorityRequests();
        }

        this.queue.push(queuedRequest);
        this.sortQueueByPriority();
        this.metrics.queueSize = this.queue.length;

        // Start processing if not already running
        if (!this.isProcessing) {
            this.processQueue();
        }

        return id;
    }

    /**
     * Process the queue with priority and concurrency limits
     */
    private async processQueue(): Promise<void> {
        if (this.isProcessing || this.queue.length === 0) {
            return;
        }

        this.isProcessing = true;

        while (this.queue.length > 0 && this.activeRequests.size < this.config.maxConcurrentRequests) {
            const request = this.queue.shift();
            if (!request) break;

            this.metrics.queueSize = this.queue.length;
            this.executeRequest(request);
        }

        // Wait for all active requests to complete before marking as not processing
        if (this.activeRequests.size === 0) {
            this.isProcessing = false;
        } else {
            // Check again after a short delay
            setTimeout(() => {
                if (this.activeRequests.size === 0) {
                    this.isProcessing = false;
                    // Continue processing if there are more items in queue
                    if (this.queue.length > 0) {
                        this.processQueue();
                    }
                }
            }, 100);
        }
    }

    /**
     * Execute a single request
     */
    private async executeRequest(request: QueuedRequest): Promise<void> {
        const startTime = Date.now();
        this.metrics.totalRequests++;
        this.metrics.activeRequests = this.activeRequests.size + 1;

        try {
            // Create abort controller for request cancellation
            request.abortController = new AbortController();

            // Build fetch options
            const fetchOptions: RequestInit = {
                method: request.method,
                signal: request.abortController.signal,
                headers: {
                    'Content-Type': 'application/json',
                    ...this.getAuthHeaders()
                }
            };

            if (request.data && request.method !== 'GET') {
                fetchOptions.body = JSON.stringify(request.data);
            }

            // Execute the request
            const requestPromise = this.fetchWithRetry(request, fetchOptions);
            this.activeRequests.set(request.id, requestPromise);

            const response = await requestPromise;
            const data = await response.json();

            // Cache the result
            const cacheKey = this.generateCacheKey(request);
            this.addToCache(cacheKey, data, request.ttl || this.config.defaultTTL);

            // Update metrics
            const responseTime = Date.now() - startTime;
            this.updateResponseTimeMetrics(responseTime);
            this.metrics.successfulRequests++;
            this.metrics.cacheHitRate = this.calculateCacheHitRate(false);

            // Call success callback
            request.onSuccess?.(data);

        } catch (error) {
            console.error(`[RequestQueue] Request failed: ${request.endpoint}`, error);

            // Retry logic
            if (request.retries < request.maxRetries && !request.abortController?.signal.aborted) {
                request.retries++;
                setTimeout(() => {
                    this.queue.unshift(request); // Add back to front of queue
                    this.processQueue();
                }, this.config.retryDelay * Math.pow(2, request.retries - 1)); // Exponential backoff
            } else {
                this.metrics.failedRequests++;
                request.onError?.(error as Error);
            }
        } finally {
            this.activeRequests.delete(request.id);
            this.metrics.activeRequests = this.activeRequests.size;
        }
    }

    /**
     * Fetch with retry logic
     */
    private async fetchWithRetry(request: QueuedRequest, options: RequestInit): Promise<Response> {
        const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
        const response = await fetch(`${API_BASE_URL}${request.endpoint}`, options);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return response;
    }

    /**
     * Start background processing using requestIdleCallback
     */
    private startBackgroundProcessing(): void {
        const processInBackground = () => {
            if ('requestIdleCallback' in window) {
                requestIdleCallback((deadline) => {
                    while (deadline.timeRemaining() > 0 && this.queue.length > 0) {
                        if (this.activeRequests.size < this.config.maxConcurrentRequests) {
                            this.processQueue();
                            break;
                        }
                    }
                    processInBackground(); // Schedule next processing
                });
            } else {
                // Fallback for browsers without requestIdleCallback
                setTimeout(() => {
                    this.processQueue();
                    processInBackground();
                }, 16); // ~60fps
            }
        };

        processInBackground();
    }

    /**
     * Cache management methods
     */
    private generateCacheKey(request: QueuedRequest): string {
        return request.cacheKey || `${request.method}:${request.endpoint}:${JSON.stringify(request.data || {})}`;
    }

    private addToCache(key: string, data: any, ttl: number): void {
        this.cache.set(key, {
            data,
            timestamp: Date.now(),
            ttl
        });
    }

    private getFromCache(key: string): any | null {
        const cached = this.cache.get(key);
        if (!cached) return null;

        if (Date.now() - cached.timestamp > cached.ttl) {
            this.cache.delete(key);
            return null;
        }

        return cached.data;
    }

    private cleanupCache(): void {
        const now = Date.now();
        for (const [key, cached] of this.cache.entries()) {
            if (now - cached.timestamp > cached.ttl) {
                this.cache.delete(key);
            }
        }
    }

    /**
     * Deduplication methods
     */
    private isDuplicate(request: QueuedRequest): boolean {
        return this.queue.some(existing =>
            existing.endpoint === request.endpoint &&
            existing.method === request.method &&
            JSON.stringify(existing.data) === JSON.stringify(request.data)
        ) || this.activeRequests.has(this.generateCacheKey(request));
    }

    private findDuplicateId(request: QueuedRequest): string | null {
        const duplicate = this.queue.find(existing =>
            existing.endpoint === request.endpoint &&
            existing.method === request.method &&
            JSON.stringify(existing.data) === JSON.stringify(request.data)
        );
        return duplicate?.id || null;
    }

    /**
     * Priority and queue management
     */
    private sortQueueByPriority(): void {
        const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
        this.queue.sort((a, b) => {
            const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
            if (priorityDiff !== 0) return priorityDiff;
            return a.timestamp - b.timestamp; // FIFO for same priority
        });
    }

    private evictLowPriorityRequests(): void {
        // Remove low priority requests to make room
        const lowPriorityIndex = this.queue.findIndex(req => req.priority === 'low');
        if (lowPriorityIndex !== -1) {
            this.queue.splice(lowPriorityIndex, 1);
        }
    }

    /**
     * Utility methods
     */
    private generateRequestId(): string {
        return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    private getAuthHeaders(): Record<string, string> {
        const token = localStorage.getItem('authToken');
        return token ? { Authorization: `Bearer ${token}` } : {};
    }

    private updateResponseTimeMetrics(responseTime: number): void {
        this.responseTimes.push(responseTime);
        if (this.responseTimes.length > 100) {
            this.responseTimes.shift(); // Keep only last 100 response times
        }
        this.metrics.averageResponseTime =
            this.responseTimes.reduce((sum, time) => sum + time, 0) / this.responseTimes.length;
    }

    private calculateCacheHitRate(isHit: boolean): number {
        // Simple cache hit rate calculation
        const totalCacheChecks = this.metrics.successfulRequests + (isHit ? 1 : 0);
        return totalCacheChecks > 0 ? (this.metrics.successfulRequests / totalCacheChecks) * 100 : 0;
    }

    /**
     * Public API methods
     */
    public cancelRequest(requestId: string): boolean {
        // Cancel queued request
        const queueIndex = this.queue.findIndex(req => req.id === requestId);
        if (queueIndex !== -1) {
            this.queue.splice(queueIndex, 1);
            this.metrics.queueSize = this.queue.length;
            return true;
        }

        // Cancel active request
        const activeRequest = this.activeRequests.get(requestId);
        if (activeRequest) {
            const request = this.queue.find(req => req.id === requestId);
            request?.abortController?.abort();
            return true;
        }

        return false;
    }

    public clearQueue(): void {
        this.queue.forEach(req => req.abortController?.abort());
        this.queue = [];
        this.metrics.queueSize = 0;
    }

    public getMetrics(): RequestMetrics {
        return { ...this.metrics };
    }

    public getCacheSize(): number {
        return this.cache.size;
    }

    public clearCache(): void {
        this.cache.clear();
    }

    public setPriority(requestId: string, priority: QueuedRequest['priority']): boolean {
        const request = this.queue.find(req => req.id === requestId);
        if (request) {
            request.priority = priority;
            this.sortQueueByPriority();
            return true;
        }
        return false;
    }
}

// Export singleton instance
export const requestQueue = new RequestQueue();

// Export factory function for custom configurations
export const createRequestQueue = (config?: Partial<RequestQueueConfig>) => {
    return new RequestQueue(config);
};