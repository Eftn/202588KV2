/**
 * Request Queue Utility for Priority-Based API Loading
 * Manages API request prioritization, deduplication, and background loading
 */
class RequestQueue {
    constructor(config = {}) {
        Object.defineProperty(this, "queue", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "activeRequests", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "cache", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "metrics", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: {
                totalRequests: 0,
                successfulRequests: 0,
                failedRequests: 0,
                averageResponseTime: 0,
                cacheHitRate: 0,
                queueSize: 0,
                activeRequests: 0
            }
        });
        Object.defineProperty(this, "responseTimes", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "isProcessing", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "config", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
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
    enqueue(request) {
        const id = this.generateRequestId();
        const queuedRequest = {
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
    async processQueue() {
        if (this.isProcessing || this.queue.length === 0) {
            return;
        }
        this.isProcessing = true;
        while (this.queue.length > 0 && this.activeRequests.size < this.config.maxConcurrentRequests) {
            const request = this.queue.shift();
            if (!request)
                break;
            this.metrics.queueSize = this.queue.length;
            this.executeRequest(request);
        }
        // Wait for all active requests to complete before marking as not processing
        if (this.activeRequests.size === 0) {
            this.isProcessing = false;
        }
        else {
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
    async executeRequest(request) {
        const startTime = Date.now();
        this.metrics.totalRequests++;
        this.metrics.activeRequests = this.activeRequests.size + 1;
        try {
            // Create abort controller for request cancellation
            request.abortController = new AbortController();
            // Build fetch options
            const fetchOptions = {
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
        }
        catch (error) {
            console.error(`[RequestQueue] Request failed: ${request.endpoint}`, error);
            // Retry logic
            if (request.retries < request.maxRetries && !request.abortController?.signal.aborted) {
                request.retries++;
                setTimeout(() => {
                    this.queue.unshift(request); // Add back to front of queue
                    this.processQueue();
                }, this.config.retryDelay * Math.pow(2, request.retries - 1)); // Exponential backoff
            }
            else {
                this.metrics.failedRequests++;
                request.onError?.(error);
            }
        }
        finally {
            this.activeRequests.delete(request.id);
            this.metrics.activeRequests = this.activeRequests.size;
        }
    }
    /**
     * Fetch with retry logic
     */
    async fetchWithRetry(request, options) {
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
    startBackgroundProcessing() {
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
            }
            else {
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
    generateCacheKey(request) {
        return request.cacheKey || `${request.method}:${request.endpoint}:${JSON.stringify(request.data || {})}`;
    }
    addToCache(key, data, ttl) {
        this.cache.set(key, {
            data,
            timestamp: Date.now(),
            ttl
        });
    }
    getFromCache(key) {
        const cached = this.cache.get(key);
        if (!cached)
            return null;
        if (Date.now() - cached.timestamp > cached.ttl) {
            this.cache.delete(key);
            return null;
        }
        return cached.data;
    }
    cleanupCache() {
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
    isDuplicate(request) {
        return this.queue.some(existing => existing.endpoint === request.endpoint &&
            existing.method === request.method &&
            JSON.stringify(existing.data) === JSON.stringify(request.data)) || this.activeRequests.has(this.generateCacheKey(request));
    }
    findDuplicateId(request) {
        const duplicate = this.queue.find(existing => existing.endpoint === request.endpoint &&
            existing.method === request.method &&
            JSON.stringify(existing.data) === JSON.stringify(request.data));
        return duplicate?.id || null;
    }
    /**
     * Priority and queue management
     */
    sortQueueByPriority() {
        const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
        this.queue.sort((a, b) => {
            const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
            if (priorityDiff !== 0)
                return priorityDiff;
            return a.timestamp - b.timestamp; // FIFO for same priority
        });
    }
    evictLowPriorityRequests() {
        // Remove low priority requests to make room
        const lowPriorityIndex = this.queue.findIndex(req => req.priority === 'low');
        if (lowPriorityIndex !== -1) {
            this.queue.splice(lowPriorityIndex, 1);
        }
    }
    /**
     * Utility methods
     */
    generateRequestId() {
        return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    getAuthHeaders() {
        const token = localStorage.getItem('authToken');
        return token ? { Authorization: `Bearer ${token}` } : {};
    }
    updateResponseTimeMetrics(responseTime) {
        this.responseTimes.push(responseTime);
        if (this.responseTimes.length > 100) {
            this.responseTimes.shift(); // Keep only last 100 response times
        }
        this.metrics.averageResponseTime =
            this.responseTimes.reduce((sum, time) => sum + time, 0) / this.responseTimes.length;
    }
    calculateCacheHitRate(isHit) {
        // Simple cache hit rate calculation
        const totalCacheChecks = this.metrics.successfulRequests + (isHit ? 1 : 0);
        return totalCacheChecks > 0 ? (this.metrics.successfulRequests / totalCacheChecks) * 100 : 0;
    }
    /**
     * Public API methods
     */
    cancelRequest(requestId) {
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
    clearQueue() {
        this.queue.forEach(req => req.abortController?.abort());
        this.queue = [];
        this.metrics.queueSize = 0;
    }
    getMetrics() {
        return { ...this.metrics };
    }
    getCacheSize() {
        return this.cache.size;
    }
    clearCache() {
        this.cache.clear();
    }
    setPriority(requestId, priority) {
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
export const createRequestQueue = (config) => {
    return new RequestQueue(config);
};
