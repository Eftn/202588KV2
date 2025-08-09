/**
 * Unified Message Types for KokaviyahsGuard System
 * This extends the base MessageType to include all layer-specific message types
 */

import { MessageType } from './MasterOrchestrator';

// Re-export base MessageType
export { MessageType } from './MasterOrchestrator';

// Create a union type that includes all message types
export type ExtendedMessageType = 
  | MessageType
  | AuthMessageType
  | RecoveryMessageType
  | DataIntegrityMessageType
  | PerceptionMessageType
  | OfflineMessageType
  | string; // Allow string for custom message types

/**
 * Authentication Layer Message Types
 */
export enum AuthMessageType {
    // Identity Verification
    VERIFY_IDENTITY = 'VERIFY_IDENTITY',
    IDENTITY_VERIFIED = 'IDENTITY_VERIFIED',
    IDENTITY_FAILED = 'IDENTITY_FAILED',

    // Access Control
    CHECK_ACCESS = 'CHECK_ACCESS',
    ACCESS_GRANTED = 'ACCESS_GRANTED',
    ACCESS_DENIED = 'ACCESS_DENIED',

    // Routing
    ROUTE_REQUEST = 'ROUTE_REQUEST',
    ROUTE_FOUND = 'ROUTE_FOUND',
    ROUTE_NOT_FOUND = 'ROUTE_NOT_FOUND',

    // Session Management
    CREATE_SESSION = 'CREATE_SESSION',
    SESSION_CREATED = 'SESSION_CREATED',
    VALIDATE_SESSION = 'VALIDATE_SESSION',
    SESSION_VALID = 'SESSION_VALID',
    SESSION_INVALID = 'SESSION_INVALID',
    DESTROY_SESSION = 'DESTROY_SESSION',
    SESSION_DESTROYED = 'SESSION_DESTROYED',

    // Security Events
    SECURITY_ALERT = 'SECURITY_ALERT',
    SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY',
    AUTH_ATTEMPT_FAILED = 'AUTH_ATTEMPT_FAILED',
    RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED'
}

/**
 * Recovery & Resilience Layer Message Types
 */
export enum RecoveryMessageType {
    // Error Handling
    ERROR_OCCURRED = 'ERROR_OCCURRED',
    HANDLE_ERROR = 'HANDLE_ERROR',
    ERROR_HANDLED = 'ERROR_HANDLED',
    ERROR_ESCALATED = 'ERROR_ESCALATED',

    // Retry Management
    RETRY_OPERATION = 'RETRY_OPERATION',
    RETRY_ATTEMPT = 'RETRY_ATTEMPT',
    RETRY_SUCCEEDED = 'RETRY_SUCCEEDED',
    RETRY_FAILED = 'RETRY_FAILED',
    RETRY_EXHAUSTED = 'RETRY_EXHAUSTED',

    // Fallback
    TRIGGER_FALLBACK = 'TRIGGER_FALLBACK',
    FALLBACK_ACTIVATED = 'FALLBACK_ACTIVATED',
    FALLBACK_COMPLETED = 'FALLBACK_COMPLETED',

    // State Recovery
    CREATE_SNAPSHOT = 'CREATE_SNAPSHOT',
    SNAPSHOT_CREATED = 'SNAPSHOT_CREATED',
    RESTORE_STATE = 'RESTORE_STATE',
    STATE_RESTORED = 'STATE_RESTORED',

    // Circuit Breaker
    CIRCUIT_OPENED = 'CIRCUIT_OPENED',
    CIRCUIT_CLOSED = 'CIRCUIT_CLOSED',
    CIRCUIT_HALF_OPEN = 'CIRCUIT_HALF_OPEN',

    // Monitoring
    RECOVERY_METRICS = 'RECOVERY_METRICS',
    RESILIENCE_ALERT = 'RESILIENCE_ALERT'
}

/**
 * Data Integrity Layer Message Types
 */
export enum DataIntegrityMessageType {
    // Validation
    VALIDATE_DATA = 'VALIDATE_DATA',
    VALIDATION_PASSED = 'VALIDATION_PASSED',
    VALIDATION_FAILED = 'VALIDATION_FAILED',

