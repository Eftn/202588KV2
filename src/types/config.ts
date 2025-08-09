/**
 * Configuration context types for ClaimIQ
 */

/**
 * Configuration context for resolving configuration values
 */
export interface ConfigContext {
    environment?: string;
    organizationId?: string;
    role?: string;
    userId?: string;
    agentId?: string;
    workflowId?: string;
    metadata?: Record<string, any>;
}

/**
 * Configuration value with metadata
 */
export interface Configuration {
    key: string;
    value: any;
    version: number;
    schema?: any;
    type?: string;
    metadata?: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
    updatedBy?: string;
}

/**
 * Configuration update event
 */
export interface ConfigUpdate {
    key: string;
    value: any;
    version: number;
    context: ConfigContext;
    timestamp: string;
}