// @ts-nocheck
/**
 * Resource Manager Agent
 * 
 * Responsible for:
 * - Managing system resources (CPU, memory, storage, network)
 * - Resource allocation and deallocation
 * - Resource monitoring and optimization
 * - Preventing resource exhaustion
 */

import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
import { IAgentCapability, IAgentMessage, IExecutionContext, IExecutionResult, AgentLayer, AgentStatus } from '../../core/types';
import { MessagePriority } from '../../core/types';
import {
    ResourceType,
    TaskPriority,
    IResourcePool,
    IResourceReservation,
    IResourceAllocation,
    IResourceUsage,
    ExecutionMessageType,
    IResourceAllocationMessage
} from './types';
import { v4 as uuidv4 } from 'uuid';

interface IResourceMetrics {
    timestamp: Date;
    utilization: Record<ResourceType, number>;
    availability: Record<ResourceType, number>;
    reservations: number;
    queueLength: number;
}

export class ResourceManagerAgent extends BaseAgent {
    // Resource pools
    private resourcePools: Map<ResourceType, IResourcePool> = new Map();

    // Active reservations
    private reservations: Map<string, IResourceReservation> = new Map();

    // Allocation queue
    private allocationQueue: {
        request: IResourceAllocationMessage;
        timestamp: Date;
    }[] = [];

    // Resource usage tracking
    private usageHistory: Map<string, IResourceUsage[]> = new Map();

    // Resource metrics
    private metrics: IResourceMetrics[] = [];
    private maxMetricsHistory = 1000;

    // Configuration
    private config = {
        maxCpuUtilization: 90, // percentage
        maxMemoryUtilization: 85, // percentage
        maxStorageUtilization: 95, // percentage
        maxNetworkUtilization: 80, // percentage
        reservationTimeout: 300000, // 5 minutes
        allocationStrategy: 'priority_based', // 'priority_based' | 'fair_share' | 'best_fit'
        enableAutoScaling: true,
        enableResourceReclamation: true
    };

    // Statistics
    private stats = {
        totalAllocations: 0,
        successfulAllocations: 0,
        failedAllocations: 0,
        totalDeallocations: 0,
        resourceExhaustionEvents: 0,
        autoScalingEvents: 0
    };

    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'resource-manager-agent',
            'ResourceManagerAgent',
            // @ts-ignore - TODO: Fix missing import

            AgentType.EXECUTION_AGENT,
            // @ts-ignore - TODO: Fix missing import

