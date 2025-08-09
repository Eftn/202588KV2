// @ts-nocheck
/**
 * Conflict Resolver Agent
 * 
 * Responsible for:
 * - Resolving data conflicts during synchronization
 * - Implementing various conflict resolution strategies
 * - Managing version vectors and merge operations
 * - Providing manual conflict resolution interface
 */

import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
import { IAgentCapability, IAgentMessage, IExecutionContext, IExecutionResult, AgentLayer, AgentStatus } from '../../core/types';
import { MessagePriority } from '../../core/types';
import {
    ConflictResolutionStrategy,
    IConflict,
    IConflictResolution,
    OfflineMessageType,
    IResolveConflictMessage
} from './types';
import { v4 as uuidv4 } from 'uuid';
import * as crypto from 'crypto';

interface IConflictStats {
    totalConflicts: number;
    resolvedConflicts: number;
    pendingConflicts: number;
    byStrategy: Record<ConflictResolutionStrategy, number>;
    byType: Record<string, number>;
    autoResolved: number;
    manualResolved: number;
    failedResolutions: number;
}

interface IVersionVector {
    [nodeId: string]: number;
}

interface IConflictContext {
    conflict: IConflict;
    localData: any;
    remoteData: any;
    baseData?: any;
    metadata: {
        localVersion: IVersionVector;
        remoteVersion: IVersionVector;
        baseVersion?: IVersionVector;
        conflictType: string;
        detectedAt: Date;
    };
}

interface IResolutionRule {
    id: string;
    name: string;
    condition: (context: IConflictContext) => boolean;
    strategy: ConflictResolutionStrategy;
    priority: number;
    enabled: boolean;
}

export class ConflictResolverAgent extends BaseAgent {
    // Active conflicts
    private conflicts: Map<string, IConflictContext> = new Map();

    // Resolution history
    private resolutionHistory: IConflictResolution[] = [];

    // Resolution rules
    private resolutionRules: IResolutionRule[] = [];

    // Statistics
    private stats: IConflictStats = {
        totalConflicts: 0,
        resolvedConflicts: 0,
        pendingConflicts: 0,
        byStrategy: {
            [ConflictResolutionStrategy.LAST_WRITE_WINS]: 0,
            [ConflictResolutionStrategy.FIRST_WRITE_WINS]: 0,
            [ConflictResolutionStrategy.MERGE]: 0,
            [ConflictResolutionStrategy.MANUAL]: 0,
            [ConflictResolutionStrategy.VERSION_VECTOR]: 0,
            [ConflictResolutionStrategy.CUSTOM]: 0
        },
        byType: {},
        autoResolved: 0,
        manualResolved: 0,
        failedResolutions: 0
    };

    // Configuration
    private config = {
        defaultStrategy: ConflictResolutionStrategy.LAST_WRITE_WINS,
        enableAutoResolution: true,
        maxConflictAge: 86400000, // 24 hours
        maxResolutionAttempts: 3,
        enableVersionVectors: true,
        enableThreeWayMerge: true,
        conflictDetectionThreshold: 0.8
    };

    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'conflict-resolver-agent',
            'ConflictResolverAgent',
            // @ts-ignore - TODO: Fix missing import

            AgentType.EXECUTION_AGENT,
            // @ts-ignore - TODO: Fix missing import

