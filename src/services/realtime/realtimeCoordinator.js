import { getWebSocketService, WSEventType } from '../websocketService';
import { useRealtimeStore } from '../../state/realtimeStore';
import { useAnalyticsStore } from '../../state/analyticsStore';
import { usePerformanceStore } from '../../state/performanceStore';
import { useNotificationStore } from '../../state/notificationStore';
import { dataTransformer } from './dataTransformer';
import { eventAggregator } from './eventAggregator';
import { mockApi } from '../mockApiService';
export class RealtimeCoordinator {
    constructor() {
        Object.defineProperty(this, "wsService", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: getWebSocketService()
        });
        Object.defineProperty(this, "config", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "mockDataTimer", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "isRunning", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "subscriptions", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        this.config = {
            enableWebSocket: true,
            enableMockData: true,
            mockDataInterval: 3000,
            transformData: true,
            aggregateEvents: true,
            performanceTracking: true,
            autoReconnect: true
        };
        this.setupEventAggregator();
    }
    static getInstance() {
        if (!RealtimeCoordinator.instance) {
            RealtimeCoordinator.instance = new RealtimeCoordinator();
        }
        return RealtimeCoordinator.instance;
    }
    // Start real-time coordination
    async start(config) {
        if (this.isRunning) {
            console.warn('Realtime coordinator is already running');
            return;
        }
        if (config) {
            this.config = { ...this.config, ...config };
        }
        this.isRunning = true;
        // Start performance monitoring
        if (this.config.performanceTracking) {
            usePerformanceStore.getState().startMonitoring();
        }
        // Connect WebSocket
        if (this.config.enableWebSocket) {
            await this.connectWebSocket();
        }
        // Start mock data generation
        if (this.config.enableMockData) {
            this.startMockDataGeneration();
        }
        // Update connection status
        useRealtimeStore.getState().setConnectionStatus('connected');
        console.log('Realtime coordinator started');
    }
    // Stop real-time coordination
    stop() {
        if (!this.isRunning)
            return;
        this.isRunning = false;
        // Stop mock data generation
        if (this.mockDataTimer) {
            clearInterval(this.mockDataTimer);
            this.mockDataTimer = null;
        }
        // Disconnect WebSocket
        this.wsService.disconnect();
        // Clear subscriptions
        this.subscriptions.forEach(unsubscribe => unsubscribe());
        this.subscriptions.clear();
        // Stop performance monitoring
        usePerformanceStore.getState().stopMonitoring();
        // Flush event aggregator
        eventAggregator.flushAll();
        // Update connection status
        useRealtimeStore.getState().setConnectionStatus('disconnected');
        console.log('Realtime coordinator stopped');
    }
    // Update configuration
    updateConfig(config) {
        this.config = { ...this.config, ...config };
        // Apply changes if running
        if (this.isRunning) {
            if (config.enableMockData !== undefined) {
                if (config.enableMockData) {
                    this.startMockDataGeneration();
                }
                else if (this.mockDataTimer) {
                    clearInterval(this.mockDataTimer);
                    this.mockDataTimer = null;
                }
            }
            if (config.performanceTracking !== undefined) {
                if (config.performanceTracking) {
                    usePerformanceStore.getState().startMonitoring();
                }
                else {
                    usePerformanceStore.getState().stopMonitoring();
                }
            }
        }
    }
    // Private methods
    async connectWebSocket() {
        // Subscribe to WebSocket events
        const eventTypes = [
            WSEventType.CLAIM_CREATED,
            WSEventType.CLAIM_STATUS_CHANGED,
            WSEventType.METRICS_UPDATE,
            WSEventType.AI_INSIGHT_GENERATED,
            WSEventType.AGENT_PERFORMANCE_UPDATE,
            WSEventType.QUEUE_UPDATE,
            WSEventType.SYSTEM_NOTIFICATION
        ];
        eventTypes.forEach(eventType => {
            const unsubscribe = this.wsService.subscribe(eventType, (message) => {
                this.handleWebSocketMessage(message);
            });
            this.subscriptions.set(eventType, unsubscribe);
        });
        // Handle connection events
        const connectUnsubscribe = this.wsService.subscribe(WSEventType.CONNECT, () => {
            useRealtimeStore.getState().setConnectionStatus('connected');
            useNotificationStore.getState().addNotification({
                type: 'success',
                message: 'Real-time connection established'
            });
        });
        const disconnectUnsubscribe = this.wsService.subscribe(WSEventType.DISCONNECT, () => {
            useRealtimeStore.getState().setConnectionStatus('disconnected');
            useNotificationStore.getState().addNotification({
                type: 'warning',
                message: 'Real-time connection lost'
            });
        });
        const errorUnsubscribe = this.wsService.subscribe(WSEventType.ERROR, (message) => {
            useRealtimeStore.getState().setConnectionStatus('error');
            useNotificationStore.getState().addNotification({
                type: 'error',
                message: 'Real-time connection error',
                description: message.data.error
            });
        });
        this.subscriptions.set('connect', connectUnsubscribe);
        this.subscriptions.set('disconnect', disconnectUnsubscribe);
        this.subscriptions.set('error', errorUnsubscribe);
        // Connect
        this.wsService.connect();
    }
    async handleWebSocketMessage(message) {
        try {
            // Track performance
            const processingStart = performance.now();
            // Transform data if enabled
            let processedData = message.data;
            if (this.config.transformData) {
                const result = await dataTransformer.transform(message.data, message.type);
                if (result.success && result.data) {
                    processedData = result.data;
                }
            }
            // Add to event aggregator if enabled
            if (this.config.aggregateEvents) {
                eventAggregator.addEvent({
                    type: message.type,
                    data: processedData,
                    timestamp: message.timestamp,
                    metadata: message.metadata
                });
            }
            else {
                // Process immediately
                this.processEvent(message.type, processedData);
            }
            // Record processing time
            const processingTime = performance.now() - processingStart;
            usePerformanceStore.getState().recordMetric({
                name: 'websocket_message_processing',
                value: processingTime,
                unit: 'ms',
                tags: { eventType: message.type }
            });
        }
        catch (error) {
            console.error('Error handling WebSocket message:', error);
            useNotificationStore.getState().addNotification({
                type: 'error',
                message: 'Failed to process real-time update',
                description: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    processEvent(type, data) {
        const realtimeStore = useRealtimeStore.getState();
        const analyticsStore = useAnalyticsStore.getState();
        switch (type) {
            case WSEventType.CLAIM_CREATED:
                realtimeStore.addRecentClaim(data);
                analyticsStore.recordMetric('claims_created', 1);
                break;
            case WSEventType.CLAIM_STATUS_CHANGED:
                realtimeStore.updateClaim(data.claimId, { status: data.newStatus });
                analyticsStore.recordMetric('status_changes', 1);
                break;
            case WSEventType.METRICS_UPDATE:
                realtimeStore.updateMetrics(data);
                Object.entries(data).forEach(([key, value]) => {
                    if (typeof value === 'number') {
                        analyticsStore.recordMetric(key, value);
                    }
                });
                break;
            case WSEventType.AI_INSIGHT_GENERATED:
                realtimeStore.addAlert({
                    id: data.insightId,
                    type: 'ai_insight',
                    severity: 'info',
                    title: data.title,
                    description: data.description,
                    metadata: data
                });
                break;
            case WSEventType.AGENT_PERFORMANCE_UPDATE:
                analyticsStore.recordMetric(`agent_${data.agentId}_efficiency`, data.efficiency);
                analyticsStore.recordMetric(`agent_${data.agentId}_claims`, data.claimsProcessed);
                break;
            case WSEventType.QUEUE_UPDATE:
                realtimeStore.updateMetrics({
                    queueLength: data.totalItems
                });
                analyticsStore.recordMetric('queue_length', data.totalItems);
                analyticsStore.recordMetric('queue_wait_time', data.avgWaitTime);
                break;
            case WSEventType.SYSTEM_NOTIFICATION:
                useNotificationStore.getState().addNotification({
                    type: data.level,
                    message: data.title,
                    description: data.message
                });
                break;
        }
    }
    setupEventAggregator() {
        // Handle aggregated batches
        eventAggregator.on('batch', (batch) => {
            const events = batch.events;
            // Process each event in the batch
            events.forEach((event) => {
                if (event._aggregated) {
                    // Handle aggregated events specially
                    this.processAggregatedEvent(event);
                }
                else {
                    // Process normal events
                    this.processEvent(event.type, event.data);
                }
            });
            // Record batch metrics
            usePerformanceStore.getState().recordMetric({
                name: 'event_batch_size',
                value: batch.originalCount,
                unit: 'count'
            });
        });
    }
    processAggregatedEvent(event) {
        const analyticsStore = useAnalyticsStore.getState();
        switch (event.type) {
            case 'aggregated_error':
                useNotificationStore.getState().addNotification({
                    type: 'error',
                    message: `${event.count} errors: ${event.message}`,
                    description: `First occurred: ${new Date(event.firstOccurrence).toLocaleTimeString()}`
                });
                analyticsStore.recordMetric('error_count', event.count);
                break;
            case 'aggregated_metrics':
                Object.entries(event.metrics).forEach(([name, data]) => {
                    analyticsStore.recordMetric(`${name}_avg`, data.average);
                    analyticsStore.recordMetric(`${name}_min`, data.min);
                    analyticsStore.recordMetric(`${name}_max`, data.max);
                });
                break;
            case 'aggregated_status_changes':
                Object.entries(event.transitions).forEach(([transition, count]) => {
                    analyticsStore.recordMetric(`transition_${transition}`, count);
                });
                break;
        }
    }
    startMockDataGeneration() {
        if (this.mockDataTimer) {
            clearInterval(this.mockDataTimer);
        }
        this.mockDataTimer = setInterval(() => {
            // Generate new claim
            const newClaim = mockApi.simulateRealtimeUpdate();
            this.handleWebSocketMessage({
                id: `mock_${Date.now()}`,
                type: WSEventType.CLAIM_CREATED,
                timestamp: new Date().toISOString(),
                data: newClaim
            });
            // Simulate status changes
            const statusUpdate = mockApi.simulateClaimStatusUpdate();
            if (statusUpdate) {
                this.handleWebSocketMessage({
                    id: `mock_${Date.now()}`,
                    type: WSEventType.CLAIM_STATUS_CHANGED,
                    timestamp: new Date().toISOString(),
                    data: statusUpdate
                });
            }
            // Update metrics
            mockApi.getKPIMetrics().then(metrics => {
                this.handleWebSocketMessage({
                    id: `mock_${Date.now()}`,
                    type: WSEventType.METRICS_UPDATE,
                    timestamp: new Date().toISOString(),
                    data: metrics
                });
            });
        }, this.config.mockDataInterval);
    }
    // Get current status
    getStatus() {
        return {
            isRunning: this.isRunning,
            config: { ...this.config },
            connectionStatus: useRealtimeStore.getState().connectionStatus,
            eventMetrics: eventAggregator.getMetrics(),
            performanceMetrics: {
                avgProcessingTime: usePerformanceStore.getState().getAverageMetric('websocket_message_processing'),
                totalEvents: eventAggregator.getMetrics().totalEvents,
                eventsPerSecond: eventAggregator.getMetrics().eventsPerSecond
            }
        };
    }
}
// Export singleton instance
export const realtimeCoordinator = RealtimeCoordinator.getInstance();
// React hook for real-time coordination
export const useRealtimeCoordinator = () => {
    const [status, setStatus] = React.useState(realtimeCoordinator.getStatus());
    React.useEffect(() => {
        const interval = setInterval(() => {
            setStatus(realtimeCoordinator.getStatus());
        }, 1000);
        return () => clearInterval(interval);
    }, []);
    return {
        start: (config) => realtimeCoordinator.start(config),
        stop: () => realtimeCoordinator.stop(),
        updateConfig: (config) => realtimeCoordinator.updateConfig(config),
        status
    };
};
// Export React
import * as React from 'react';
