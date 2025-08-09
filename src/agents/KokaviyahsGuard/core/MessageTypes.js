/**
 * Unified Message Types for KokaviyahsGuard System
 * This extends the base MessageType to include all layer-specific message types
 */
// Re-export base MessageType
export { MessageType } from './MasterOrchestrator';
/**
 * Authentication Layer Message Types
 */
export var AuthMessageType;
(function (AuthMessageType) {
    // Identity Verification
    AuthMessageType["VERIFY_IDENTITY"] = "VERIFY_IDENTITY";
    AuthMessageType["IDENTITY_VERIFIED"] = "IDENTITY_VERIFIED";
    AuthMessageType["IDENTITY_FAILED"] = "IDENTITY_FAILED";
    // Access Control
    AuthMessageType["CHECK_ACCESS"] = "CHECK_ACCESS";
    AuthMessageType["ACCESS_GRANTED"] = "ACCESS_GRANTED";
    AuthMessageType["ACCESS_DENIED"] = "ACCESS_DENIED";
    // Routing
    AuthMessageType["ROUTE_REQUEST"] = "ROUTE_REQUEST";
    AuthMessageType["ROUTE_FOUND"] = "ROUTE_FOUND";
    AuthMessageType["ROUTE_NOT_FOUND"] = "ROUTE_NOT_FOUND";
    // Session Management
    AuthMessageType["CREATE_SESSION"] = "CREATE_SESSION";
    AuthMessageType["SESSION_CREATED"] = "SESSION_CREATED";
    AuthMessageType["VALIDATE_SESSION"] = "VALIDATE_SESSION";
    AuthMessageType["SESSION_VALID"] = "SESSION_VALID";
    AuthMessageType["SESSION_INVALID"] = "SESSION_INVALID";
    AuthMessageType["DESTROY_SESSION"] = "DESTROY_SESSION";
    AuthMessageType["SESSION_DESTROYED"] = "SESSION_DESTROYED";
    // Security Events
    AuthMessageType["SECURITY_ALERT"] = "SECURITY_ALERT";
    AuthMessageType["SUSPICIOUS_ACTIVITY"] = "SUSPICIOUS_ACTIVITY";
    AuthMessageType["AUTH_ATTEMPT_FAILED"] = "AUTH_ATTEMPT_FAILED";
    AuthMessageType["RATE_LIMIT_EXCEEDED"] = "RATE_LIMIT_EXCEEDED";
})(AuthMessageType || (AuthMessageType = {}));
/**
 * Recovery & Resilience Layer Message Types
 */
export var RecoveryMessageType;
(function (RecoveryMessageType) {
    // Error Handling
    RecoveryMessageType["ERROR_OCCURRED"] = "ERROR_OCCURRED";
    RecoveryMessageType["HANDLE_ERROR"] = "HANDLE_ERROR";
    RecoveryMessageType["ERROR_HANDLED"] = "ERROR_HANDLED";
    RecoveryMessageType["ERROR_ESCALATED"] = "ERROR_ESCALATED";
    // Retry Management
    RecoveryMessageType["RETRY_OPERATION"] = "RETRY_OPERATION";
    RecoveryMessageType["RETRY_ATTEMPT"] = "RETRY_ATTEMPT";
    RecoveryMessageType["RETRY_SUCCEEDED"] = "RETRY_SUCCEEDED";
    RecoveryMessageType["RETRY_FAILED"] = "RETRY_FAILED";
    RecoveryMessageType["RETRY_EXHAUSTED"] = "RETRY_EXHAUSTED";
    // Fallback
    RecoveryMessageType["TRIGGER_FALLBACK"] = "TRIGGER_FALLBACK";
    RecoveryMessageType["FALLBACK_ACTIVATED"] = "FALLBACK_ACTIVATED";
    RecoveryMessageType["FALLBACK_COMPLETED"] = "FALLBACK_COMPLETED";
    // State Recovery
    RecoveryMessageType["CREATE_SNAPSHOT"] = "CREATE_SNAPSHOT";
    RecoveryMessageType["SNAPSHOT_CREATED"] = "SNAPSHOT_CREATED";
    RecoveryMessageType["RESTORE_STATE"] = "RESTORE_STATE";
    RecoveryMessageType["STATE_RESTORED"] = "STATE_RESTORED";
    // Circuit Breaker
    RecoveryMessageType["CIRCUIT_OPENED"] = "CIRCUIT_OPENED";
    RecoveryMessageType["CIRCUIT_CLOSED"] = "CIRCUIT_CLOSED";
    RecoveryMessageType["CIRCUIT_HALF_OPEN"] = "CIRCUIT_HALF_OPEN";
    // Monitoring
    RecoveryMessageType["RECOVERY_METRICS"] = "RECOVERY_METRICS";
    RecoveryMessageType["RESILIENCE_ALERT"] = "RESILIENCE_ALERT";
})(RecoveryMessageType || (RecoveryMessageType = {}));
/**
 * Data Integrity Layer Message Types
 */
