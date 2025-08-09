/**
 * Core types and interfaces for the KokaviyahsGuard AI Agent Orchestra
 */
/**
 * Agent status enumeration
 */
export var AgentStatus;
(function (AgentStatus) {
    AgentStatus["IDLE"] = "idle";
    AgentStatus["INITIALIZING"] = "initializing";
    AgentStatus["READY"] = "ready";
    AgentStatus["EXECUTING"] = "executing";
    AgentStatus["ERROR"] = "error";
    AgentStatus["SHUTDOWN"] = "shutdown";
})(AgentStatus || (AgentStatus = {}));
/**
 * Agent layer enumeration matching the 8-layer architecture
 */
export var AgentLayer;
(function (AgentLayer) {
    AgentLayer["PERCEPTION"] = "perception";
    AgentLayer["INTELLIGENCE"] = "intelligence";
    AgentLayer["AUTHENTICATION_ROUTING"] = "authentication_routing";
    AgentLayer["DATA_INTEGRITY"] = "data_integrity";
    AgentLayer["EXECUTION"] = "execution";
    AgentLayer["RECOVERY_RESILIENCE"] = "recovery_resilience";
    AgentLayer["FEEDBACK"] = "feedback";
    AgentLayer["OFFLINE"] = "offline";
})(AgentLayer || (AgentLayer = {}));
/**
 * Message priority levels
 */
export var MessagePriority;
(function (MessagePriority) {
    MessagePriority[MessagePriority["LOW"] = 0] = "LOW";
    MessagePriority[MessagePriority["NORMAL"] = 1] = "NORMAL";
    MessagePriority[MessagePriority["HIGH"] = 2] = "HIGH";
    MessagePriority[MessagePriority["CRITICAL"] = 3] = "CRITICAL";
})(MessagePriority || (MessagePriority = {}));
/**
 * Conflict resolution strategy
 */
export var ConflictResolutionStrategy;
(function (ConflictResolutionStrategy) {
    ConflictResolutionStrategy["FIRST_WINS"] = "first_wins";
    ConflictResolutionStrategy["LAST_WINS"] = "last_wins";
    ConflictResolutionStrategy["HIGHEST_PRIORITY"] = "highest_priority";
    ConflictResolutionStrategy["MERGE"] = "merge";
    ConflictResolutionStrategy["CUSTOM"] = "custom";
})(ConflictResolutionStrategy || (ConflictResolutionStrategy = {}));
