// @ts-nocheck
/**
 * Audit Trail Agent
 * 
 * Responsible for:
 * - Logging all system activities and transactions
 * - Maintaining immutable audit records
 * - Providing audit trail queries and reports
 * - Ensuring compliance and accountability
 */

import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
import { IAgentCapability, IAgentMessage, IExecutionContext, IExecutionResult, AgentLayer, AgentStatus } from '../../core/types';
import { MessagePriority } from '../../core/types';
import {
    IAuditEntry,
    IAuditQuery,
    DataIntegrityMessageType,
    IAuditMessage
} from './types';
import { v4 as uuidv4 } from 'uuid';
import * as crypto from 'crypto';

interface IAuditRecord extends IAuditEntry {
    hash: string;
    previousHash: string;
    sequenceNumber: number;
}

export class AuditTrailAgent extends BaseAgent {
    // Audit log storage (in production, use persistent database)
    private auditLog: IAuditRecord[] = [];

    // Index for fast lookups
    private actorIndex: Map<string, number[]> = new Map();
    private resourceIndex: Map<string, number[]> = new Map();
    private actionIndex: Map<string, number[]> = new Map();
    private dateIndex: Map<string, number[]> = new Map(); // YYYY-MM-DD -> indices

    // Audit statistics
    private stats = {
        totalEntries: 0,
        successfulActions: 0,
        failedActions: 0,
        uniqueActors: new Set<string>(),
        uniqueResources: new Set<string>(),
        retentionPurges: 0
    };

    // Configuration
    private config = {
        retentionDays: 365, // Default 1 year retention
        maxEntriesInMemory: 100000,
        hashAlgorithm: 'sha256',
        enableIntegrityCheck: true,
        complianceMode: true // Stricter requirements
    };

    // Last hash for chain integrity
    private lastHash: string = '0';
    private sequenceNumber: number = 0;

    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'audit-trail-agent',
            'AuditTrailAgent',
            // @ts-ignore - TODO: Fix missing import

            AgentType.DATA_AGENT,
            // @ts-ignore - TODO: Fix missing import