    // Sanitization
    SANITIZE_DATA = 'SANITIZE_DATA',
    SANITIZATION_COMPLETE = 'SANITIZATION_COMPLETE',
    SANITIZATION_FAILED = 'SANITIZATION_FAILED',

    // Encryption
    ENCRYPT_DATA = 'ENCRYPT_DATA',
    ENCRYPTION_COMPLETE = 'ENCRYPTION_COMPLETE',
    DECRYPT_DATA = 'DECRYPT_DATA',
    DECRYPTION_COMPLETE = 'DECRYPTION_COMPLETE',
    ENCRYPTION_FAILED = 'ENCRYPTION_FAILED',

    // Audit
    LOG_AUDIT_ENTRY = 'LOG_AUDIT_ENTRY',
    QUERY_AUDIT_LOG = 'QUERY_AUDIT_LOG',
    AUDIT_LOG_RESULT = 'AUDIT_LOG_RESULT',

    // Alerts
    DATA_INTEGRITY_VIOLATION = 'DATA_INTEGRITY_VIOLATION',
    SUSPICIOUS_DATA_PATTERN = 'SUSPICIOUS_DATA_PATTERN',
    ENCRYPTION_KEY_ROTATION = 'ENCRYPTION_KEY_ROTATION'
}

/**
 * Perception Layer Message Types
 */
export enum PerceptionMessageType {
    // UI Observer messages
    UI_STATE_CAPTURED = 'perception.ui.state.captured',
    UI_INTERACTION_DETECTED = 'perception.ui.interaction.detected',
    UI_CHANGE_DETECTED = 'perception.ui.change.detected',

    // Visual Analyzer messages
    VISUAL_ANALYSIS_COMPLETE = 'perception.visual.analysis.complete',
    LAYOUT_ISSUE_DETECTED = 'perception.visual.layout.issue',
    PERFORMANCE_ISSUE_DETECTED = 'perception.visual.performance.issue',

    // Scout messages
    MODAL_SCAN_COMPLETE = 'perception.scout.scan.complete',
    DATA_FLOW_MAPPED = 'perception.scout.dataflow.mapped',
    PATTERN_IDENTIFIED = 'perception.scout.pattern.identified',

    // Context Mapper messages
    CONTEXT_UPDATED = 'perception.context.updated',
    JOURNEY_MAPPED = 'perception.context.journey.mapped',
    INTENT_INFERRED = 'perception.context.intent.inferred',

    // Cross-agent messages
    REQUEST_UI_STATE = 'perception.request.ui.state',
    REQUEST_VISUAL_ANALYSIS = 'perception.request.visual.analysis',
    REQUEST_MODAL_SCAN = 'perception.request.modal.scan',
    REQUEST_CONTEXT = 'perception.request.context'
}

/**
 * Offline Layer Message Types
 */
export enum OfflineMessageType {
    // Cache operations
    CACHE_SET = 'CACHE_SET',
    CACHE_GET = 'CACHE_GET',
    CACHE_DELETE = 'CACHE_DELETE',
    CACHE_CLEAR = 'CACHE_CLEAR',
    CACHE_HIT = 'CACHE_HIT',
    CACHE_MISS = 'CACHE_MISS',

    // Storage operations
    STORE_DATA = 'STORE_DATA',
    RETRIEVE_DATA = 'RETRIEVE_DATA',
    DELETE_DATA = 'DELETE_DATA',
    QUERY_DATA = 'QUERY_DATA',

    // Sync operations
    START_SYNC = 'START_SYNC',
    SYNC_PROGRESS = 'SYNC_PROGRESS',
    SYNC_COMPLETED = 'SYNC_COMPLETED',
    SYNC_FAILED = 'SYNC_FAILED',

    // Conflict resolution
    CONFLICT_DETECTED = 'CONFLICT_DETECTED',
    RESOLVE_CONFLICT = 'RESOLVE_CONFLICT',
    CONFLICT_RESOLVED = 'CONFLICT_RESOLVED',

    // Monitoring
    OFFLINE_METRICS = 'OFFLINE_METRICS',
    STORAGE_STATUS = 'STORAGE_STATUS'
}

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
} as const;