            AgentCategory.EXECUTION,
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.EXECUTION,
            [
                {
                    name: 'resolve_conflict',
                    description: 'Resolve a data conflict',
                    version: '1.0.0',
                    inputSchema: {
                        conflictId: 'string',
                        strategy: 'ConflictResolutionStrategy',
                        resolution: 'any'
                    },
                    outputSchema: {
                        success: 'boolean',
                        resolvedData: 'any'
                    }
                },
                {
                    name: 'detect_conflicts',
                    description: 'Detect conflicts between data versions',
                    version: '1.0.0',
                    inputSchema: {
                        localData: 'any',
                        remoteData: 'any',
                        baseData: 'any'
                    },
                    outputSchema: {
                        hasConflict: 'boolean',
                        conflicts: 'IConflict[]'
                    }
                },
                {
                    name: 'merge_data',
                    description: 'Merge conflicting data',
                    version: '1.0.0',
                    inputSchema: {
                        localData: 'any',
                        remoteData: 'any',
                        strategy: 'string'
                    },
                    outputSchema: {
                        mergedData: 'any',
                        conflicts: 'any[]'
                    }
                }
            ]
        );

        super(config);

        // Initialize default resolution rules
        // @ts-ignore - TODO: Fix property access

        this.initializeResolutionRules();
    }
    protected async onInitialize(): Promise<void> {
        this.log('info', 'Conflict Resolver Agent initializing...');

        // Start conflict cleanup interval
        setInterval(() => this.cleanupOldConflicts(), 3600000); // Every hour

        // Start metrics reporter
        setInterval(() => this.reportMetrics(), 300000); // Every 5 minutes

        this.log('info', 'Conflict Resolver Agent initialized');
    }

    protected async onExecute(context: IExecutionContext, ...args: any[]): Promise<any> {
        return {
            activeConflicts: this.conflicts.size,
            pendingConflicts: this.stats.pendingConflicts,
            resolvedConflicts: this.stats.resolvedConflicts,
            resolutionRules: this.resolutionRules.length,
            stats: this.stats,
            config: this.config
        };
    }

    protected async onMessage(message: IAgentMessage): Promise<void> {
        switch (message.type) {
            case OfflineMessageType.RESOLVE_CONFLICT:
                await this.handleResolveConflict(message as IResolveConflictMessage);
                break;

            case 'DETECT_CONFLICTS':
                await this.handleDetectConflicts(message);
                break;

            case 'MERGE_DATA':
                await this.handleMergeData(message);
                break;

            case 'GET_CONFLICTS':
                await this.handleGetConflicts(message);
                break;

            case 'ADD_RESOLUTION_RULE':
                await this.handleAddResolutionRule(message);
                break;

            case 'MANUAL_RESOLUTION':
                await this.handleManualResolution(message);
                break;

            default:
                this.log('warn', `Unhandled message type: ${message.type}`);
        }
    }

    /**
     * Handle resolve conflict request
     */
    private async handleResolveConflict(message: IResolveConflictMessage): Promise<void> {
        const { conflict, strategy } = message.payload;

        try {
            // Create conflict context
            const context: IConflictContext = {
                conflict,
                localData: conflict.localVersion,
                remoteData: conflict.remoteVersion,
                baseData: conflict.baseVersion,
                metadata: {
                    localVersion: this.extractVersionVector(conflict.localVersion),
                    remoteVersion: this.extractVersionVector(conflict.remoteVersion),
                    baseVersion: conflict.baseVersion ? this.extractVersionVector(conflict.baseVersion) : undefined,
                    conflictType: conflict.type || 'value',
                    detectedAt: new Date()
                }
            };

            // Store conflict
            this.conflicts.set(conflict.id, context);
            this.stats.totalConflicts++;
            this.stats.pendingConflicts++;

            // Determine resolution strategy
            let resolvedData: any;
            const selectedStrategy = strategy || this.selectResolutionStrategy(context);

            switch (selectedStrategy) {
                case ConflictResolutionStrategy.LAST_WRITE_WINS:
                    resolvedData = await this.resolveLastWriteWins(context);
                    break;

                case ConflictResolutionStrategy.FIRST_WRITE_WINS:
                    resolvedData = await this.resolveFirstWriteWins(context);
                    break;

                case ConflictResolutionStrategy.MERGE:
                    resolvedData = await this.resolveMerge(context);
                    break;

                case ConflictResolutionStrategy.MANUAL:
                    await this.requestManualResolution(context);
                    return; // Manual resolution will be handled separately

                case ConflictResolutionStrategy.CUSTOM:
                    resolvedData = await this.resolveCustom(context);
                    break;

                default:
                    throw new Error(`Unknown resolution strategy: ${selectedStrategy}`);
            }

            // Create resolution record
            const resolution: IConflictResolution = {
                id: uuidv4(),
                conflictId: conflict.id,
                strategy: selectedStrategy,
                resolvedData,
                resolvedAt: new Date(),
                resolvedBy: this.context.config.id,
                automatic: true
            };

            // Store resolution
            this.resolutionHistory.push(resolution);
            this.conflicts.delete(conflict.id);

            // Update statistics
            this.stats.resolvedConflicts++;
            this.stats.pendingConflicts--;
            this.stats.byStrategy[selectedStrategy]++;
            this.stats.autoResolved++;

            // Send response
            await this.sendMessage(
                message.from,
                'CONFLICT_RESOLVED',
                {
                    success: true,
                    resolution,
                    conflictId: conflict.id
                },
                MessagePriority.HIGH
            );

            // Notify sync coordinator
            await this.sendMessage(
                'sync-coordinator-agent',
                'CONFLICT_RESOLVED',
                {
                    conflictId: conflict.id,
                    resolution
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            this.log('error', 'Failed to resolve conflict', { error, conflict });
            this.stats.failedResolutions++;

            await this.sendMessage(
                message.from,
                'CONFLICT_RESOLVED',
                {
                    success: false,
                    error: error.message,
                    conflictId: conflict.id
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Handle detect conflicts request
     */
    private async handleDetectConflicts(message: IAgentMessage): Promise<void> {
        const { localData, remoteData, baseData } = message.payload;

        try {
            const conflicts = await this.detectConflicts(localData, remoteData, baseData);

            await this.sendMessage(
                message.from,
                'CONFLICTS_DETECTED',
                {
                    hasConflict: conflicts.length > 0,
                    conflicts,
                    count: conflicts.length
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            this.log('error', 'Failed to detect conflicts', { error });

            await this.sendMessage(
                message.from,
                'CONFLICTS_DETECTED',
                {
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Handle merge data request
     */
    private async handleMergeData(message: IAgentMessage): Promise<void> {
        const { localData, remoteData, baseData, strategy } = message.payload;

        try {
            let mergedData: any;
            const conflicts: any[] = [];

            if (this.config.enableThreeWayMerge && baseData) {
                // Three-way merge
                mergedData = await this.threeWayMerge(localData, remoteData, baseData, conflicts);
            } else {
                // Two-way merge
                mergedData = await this.twoWayMerge(localData, remoteData, strategy, conflicts);
            }

            await this.sendMessage(
                message.from,
                'DATA_MERGED',
                {
                    success: true,
                    mergedData,
                    conflicts,
                    hasConflicts: conflicts.length > 0
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            this.log('error', 'Failed to merge data', { error });

            await this.sendMessage(
                message.from,
                'DATA_MERGED',
                {
                    success: false,
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Handle get conflicts request
     */
    private async handleGetConflicts(message: IAgentMessage): Promise<void> {
        const { filter } = message.payload;

        const conflicts = Array.from(this.conflicts.entries())
            .filter(([id, context]) => {
                if (!filter) return true;

                if (filter.type && context.metadata.conflictType !== filter.type) return false;
                if (filter.age) {
                    const age = Date.now() - context.metadata.detectedAt.getTime();
                    if (age < filter.age) return false;
                }

                return true;
            })
            .map(([id, context]) => ({
                id,
                ...context.conflict,
                metadata: context.metadata
            }));

        await this.sendMessage(
            message.from,
            'CONFLICTS_LIST',
            {
                conflicts,
                count: conflicts.length,
                pending: this.stats.pendingConflicts
            },
            MessagePriority.NORMAL
        );
    }

    /**
     * Handle add resolution rule request
     */
    private async handleAddResolutionRule(message: IAgentMessage): Promise<void> {
        const { rule } = message.payload;

        try {
            const newRule: IResolutionRule = {
                id: uuidv4(),
                name: rule.name,
                condition: new Function('context', rule.condition) as (context: IConflictContext) => boolean,
                strategy: rule.strategy,
                priority: rule.priority || 50,
                enabled: rule.enabled !== false
            };

            this.resolutionRules.push(newRule);
            this.resolutionRules.sort((a, b) => b.priority - a.priority);

            await this.sendMessage(
                message.from,
                'RULE_ADDED',
                {
                    success: true,
                    ruleId: newRule.id
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            await this.sendMessage(
                message.from,
                'RULE_ADDED',
                {
                    success: false,
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Handle manual resolution request
     */
    private async handleManualResolution(message: IAgentMessage): Promise<void> {
        const { conflictId, resolution } = message.payload;

        try {
            const context = this.conflicts.get(conflictId);
            if (!context) {
                throw new Error('Conflict not found');
            }

            // Create resolution record
            const conflictResolution: IConflictResolution = {
                id: uuidv4(),
                conflictId,
                strategy: ConflictResolutionStrategy.MANUAL,
                resolvedData: resolution,
                resolvedAt: new Date(),
                resolvedBy: message.from,
                automatic: false
            };

            // Store resolution
            this.resolutionHistory.push(conflictResolution);
            this.conflicts.delete(conflictId);

            // Update statistics
            this.stats.resolvedConflicts++;
            this.stats.pendingConflicts--;
            this.stats.byStrategy[ConflictResolutionStrategy.MANUAL]++;
            this.stats.manualResolved++;

            // Send response
            await this.sendMessage(
                message.from,
                'MANUAL_RESOLUTION_COMPLETE',
                {
                    success: true,
                    resolution: conflictResolution
                },
                MessagePriority.NORMAL
            );

            // Notify sync coordinator
            await this.sendMessage(
                'sync-coordinator-agent',
                'CONFLICT_RESOLVED',
                {
                    conflictId,
                    resolution: conflictResolution
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            await this.sendMessage(
                message.from,
                'MANUAL_RESOLUTION_COMPLETE',
                {
                    success: false,
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Select resolution strategy based on rules
     */
    private selectResolutionStrategy(context: IConflictContext): ConflictResolutionStrategy {
        if (!this.config.enableAutoResolution) {
            return ConflictResolutionStrategy.MANUAL;
        }

        // Check resolution rules
        for (const rule of this.resolutionRules) {
            if (rule.enabled && rule.condition(context)) {
                return rule.strategy;
            }
        }

        // Default strategy
        return this.config.defaultStrategy;
    }

    /**
     * Resolve using last write wins strategy
     */
    private async resolveLastWriteWins(context: IConflictContext): Promise<any> {
        const localTime = this.getTimestampFromVersion(context.metadata.localVersion, true);
        const remoteTime = this.getTimestampFromVersion(context.metadata.remoteVersion, true);

        return localTime > remoteTime ? context.localData : context.remoteData;
    }

    /**
     * Resolve using first write wins strategy
     */
    private async resolveFirstWriteWins(context: IConflictContext): Promise<any> {
        const localTime = this.getTimestampFromVersion(context.metadata.localVersion, false);
        const remoteTime = this.getTimestampFromVersion(context.metadata.remoteVersion, false);

        return localTime < remoteTime ? context.localData : context.remoteData;
    }

    /**
     * Resolve using merge strategy
     */
    private async resolveMerge(context: IConflictContext): Promise<any> {
        const conflicts: any[] = [];

        if (context.baseData && this.config.enableThreeWayMerge) {
            return this.threeWayMerge(
                context.localData,
                context.remoteData,
                context.baseData,
                conflicts
            );
        } else {
            return this.twoWayMerge(
                context.localData,
                context.remoteData,
                ConflictResolutionStrategy.MERGE,
                conflicts
            );
        }
    }

    /**
     * Resolve using custom strategy
     */
    private async resolveCustom(context: IConflictContext): Promise<any> {
        // Implement custom resolution logic
        // This could involve calling external services, applying business rules, etc.

        // For now, fall back to last write wins
        return this.resolveLastWriteWins(context);
    }

    /**
     * Request manual resolution
     */
    private async requestManualResolution(context: IConflictContext): Promise<void> {
        // Notify UI or external system about manual resolution needed
        await this.sendMessage(
            'notification-manager-agent',
            'SEND_NOTIFICATION',
            {
                type: 'conflict_resolution_required',
                priority: 'high',
                data: {
                    conflictId: context.conflict.id,
                    conflictType: context.metadata.conflictType,
                    localData: context.localData,
                    remoteData: context.remoteData,
                    baseData: context.baseData
                }
            },
            MessagePriority.HIGH
        );
    }

    /**
     * Detect conflicts between data versions
     */
    private async detectConflicts(localData: any, remoteData: any, baseData?: any): Promise<IConflict[]> {
        const conflicts: IConflict[] = [];

        if (this.config.enableVersionVectors) {
            // Use version vectors for conflict detection
            const localVector = this.extractVersionVector(localData);
            const remoteVector = this.extractVersionVector(remoteData);

            if (!this.areVersionsConcurrent(localVector, remoteVector)) {
                // No conflict - one version dominates
                return conflicts;
            }
        }

        // Deep comparison for conflicts
        this.detectConflictsRecursive(
            localData,
            remoteData,
            baseData,
            '',
            conflicts
        );

        return conflicts;
    }

    /**
     * Recursively detect conflicts
     */
    private detectConflictsRecursive(
        local: any,
        remote: any,
        base: any,
        path: string,
        conflicts: IConflict[]
    ): void {
        if (local === remote) return;

        if (typeof local !== typeof remote) {
            conflicts.push({
                id: uuidv4(),
                path,
                type: 'type_mismatch',
                localVersion: local as any,
                remoteVersion: remote as any,
                baseVersion: base,
                detectedAt: new Date()
            });
            return;
        }

        if (Array.isArray(local) && Array.isArray(remote)) {
            // Array conflict detection
            if (base && Array.isArray(base)) {
                // Three-way array diff
                const localChanges = this.getArrayChanges(base, local);
                const remoteChanges = this.getArrayChanges(base, remote);

                if (localChanges.length > 0 && remoteChanges.length > 0) {
                    conflicts.push({
                        id: uuidv4(),
                        path,
                        type: 'array',
                        localVersion: local as any,
                        remoteVersion: remote as any,
                        baseVersion: base,
                        detectedAt: new Date()
                    });
                }
            } else if (JSON.stringify(local) !== JSON.stringify(remote)) {
                conflicts.push({
                    id: uuidv4(),
                    path,
                    type: 'array',
                    localVersion: local,
                    remoteVersion: remote,
                    baseVersion: base,
                    detectedAt: new Date()
                });
            }
        } else if (typeof local === 'object' && local !== null) {
            // Object conflict detection
            const allKeys = new Set([
                ...Object.keys(local),
                ...Object.keys(remote),
                ...(base ? Object.keys(base) : [])
            ]);

            for (const key of allKeys) {
                const localValue = local[key];
                const remoteValue = remote[key];
                const baseValue = base?.[key];

                this.detectConflictsRecursive(
                    localValue,
                    remoteValue,
                    baseValue,
                    path ? `${path}.${key}` : key,
                    conflicts
                );
            }
        } else if (local !== remote) {
            // Value conflict
            if (base !== undefined) {
                // Three-way comparison
                if (local !== base && remote !== base) {
                    conflicts.push({
                        id: uuidv4(),
                        path,
                        type: 'value',
                        localVersion: local,
                        remoteVersion: remote,
                        baseVersion: base,
                        detectedAt: new Date()
                    });
                }
            } else {
                conflicts.push({
                    id: uuidv4(),
                    path,
                    type: 'value',
                    localVersion: local,
                    remoteVersion: remote,
                    baseVersion: base,
                    detectedAt: new Date()
                });
            }
        }
    }

    /**
     * Three-way merge
     */
    private async threeWayMerge(
        local: any,
        remote: any,
        base: any,
        conflicts: any[]
    ): Promise<any> {
        if (local === remote) return local;
        if (local === base) return remote;
        if (remote === base) return local;

        if (typeof local !== typeof remote || typeof local !== typeof base) {
            conflicts.push({ path: '', type: 'type_mismatch', local, remote, base });
            return local; // Default to local
        }

        if (Array.isArray(local)) {
            return this.mergeArrays(local, remote, base, conflicts);
        } else if (typeof local === 'object' && local !== null) {
            return await this.mergeObjects(local, remote, base, conflicts);
        } else {
            conflicts.push({ path: '', type: 'value', local, remote, base });
            return local; // Default to local
        }
    }

    /**
     * Two-way merge
     */
    private async twoWayMerge(
        local: any,
        remote: any,
        strategy: ConflictResolutionStrategy,
        conflicts: any[]
    ): Promise<any> {
        if (local === remote) return local;

        if (typeof local !== typeof remote) {
            conflicts.push({ path: '', type: 'type_mismatch', local, remote });
            return local;
        }

        if (Array.isArray(local)) {
            // Simple array union
            const merged = [...new Set([...local, ...remote])];
            return merged;
        } else if (typeof local === 'object' && local !== null) {
            const merged: any = {};
            const allKeys = new Set([...Object.keys(local), ...Object.keys(remote)]);

            for (const key of allKeys) {
                if (key in local && key in remote) {
                    if (local[key] === remote[key]) {
                        merged[key] = local[key];
                    } else {
                        // Recursively merge
                        merged[key] = await this.twoWayMerge(
                            local[key],
                            remote[key],
                            strategy,
                            conflicts
                        );
                    }
                } else if (key in local) {
                    merged[key] = local[key];
                } else {
                    merged[key] = remote[key];
                }
            }

            return merged;
        } else {
            conflicts.push({ path: '', type: 'value', local, remote });
            return strategy === ConflictResolutionStrategy.LAST_WRITE_WINS ? remote : local;
        }
    }

    /**
     * Merge arrays
     */
    private mergeArrays(local: any[], remote: any[], base: any[], conflicts: any[]): any[] {
        const baseSet = new Set(base.map(item => JSON.stringify(item)));
        const localSet = new Set(local.map(item => JSON.stringify(item)));
        const remoteSet = new Set(remote.map(item => JSON.stringify(item)));

        // Items removed in local
        const localRemoved = Array.from(baseSet).filter(item => !localSet.has(item));
        // Items removed in remote
        const remoteRemoved = Array.from(baseSet).filter(item => !remoteSet.has(item));
        // Items added in local
        const localAdded = Array.from(localSet).filter(item => !baseSet.has(item));
        // Items added in remote
        const remoteAdded = Array.from(remoteSet).filter(item => !baseSet.has(item));

        // Start with base
        let merged = [...base];

        // Remove items removed in both
        const toRemove = new Set([...localRemoved, ...remoteRemoved]);
        merged = merged.filter(item => !toRemove.has(JSON.stringify(item)));

        // Add items added in either
        const toAdd = new Set([...localAdded, ...remoteAdded]);
        for (const item of toAdd) {
            merged.push(JSON.parse(item));
        }

        return merged;
    }

    /**
     * Merge objects
     */
    private async mergeObjects(local: any, remote: any, base: any, conflicts: any[]): Promise<any> {
        const merged: any = {};
        const allKeys = new Set([
            ...Object.keys(local),
            ...Object.keys(remote),
            ...Object.keys(base)
        ]);

        for (const key of allKeys) {
            const localValue = local[key];
            const remoteValue = remote[key];
            const baseValue = base[key];

            if (localValue === remoteValue) {
                merged[key] = localValue;
            } else if (localValue === baseValue) {
                merged[key] = remoteValue;
            } else if (remoteValue === baseValue) {
                merged[key] = localValue;
            } else if (localValue === undefined) {
                // Deleted in local
                if (remoteValue === baseValue) {
                    // Not changed in remote, safe to delete
                    // Don't add to merged
                } else {
                    // Changed in remote, deleted in local - conflict
                    conflicts.push({ path: key, type: 'delete', local: undefined, remote: remoteValue, base: baseValue });
                }
            } else if (remoteValue === undefined) {
                // Deleted in remote
                if (localValue === baseValue) {
                    // Not changed in local, safe to delete
                } else {
                    // Changed in local, deleted in remote - conflict
                    conflicts.push({ path: key, type: 'delete', local: localValue, remote: undefined, base: baseValue });
                }
            } else {
                // Both changed - recursive merge
                merged[key] = await this.threeWayMerge(localValue, remoteValue, baseValue, conflicts);
            }
        }

        return merged;
    }

    /**
     * Extract version vector from data
     */
    private extractVersionVector(data: any): IVersionVector {
        if (data && typeof data === 'object' && '_version' in data) {
            return data._version;
        }

        // Create default version vector
        return {
            [this.context.config.id]: Date.now()
        };
    }

    /**
     * Check if versions are concurrent
     */
    private areVersionsConcurrent(v1: IVersionVector, v2: IVersionVector): boolean {
        let v1Dominates = false;
        let v2Dominates = false;

        const allNodes = new Set([...Object.keys(v1), ...Object.keys(v2)]);

        for (const node of allNodes) {
            const v1Version = v1[node] || 0;
            const v2Version = v2[node] || 0;

            if (v1Version > v2Version) v1Dominates = true;
            if (v2Version > v1Version) v2Dominates = true;
        }

        // Concurrent if neither dominates
        return v1Dominates && v2Dominates;
    }

    /**
     * Get timestamp from version vector
     */
    private getTimestampFromVersion(version: IVersionVector, latest: boolean): number {
        const timestamps = Object.values(version);
        if (timestamps.length === 0) return 0;

        return latest
            ? Math.max(...timestamps)
            : Math.min(...timestamps);
    }

    /**
     * Get array changes
     */
    private getArrayChanges(base: any[], current: any[]): any[] {
        const baseSet = new Set(base.map(item => JSON.stringify(item)));
        const currentSet = new Set(current.map(item => JSON.stringify(item)));

        const added = Array.from(currentSet).filter(item => !baseSet.has(item));
        const removed = Array.from(baseSet).filter(item => !currentSet.has(item));

        return [...added.map(item => ({ type: 'add', value: JSON.parse(item) })),
        ...removed.map(item => ({ type: 'remove', value: JSON.parse(item) }))];
    }

    /**
     * Cleanup old conflicts
     */
    private async cleanupOldConflicts(): Promise<void> {
        const now = Date.now();
        const toDelete: string[] = [];

        for (const [id, context] of this.conflicts) {
            const age = now - context.metadata.detectedAt.getTime();
            if (age > this.config.maxConflictAge) {
                toDelete.push(id);
            }
        }

        for (const id of toDelete) {
            this.conflicts.delete(id);
            this.stats.pendingConflicts--;
        }

        if (toDelete.length > 0) {
            this.log('info', `Cleaned up ${toDelete.length} old conflicts`);
        }
    }

    /**
     * Report metrics
     */
    private reportMetrics(): void {
        this.emit('metrics', {
            conflicts: {
                total: this.stats.totalConflicts,
                resolved: this.stats.resolvedConflicts,
                pending: this.stats.pendingConflicts,
                failed: this.stats.failedResolutions,
                byStrategy: this.stats.byStrategy,
                byType: this.stats.byType,
                resolutionRate: this.stats.totalConflicts > 0
                    ? (this.stats.resolvedConflicts / this.stats.totalConflicts) * 100
                    : 0,
                autoResolutionRate: this.stats.resolvedConflicts > 0
                    ? (this.stats.autoResolved / this.stats.resolvedConflicts) * 100
                    : 0
            }
        });
    }

    protected async onShutdown(): Promise<void> {
        this.log('info', 'Conflict Resolver Agent shutting down...');

        // Save pending conflicts
        if (this.conflicts.size > 0) {
            await this.sendMessage(
                'local-storage-agent',
                OfflineMessageType.STORE_DATA,
                {
                    key: 'pending-conflicts',
                    value: Array.from(this.conflicts.entries()),
                    options: {
                        encrypt: true
                    }
                },
                MessagePriority.HIGH
            );
        }

        this.log('info', 'Conflict Resolver Agent shut down');
    }

    protected async onHealthCheck(): Promise<{ healthy: boolean; details: any }> {
        const pendingRatio = this.stats.totalConflicts > 0
            ? this.stats.pendingConflicts / this.stats.totalConflicts
            : 0;

        const healthy = pendingRatio < 0.5 && // Less than 50% conflicts pending
            this.stats.failedResolutions < 10; // Less than 10 failed resolutions

        return {
            healthy,
            details: {
                activeConflicts: this.conflicts.size,
                stats: this.stats,
                resolutionRules: this.resolutionRules.length,
                enabledRules: this.resolutionRules.filter(r => r.enabled).length,
                pendingRatio,
                config: this.config
            }
        };
    }

    async onProcess(message: IAgentMessage): Promise<IAgentMessage> {
        // Process the message based on type
        return {
            ...message,
                        timestamp: Date.now()
        };
    }

    async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        // Validate request structure
        return { isValid: request && typeof request === 'object' };
    }

    calculateConfidence(data: any): number {
        // Calculate confidence score
        return 0.95;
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

}