            AgentCategory.DATA_INTEGRITY,
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.DATA_INTEGRITY,
            [
                {
                    name: 'log_audit_entry',
                    description: 'Log an audit entry',
                    version: '1.0.0',
                    inputSchema: {
                        entry: 'IAuditEntry'
                    },
                    outputSchema: {
                        success: 'boolean',
                        auditId: 'string',
                        hash: 'string'
                    }
                },
                {
                    name: 'query_audit_log',
                    description: 'Query the audit log',
                    version: '1.0.0',
                    inputSchema: {
                        query: 'IAuditQuery'
                    },
                    outputSchema: {
                        entries: 'IAuditEntry[]',
                        totalCount: 'number'
                    }
                },
                {
                    name: 'verify_integrity',
                    description: 'Verify audit log integrity',
                    version: '1.0.0',
                    inputSchema: {
                        startDate: 'Date',
                        endDate: 'Date'
                    },
                    outputSchema: {
                        valid: 'boolean',
                        errors: 'string[]'
                    }
                }
            ]
        );

        super(config);
    }
    protected async onInitialize(): Promise<void> {
        this.log('info', 'Audit Trail Agent initializing...');

        // Start retention cleanup timer
        setInterval(() => this.performRetentionCleanup(), 24 * 60 * 60 * 1000); // Daily

        // Start integrity check timer
        if (this.config.enableIntegrityCheck) {
            setInterval(() => this.performIntegrityCheck(), 60 * 60 * 1000); // Hourly
        }

        this.log('info', 'Audit Trail Agent initialized');
    }

    protected async onExecute(context: IExecutionContext, ...args: any[]): Promise<any> {
        // Return audit statistics
        return {
            stats: {
                totalEntries: this.stats.totalEntries,
                successfulActions: this.stats.successfulActions,
                failedActions: this.stats.failedActions,
                uniqueActors: this.stats.uniqueActors.size,
                uniqueResources: this.stats.uniqueResources.size,
                retentionPurges: this.stats.retentionPurges
            },
            config: this.config,
            lastSequenceNumber: this.sequenceNumber,
            integrityValid: await this.verifyRecentIntegrity()
        };
    }

    protected async onMessage(message: IAgentMessage): Promise<void> {
        switch (message.type) {
            case DataIntegrityMessageType.LOG_AUDIT_ENTRY:
                await this.handleLogAuditEntry(message as IAuditMessage);
                break;

            case DataIntegrityMessageType.QUERY_AUDIT_LOG:
                await this.handleQueryAuditLog(message);
                break;

            // Auto-log certain system events
            case DataIntegrityMessageType.DATA_INTEGRITY_VIOLATION:
            case DataIntegrityMessageType.SUSPICIOUS_DATA_PATTERN:
            case DataIntegrityMessageType.ENCRYPTION_KEY_ROTATION:
                await this.autoLogSystemEvent(message);
                break;

            default:
                // Log all agent communications if in compliance mode
                if (this.config.complianceMode) {
                    await this.autoLogIAgentMessage(message);
                }
        }
    }

    /**
     * Handle audit entry logging
     */
    private async handleLogAuditEntry(message: IAuditMessage): Promise<void> {
        const { entry } = message.payload.data;

        try {
            // Create audit record
            const auditRecord = await this.createAuditRecord(entry);

            // Store in log
            this.auditLog.push(auditRecord);

            // Update indices
            this.updateIndices(auditRecord, this.auditLog.length - 1);

            // Update statistics
            this.updateStatistics(auditRecord);

            // Send response
            await this.sendMessage(
                message.from,
                DataIntegrityMessageType.AUDIT_LOG_RESULT,
                {
                    success: true,
                    auditId: auditRecord.id,
                    hash: auditRecord.hash,
                    sequenceNumber: auditRecord.sequenceNumber
                },
                MessagePriority.NORMAL
            );

            // Check memory limits
            if (this.auditLog.length > this.config.maxEntriesInMemory) {
                await this.archiveOldEntries();
            }

        } catch (error) {
            this.log('error', 'Failed to log audit entry', error);
            await this.sendMessage(
                message.from,
                DataIntegrityMessageType.AUDIT_LOG_RESULT,
                {
                    success: false,
                    error: 'Failed to log audit entry'
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Handle audit log query
     */
    private async handleQueryAuditLog(message: IAgentMessage): Promise<void> {
        const { query } = message.payload;

        try {
            const results = await this.queryAuditLog(query);

            await this.sendMessage(
                message.from,
                DataIntegrityMessageType.AUDIT_LOG_RESULT,
                {
                    entries: results.entries,
                    totalCount: results.totalCount,
                    query: query
                },
                MessagePriority.NORMAL
            );

        } catch (error) {
            this.log('error', 'Failed to query audit log', error);
            await this.sendMessage(
                message.from,
                DataIntegrityMessageType.AUDIT_LOG_RESULT,
                {
                    entries: [],
                    totalCount: 0,
                    error: 'Query failed'
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Create audit record with hash chain
     */
    private async createAuditRecord(entry: Omit<IAuditEntry, 'id' | 'timestamp'>): Promise<IAuditRecord> {
        const id = uuidv4();
        const timestamp = new Date();
        this.sequenceNumber++;

        const record: IAuditRecord = {
            id,
            timestamp,
            ...entry,
            hash: '',
            previousHash: this.lastHash,
            sequenceNumber: this.sequenceNumber
        };

        // Calculate hash
        record.hash = this.calculateHash(record);
        this.lastHash = record.hash;

        return record;
    }

    /**
     * Calculate hash for audit record
     */
    private calculateHash(record: IAuditRecord): string {
        const data = {
            id: record.id,
            timestamp: record.timestamp.toISOString(),
            actor: record.actor,
            action: record.action,
            resource: record.resource,
            result: record.result,
            details: record.details,
            metadata: record.metadata,
            previousHash: record.previousHash,
            sequenceNumber: record.sequenceNumber
        };

        const hash = crypto.createHash(this.config.hashAlgorithm);
        hash.update(JSON.stringify(data));
        return hash.digest('hex');
    }

    /**
     * Update indices for fast lookups
     */
    private updateIndices(record: IAuditRecord, index: number): void {
        // Actor index
        const actorKey = `${record.actor.type}:${record.actor.id}`;
        if (!this.actorIndex.has(actorKey)) {
            this.actorIndex.set(actorKey, []);
        }
        this.actorIndex.get(actorKey)!.push(index);

        // Resource index
        const resourceKey = `${record.resource.type}:${record.resource.id}`;
        if (!this.resourceIndex.has(resourceKey)) {
            this.resourceIndex.set(resourceKey, []);
        }
        this.resourceIndex.get(resourceKey)!.push(index);

        // Action index
        if (!this.actionIndex.has(record.action)) {
            this.actionIndex.set(record.action, []);
        }
        this.actionIndex.get(record.action)!.push(index);

        // Date index
        const dateKey = record.timestamp.toISOString().split('T')[0];
        if (!this.dateIndex.has(dateKey)) {
            this.dateIndex.set(dateKey, []);
        }
        this.dateIndex.get(dateKey)!.push(index);
    }

    /**
     * Update statistics
     */
    private updateStatistics(record: IAuditRecord): void {
        this.stats.totalEntries++;

        if (record.result === 'success') {
            this.stats.successfulActions++;
        } else {
            this.stats.failedActions++;
        }

        this.stats.uniqueActors.add(`${record.actor.type}:${record.actor.id}`);
        this.stats.uniqueResources.add(`${record.resource.type}:${record.resource.id}`);
    }

    /**
     * Query audit log
     */
    private async queryAuditLog(query: IAuditQuery): Promise<{
        entries: IAuditEntry[];
        totalCount: number;
    }> {
        let indices: Set<number> = new Set();
        let useFullScan = true;

        // Use indices for optimization
        if (query.actorId) {
            const actorIndices = this.actorIndex.get(`${query.actorType || 'user'}:${query.actorId}`);
            if (actorIndices) {
                indices = new Set(actorIndices);
                useFullScan = false;
            }
        }

        if (query.resourceId && !useFullScan) {
            const resourceIndices = this.resourceIndex.get(`${query.resourceType || '*'}:${query.resourceId}`);
            if (resourceIndices) {
                const resourceSet = new Set(resourceIndices);
                indices = new Set([...indices].filter(i => resourceSet.has(i)));
            }
        }

        if (query.action && !useFullScan) {
            const actionIndices = this.actionIndex.get(query.action);
            if (actionIndices) {
                const actionSet = new Set(actionIndices);
                indices = new Set([...indices].filter(i => actionSet.has(i)));
            }
        }

        // Filter by date range
        let results: IAuditRecord[] = [];

        if (useFullScan) {
            results = this.auditLog.filter(record => {
                if (query.startDate && record.timestamp < query.startDate) return false;
                if (query.endDate && record.timestamp > query.endDate) return false;
                if (query.actorId && record.actor.id !== query.actorId) return false;
                if (query.actorType && record.actor.type !== query.actorType) return false;
                if (query.action && record.action !== query.action) return false;
                if (query.resourceType && record.resource.type !== query.resourceType) return false;
                if (query.resourceId && record.resource.id !== query.resourceId) return false;
                if (query.result && record.result !== query.result) return false;
                return true;
            });
        } else {
            results = Array.from(indices)
                .map(i => this.auditLog[i])
                .filter(record => {
                    if (query.startDate && record.timestamp < query.startDate) return false;
                    if (query.endDate && record.timestamp > query.endDate) return false;
                    if (query.result && record.result !== query.result) return false;
                    return true;
                });
        }

        // Sort by timestamp descending
        results.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

        // Apply pagination
        const offset = query.offset || 0;
        const limit = query.limit || 100;
        const paginatedResults = results.slice(offset, offset + limit);

        // Remove internal fields
        const entries: IAuditEntry[] = paginatedResults.map(record => ({
            id: record.id,
            timestamp: record.timestamp,
            actor: record.actor,
            action: record.action,
            resource: record.resource,
            result: record.result,
            details: record.details,
            metadata: record.metadata
        }));

        return {
            entries,
            totalCount: results.length
        };
    }

    /**
     * Auto-log system events
     */
    private async autoLogSystemEvent(message: IAgentMessage): Promise<void> {
        const entry: Omit<IAuditEntry, 'id' | 'timestamp'> = {
            actor: {
                type: 'agent',
                id: message.from,
                name: message.from
            },
            action: message.type,
            resource: {
                type: 'system',
                id: 'kokaviyahs-guard',
                name: 'System'
            },
            result: 'success',
            details: {
                ...message.payload,
                messageId: message.id,
                messagePriority: message.priority
            },
            metadata: {
                correlationId: message.correlationId
            }
        };

        await this.createAuditRecord(entry);
    }

    /**
     * Auto-log agent messages in compliance mode
     */
    private async autoLogIAgentMessage(message: IAgentMessage): Promise<void> {
        // Skip audit messages to prevent infinite loop
        if (message.type.startsWith('LOG_AUDIT') || message.type.startsWith('QUERY_AUDIT')) {
            return;
        }

        const entry: Omit<IAuditEntry, 'id' | 'timestamp'> = {
            actor: {
                type: 'agent',
                id: message.from,
                name: message.from
            },
            action: 'agent_communication',
            resource: {
                type: 'agent',
                id: Array.isArray(message.to) ? message.to.join(',') : message.to,
                name: 'Agent Communication'
            },
            result: 'success',
            details: {
                messageType: message.type,
                payloadSize: JSON.stringify(message.payload).length,
                messageId: message.id,
                messagePriority: message.priority
            },
            metadata: {}
        };

        const record = await this.createAuditRecord(entry);
        this.auditLog.push(record);
        this.updateIndices(record, this.auditLog.length - 1);
        this.updateStatistics(record);
    }

    /**
     * Verify audit log integrity
     */
    private async verifyIntegrity(startIndex: number = 0, endIndex?: number): Promise<{
        valid: boolean;
        errors: string[];
    }> {
        const errors: string[] = [];
        const end = endIndex || this.auditLog.length;

        for (let i = startIndex; i < end; i++) {
            const record = this.auditLog[i];

            // Verify hash
            const calculatedHash = this.calculateHash(record);
            if (calculatedHash !== record.hash) {
                errors.push(`Hash mismatch at sequence ${record.sequenceNumber}`);
            }

            // Verify chain
            if (i > 0) {
                const previousRecord = this.auditLog[i - 1];
                if (record.previousHash !== previousRecord.hash) {
                    errors.push(`Chain broken at sequence ${record.sequenceNumber}`);
                }
            }

            // Verify sequence
            if (i > 0) {
                const previousRecord = this.auditLog[i - 1];
                if (record.sequenceNumber !== previousRecord.sequenceNumber + 1) {
                    errors.push(`Sequence gap at ${record.sequenceNumber}`);
                }
            }
        }

        return {
            valid: errors.length === 0,
            errors
        };
    }

    /**
     * Verify recent integrity (last 1000 records)
     */
    private async verifyRecentIntegrity(): Promise<boolean> {
        const startIndex = Math.max(0, this.auditLog.length - 1000);
        const result = await this.verifyIntegrity(startIndex);
        return result.valid;
    }

    /**
     * Perform integrity check
     */
    private async performIntegrityCheck(): Promise<void> {
        const result = await this.verifyIntegrity();

        if (!result.valid) {
            this.log('error', 'Audit log integrity check failed', { errors: result.errors });

            // Alert about integrity violation
            await this.sendMessage(
                'broadcast',
                DataIntegrityMessageType.DATA_INTEGRITY_VIOLATION,
                {
                    type: 'audit_tampering',
                    severity: 'critical',
                    description: 'Audit log integrity check failed',
                    evidence: result.errors
                },
                MessagePriority.CRITICAL
            );
        }
    }

    /**
     * Perform retention cleanup
     */
    private async performRetentionCleanup(): Promise<void> {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - this.config.retentionDays);

        const originalLength = this.auditLog.length;

        // Find cutoff index
        let cutoffIndex = 0;
        for (let i = 0; i < this.auditLog.length; i++) {
            if (this.auditLog[i].timestamp >= cutoffDate) {
                cutoffIndex = i;
                break;
            }
        }

        if (cutoffIndex > 0) {
            // Archive old entries (in production, move to cold storage)
            const archivedEntries = this.auditLog.slice(0, cutoffIndex);

            // Remove from active log
            this.auditLog = this.auditLog.slice(cutoffIndex);

            // Rebuild indices
            this.rebuildIndices();

            this.stats.retentionPurges++;
            this.log('info', `Archived ${archivedEntries.length} audit entries`);
        }
    }

    /**
     * Archive old entries to free memory
     */
    private async archiveOldEntries(): Promise<void> {
        const archiveSize = Math.floor(this.config.maxEntriesInMemory * 0.2); // Archive 20%

        // In production, these would be moved to persistent storage
        const archivedEntries = this.auditLog.slice(0, archiveSize);
        this.auditLog = this.auditLog.slice(archiveSize);

        // Rebuild indices
        this.rebuildIndices();

        this.log('info', `Archived ${archiveSize} entries to free memory`);
    }

    /**
     * Rebuild all indices
     */
    private rebuildIndices(): void {
        this.actorIndex.clear();
        this.resourceIndex.clear();
        this.actionIndex.clear();
        this.dateIndex.clear();

        for (let i = 0; i < this.auditLog.length; i++) {
            this.updateIndices(this.auditLog[i], i);
        }
    }

    /**
     * Generate audit report
     */
    private generateAuditReport(startDate: Date, endDate: Date): {
        summary: any;
        topActors: any[];
        topActions: any[];
        failureAnalysis: any;
    } {
        const relevantEntries = this.auditLog.filter(
            entry => entry.timestamp >= startDate && entry.timestamp <= endDate
        );

        // Calculate summary
        const summary = {
            totalActions: relevantEntries.length,
            successfulActions: relevantEntries.filter(e => e.result === 'success').length,
            failedActions: relevantEntries.filter(e => e.result === 'failure').length,
            uniqueActors: new Set(relevantEntries.map(e => `${e.actor.type}:${e.actor.id}`)).size,
            uniqueResources: new Set(relevantEntries.map(e => `${e.resource.type}:${e.resource.id}`)).size
        };

        // Top actors
        const actorCounts = new Map<string, number>();
        relevantEntries.forEach(entry => {
            const key = `${entry.actor.type}:${entry.actor.id}`;
            actorCounts.set(key, (actorCounts.get(key) || 0) + 1);
        });
        const topActors = Array.from(actorCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([actor, count]) => ({ actor, count }));

        // Top actions
        const actionCounts = new Map<string, number>();
        relevantEntries.forEach(entry => {
            actionCounts.set(entry.action, (actionCounts.get(entry.action) || 0) + 1);
        });
        const topActions = Array.from(actionCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([action, count]) => ({ action, count }));

        // Failure analysis
        const failures = relevantEntries.filter(e => e.result === 'failure');
        const failureByAction = new Map<string, number>();
        failures.forEach(entry => {
            failureByAction.set(entry.action, (failureByAction.get(entry.action) || 0) + 1);
        });

        return {
            summary,
            topActors,
            topActions,
            failureAnalysis: {
                totalFailures: failures.length,
                failureRate: (failures.length / relevantEntries.length) * 100,
                topFailedActions: Array.from(failureByAction.entries())
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 5)
                    .map(([action, count]) => ({ action, count }))
            }
        };
    }

    protected async onShutdown(): Promise<void> {
        // In production, ensure all entries are persisted
        this.log('info', `Shutting down with ${this.auditLog.length} audit entries`);

        // Final integrity check
        const integrity = await this.verifyIntegrity();
        if (!integrity.valid) {
            this.log('error', 'Final integrity check failed', integrity.errors);
        }
    }

    protected async onHealthCheck(): Promise<any> {
        const recentIntegrity = await this.verifyRecentIntegrity();

        return {
            totalEntries: this.stats.totalEntries,
            memoryEntries: this.auditLog.length,
            uniqueActors: this.stats.uniqueActors.size,
            uniqueResources: this.stats.uniqueResources.size,
            successRate: this.stats.totalEntries > 0
                ? (this.stats.successfulActions / this.stats.totalEntries) * 100
                : 100,
            integrityValid: recentIntegrity,
            lastSequenceNumber: this.sequenceNumber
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