export var DataIntegrityMessageType;
(function (DataIntegrityMessageType) {
    // Validation
    DataIntegrityMessageType["VALIDATE_DATA"] = "VALIDATE_DATA";
    DataIntegrityMessageType["VALIDATION_PASSED"] = "VALIDATION_PASSED";
    DataIntegrityMessageType["VALIDATION_FAILED"] = "VALIDATION_FAILED";
    // Sanitization
    DataIntegrityMessageType["SANITIZE_DATA"] = "SANITIZE_DATA";
    DataIntegrityMessageType["SANITIZATION_COMPLETE"] = "SANITIZATION_COMPLETE";
    DataIntegrityMessageType["SANITIZATION_FAILED"] = "SANITIZATION_FAILED";
    // Encryption
    DataIntegrityMessageType["ENCRYPT_DATA"] = "ENCRYPT_DATA";
    DataIntegrityMessageType["ENCRYPTION_COMPLETE"] = "ENCRYPTION_COMPLETE";
    DataIntegrityMessageType["DECRYPT_DATA"] = "DECRYPT_DATA";
    DataIntegrityMessageType["DECRYPTION_COMPLETE"] = "DECRYPTION_COMPLETE";
    DataIntegrityMessageType["ENCRYPTION_FAILED"] = "ENCRYPTION_FAILED";
    // Audit
    DataIntegrityMessageType["LOG_AUDIT_ENTRY"] = "LOG_AUDIT_ENTRY";
    DataIntegrityMessageType["QUERY_AUDIT_LOG"] = "QUERY_AUDIT_LOG";
    DataIntegrityMessageType["AUDIT_LOG_RESULT"] = "AUDIT_LOG_RESULT";
    // Alerts
    DataIntegrityMessageType["DATA_INTEGRITY_VIOLATION"] = "DATA_INTEGRITY_VIOLATION";
    DataIntegrityMessageType["SUSPICIOUS_DATA_PATTERN"] = "SUSPICIOUS_DATA_PATTERN";
    DataIntegrityMessageType["ENCRYPTION_KEY_ROTATION"] = "ENCRYPTION_KEY_ROTATION";
})(DataIntegrityMessageType || (DataIntegrityMessageType = {}));
/**
 * Perception Layer Message Types
 */
export var PerceptionMessageType;
(function (PerceptionMessageType) {
    // UI Observer messages
    PerceptionMessageType["UI_STATE_CAPTURED"] = "perception.ui.state.captured";
    PerceptionMessageType["UI_INTERACTION_DETECTED"] = "perception.ui.interaction.detected";
    PerceptionMessageType["UI_CHANGE_DETECTED"] = "perception.ui.change.detected";
    // Visual Analyzer messages
    PerceptionMessageType["VISUAL_ANALYSIS_COMPLETE"] = "perception.visual.analysis.complete";
    PerceptionMessageType["LAYOUT_ISSUE_DETECTED"] = "perception.visual.layout.issue";
    PerceptionMessageType["PERFORMANCE_ISSUE_DETECTED"] = "perception.visual.performance.issue";
    // Scout messages
    PerceptionMessageType["MODAL_SCAN_COMPLETE"] = "perception.scout.scan.complete";
    PerceptionMessageType["DATA_FLOW_MAPPED"] = "perception.scout.dataflow.mapped";
    PerceptionMessageType["PATTERN_IDENTIFIED"] = "perception.scout.pattern.identified";
    // Context Mapper messages
    PerceptionMessageType["CONTEXT_UPDATED"] = "perception.context.updated";
    PerceptionMessageType["JOURNEY_MAPPED"] = "perception.context.journey.mapped";
    PerceptionMessageType["INTENT_INFERRED"] = "perception.context.intent.inferred";
    // Cross-agent messages
    PerceptionMessageType["REQUEST_UI_STATE"] = "perception.request.ui.state";
    PerceptionMessageType["REQUEST_VISUAL_ANALYSIS"] = "perception.request.visual.analysis";
    PerceptionMessageType["REQUEST_MODAL_SCAN"] = "perception.request.modal.scan";
    PerceptionMessageType["REQUEST_CONTEXT"] = "perception.request.context";
})(PerceptionMessageType || (PerceptionMessageType = {}));
/**
 * Offline Layer Message Types
 */
