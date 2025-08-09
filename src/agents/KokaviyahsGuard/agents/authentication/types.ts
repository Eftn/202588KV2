/**
 * Authentication & Routing Layer Types
 * 
 * This layer handles:
 * - User identity verification and authentication
 * - Access control and authorization
 * - Request routing to appropriate handlers
 * - Session management and state persistence
 */

import { IAgentMessage, MessagePriority } from '../../core/types';
import { AuthMessageType } from '../../core/MessageTypes';
export { AuthMessageType } from '../../core/MessageTypes';

/**
 * Authentication methods supported by the system
 */
export enum AuthMethod {
    PASSWORD = 'password',
    BIOMETRIC = 'biometric',
    TWO_FACTOR = 'two_factor',
    SSO = 'sso',
    TOKEN = 'token',
    CERTIFICATE = 'certificate'
}

/**
 * User identity information
 */
export interface IUserIdentity {
    userId: string;
    username: string;
    email?: string;
    roles: string[];
    permissions: string[];
    metadata?: Record<string, any>;
    lastAuthenticated?: Date;
    authMethod?: AuthMethod;
}

/**
 * Authentication request
 */
export interface IAuthRequest {
    method: AuthMethod;
    credentials: Record<string, any>;
    clientInfo?: {
        ip?: string;
        userAgent?: string;
        deviceId?: string;
    };
    timestamp: Date;
}

/**
 * Authentication result
 */
export interface IAuthResult {
    success: boolean;
    identity?: IUserIdentity;
    token?: string;
    expiresAt?: Date;
    reason?: string;
    requiresAdditionalAuth?: boolean;
}

/**
 * Access control request
 */
export interface IAccessRequest {
    identity: IUserIdentity;
    resource: string;
    action: string;
    context?: Record<string, any>;
}

/**
 * Access control result
 */
export interface IAccessResult {
    allowed: boolean;
    reason?: string;
    conditions?: string[];
    auditInfo?: Record<string, any>;
}

/**
 * Route information
 */
export interface IRoute {
    path: string;
    handler: string;
    methods: string[];
    middleware?: string[];
    permissions?: string[];
    rateLimit?: {
        requests: number;
        window: number; // in seconds
    };
}

/**
 * Routing request
 */
export interface IRoutingRequest {
    path: string;
    method: string;
    headers: Record<string, string>;
    params?: Record<string, any>;
    query?: Record<string, any>;
    body?: any;
    identity?: IUserIdentity;
}

/**
 * Routing result
 */
export interface IRoutingResult {
    handler: string;
    params: Record<string, any>;
    middleware: string[];
    canProceed: boolean;
    reason?: string;
}

/**
 * Session information
 */
export interface ISession {
    sessionId: string;
    userId: string;
    identity: IUserIdentity;
    createdAt: Date;
    lastActivity: Date;
    expiresAt: Date;
    data: Record<string, any>;
    isActive: boolean;
}

/**
 * Session options
 */
export interface ISessionOptions {
    duration?: number; // in seconds
    renewable?: boolean;
    maxRenewals?: number;
    persistAcrossDevices?: boolean;
}

// AuthMessageType is now imported from MessageTypes.ts

/**
 * Identity verification message
 */
export interface IIdentityVerificationMessage extends IAgentMessage {
    type: AuthMessageType.VERIFY_IDENTITY;
    data: {
        request: IAuthRequest;
        requireStrongAuth?: boolean;
    };
}

/**
 * Access control message
 */
export interface IAccessControlMessage extends IAgentMessage {
    type: AuthMessageType.CHECK_ACCESS;
    data: {
        request: IAccessRequest;
        strict?: boolean;
    };
}

/**
 * Route request message
 */
export interface IRouteRequestMessage extends IAgentMessage {
    type: AuthMessageType.ROUTE_REQUEST;
    data: {
        request: IRoutingRequest;
    };
}

/**
 * Session management message
 */
export interface ISessionMessage extends IAgentMessage {
    type: AuthMessageType.CREATE_SESSION | AuthMessageType.VALIDATE_SESSION | AuthMessageType.DESTROY_SESSION;
    data: {
        sessionId?: string;
        identity?: IUserIdentity;
        options?: ISessionOptions;
    };
}

/**
 * Security alert message
 */
export interface ISecurityAlertMessage extends IAgentMessage {
    type: AuthMessageType.SECURITY_ALERT;
    priority: MessagePriority.HIGH | MessagePriority.CRITICAL;
    data: {
        alertType: 'intrusion' | 'brute_force' | 'privilege_escalation' | 'data_breach' | 'other';
        severity: 'low' | 'medium' | 'high' | 'critical';
        details: string;
        affectedResources?: string[];
        recommendedActions?: string[];
    };
}

/**
 * Permission structure
 */
export interface IPermission {
    resource: string;
    actions: string[];
    conditions?: {
        timeRange?: {
            start: string; // ISO time
            end: string;   // ISO time
        };
        ipWhitelist?: string[];
        requiresMFA?: boolean;
    };
}

/**
 * Role definition
 */
export interface IRole {
    name: string;
    description: string;
    permissions: IPermission[];
    inherits?: string[]; // Other role names
}

/**
 * Authentication policy
 */
export interface IAuthPolicy {
    passwordPolicy?: {
        minLength: number;
        requireUppercase: boolean;
        requireLowercase: boolean;
        requireNumbers: boolean;
        requireSpecialChars: boolean;
        maxAge?: number; // days
        preventReuse?: number; // number of previous passwords
    };
    sessionPolicy?: {
        maxDuration: number; // seconds
        idleTimeout: number; // seconds
        maxConcurrentSessions?: number;
        requireReauth?: string[]; // actions requiring re-authentication
    };
    mfaPolicy?: {
        required: boolean;
        methods: string[];
        gracePeriod?: number; // seconds
    };
    lockoutPolicy?: {
        maxAttempts: number;
        windowSeconds: number;
        lockoutDuration: number; // seconds
    };
}

/**
 * Audit log entry
 */
export interface IAuditEntry {
    timestamp: Date;
    userId?: string;
    action: string;
    resource: string;
    result: 'success' | 'failure';
    details?: Record<string, any>;
    ip?: string;
    userAgent?: string;
}

/**
 * Rate limit info
 */
export interface IRateLimitInfo {
    key: string; // user ID, IP, or other identifier
    requests: number;
    windowStart: Date;
    windowEnd: Date;
    limit: number;
    remaining: number;
}

/**
 * Authentication context
 */
export interface IAuthContext {
    identity?: IUserIdentity;
    session?: ISession;
    permissions: string[];
    rateLimits: IRateLimitInfo[];
    securityFlags: {
        requiresMFA: boolean;
        isHighRisk: boolean;
        isNewDevice: boolean;
        suspiciousActivity: boolean;
    };
}