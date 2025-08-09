// @ts-nocheck
/**
 * Analytics Collector Agent
 * 
 * Responsible for:
 * - Collecting and aggregating analytics data
 * - Tracking events and metrics
 * - Generating analytics reports
 * - Managing data retention and aggregation
 */

import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
import { IAgentCapability, IAgentMessage, IExecutionContext, IExecutionResult, AgentLayer, AgentStatus } from '../../core/types';
import { MessagePriority } from '../../core/types';
import {
    AnalyticsEventType,
    IAnalyticsEvent,
    IAnalyticsMetric,
    IAnalyticsAggregation,
    FeedbackMessageType,
    ITrackEventMessage
} from './types';
import { v4 as uuidv4 } from 'uuid';

interface IAnalyticsStats {
    totalEvents: number;
    totalMetrics: number;
    byEventType: Record<AnalyticsEventType, number>;
    averageEventsPerMinute: number;
    dataPoints: number;
}

interface IEventBuffer {
    events: IAnalyticsEvent[];
    metrics: IAnalyticsMetric[];
    lastFlush: Date;
}

interface IAggregationRule {
    metric: string;
    period: 'minute' | 'hour' | 'day' | 'week' | 'month';
    aggregationType: 'sum' | 'avg' | 'min' | 'max' | 'count';
    filters?: Record<string, any>;
}

interface IAnalyticsReport {
    id: string;
    name: string;
    period: { start: Date; end: Date };
    metrics: Record<string, any>;
    events: Record<string, number>;
    insights?: string[];
}

export class AnalyticsCollectorAgent extends BaseAgent {
    // Event storage
    private events: Map<string, IAnalyticsEvent> = new Map();
    private maxEventsStorage = 100000;

    // Metrics storage
    private metrics: Map<string, IAnalyticsMetric[]> = new Map();
    private maxMetricsPerType = 10000;

    // Aggregations
    private aggregations: Map<string, IAnalyticsAggregation[]> = new Map();
    private aggregationRules: Map<string, IAggregationRule> = new Map();

    // Event buffer for batch processing
    private eventBuffer: IEventBuffer = {
        events: [],
        metrics: [],
        lastFlush: new Date()
    };

    // Session tracking
    private activeSessions: Map<string, {
        startTime: Date;
        lastActivity: Date;
        events: number;
    }> = new Map();

    // Statistics
    private stats: IAnalyticsStats = {
        totalEvents: 0,
        totalMetrics: 0,
        byEventType: {
            [AnalyticsEventType.PAGE_VIEW]: 0,
            [AnalyticsEventType.USER_ACTION]: 0,
            [AnalyticsEventType.API_CALL]: 0,
            [AnalyticsEventType.ERROR]: 0,
            [AnalyticsEventType.PERFORMANCE]: 0,
            [AnalyticsEventType.CUSTOM]: 0
        },
        averageEventsPerMinute: 0,
        dataPoints: 0
    };

    // Configuration
    private config = {
        bufferSize: 1000,
        flushInterval: 5000, // 5 seconds
        aggregationInterval: 60000, // 1 minute
        sessionTimeout: 1800000, // 30 minutes
        enableRealTimeAnalytics: true,
        enableAggregations: true,
        dataRetentionDays: 30
    };

    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'analytics-collector-agent',
            'AnalyticsCollectorAgent',
            // @ts-ignore - TODO: Fix missing import

            AgentType.FEEDBACK_AGENT,
            // @ts-ignore - TODO: Fix missing import