            AgentCategory.EXECUTION,
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.EXECUTION,
            [
                {
                    name: 'allocate_resources',
                    description: 'Allocate resources for a task',
                    version: '1.0.0',
                    inputSchema: {
                        taskId: 'string',
                        resources: 'IResourceAllocation',
                        priority: 'TaskPriority'
                    },
                    outputSchema: {
                        reservationId: 'string',
                        allocated: 'IResourceAllocation'
                    }
                },
                {
                    name: 'release_resources',
                    description: 'Release allocated resources',
                    version: '1.0.0',
                    inputSchema: {
                        reservationId: 'string'
                    },
                    outputSchema: {
                        success: 'boolean',
                        released: 'IResourceAllocation'
                    }
                },
                {
                    name: 'get_resource_status',
                    description: 'Get current resource status',
                    version: '1.0.0',
                    outputSchema: {
                        pools: 'IResourcePool[]',
                        utilization: 'object'
                    }
                }
            ]
        );

        super(config);

        // Initialize resource pools
        this.initializeResourcePools();
    }
    protected async onInitialize(): Promise<void> {
        this.log('info', 'Resource Manager Agent initializing...');

        // Start resource monitor
        setInterval(() => this.monitorResources(), 5000); // Every 5 seconds

        // Start allocation processor
        setInterval(() => this.processAllocationQueue(), 1000); // Every second

        // Start resource reclamation
        setInterval(() => this.reclaimExpiredResources(), 30000); // Every 30 seconds

        this.log('info', 'Resource Manager Agent initialized');
    }

    protected async onExecute(context: IExecutionContext, ...args: any[]): Promise<any> {
        return {
            pools: Array.from(this.resourcePools.values()),
            activeReservations: this.reservations.size,
            queueLength: this.allocationQueue.length,
            stats: this.stats,
            config: this.config,
            currentUtilization: this.getCurrentUtilization()
        };
    }

    protected async onMessage(message: IAgentMessage): Promise<void> {
        switch (message.type) {
            case ExecutionMessageType.ALLOCATE_RESOURCES:
                await this.handleAllocateResources(message as IResourceAllocationMessage);
                break;

            case ExecutionMessageType.RELEASE_RESOURCES:
                await this.handleReleaseResources(message);
                break;

            case ExecutionMessageType.TASK_COMPLETED:
            case ExecutionMessageType.TASK_FAILED:
            case ExecutionMessageType.TASK_CANCELLED:
                await this.handleTaskCompletion(message);
                break;

            default:
                this.log('warn', `Unhandled message type: ${message.type}`);
        }
    }

    /**
     * Handle resource allocation request
     */
    private async handleAllocateResources(message: IResourceAllocationMessage): Promise<void> {
        const { taskId, resources, priority, duration } = message.payload.data;

        // Add to queue
        this.allocationQueue.push({
            request: message,
            timestamp: new Date()
        });

        // Sort queue by priority
        this.allocationQueue.sort((a, b) => {
            const priorityA = a.request.payload.data.priority;
            const priorityB = b.request.payload.data.priority;
            return priorityB - priorityA;
        });

        this.stats.totalAllocations++;
    }

    /**
     * Process allocation queue
     */
    private async processAllocationQueue(): Promise<void> {
        while (this.allocationQueue.length > 0) {
            const { request } = this.allocationQueue[0];
            const { taskId, resources, priority, duration } = request.payload.data;

            // Try to allocate resources
            const allocation = this.tryAllocateResources(resources, priority);

            if (allocation.success) {
                // Remove from queue
                this.allocationQueue.shift();

                // Create reservation
                const reservation: IResourceReservation = {
                    id: uuidv4(),
                    resourcePoolId: 'multi-pool',
                    taskId,
                    amount: 0, // Calculated per resource type
                    priority,
                    createdAt: new Date(),
                    expiresAt: duration ? new Date(Date.now() + duration) : undefined
                };

                // Update pools and create detailed reservations
                const allocatedResources: IResourceAllocation = {};

                for (const [type, amount] of Object.entries(resources)) {
                    const pool = this.resourcePools.get(type as ResourceType);
                    if (pool && amount) {
                        const numAmount = amount as number;
                        pool.available -= numAmount;
                        pool.allocated += numAmount;

                        const poolReservation: IResourceReservation = {
                            ...reservation,
                            id: `${reservation.id}-${type}`,
                            resourcePoolId: pool.id,
                            amount: numAmount
                        };

                        pool.reservations.push(poolReservation);
                        (allocatedResources as any)[type] = numAmount;
                    }
                }

                this.reservations.set(reservation.id, reservation);
                this.stats.successfulAllocations++;

                // Send success response
                await this.sendMessage(
                    request.from,
                    ExecutionMessageType.RESOURCES_ALLOCATED,
                    {
                        reservationId: reservation.id,
                        allocated: allocatedResources,
                        expiresAt: reservation.expiresAt
                    },
                    MessagePriority.NORMAL
                );

                // Log allocation
                await this.logResourceEvent('allocation', taskId, allocatedResources);

            } else {
                // Check if request has been waiting too long
                const waitTime = Date.now() - request.payload.timestamp;
                if (waitTime > 30000) { // 30 seconds
                    // Remove from queue
                    this.allocationQueue.shift();
                    this.stats.failedAllocations++;

                    // Send failure response
                    await this.sendMessage(
                        request.from,
                        ExecutionMessageType.RESOURCE_SHORTAGE,
                        {
                            taskId,
                            requested: resources,
                            available: this.getAvailableResources(),
                            reason: allocation.reason
                        },
                        MessagePriority.HIGH
                    );

                    // Log shortage event
                    this.stats.resourceExhaustionEvents++;
                    await this.logResourceEvent('shortage', taskId, resources);
                }

                // Can't allocate now, try again later
                break;
            }
        }
    }

    /**
     * Try to allocate resources
     */
    private tryAllocateResources(
        requested: IResourceAllocation,
        priority: TaskPriority
    ): { success: boolean; reason?: string } {
        // Check each resource type
        for (const [type, amount] of Object.entries(requested)) {
            if (!amount) continue;

            const pool = this.resourcePools.get(type as ResourceType);
            if (!pool) {
                return { success: false, reason: `Unknown resource type: ${type}` };
            }

            // Check availability
            if (pool.available < amount) {
                // Check if we can preempt lower priority tasks
                if (this.config.allocationStrategy === 'priority_based') {
                    const preemptible = this.findPreemptibleResources(pool, amount, priority);
                    if (preemptible.length === 0) {
                        return {
                            success: false,
                            reason: `Insufficient ${type}: requested ${amount}, available ${pool.available}`
                        };
                    }
                } else {
                    return {
                        success: false,
                        reason: `Insufficient ${type}: requested ${amount}, available ${pool.available}`
                    };
                }
            }

            // Check utilization limits
            const utilization = ((pool.allocated + amount) / pool.capacity) * 100;
            const maxUtilization = this.getMaxUtilization(type as ResourceType);

            if (utilization > maxUtilization) {
                return {
                    success: false,
                    reason: `Would exceed ${type} utilization limit: ${utilization.toFixed(1)}% > ${maxUtilization}%`
                };
            }
        }

        return { success: true };
    }

    /**
     * Get max utilization for resource type
     */
    private getMaxUtilization(type: ResourceType): number {
        switch (type) {
            case ResourceType.CPU:
                return this.config.maxCpuUtilization;
            case ResourceType.MEMORY:
                return this.config.maxMemoryUtilization;
            case ResourceType.STORAGE:
                return this.config.maxStorageUtilization;
            case ResourceType.NETWORK:
                return this.config.maxNetworkUtilization;
            default:
                return 100;
        }
    }

    /**
     * Find preemptible resources
     */
    private findPreemptibleResources(
        pool: IResourcePool,
        needed: number,
        priority: TaskPriority
    ): IResourceReservation[] {
        // Find lower priority reservations
        const candidates = pool.reservations
            .filter(r => r.priority < priority)
            .sort((a, b) => a.priority - b.priority);

        const preemptible: IResourceReservation[] = [];
        let recovered = 0;

        for (const reservation of candidates) {
            preemptible.push(reservation);
            recovered += reservation.amount;

            if (pool.available + recovered >= needed) {
                break;
            }
        }

        return recovered >= needed ? preemptible : [];
    }

    /**
     * Handle resource release request
     */
    private async handleReleaseResources(message: IAgentMessage): Promise<void> {
        const { reservationId } = message.payload;

        const released = await this.releaseResources(reservationId);

        if (released) {
            await this.sendMessage(
                message.from,
                ExecutionMessageType.RESOURCES_RELEASED,
                {
                    success: true,
                    released
                },
                MessagePriority.NORMAL
            );
        } else {
            await this.sendMessage(
                message.from,
                ExecutionMessageType.API_ERROR,
                {
                    success: false,
                    error: 'Reservation not found'
                },
                MessagePriority.NORMAL
            );
        }
    }

    /**
     * Release resources
     */
    private async releaseResources(reservationId: string): Promise<IResourceAllocation | null> {
        const reservation = this.reservations.get(reservationId);
        if (!reservation) {
            return null;
        }

        const released: IResourceAllocation = {};

        // Release from each pool
        for (const pool of this.resourcePools.values()) {
            const poolReservations = pool.reservations.filter(
                r => r.id.startsWith(reservationId)
            );

            for (const poolReservation of poolReservations) {
                pool.available += poolReservation.amount;
                pool.allocated -= poolReservation.amount;
                released[pool.type] = poolReservation.amount;

                // Remove reservation
                const index = pool.reservations.indexOf(poolReservation);
                if (index !== -1) {
                    pool.reservations.splice(index, 1);
                }
            }
        }

        // Remove main reservation
        this.reservations.delete(reservationId);
        this.stats.totalDeallocations++;

        // Log release
        await this.logResourceEvent('release', reservation.taskId || 'unknown', released);

        return released;
    }

    /**
     * Handle task completion
     */
    private async handleTaskCompletion(message: IAgentMessage): Promise<void> {
        const { taskId, resourceUsage } = message.payload;

        // Find and release resources for this task
        for (const [reservationId, reservation] of this.reservations) {
            if (reservation.taskId === taskId) {
                await this.releaseResources(reservationId);

                // Record usage if provided
                if (resourceUsage) {
                    this.recordResourceUsage(taskId, resourceUsage);
                }

                break;
            }
        }
    }

    /**
     * Monitor resources
     */
    private async monitorResources(): Promise<void> {
        const metrics: IResourceMetrics = {
            timestamp: new Date(),
            utilization: {} as Record<ResourceType, number>,
            availability: {} as Record<ResourceType, number>,
            reservations: this.reservations.size,
            queueLength: this.allocationQueue.length
        };

        // Calculate utilization and availability
        for (const [type, pool] of this.resourcePools) {
            metrics.utilization[type] = (pool.allocated / pool.capacity) * 100;
            metrics.availability[type] = (pool.available / pool.capacity) * 100;
        }

        // Add to history
        this.metrics.push(metrics);
        if (this.metrics.length > this.maxMetricsHistory) {
            this.metrics.shift();
        }

        // Check for high utilization
        for (const [type, utilization] of Object.entries(metrics.utilization)) {
            const maxUtilization = this.getMaxUtilization(type as ResourceType);

            if (utilization > maxUtilization * 0.9) { // 90% of max
                await this.sendMessage(
                    'broadcast',
                    ExecutionMessageType.PERFORMANCE_ALERT,
                    {
                        type: 'high_resource_utilization',
                        resourceType: type,
                        utilization,
                        threshold: maxUtilization
                    },
                    MessagePriority.HIGH
                );

                // Trigger auto-scaling if enabled
                if (this.config.enableAutoScaling) {
                    await this.triggerAutoScaling(type as ResourceType);
                }
            }
        }

        // Send metrics
        await this.sendMessage(
            'broadcast',
            ExecutionMessageType.EXECUTION_METRICS,
            {
                resources: metrics,
                pools: Array.from(this.resourcePools.values()).map(pool => ({
                    type: pool.type,
                    capacity: pool.capacity,
                    allocated: pool.allocated,
                    available: pool.available,
                    reservations: pool.reservations.length
                }))
            },
            MessagePriority.LOW
        );
    }

    /**
     * Reclaim expired resources
     */
    private async reclaimExpiredResources(): Promise<void> {
        const now = new Date();
        const expiredReservations: string[] = [];

        for (const [reservationId, reservation] of this.reservations) {
            if (reservation.expiresAt && reservation.expiresAt < now) {
                expiredReservations.push(reservationId);
            }
        }

        for (const reservationId of expiredReservations) {
            await this.releaseResources(reservationId);
            this.log('info', `Reclaimed expired reservation: ${reservationId}`);
        }

        if (expiredReservations.length > 0 && this.config.enableResourceReclamation) {
            await this.sendMessage(
                'broadcast',
                ExecutionMessageType.PERFORMANCE_ALERT,
                {
                    type: 'resources_reclaimed',
                    count: expiredReservations.length
                },
                MessagePriority.LOW
            );
        }
    }

    /**
     * Get current utilization
     */
    private getCurrentUtilization(): Record<ResourceType, number> {
        const utilization: Record<string, number> = {};

        for (const [type, pool] of this.resourcePools) {
            utilization[type] = (pool.allocated / pool.capacity) * 100;
        }

        return utilization as Record<ResourceType, number>;
    }

    /**
     * Get available resources
     */
    private getAvailableResources(): IResourceAllocation {
        const available: IResourceAllocation = {};

        for (const [type, pool] of this.resourcePools) {
            available[type] = pool.available;
        }

        return available;
    }

    /**
     * Record resource usage
     */
    private recordResourceUsage(taskId: string, usage: IResourceUsage): void {
        if (!this.usageHistory.has(taskId)) {
            this.usageHistory.set(taskId, []);
        }

        this.usageHistory.get(taskId)!.push(usage);

        // Limit history size
        const history = this.usageHistory.get(taskId)!;
        if (history.length > 100) {
            history.shift();
        }
    }

    /**
     * Log resource event
     */
    private async logResourceEvent(
        event: string,
        taskId: string,
        resources: IResourceAllocation
    ): Promise<void> {
        await this.sendMessage(
            'audit-trail-agent',
            'LOG_AUDIT_ENTRY',
            {
                entry: {
                    actor: { type: 'agent', id: this.context.config.id },
                    action: `resource_${event}`,
                    resource: { type: 'resources', id: taskId },
                    result: 'success',
                    details: { event, resources }
                }
            },
            MessagePriority.LOW
        );
    }

    /**
     * Trigger auto-scaling
     */
    private async triggerAutoScaling(resourceType: ResourceType): Promise<void> {
        const pool = this.resourcePools.get(resourceType);
        if (!pool) return;

        // Simple scaling: increase capacity by 20%
        const increase = Math.ceil(pool.capacity * 0.2);
        pool.capacity += increase;
        pool.available += increase;

        this.stats.autoScalingEvents++;

        this.log('info', `Auto-scaled ${resourceType} capacity by ${increase} to ${pool.capacity}`);

        await this.sendMessage(
            'broadcast',
            ExecutionMessageType.PERFORMANCE_ALERT,
            {
                type: 'auto_scaling',
                resourceType,
                oldCapacity: pool.capacity - increase,
                newCapacity: pool.capacity
            },
            MessagePriority.NORMAL
        );
    }

    protected async onShutdown(): Promise<void> {
        // Release all resources
        for (const reservationId of this.reservations.keys()) {
            await this.releaseResources(reservationId);
        }

        this.log('info', 'Resource Manager Agent shut down', {
            stats: this.stats
        });
    }

    protected async onHealthCheck(): Promise<any> {
        const utilization = this.getCurrentUtilization();
        const avgUtilization = Object.values(utilization).reduce((sum, val) => sum + val, 0) /
            Object.values(utilization).length;

        return {
            pools: this.resourcePools.size,
            activeReservations: this.reservations.size,
            queueLength: this.allocationQueue.length,
            averageUtilization: avgUtilization,
            stats: this.stats,
            allocationSuccessRate: this.stats.totalAllocations > 0
                ? (this.stats.successfulAllocations / this.stats.totalAllocations) * 100
                : 100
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