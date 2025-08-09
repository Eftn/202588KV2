import { EventEmitter } from '../utils/EventEmitter';
// WebSocket Event Types
export var WSEventType;
(function (WSEventType) {
    // Connection Events
    WSEventType["CONNECT"] = "connect";
    WSEventType["DISCONNECT"] = "disconnect";
    WSEventType["ERROR"] = "error";
    WSEventType["RECONNECT"] = "reconnect";
    // Claim Events
    WSEventType["CLAIM_CREATED"] = "claim.created";
    WSEventType["CLAIM_UPDATED"] = "claim.updated";
    WSEventType["CLAIM_STATUS_CHANGED"] = "claim.status_changed";
    WSEventType["CLAIM_ASSIGNED"] = "claim.assigned";
    // Appeal Events
    WSEventType["APPEAL_SUBMITTED"] = "appeal.submitted";
    WSEventType["APPEAL_APPROVED"] = "appeal.approved";
    WSEventType["APPEAL_DENIED"] = "appeal.denied";
    WSEventType["APPEAL_UPDATED"] = "appeal.updated";
    // Agent Events
    WSEventType["AGENT_STATUS_CHANGED"] = "agent.status_changed";
    WSEventType["AGENT_PERFORMANCE_UPDATE"] = "agent.performance_update";
    WSEventType["AGENT_TASK_COMPLETED"] = "agent.task_completed";
    // System Events
    WSEventType["SYSTEM_ALERT"] = "system.alert";
    WSEventType["SYSTEM_NOTIFICATION"] = "system.notification";
    WSEventType["METRICS_UPDATE"] = "metrics.update";
    // AI Events
    WSEventType["AI_PREDICTION_READY"] = "ai.prediction_ready";
    WSEventType["AI_INSIGHT_GENERATED"] = "ai.insight_generated";
    WSEventType["AI_ANOMALY_DETECTED"] = "ai.anomaly_detected";
    // Real-time Updates
    WSEventType["QUEUE_UPDATE"] = "queue.update";
    WSEventType["DASHBOARD_UPDATE"] = "dashboard.update";
    WSEventType["REPORT_GENERATED"] = "report.generated";
})(WSEventType || (WSEventType = {}));
// Connection State
export var ConnectionState;
(function (ConnectionState) {
    ConnectionState["CONNECTING"] = "connecting";
    ConnectionState["CONNECTED"] = "connected";
    ConnectionState["DISCONNECTED"] = "disconnected";
    ConnectionState["RECONNECTING"] = "reconnecting";
    ConnectionState["ERROR"] = "error";
})(ConnectionState || (ConnectionState = {}));
// Mock Data Generators
const mockDataGenerators = {
    [WSEventType.CLAIM_CREATED]: () => ({
        claimId: `CLM-${Date.now()}`,
        patientName: `Patient ${Math.floor(Math.random() * 1000)}`,
        amount: Math.floor(Math.random() * 10000) + 1000,
        status: 'pending',
        priority: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
        createdAt: new Date().toISOString()
    }),
    [WSEventType.CLAIM_STATUS_CHANGED]: () => ({
        claimId: `CLM-${Math.floor(Math.random() * 100000)}`,
        previousStatus: 'pending',
        newStatus: ['approved', 'denied', 'under_review'][Math.floor(Math.random() * 3)],
        changedBy: `Agent-${Math.floor(Math.random() * 100)}`,
        reason: 'Automated status update',
        timestamp: new Date().toISOString()
    }),
    [WSEventType.METRICS_UPDATE]: () => ({
        totalClaims: Math.floor(Math.random() * 1000) + 5000,
        approvalRate: (Math.random() * 30 + 70).toFixed(1),
        avgProcessingTime: Math.floor(Math.random() * 48) + 24,
        activeAgents: Math.floor(Math.random() * 50) + 20,
        queueLength: Math.floor(Math.random() * 200) + 50,
        timestamp: new Date().toISOString()
    }),
    [WSEventType.AI_INSIGHT_GENERATED]: () => ({
        insightId: `INS-${Date.now()}`,
        type: ['pattern', 'anomaly', 'recommendation'][Math.floor(Math.random() * 3)],
        title: 'New AI Insight Available',
        description: 'AI has detected a pattern in recent claim denials',
        confidence: (Math.random() * 30 + 70).toFixed(1),
        affectedClaims: Math.floor(Math.random() * 50) + 10,
        potentialSavings: Math.floor(Math.random() * 50000) + 10000,
        timestamp: new Date().toISOString()
    }),
    [WSEventType.AGENT_PERFORMANCE_UPDATE]: () => ({
        agentId: `AGT-${Math.floor(Math.random() * 100)}`,
        claimsProcessed: Math.floor(Math.random() * 50) + 10,
        approvalRate: (Math.random() * 20 + 75).toFixed(1),
        avgProcessingTime: Math.floor(Math.random() * 30) + 15,
        efficiency: (Math.random() * 20 + 80).toFixed(1),
        timestamp: new Date().toISOString()
    }),
    [WSEventType.QUEUE_UPDATE]: () => ({
        queueId: 'main-queue',
        totalItems: Math.floor(Math.random() * 300) + 100,
        highPriority: Math.floor(Math.random() * 50) + 10,
        mediumPriority: Math.floor(Math.random() * 100) + 50,
        lowPriority: Math.floor(Math.random() * 150) + 40,
        oldestItem: new Date(Date.now() - Math.random() * 86400000).toISOString(),
        avgWaitTime: Math.floor(Math.random() * 120) + 30,
        timestamp: new Date().toISOString()
    }),
    [WSEventType.SYSTEM_NOTIFICATION]: () => ({
        notificationId: `NOT-${Date.now()}`,
        level: ['info', 'warning', 'success'][Math.floor(Math.random() * 3)],
        title: 'System Update',
        message: 'New claims processing rules have been applied',
        timestamp: new Date().toISOString()
    })
};
// WebSocket Service Class
export class WebSocketService extends EventEmitter {
    constructor(config = {}) {
        super();
        Object.defineProperty(this, "ws", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "config", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "connectionState", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: ConnectionState.DISCONNECTED
        });
        Object.defineProperty(this, "reconnectAttempts", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "heartbeatTimer", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "simulationTimers", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "messageQueue", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "isSimulation", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.config = {
            url: config.url || 'ws://localhost:8080',
            reconnect: config.reconnect !== false,
            reconnectInterval: config.reconnectInterval || 5000,
            maxReconnectAttempts: config.maxReconnectAttempts || 10,
            heartbeatInterval: config.heartbeatInterval || 30000,
            simulationMode: config.simulationMode !== false
        };
        this.isSimulation = this.config.simulationMode || !this.config.url.startsWith('ws');
    }
    // Connect to WebSocket
    connect() {
        if (this.isSimulation) {
            this.startSimulation();
            return;
        }
        if (this.connectionState === ConnectionState.CONNECTED) {
            console.warn('WebSocket already connected');
            return;
        }
        this.connectionState = ConnectionState.CONNECTING;
        this.emit(WSEventType.CONNECT, { state: ConnectionState.CONNECTING });
        try {
            this.ws = new WebSocket(this.config.url);
            this.setupEventHandlers();
        }
        catch (error) {
            this.handleError(error);
        }
    }
    // Disconnect from WebSocket
    disconnect() {
        if (this.isSimulation) {
            this.stopSimulation();
            return;
        }
        this.connectionState = ConnectionState.DISCONNECTED;
        this.stopHeartbeat();
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
        this.emit(WSEventType.DISCONNECT, { state: ConnectionState.DISCONNECTED });
    }
    // Send message
    send(type, data, metadata) {
        const message = {
            id: this.generateId(),
            type,
            timestamp: new Date().toISOString(),
            data,
            metadata
        };
        if (this.isSimulation) {
            // In simulation mode, just emit the message locally
            setTimeout(() => {
                this.emit(type, message);
            }, 100);
            return;
        }
        if (this.connectionState !== ConnectionState.CONNECTED) {
            this.messageQueue.push(message);
            return;
        }
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(message));
        }
        else {
            this.messageQueue.push(message);
        }
    }
    // Subscribe to event type
    subscribe(eventType, handler) {
        this.on(eventType, handler);
        return () => this.off(eventType, handler);
    }
    // Get connection state
    getConnectionState() {
        return this.connectionState;
    }
    // Private methods
    setupEventHandlers() {
        if (!this.ws)
            return;
        this.ws.onopen = () => {
            this.connectionState = ConnectionState.CONNECTED;
            this.reconnectAttempts = 0;
            this.emit(WSEventType.CONNECT, { state: ConnectionState.CONNECTED });
            this.startHeartbeat();
            this.flushMessageQueue();
        };
        this.ws.onclose = () => {
            this.connectionState = ConnectionState.DISCONNECTED;
            this.emit(WSEventType.DISCONNECT, { state: ConnectionState.DISCONNECTED });
            this.stopHeartbeat();
            if (this.config.reconnect && this.reconnectAttempts < this.config.maxReconnectAttempts) {
                this.reconnect();
            }
        };
        this.ws.onerror = (error) => {
            this.handleError(error);
        };
        this.ws.onmessage = (event) => {
            try {
                const message = JSON.parse(event.data);
                this.emit(message.type, message);
            }
            catch (error) {
                console.error('Failed to parse WebSocket message:', error);
            }
        };
    }
    reconnect() {
        this.connectionState = ConnectionState.RECONNECTING;
        this.reconnectAttempts++;
        this.emit(WSEventType.RECONNECT, {
            attempt: this.reconnectAttempts,
            maxAttempts: this.config.maxReconnectAttempts
        });
        setTimeout(() => {
            this.connect();
        }, this.config.reconnectInterval);
    }
    handleError(error) {
        this.connectionState = ConnectionState.ERROR;
        this.emit(WSEventType.ERROR, { error, state: ConnectionState.ERROR });
        console.error('WebSocket error:', error);
    }
    startHeartbeat() {
        this.stopHeartbeat();
        this.heartbeatTimer = setInterval(() => {
            if (this.ws && this.ws.readyState === WebSocket.OPEN) {
                this.ws.send(JSON.stringify({ type: 'ping' }));
            }
        }, this.config.heartbeatInterval);
    }
    stopHeartbeat() {
        if (this.heartbeatTimer) {
            clearInterval(this.heartbeatTimer);
            this.heartbeatTimer = null;
        }
    }
    flushMessageQueue() {
        while (this.messageQueue.length > 0) {
            const message = this.messageQueue.shift();
            if (message && this.ws && this.ws.readyState === WebSocket.OPEN) {
                this.ws.send(JSON.stringify(message));
            }
        }
    }
    generateId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    // Simulation methods
    startSimulation() {
        this.connectionState = ConnectionState.CONNECTED;
        this.emit(WSEventType.CONNECT, { state: ConnectionState.CONNECTED, simulation: true });
        // Simulate various events at different intervals
        this.simulationTimers.push(
        // Frequent updates (every 2-5 seconds)
        setInterval(() => {
            this.simulateEvent(WSEventType.METRICS_UPDATE);
        }, 3000), 
        // Queue updates (every 5-10 seconds)
        setInterval(() => {
            this.simulateEvent(WSEventType.QUEUE_UPDATE);
        }, 7000), 
        // Claim events (every 10-20 seconds)
        setInterval(() => {
            const claimEvents = [
                WSEventType.CLAIM_CREATED,
                WSEventType.CLAIM_STATUS_CHANGED,
                WSEventType.CLAIM_UPDATED
            ];
            this.simulateEvent(claimEvents[Math.floor(Math.random() * claimEvents.length)]);
        }, 15000), 
        // Agent updates (every 15-30 seconds)
        setInterval(() => {
            this.simulateEvent(WSEventType.AGENT_PERFORMANCE_UPDATE);
        }, 20000), 
        // AI insights (every 30-60 seconds)
        setInterval(() => {
            const aiEvents = [
                WSEventType.AI_INSIGHT_GENERATED,
                WSEventType.AI_PREDICTION_READY,
                WSEventType.AI_ANOMALY_DETECTED
            ];
            this.simulateEvent(aiEvents[Math.floor(Math.random() * aiEvents.length)]);
        }, 45000), 
        // System notifications (every 60-120 seconds)
        setInterval(() => {
            this.simulateEvent(WSEventType.SYSTEM_NOTIFICATION);
        }, 90000));
    }
    stopSimulation() {
        this.simulationTimers.forEach(timer => clearInterval(timer));
        this.simulationTimers = [];
        this.connectionState = ConnectionState.DISCONNECTED;
        this.emit(WSEventType.DISCONNECT, { state: ConnectionState.DISCONNECTED, simulation: true });
    }
    simulateEvent(eventType) {
        const generator = mockDataGenerators[eventType];
        if (generator) {
            const message = {
                id: this.generateId(),
                type: eventType,
                timestamp: new Date().toISOString(),
                data: generator(),
                metadata: {
                    source: 'simulation',
                    correlationId: this.generateId()
                }
            };
            this.emit(eventType, message);
        }
    }
}
// Singleton instance
let wsInstance = null;
// Get WebSocket instance
export const getWebSocketService = (config) => {
    if (!wsInstance) {
        wsInstance = new WebSocketService(config);
    }
    return wsInstance;
};
// React Hook for WebSocket
export const useWebSocket = (eventType, handler) => {
    const ws = getWebSocketService();
    React.useEffect(() => {
        const unsubscribe = ws.subscribe(eventType, handler);
        return unsubscribe;
    }, [eventType, handler]);
    return {
        send: ws.send.bind(ws),
        connectionState: ws.getConnectionState(),
        connect: ws.connect.bind(ws),
        disconnect: ws.disconnect.bind(ws)
    };
};
// Export React for the hook
import * as React from 'react';
