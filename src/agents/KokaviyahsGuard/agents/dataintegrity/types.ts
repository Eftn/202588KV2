/**
 * Data Integrity Layer Types
 * 
 * This layer handles:
 * - Data validation and verification
 * - Input/output sanitization
 * - Encryption and decryption
 * - Audit trail management
 */

import { IAgentMessage, MessagePriority } from '../../core/types';
import { DataIntegrityMessageType } from '../../core/MessageTypes';
export { DataIntegrityMessageType } from '../../core/MessageTypes';

/**
 * Validation rule types
 */
export enum ValidationType {
    REQUIRED = 'required',
    TYPE = 'type',
    FORMAT = 'format',
    RANGE = 'range',
    LENGTH = 'length',
    PATTERN = 'pattern',
    CUSTOM = 'custom',
    DEPENDENCY = 'dependency'
}

/**
 * Data types for validation
 */
export enum DataType {
    STRING = 'string',
    NUMBER = 'number',
    BOOLEAN = 'boolean',
    ARRAY = 'array',
    OBJECT = 'object',
    DATE = 'date',
    EMAIL = 'email',
    URL = 'url',
    UUID = 'uuid',
    JSON = 'json'
}

/**
 * Sanitization strategies
 */
export enum SanitizationStrategy {
    ESCAPE_HTML = 'escape_html',
    STRIP_TAGS = 'strip_tags',
    TRIM = 'trim',
    NORMALIZE = 'normalize',
    REMOVE_SPECIAL = 'remove_special',
    ENCODE_URI = 'encode_uri',
    DECODE_URI = 'decode_uri',
    CUSTOM = 'custom'
}

/**
 * Encryption algorithms
 */
export enum EncryptionAlgorithm {
    AES_256_GCM = 'aes-256-gcm',
    AES_256_CBC = 'aes-256-cbc',
    RSA_OAEP = 'rsa-oaep',
    CHACHA20_POLY1305 = 'chacha20-poly1305',
    CUSTOM = 'custom'
}

/**
 * Validation rule definition
 */
export interface IValidationRule {
    type: ValidationType;
    field: string;
    dataType?: DataType;
    required?: boolean;
    message?: string;
    options?: {
        min?: number;
        max?: number;
        pattern?: string;
        format?: string;
        enum?: any[];
        custom?: (value: any, data: any) => boolean;
        dependencies?: string[];
    };
}

/**
 * Validation schema
 */
export interface IValidationSchema {
    name: string;
    description?: string;
    rules: IValidationRule[];
    strict?: boolean; // Reject unknown fields
}

/**
 * Validation result
 */
export interface IValidationResult {
    valid: boolean;
    errors?: IValidationError[];
    warnings?: IValidationWarning[];
    sanitizedData?: any;
}

/**
 * Validation error
 */
export interface IValidationError {
    field: string;
    rule: ValidationType;
    message: string;
    value?: any;
}

/**
 * Validation warning
 */
export interface IValidationWarning {
    field: string;
    message: string;
    suggestion?: string;
}

/**
 * Sanitization rule
 */
export interface ISanitizationRule {
    field: string;
    strategies: SanitizationStrategy[];
    options?: {
        allowedTags?: string[];
        allowedAttributes?: Record<string, string[]>;
        customSanitizer?: (value: any) => any;
    };
}

/**
 * Sanitization schema
 */
export interface ISanitizationSchema {
    name: string;
    rules: ISanitizationRule[];
    globalStrategies?: SanitizationStrategy[];
}

/**
 * Sanitization result
 */
export interface ISanitizationResult {
    success: boolean;
    data: any;
    changes: ISanitizationChange[];
}

/**
 * Sanitization change record
 */
export interface ISanitizationChange {
    field: string;
    original: any;
    sanitized: any;
    strategies: SanitizationStrategy[];
}

/**
 * Encryption configuration
 */
export interface IEncryptionConfig {
    algorithm: EncryptionAlgorithm;
    keyId?: string;
    keyVersion?: number;
    options?: {
        iv?: Buffer;
        aad?: Buffer;
        tagLength?: number;
    };
}

/**
 * Encryption result
 */
export interface IEncryptionResult {
    success: boolean;
    encrypted?: string | Buffer;
    metadata?: {
        algorithm: EncryptionAlgorithm;
        keyId: string;
        keyVersion: number;
        iv?: string;
        tag?: string;
        timestamp: Date;
    };
    error?: string;
}

