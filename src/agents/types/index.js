/**
 * Core type definitions for the ClaimIQ Agent Framework
 * Based on the Agent Orchestration Infrastructure design
 */
/**
 * Agent lifecycle states
 */
export var AgentState;
(function (AgentState) {
    AgentState["CREATED"] = "created";
    AgentState["INITIALIZING"] = "initializing";
    AgentState["READY"] = "ready";
    AgentState["RUNNING"] = "running";
    AgentState["PAUSED"] = "paused";
    AgentState["STOPPING"] = "stopping";
    AgentState["STOPPED"] = "stopped";
    AgentState["ERROR"] = "error";
    AgentState["RECOVERING"] = "recovering";
    AgentState["FAILED"] = "failed";
    AgentState["SCALING"] = "scaling";
    AgentState["UPDATING"] = "updating";
})(AgentState || (AgentState = {}));
/**
 * Agent health status
 */
export var HealthStatus;
(function (HealthStatus) {
    HealthStatus["HEALTHY"] = "healthy";
    HealthStatus["DEGRADED"] = "degraded";
    HealthStatus["UNHEALTHY"] = "unhealthy";
    HealthStatus["UNKNOWN"] = "unknown";
})(HealthStatus || (HealthStatus = {}));
/**
 * Message priority levels
 */
export var Priority;
(function (Priority) {
    Priority[Priority["LOW"] = 0] = "LOW";
    Priority[Priority["NORMAL"] = 1] = "NORMAL";
    Priority[Priority["HIGH"] = 2] = "HIGH";
    Priority[Priority["CRITICAL"] = 3] = "CRITICAL";
})(Priority || (Priority = {}));
/**
 * Load balancing strategies
 */
export var LoadBalancingStrategy;
(function (LoadBalancingStrategy) {
    LoadBalancingStrategy["ROUND_ROBIN"] = "round_robin";
    LoadBalancingStrategy["LEAST_CONNECTIONS"] = "least_connections";
    LoadBalancingStrategy["WEIGHTED"] = "weighted";
    LoadBalancingStrategy["RANDOM"] = "random";
    LoadBalancingStrategy["CONSISTENT_HASH"] = "consistent_hash";
})(LoadBalancingStrategy || (LoadBalancingStrategy = {}));
/**
 * Circuit breaker states
 */
export var CircuitState;
(function (CircuitState) {
    CircuitState["CLOSED"] = "closed";
    CircuitState["OPEN"] = "open";
    CircuitState["HALF_OPEN"] = "half_open";
})(CircuitState || (CircuitState = {}));
/**
 * Retry backoff strategies
 */
export var BackoffStrategy;
(function (BackoffStrategy) {
    BackoffStrategy["FIXED"] = "fixed";
    BackoffStrategy["LINEAR"] = "linear";
    BackoffStrategy["EXPONENTIAL"] = "exponential";
    BackoffStrategy["FIBONACCI"] = "fibonacci";
})(BackoffStrategy || (BackoffStrategy = {}));
/**
 * Event status
 */
export var EventStatus;
(function (EventStatus) {
    EventStatus["STARTED"] = "started";
    EventStatus["IN_PROGRESS"] = "in_progress";
    EventStatus["COMPLETED"] = "completed";
    EventStatus["FAILED"] = "failed";
    EventStatus["CANCELLED"] = "cancelled";
})(EventStatus || (EventStatus = {}));
/**
 * Task status
 */
export var TaskStatus;
(function (TaskStatus) {
    TaskStatus["QUEUED"] = "queued";
    TaskStatus["RUNNING"] = "running";
    TaskStatus["COMPLETED"] = "completed";
    TaskStatus["FAILED"] = "failed";
    TaskStatus["CANCELLED"] = "cancelled";
})(TaskStatus || (TaskStatus = {}));
/**
 * Workflow status
 */
export var WorkflowStatus;
(function (WorkflowStatus) {
    WorkflowStatus["PENDING"] = "pending";
    WorkflowStatus["RUNNING"] = "running";
    WorkflowStatus["PAUSED"] = "paused";
    WorkflowStatus["COMPLETED"] = "completed";
    WorkflowStatus["FAILED"] = "failed";
    WorkflowStatus["CANCELLED"] = "cancelled";
    WorkflowStatus["TIMEOUT"] = "timeout";
})(WorkflowStatus || (WorkflowStatus = {}));
/**
 * Error types
 */
export class AgentError extends Error {
    constructor(message, code, retryable = false, details) {
        super(message);
        Object.defineProperty(this, "code", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: code
        });
        Object.defineProperty(this, "retryable", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: retryable
        });
        Object.defineProperty(this, "details", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: details
        });
        this.name = 'AgentError';
    }
}
export class ValidationError extends AgentError {
    constructor(message, details) {
        super(message, 'VALIDATION_ERROR', false, details);
        this.name = 'ValidationError';
    }
}
export class TimeoutError extends AgentError {
    constructor(message, timeout) {
        super(message, 'TIMEOUT_ERROR', true, { timeout });
        this.name = 'TimeoutError';
    }
}
export class CircuitBreakerError extends AgentError {
    constructor(message, state) {
        super(message, 'CIRCUIT_BREAKER_ERROR', false, { state });
        this.name = 'CircuitBreakerError';
    }
}
