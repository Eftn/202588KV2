/**
 * Metrics Collector for agent performance monitoring
 */
import { EventEmitter } from 'events';
/**
 * Metrics Collector class for tracking agent performance
 */
export class MetricsCollector extends EventEmitter {
    constructor(agentId) {
        super();
        Object.defineProperty(this, "agentId", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: agentId
        });
        Object.defineProperty(this, "metrics", {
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
        Object.defineProperty(this, "interval", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "windowSize", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 60000
        }); // 1 minute window for rate calculations
        Object.defineProperty(this, "recentRequests", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        this.metrics = {
            commands: new Map(),
            events: new Map(),
            operations: new Map(),
            requestsPerSecond: 0,
            averageResponseTime: 0,
            errorRate: 0
        };
    }
    /**
     * Start metrics collection
     */
    start() {
        this.startTime = new Date();
        // Update rates every second
        this.interval = setInterval(() => {
            this.updateRates();
        }, 1000);
    }
    /**
     * Stop metrics collection
     */
    stop() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = undefined;
        }
    }
    /**
     * Record a command execution
     * @param commandType - Type of command
     */
    recordCommand(commandType) {
        this.incrementMetric(this.metrics.commands, commandType);
    }
    /**
     * Record an event
     * @param eventType - Type of event
     */
    recordEvent(eventType) {
        this.incrementMetric(this.metrics.events, eventType);
    }
    /**
     * Record a successful operation
     * @param operation - Operation name
     * @param duration - Duration in milliseconds
     */
    recordSuccess(operation, duration) {
        const metric = this.getOrCreateMetric(this.metrics.operations, operation);
        metric.count++;
        metric.totalTime += duration;
        metric.lastUpdated = new Date();
        // Track for rate calculations
        this.recentRequests.push({
            timestamp: Date.now(),
            duration,
            error: false
        });
        this.emit('metric:success', { operation, duration });
    }
    /**
     * Record an error
     * @param operation - Operation name
     * @param error - The error that occurred
     */
    recordError(operation, error) {
        const metric = this.getOrCreateMetric(this.metrics.operations, operation);
        metric.errors++;
        metric.lastUpdated = new Date();
        // Track for rate calculations
        this.recentRequests.push({
            timestamp: Date.now(),
            duration: 0,
            error: true
        });
        this.emit('metric:error', { operation, error });
    }
    /**
     * Get current metrics
     * @returns Current metrics snapshot
     */
    getMetrics() {
        return {
            ...this.metrics,
            commands: new Map(this.metrics.commands),
            events: new Map(this.metrics.events),
            operations: new Map(this.metrics.operations)
        };
    }
    /**
     * Get metrics summary
     * @returns Metrics summary
     */
    getSummary() {
        const totalCommands = Array.from(this.metrics.commands.values())
            .reduce((sum, metric) => sum + metric.count, 0);
        const totalEvents = Array.from(this.metrics.events.values())
            .reduce((sum, metric) => sum + metric.count, 0);
        const totalOperations = Array.from(this.metrics.operations.values())
            .reduce((sum, metric) => sum + metric.count, 0);
        const totalErrors = Array.from(this.metrics.operations.values())
            .reduce((sum, metric) => sum + metric.errors, 0);
        const uptime = this.startTime
            ? Date.now() - this.startTime.getTime()
            : 0;
        return {
            agentId: this.agentId,
            uptime,
            totalCommands,
            totalEvents,
            totalOperations,
            totalErrors,
            requestsPerSecond: this.metrics.requestsPerSecond,
            averageResponseTime: this.metrics.averageResponseTime,
            errorRate: this.metrics.errorRate,
            topCommands: this.getTopMetrics(this.metrics.commands, 5),
            topEvents: this.getTopMetrics(this.metrics.events, 5),
            topOperations: this.getTopMetrics(this.metrics.operations, 5)
        };
    }
    /**
     * Reset all metrics
     */
    reset() {
        this.metrics.commands.clear();
        this.metrics.events.clear();
        this.metrics.operations.clear();
        this.recentRequests = [];
        this.metrics.requestsPerSecond = 0;
        this.metrics.averageResponseTime = 0;
        this.metrics.errorRate = 0;
    }
    /**
     * Export metrics in Prometheus format
     * @returns Prometheus-formatted metrics
     */
    exportPrometheus() {
        const lines = [];
        const timestamp = Date.now();
        // Commands
        this.metrics.commands.forEach((metric, command) => {
            lines.push(`agent_commands_total{agent_id="${this.agentId}",command="${command}"} ${metric.count} ${timestamp}`);
        });
        // Events
        this.metrics.events.forEach((metric, event) => {
            lines.push(`agent_events_total{agent_id="${this.agentId}",event="${event}"} ${metric.count} ${timestamp}`);
        });
        // Operations
        this.metrics.operations.forEach((metric, operation) => {
            lines.push(`agent_operations_total{agent_id="${this.agentId}",operation="${operation}"} ${metric.count} ${timestamp}`);
            lines.push(`agent_operations_errors_total{agent_id="${this.agentId}",operation="${operation}"} ${metric.errors} ${timestamp}`);
            if (metric.count > 0) {
                const avgTime = metric.totalTime / metric.count;
                lines.push(`agent_operations_duration_seconds{agent_id="${this.agentId}",operation="${operation}"} ${avgTime / 1000} ${timestamp}`);
            }
        });
        // Rates
        lines.push(`agent_requests_per_second{agent_id="${this.agentId}"} ${this.metrics.requestsPerSecond} ${timestamp}`);
        lines.push(`agent_average_response_time_seconds{agent_id="${this.agentId}"} ${this.metrics.averageResponseTime / 1000} ${timestamp}`);
        lines.push(`agent_error_rate{agent_id="${this.agentId}"} ${this.metrics.errorRate} ${timestamp}`);
        return lines.join('\n');
    }
    /**
     * Update rate metrics
     */
    updateRates() {
        const now = Date.now();
        const windowStart = now - this.windowSize;
        // Remove old requests outside the window
        this.recentRequests = this.recentRequests.filter(req => req.timestamp > windowStart);
        // Calculate requests per second
        this.metrics.requestsPerSecond =
            (this.recentRequests.length / this.windowSize) * 1000;
        // Calculate average response time
        const successfulRequests = this.recentRequests.filter(req => !req.error);
        if (successfulRequests.length > 0) {
            const totalTime = successfulRequests.reduce((sum, req) => sum + req.duration, 0);
            this.metrics.averageResponseTime = totalTime / successfulRequests.length;
        }
        else {
            this.metrics.averageResponseTime = 0;
        }
        // Calculate error rate
        const errorCount = this.recentRequests.filter(req => req.error).length;
        this.metrics.errorRate = this.recentRequests.length > 0
            ? errorCount / this.recentRequests.length
            : 0;
    }
    /**
     * Get or create a metric entry
     * @param map - Metrics map
     * @param key - Metric key
     * @returns Metric data
     */
    getOrCreateMetric(map, key) {
        if (!map.has(key)) {
            map.set(key, {
                count: 0,
                totalTime: 0,
                errors: 0,
                lastUpdated: new Date()
            });
        }
        return map.get(key);
    }
    /**
     * Increment a metric counter
     * @param map - Metrics map
     * @param key - Metric key
     */
    incrementMetric(map, key) {
        const metric = this.getOrCreateMetric(map, key);
        metric.count++;
        metric.lastUpdated = new Date();
    }
    /**
     * Get top metrics by count
     * @param map - Metrics map
     * @param limit - Number of top metrics to return
     * @returns Top metrics
     */
    getTopMetrics(map, limit) {
        return Array.from(map.entries())
            .sort((a, b) => b[1].count - a[1].count)
            .slice(0, limit)
            .map(([name, metric]) => ({ name, count: metric.count }));
    }
}