export var OfflineMessageType;
(function (OfflineMessageType) {
    // Cache operations
    OfflineMessageType["CACHE_SET"] = "CACHE_SET";
    OfflineMessageType["CACHE_GET"] = "CACHE_GET";
    OfflineMessageType["CACHE_DELETE"] = "CACHE_DELETE";
    OfflineMessageType["CACHE_CLEAR"] = "CACHE_CLEAR";
    OfflineMessageType["CACHE_HIT"] = "CACHE_HIT";
    OfflineMessageType["CACHE_MISS"] = "CACHE_MISS";
    // Storage operations
    OfflineMessageType["STORE_DATA"] = "STORE_DATA";
    OfflineMessageType["RETRIEVE_DATA"] = "RETRIEVE_DATA";
    OfflineMessageType["DELETE_DATA"] = "DELETE_DATA";
    OfflineMessageType["QUERY_DATA"] = "QUERY_DATA";
    // Sync operations
    OfflineMessageType["START_SYNC"] = "START_SYNC";
    OfflineMessageType["SYNC_PROGRESS"] = "SYNC_PROGRESS";
    OfflineMessageType["SYNC_COMPLETED"] = "SYNC_COMPLETED";
    OfflineMessageType["SYNC_FAILED"] = "SYNC_FAILED";
    // Conflict resolution
    OfflineMessageType["CONFLICT_DETECTED"] = "CONFLICT_DETECTED";
    OfflineMessageType["RESOLVE_CONFLICT"] = "RESOLVE_CONFLICT";
    OfflineMessageType["CONFLICT_RESOLVED"] = "CONFLICT_RESOLVED";
    // Monitoring
    OfflineMessageType["OFFLINE_METRICS"] = "OFFLINE_METRICS";
    OfflineMessageType["STORAGE_STATUS"] = "STORAGE_STATUS";
})(OfflineMessageType || (OfflineMessageType = {}));
// Additional message types for other operations
export const CUSTOM_MESSAGE_TYPES = {
    // Status messages
    STATUS_REQUEST: 'STATUS_REQUEST',
    STATUS_RESPONSE: 'STATUS_RESPONSE',
    // Health check
    HEALTH_CHECK: 'HEALTH_CHECK',
    // Cache operations
    GET_CACHED_VALUE: 'GET_CACHED_VALUE',
    // Degraded mode
    DEGRADED_MODE_ACTIVATED: 'DEGRADED_MODE_ACTIVATED',
    // Fallback handling
    HANDLE_FALLBACK: 'HANDLE_FALLBACK',
    // Recovery operations
    RECOVERY_POINT_CREATED: 'RECOVERY_POINT_CREATED',
    RECOVERY_PLAN_COMPLETED: 'RECOVERY_PLAN_COMPLETED',
    EXECUTE_RECOVERY_PLAN: 'EXECUTE_RECOVERY_PLAN',
    // Agent operations
    RESTART_AGENT: 'RESTART_AGENT',
    CLEAR_CACHE: 'CLEAR_CACHE',
    RESET_CONNECTIONS: 'RESET_CONNECTIONS',
    // Sync operations
    MARK_SYNCED: 'MARK_SYNCED',
    SYNC_ITEM_QUEUED: 'SYNC_ITEM_QUEUED',
    SYNC_CANCELLED: 'SYNC_CANCELLED',
    SYNC_CONFIG_UPDATED: 'SYNC_CONFIG_UPDATED',
    CONNECTION_STATE_CHANGED: 'CONNECTION_STATE_CHANGED',
    // Conflict resolution
    CONFLICT_RESOLUTION_RESULT: 'CONFLICT_RESOLUTION_RESULT',
    CONFLICTS_DETECTED: 'CONFLICTS_DETECTED',
    CONFLICTS_LIST: 'CONFLICTS_LIST',
    CONFLICT_RESOLVED: 'CONFLICT_RESOLVED',
    MANUAL_RESOLUTION_COMPLETE: 'MANUAL_RESOLUTION_COMPLETE',
    // Data operations
    DATA_STORED: 'DATA_STORED',
    DATA_RETRIEVED: 'DATA_RETRIEVED',
    DATA_DELETED: 'DATA_DELETED',
    DATA_MERGED: 'DATA_MERGED',
    QUERY_RESULTS: 'QUERY_RESULTS',
    STORAGE_CLEARED: 'STORAGE_CLEARED',
    INDEX_CREATED: 'INDEX_CREATED',
    MARKED_SYNCED: 'MARKED_SYNCED',
    // Rule management
    RULE_ADDED: 'RULE_ADDED',
    // Notifications
    SEND_NOTIFICATION: 'SEND_NOTIFICATION',
    // Sync status
    SYNC_STARTED: 'SYNC_STARTED',
    SYNC_FAILED: 'SYNC_FAILED'
};