/**
 * Decryption result
 */
export interface IDecryptionResult {
    success: boolean;
    decrypted?: string | Buffer;
    metadata?: {
        algorithm: EncryptionAlgorithm;
        keyId: string;
        timestamp: Date;
    };
    error?: string;
}

/**
 * Audit entry
 */
export interface IAuditEntry {
    id: string;
    timestamp: Date;
    actor: {
        type: 'user' | 'system' | 'agent';
        id: string;
        name?: string;
    };
    action: string;
    resource: {
        type: string;
        id: string;
        name?: string;
    };
    result: 'success' | 'failure';
    details?: Record<string, any>;
    metadata?: {
        ip?: string;
        userAgent?: string;
        sessionId?: string;
        correlationId?: string;
    };
}

/**
 * Audit query
 */
export interface IAuditQuery {
    startDate?: Date;
    endDate?: Date;
    actorId?: string;
    actorType?: 'user' | 'system' | 'agent';
    action?: string;
    resourceType?: string;
    resourceId?: string;
    result?: 'success' | 'failure';
    limit?: number;
    offset?: number;
}

// DataIntegrityMessageType is now imported from MessageTypes.ts

/**
 * Validation message
 */
export interface IValidationMessage extends IAgentMessage {
    type: DataIntegrityMessageType.VALIDATE_DATA;
    data: {
        data: any;
        schema: string | IValidationSchema;
        options?: {
            sanitize?: boolean;
            strict?: boolean;
        };
    };
}

/**
 * Sanitization message
 */
export interface ISanitizationMessage extends IAgentMessage {
    type: DataIntegrityMessageType.SANITIZE_DATA;
    data: {
        data: any;
        schema: string | ISanitizationSchema;
        options?: {
            deep?: boolean;
            preserveTypes?: boolean;
        };
    };
}

/**
 * Encryption message
 */
export interface IEncryptionMessage extends IAgentMessage {
    type: DataIntegrityMessageType.ENCRYPT_DATA;
    data: {
        data: string | Buffer | object;
        config: IEncryptionConfig;
        options?: {
            encoding?: 'base64' | 'hex' | 'utf8';
            compress?: boolean;
        };
    };
}

/**
 * Decryption message
 */
export interface IDecryptionMessage extends IAgentMessage {
    type: DataIntegrityMessageType.DECRYPT_DATA;
    data: {
        encrypted: string | Buffer;
        metadata: any;
        options?: {
            encoding?: 'base64' | 'hex' | 'utf8';
            decompress?: boolean;
        };
    };
}

/**
 * Audit message
 */
export interface IAuditMessage extends IAgentMessage {
    type: DataIntegrityMessageType.LOG_AUDIT_ENTRY;
    data: {
        entry: Omit<IAuditEntry, 'id' | 'timestamp'>;
    };
}

/**
 * Data integrity violation
 */
export interface IDataIntegrityViolation {
    type: 'validation' | 'sanitization' | 'encryption' | 'tampering';
    severity: 'low' | 'medium' | 'high' | 'critical';
    field?: string;
    description: string;
    evidence?: any;
    recommendation?: string;
}

/**
 * Key management
 */
export interface IEncryptionKey {
    id: string;
    version: number;
    algorithm: EncryptionAlgorithm;
    createdAt: Date;
    expiresAt?: Date;
    status: 'active' | 'rotating' | 'expired' | 'revoked';
    metadata?: Record<string, any>;
}

/**
 * Data classification
 */
export enum DataClassification {
    PUBLIC = 'public',
    INTERNAL = 'internal',
    CONFIDENTIAL = 'confidential',
    RESTRICTED = 'restricted',
    TOP_SECRET = 'top_secret'
}

/**
 * Data integrity policy
 */
export interface IDataIntegrityPolicy {
    classification: DataClassification;
    validation: {
        required: boolean;
        schemas: string[];
    };
    sanitization: {
        required: boolean;
        strategies: SanitizationStrategy[];
    };
    encryption: {
        required: boolean;
        algorithm: EncryptionAlgorithm;
        keyRotation: number; // days
    };
    audit: {
        required: boolean;
        retention: number; // days
        alertOnViolation: boolean;
    };
}