            AgentCategory.FEEDBACK,
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.FEEDBACK,
            [
                {
                    name: 'track_event',
                    description: 'Track an analytics event',
                    version: '1.0.0',
                    inputSchema: {
                        event: 'IAnalyticsEvent'
                    },
                    outputSchema: {
                        eventId: 'string',
                        success: 'boolean'
                    }
                },
                {
                    name: 'record_metric',
                    description: 'Record a metric value',
                    version: '1.0.0',
                    inputSchema: {
                        metric: 'IAnalyticsMetric'
                    },
                    outputSchema: {
                        success: 'boolean'
                    }
                },
                {
                    name: 'get_analytics',
                    description: 'Get analytics data for a period',
                    version: '1.0.0',
                    inputSchema: {
                        startDate: 'Date',
                        endDate: 'Date',
                        metrics: 'string[]'
                    },
                    outputSchema: {
                        report: 'IAnalyticsReport'
                    }
                }
            ]
        );

        super(config);

        // Initialize default aggregation rules
        // @ts-ignore - TODO: Fix property access

        this.initializeAggregationRules();
    }
    protected async onInitialize(): Promise<void> {
        this.log('info', 'Analytics Collector Agent initializing...');

        // Start buffer flush interval
        setInterval(() => this.flushBuffer(), this.config.flushInterval);

        // Start aggregation processor
        setInterval(() => this.processAggregations(), this.config.aggregationInterval);

        // Start session cleanup
        setInterval(() => this.cleanupSessions(), 60000); // Every minute

        // Start data cleanup
        setInterval(() => this.cleanupOldData(), 3600000); // Every hour

        // Start metrics reporter
        setInterval(() => this.reportMetrics(), 300000); // Every 5 minutes

        this.log('info', 'Analytics Collector Agent initialized');
    }

    protected async onExecute(context: IExecutionContext, ...args: any[]): Promise<any> {
        return {
            events: this.events.size,
            metrics: this.getTotalMetrics(),
            aggregations: this.aggregations.size,
            activeSessions: this.activeSessions.size,
            bufferSize: this.eventBuffer.events.length + this.eventBuffer.metrics.length,
            stats: this.stats,
            config: this.config
        };
    }

    protected async onMessage(message: IAgentMessage): Promise<void> {
        switch (message.type) {
            case FeedbackMessageType.TRACK_EVENT:
                await this.handleTrackEvent(message as ITrackEventMessage);
                break;

            case FeedbackMessageType.RECORD_METRIC:
                await this.handleRecordMetric(message);
                break;

            case FeedbackMessageType.GET_ANALYTICS:
                await this.handleGetAnalytics(message);
                break;

            case 'CREATE_AGGREGATION_RULE':
                await this.handleCreateAggregationRule(message);
                break;

            case 'GET_REAL_TIME_ANALYTICS':
                await this.handleGetRealTimeAnalytics(message);
                break;

            default:
                this.log('warn', `Unhandled message type: ${message.type}`);
        }
    }

    /**
     * Handle track event request
     */
    private async handleTrackEvent(message: ITrackEventMessage): Promise<void> {
        const { event } = message.payload.data;

        try {
            // Ensure event has an ID and timestamp
            if (!event.id) {
                event.id = uuidv4();
            }
            if (!event.timestamp) {
                event.timestamp = new Date();
            }

            // Validate event
            this.validateEvent(event);

            // Add to buffer
            this.eventBuffer.events.push(event);

            // Update session if present
            if (event.sessionId) {
                this.updateSession(event.sessionId, event);
            }

            // Flush buffer if full
            if (this.eventBuffer.events.length >= this.config.bufferSize) {
                await this.flushBuffer();
            }

            // Send real-time analytics if enabled
            if (this.config.enableRealTimeAnalytics) {
                await this.processRealTimeEvent(event);
            }

            // Send response
            await this.sendMessage(
                message.from,
                'EVENT_TRACKED',
                {
                    eventId: event.id,
                    success: true
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            this.log('error', 'Failed to track event', { error });

            await this.sendMessage(
                message.from,
                'EVENT_TRACKED',
                {
                    success: false,
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Validate analytics event
     */
    private validateEvent(event: IAnalyticsEvent): void {
        if (!event.type) {
            throw new Error('Event type is required');
        }

        // Validate event type
        if (!Object.values(AnalyticsEventType).includes(event.type)) {
            throw new Error(`Invalid event type: ${event.type}`);
        }

        // Validate required fields based on type
        switch (event.type) {
            case AnalyticsEventType.PAGE_VIEW:
                if (!event.properties?.page) {
                    throw new Error('Page view events require a page property');
                }
                break;

            case AnalyticsEventType.USER_ACTION:
                if (!event.action) {
                    throw new Error('User action events require an action');
                }
                break;

            case AnalyticsEventType.API_CALL:
                if (!event.properties?.endpoint) {
                    throw new Error('API call events require an endpoint property');
                }
                break;
        }
    }

    /**
     * Update session information
     */
    private updateSession(sessionId: string, event: IAnalyticsEvent): void {
        const session = this.activeSessions.get(sessionId);

        if (session) {
            session.lastActivity = new Date();
            session.events++;
        } else {
            this.activeSessions.set(sessionId, {
                startTime: new Date(),
                lastActivity: new Date(),
                events: 1
            });
        }
    }

    /**
     * Process real-time event
     */
    private async processRealTimeEvent(event: IAnalyticsEvent): Promise<void> {
        // Send real-time analytics update
        await this.sendMessage(
            'broadcast',
            'REAL_TIME_ANALYTICS',
            {
                event,
                timestamp: new Date()
            },
            MessagePriority.LOW
        );
    }

    /**
     * Handle record metric request
     */
    private async handleRecordMetric(message: IAgentMessage): Promise<void> {
        const { metric } = message.payload;

        try {
            // Ensure metric has timestamp
            if (!metric.timestamp) {
                metric.timestamp = new Date();
            }

            // Validate metric
            if (!metric.name || metric.value === undefined) {
                throw new Error('Metric name and value are required');
            }

            // Add to buffer
            this.eventBuffer.metrics.push(metric);

            // Flush buffer if full
            if (this.eventBuffer.metrics.length >= this.config.bufferSize) {
                await this.flushBuffer();
            }

            // Send response
            await this.sendMessage(
                message.from,
                'METRIC_RECORDED',
                {
                    success: true
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            this.log('error', 'Failed to record metric', { error });

            await this.sendMessage(
                message.from,
                'METRIC_RECORDED',
                {
                    success: false,
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Flush event buffer
     */
    private async flushBuffer(): Promise<void> {
        if (this.eventBuffer.events.length === 0 && this.eventBuffer.metrics.length === 0) {
            return;
        }

        // Process events
        for (const event of this.eventBuffer.events) {
            this.events.set(event.id, event);
            this.stats.totalEvents++;
            this.stats.byEventType[event.type]++;
        }

        // Process metrics
        for (const metric of this.eventBuffer.metrics) {
            const metricList = this.metrics.get(metric.name) || [];
            metricList.push(metric);

            // Limit metric history
            if (metricList.length > this.maxMetricsPerType) {
                metricList.shift();
            }

            this.metrics.set(metric.name, metricList);
            this.stats.totalMetrics++;
        }

        // Update data points
        this.stats.dataPoints = this.events.size + this.getTotalMetrics();

        // Clear buffer
        this.eventBuffer.events = [];
        this.eventBuffer.metrics = [];
        this.eventBuffer.lastFlush = new Date();

        // Enforce storage limits
        this.enforceStorageLimits();
    }

    /**
     * Get total metrics count
     */
    private getTotalMetrics(): number {
        let total = 0;
        for (const metricList of this.metrics.values()) {
            total += metricList.length;
        }
        return total;
    }

    /**
     * Enforce storage limits
     */
    private enforceStorageLimits(): void {
        // Limit events
        if (this.events.size > this.maxEventsStorage) {
            const toDelete = this.events.size - this.maxEventsStorage;
            const keys = Array.from(this.events.keys());

            for (let i = 0; i < toDelete; i++) {
                this.events.delete(keys[i]);
            }
        }
    }

    /**
     * Process aggregations
     */
    private async processAggregations(): Promise<void> {
        if (!this.config.enableAggregations) {
            return;
        }

        const now = new Date();

        for (const [ruleId, rule] of this.aggregationRules) {
            try {
                const aggregation = await this.createAggregation(rule, now);

                if (aggregation) {
                    const key = `${rule.metric}-${rule.period}`;
                    const aggregations = this.aggregations.get(key) || [];
                    aggregations.push(aggregation);

                    // Limit aggregation history
                    if (aggregations.length > 1000) {
                        aggregations.shift();
                    }

                    this.aggregations.set(key, aggregations);
                }
            } catch (error) {
                this.log('error', `Failed to process aggregation rule ${ruleId}`, { error });
            }
        }
    }

    /**
     * Create aggregation
     */
    private async createAggregation(
        rule: IAggregationRule,
        endTime: Date
    ): Promise<IAnalyticsAggregation | null> {
        const startTime = this.getPeriodStartTime(endTime, rule.period);

        // Get relevant data based on rule
        let data: number[] = [];

        if (rule.filters?.type) {
            // Count events of specific type
            data = Array.from(this.events.values())
                .filter(event =>
                    event.type === rule.filters!.type &&
                    event.timestamp >= startTime &&
                    event.timestamp < endTime
                )
                .map(() => 1);
        } else {
            // Get metric values
            const metricList = this.metrics.get(rule.metric) || [];
            data = metricList
                .filter(m => m.timestamp >= startTime && m.timestamp < endTime)
                .map(m => m.value);
        }

        if (data.length === 0) {
            return null;
        }

        // Calculate aggregation
        let value = 0;
        switch (rule.aggregationType) {
            case 'sum':
                value = data.reduce((sum, val) => sum + val, 0);
                break;
            case 'avg':
                value = data.reduce((sum, val) => sum + val, 0) / data.length;
                break;
            case 'min':
                value = Math.min(...data);
                break;
            case 'max':
                value = Math.max(...data);
                break;
            case 'count':
                value = data.length;
                break;
        }

        return {
            metric: rule.metric,
            period: rule.period,
            aggregationType: rule.aggregationType,
            value,
            startTime,
            endTime
        };
    }

    /**
     * Get period start time
     */
    private getPeriodStartTime(endTime: Date, period: string): Date {
        const time = endTime.getTime();

        switch (period) {
            case 'minute':
                return new Date(time - 60000);
            case 'hour':
                return new Date(time - 3600000);
            case 'day':
                return new Date(time - 86400000);
            case 'week':
                return new Date(time - 604800000);
            case 'month':
                return new Date(time - 2592000000); // 30 days
            default:
                return new Date(time - 60000);
        }
    }

    /**
     * Handle get analytics request
     */
    private async handleGetAnalytics(message: IAgentMessage): Promise<void> {
        const { startDate, endDate, metrics } = message.payload;

        try {
            const report = await this.generateAnalyticsReport(
                new Date(startDate),
                new Date(endDate),
                metrics
            );

            await this.sendMessage(
                message.from,
                FeedbackMessageType.ANALYTICS_REPORT,
                {
                    report
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            this.log('error', 'Failed to generate analytics report', { error });

            await this.sendMessage(
                message.from,
                FeedbackMessageType.ANALYTICS_REPORT,
                {
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Generate analytics report
     */
    private async generateAnalyticsReport(
        startDate: Date,
        endDate: Date,
        requestedMetrics?: string[]
    ): Promise<IAnalyticsReport> {
        const report: IAnalyticsReport = {
            id: uuidv4(),
            name: `Analytics Report ${startDate.toISOString()} - ${endDate.toISOString()}`,
            period: { start: startDate, end: endDate },
            metrics: {},
            events: {},
            insights: []
        };

        // Count events by type
        for (const event of this.events.values()) {
            if (event.timestamp >= startDate && event.timestamp <= endDate) {
                report.events[event.type] = (report.events[event.type] || 0) + 1;
            }
        }

        // Calculate metrics
        const metricsToInclude = requestedMetrics || Array.from(this.metrics.keys());

        for (const metricName of metricsToInclude) {
            const metricList = this.metrics.get(metricName) || [];
            const relevantMetrics = metricList.filter(
                m => m.timestamp >= startDate && m.timestamp <= endDate
            );

            if (relevantMetrics.length > 0) {
                const values = relevantMetrics.map(m => m.value);
                report.metrics[metricName] = {
                    count: values.length,
                    sum: values.reduce((sum, val) => sum + val, 0),
                    avg: values.reduce((sum, val) => sum + val, 0) / values.length,
                    min: Math.min(...values),
                    max: Math.max(...values)
                };
            }
        }

        // Get aggregations
        for (const [key, aggregations] of this.aggregations) {
            const relevantAggs = aggregations.filter(
                a => a.startTime >= startDate && a.endTime <= endDate
            );

            if (relevantAggs.length > 0) {
                report.metrics[`${key}_aggregations`] = relevantAggs;
            }
        }

        // Generate insights
        report.insights = this.generateInsights(report);

        return report;
    }

    /**
     * Generate insights from report data
     */
    private generateInsights(report: IAnalyticsReport): string[] {
        const insights: string[] = [];

        // Event insights
        const totalEvents = Object.values(report.events).reduce((sum, count) => sum + count, 0);
        if (totalEvents > 0) {
            insights.push(`Total events: ${totalEvents}`);

            // Find most common event type
            const mostCommon = Object.entries(report.events)
                .sort(([, a], [, b]) => b - a)[0];
            if (mostCommon) {
                insights.push(`Most common event: ${mostCommon[0]} (${mostCommon[1]} occurrences)`);
            }
        }

        // Metric insights
        for (const [metric, data] of Object.entries(report.metrics)) {
            if (typeof data === 'object' && 'avg' in data) {
                insights.push(`${metric}: avg=${data.avg.toFixed(2)}, min=${data.min}, max=${data.max}`);
            }
        }

        // Session insights
        const activeSessions = this.activeSessions.size;
        if (activeSessions > 0) {
            insights.push(`Active sessions: ${activeSessions}`);
        }

        return insights;
    }

    /**
     * Handle create aggregation rule request
     */
    private async handleCreateAggregationRule(message: IAgentMessage): Promise<void> {
        const { rule } = message.payload;

        try {
            const ruleId = `${rule.metric}-${rule.period}-${rule.aggregationType}`;
            this.aggregationRules.set(ruleId, rule);

            await this.sendMessage(
                message.from,
                'AGGREGATION_RULE_CREATED',
                {
                    ruleId,
                    success: true
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            await this.sendMessage(
                message.from,
                'AGGREGATION_RULE_CREATED',
                {
                    success: false,
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Handle get real-time analytics request
     */
    private async handleGetRealTimeAnalytics(message: IAgentMessage): Promise<void> {
        const { window = 60000 } = message.payload; // Default 1 minute window

        const now = new Date();
        const windowStart = new Date(now.getTime() - window);

        // Get recent events
        const recentEvents = Array.from(this.events.values())
            .filter(e => e.timestamp >= windowStart);

        // Get recent metrics
        const recentMetrics: Record<string, IAnalyticsMetric[]> = {};
        for (const [name, metricList] of this.metrics) {
            const recent = metricList.filter(m => m.timestamp >= windowStart);
            if (recent.length > 0) {
                recentMetrics[name] = recent;
            }
        }

        // Calculate real-time stats
        const eventsByType: Record<string, number> = {};
        for (const event of recentEvents) {
            eventsByType[event.type] = (eventsByType[event.type] || 0) + 1;
        }

        await this.sendMessage(
            message.from,
            'REAL_TIME_ANALYTICS_DATA',
            {
                window,
                events: {
                    total: recentEvents.length,
                    byType: eventsByType
                },
                metrics: recentMetrics,
                activeSessions: this.activeSessions.size,
                eventsPerSecond: recentEvents.length / (window / 1000)
            },
            MessagePriority.NORMAL
        );
    }

    /**
     * Cleanup expired sessions
     */
    private cleanupSessions(): void {
        const now = new Date();
        const timeout = this.config.sessionTimeout;

        for (const [sessionId, session] of this.activeSessions) {
            if (now.getTime() - session.lastActivity.getTime() > timeout) {
                this.activeSessions.delete(sessionId);

                // Log session end
                this.log('info', `Session ${sessionId} expired`, {
                    duration: now.getTime() - session.startTime.getTime(),
                    events: session.events
                });
            }
        }
    }

    /**
     * Cleanup old data
     */
    private cleanupOldData(): void {
        const cutoffTime = new Date(
            Date.now() - this.config.dataRetentionDays * 24 * 60 * 60 * 1000
        );

        // Clean up old events
        for (const [id, event] of this.events) {
            if (event.timestamp < cutoffTime) {
                this.events.delete(id);
            }
        }

        // Clean up old metrics
        for (const [name, metricList] of this.metrics) {
            const filtered = metricList.filter(m => m.timestamp >= cutoffTime);
            if (filtered.length < metricList.length) {
                this.metrics.set(name, filtered);
            }
        }

        // Clean up old aggregations
        for (const [key, aggregations] of this.aggregations) {
            const filtered = aggregations.filter(a => a.endTime >= cutoffTime);
            if (filtered.length < aggregations.length) {
                this.aggregations.set(key, filtered);
            }
        }
    }

    /**
     * Report metrics
     */
    private async reportMetrics(): Promise<void> {
        // Calculate events per minute
        const recentEvents = Array.from(this.events.values())
            .filter(e => e.timestamp >= new Date(Date.now() - 60000));
        this.stats.averageEventsPerMinute = recentEvents.length;

        await this.sendMessage(
            'broadcast',
            FeedbackMessageType.FEEDBACK_METRICS,
            {
                analytics: {
                    eventsTracked: this.stats.totalEvents,
                    metricsRecorded: this.stats.totalMetrics,
                    byEventType: { ...this.stats.byEventType }
                },
                dataPoints: this.stats.dataPoints,
                activeSessions: this.activeSessions.size,
                eventsPerMinute: this.stats.averageEventsPerMinute,
                timestamp: new Date()
            },
            MessagePriority.LOW
        );
    }

    protected async onShutdown(): Promise<void> {
        // Flush buffer before shutdown
        await this.flushBuffer();

        this.log('info', 'Analytics Collector Agent shut down', {
            stats: this.stats,
            unflushedEvents: this.eventBuffer.events.length,
            unflushedMetrics: this.eventBuffer.metrics.length
        });
    }

    protected async onHealthCheck(): Promise<any> {
        const bufferUtilization =
            ((this.eventBuffer.events.length + this.eventBuffer.metrics.length) /
                (this.config.bufferSize * 2)) * 100;

        return {
            events: this.events.size,
            metrics: this.getTotalMetrics(),
            aggregations: this.aggregations.size,
            activeSessions: this.activeSessions.size,
            bufferUtilization: bufferUtilization.toFixed(2) + '%',
            stats: this.stats,
            eventsPerMinute: this.stats.averageEventsPerMinute,
            dataRetentionDays: this.config.dataRetentionDays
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

    protected async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        // Validate request structure
        if (!request || typeof request !== 'object') {
            return { isValid: false, error: 'Invalid request format' };
        }
        return { isValid: true };
    }

    protected calculateConfidence(result: any): number {
        // Calculate confidence score based on result
        return result && result.success ? 0.95 : 0.5;
    }
}