// @ts-nocheck
/**
 * Task Executor Agent
 * 
 * Responsible for:
 * - Executing tasks and managing task lifecycle
 * - Task scheduling and prioritization
 * - Resource allocation for tasks
 * - Task monitoring and reporting
 */

import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
import { IAgentCapability, IAgentMessage, IExecutionContext, IExecutionResult, AgentLayer, AgentStatus } from '../../core/types';
import { MessagePriority } from '../../core/types';
import {
    TaskStatus,
    TaskPriority,
    ITask,
    ITaskExecutionContext,
    ITaskExecutionResult,
    ExecutionMessageType,
    ITaskExecutionMessage,
    IResourceAllocation,
    IResourceUsage,
    IExecutionPolicy
} from './types';
import { v4 as uuidv4 } from 'uuid';

interface ITaskQueue {
    priority: TaskPriority;
    tasks: ITask[];
}

export class TaskExecutorAgent extends BaseAgent {
    // Task queues by priority
    private taskQueues: Map<TaskPriority, ITask[]> = new Map([
        [TaskPriority.EMERGENCY, []],
        [TaskPriority.CRITICAL, []],
        [TaskPriority.HIGH, []],
        [TaskPriority.NORMAL, []],
        [TaskPriority.LOW, []]
    ]);

    // Active tasks
    private activeTasks: Map<string, {
        task: ITask;
        startTime: number;
        abortController?: AbortController;
        resourceAllocation?: IResourceAllocation;
    }> = new Map();

    // Completed tasks (limited history)
    private completedTasks: ITask[] = [];
    private maxCompletedHistory = 1000;

    // Task statistics
    private stats = {
        totalExecuted: 0,
        successfulTasks: 0,
        failedTasks: 0,
        cancelledTasks: 0,
        timeoutTasks: 0,
        averageExecutionTime: 0,
        peakConcurrentTasks: 0
    };

    // Execution policy
    private executionPolicy: IExecutionPolicy = {
        maxConcurrentTasks: 10,
        defaultTimeout: 300000, // 5 minutes
        retryPolicy: {
            maxRetries: 3,
            backoffMultiplier: 2,
            maxBackoff: 60000 // 1 minute
        },
        priorityWeights: {
            [TaskPriority.EMERGENCY]: 1000,
            [TaskPriority.CRITICAL]: 100,
            [TaskPriority.HIGH]: 10,
            [TaskPriority.NORMAL]: 1,
            [TaskPriority.LOW]: 0.1
        },
        resourceLimits: {
            cpu: 80, // 80%
            memory: 2048, // 2GB
            storage: 10240, // 10GB
            network: 100 // 100Mbps
        }
    };

    // Task handlers registry
    private taskHandlers: Map<string, (context: ITaskExecutionContext) => Promise<any>> = new Map();

    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'task-executor-agent',
            'TaskExecutorAgent',
            // @ts-ignore - TODO: Fix missing import

            AgentType.EXECUTION_AGENT,
            // @ts-ignore - TODO: Fix missing import

            AgentCategory.EXECUTION,
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.EXECUTION,
            [
                {
                    name: 'execute_task',
                    description: 'Execute a task',
                    version: '1.0.0',
                    inputSchema: {
                        task: 'ITask',
                        options: 'object'
                    },
                    outputSchema: {
                        taskId: 'string',
                        status: 'TaskStatus'
                    }
                },
                {
                    name: 'cancel_task',
                    description: 'Cancel a running task',
                    version: '1.0.0',
                    inputSchema: {
                        taskId: 'string'
                    },
                    outputSchema: {
                        success: 'boolean'
                    }
                },
                {
                    name: 'get_task_status',
                    description: 'Get task status',
                    version: '1.0.0',
                    inputSchema: {
                        taskId: 'string'
                    },
                    outputSchema: {
                        task: 'ITask',
                        isActive: 'boolean'
                    }
                }
            ]
        );

        super(config);

        // Register default task handlers
        // @ts-ignore - TODO: Fix property access

        this.registerDefaultHandlers();
    }
    protected async onInitialize(): Promise<void> {
        this.log('info', 'Task Executor Agent initializing...');

        // Start task scheduler
        setInterval(() => this.scheduleTasks(), 1000); // Every second

        // Start task monitor
        setInterval(() => this.monitorTasks(), 5000); // Every 5 seconds

        this.log('info', 'Task Executor Agent initialized');
    }

    protected async onExecute(context: IExecutionContext, ...args: any[]): Promise<any> {
        // Update peak concurrent tasks
        const currentConcurrent = this.activeTasks.size;
        if (currentConcurrent > this.stats.peakConcurrentTasks) {
            this.stats.peakConcurrentTasks = currentConcurrent;
        }

        // Return execution statistics
        return {
            stats: this.stats,
            activeTasks: this.activeTasks.size,
            queuedTasks: this.getQueuedTaskCount(),
            taskHandlers: Array.from(this.taskHandlers.keys()),
            policy: this.executionPolicy
        };
    }

    protected async onMessage(message: IAgentMessage): Promise<void> {
        switch (message.type) {
            case ExecutionMessageType.EXECUTE_TASK:
                await this.handleExecuteTask(message as ITaskExecutionMessage);
                break;

            case ExecutionMessageType.CANCEL_TASK:
                await this.handleCancelTask(message);
                break;

            default:
                this.log('warn', `Unhandled message type: ${message.type}`);
        }
    }

    /**
     * Handle task execution request
     */
    private async handleExecuteTask(message: ITaskExecutionMessage): Promise<void> {
        const { task, options } = message.payload.data;

        // Assign task ID if not provided
        if (!task.id) {
            task.id = uuidv4();
        }

        // Set default values
        task.status = TaskStatus.PENDING;
        task.priority = options?.priority || task.priority || TaskPriority.NORMAL;

        if (!task.metadata) {
            task.metadata = {};
        }
        task.metadata.createdAt = new Date();
        task.metadata.createdBy = message.from;
        task.metadata.timeout = options?.timeout || task.metadata.timeout || this.executionPolicy.defaultTimeout;

        // Add to queue
        this.enqueueTask(task);

        // Send acknowledgment
        await this.sendMessage(
            message.from,
            ExecutionMessageType.TASK_STARTED,
            {
                taskId: task.id,
                status: TaskStatus.QUEUED,
                queuePosition: this.getQueuePosition(task)
            },
            MessagePriority.NORMAL
        );

        // Log to audit trail
        await this.sendMessage(
            'audit-trail-agent',
            'LOG_AUDIT_ENTRY',
            {
                entry: {
                    actor: { type: 'agent', id: this.context.config.id },
                    action: 'task_created',
                    resource: { type: 'task', id: task.id, name: task.name },
                    result: 'success',
                    details: { type: task.type, priority: task.priority }
                }
            },
            MessagePriority.LOW
        );
    }

    /**
     * Handle task cancellation request
     */
    private async handleCancelTask(message: IAgentMessage): Promise<void> {
        const { taskId } = message.payload;

        const activeTask = this.activeTasks.get(taskId);
        if (activeTask) {
            // Cancel the task
            activeTask.abortController?.abort();

            // Update task status
            activeTask.task.status = TaskStatus.CANCELLED;
            activeTask.task.completedAt = new Date();

            // Move to completed
            this.moveToCompleted(activeTask.task);
            this.activeTasks.delete(taskId);

            // Update stats
            this.stats.cancelledTasks++;

            // Send notification
            await this.sendMessage(
                message.from,
                ExecutionMessageType.TASK_CANCELLED,
                {
                    taskId,
                    success: true
                },
                MessagePriority.NORMAL
            );
        } else {
            // Check if task is in queue
            let found = false;
            for (const [priority, queue] of this.taskQueues) {
                const index = queue.findIndex(t => t.id === taskId);
                if (index !== -1) {
                    const task = queue.splice(index, 1)[0];
                    task.status = TaskStatus.CANCELLED;
                    this.moveToCompleted(task);
                    found = true;
                    break;
                }
            }

            await this.sendMessage(
                message.from,
                ExecutionMessageType.TASK_CANCELLED,
                {
                    taskId,
                    success: found,
                    reason: found ? 'Task cancelled from queue' : 'Task not found'
                },
                MessagePriority.NORMAL
            );
        }
    }

    /**
     * Enqueue task based on priority
     */
    private enqueueTask(task: ITask): void {
        const queue = this.taskQueues.get(task.priority);
        if (queue) {
            queue.push(task);
            task.status = TaskStatus.QUEUED;
        }
    }

    /**
     * Get queue position for task
     */
    private getQueuePosition(task: ITask): number {
        let position = 0;

        // Count higher priority tasks
        for (const [priority, queue] of this.taskQueues) {
            if (priority > task.priority) {
                position += queue.length;
            } else if (priority === task.priority) {
                position += queue.findIndex(t => t.id === task.id) + 1;
                break;
            }
        }

        return position;
    }

    /**
     * Get total queued task count
     */
    private getQueuedTaskCount(): number {
        let count = 0;
        for (const queue of this.taskQueues.values()) {
            count += queue.length;
        }
        return count;
    }

    /**
     * Schedule tasks for execution
     */
    private async scheduleTasks(): Promise<void> {
        // Check if we can execute more tasks
        if (this.activeTasks.size >= this.executionPolicy.maxConcurrentTasks) {
            return;
        }

        // Get next task from highest priority queue
        let nextTask: ITask | undefined;
        for (const [priority, queue] of this.taskQueues) {
            if (queue.length > 0) {
                nextTask = queue.shift();
                break;
            }
        }

        if (nextTask) {
            await this.executeTask(nextTask);
        }
    }

    /**
     * Execute a task
     */
    private async executeTask(task: ITask): Promise<void> {
        // Check if handler exists
        const handler = this.taskHandlers.get(task.type);
        if (!handler) {
            task.status = TaskStatus.FAILED;
            task.error = `No handler found for task type: ${task.type}`;
            this.moveToCompleted(task);
            this.stats.failedTasks++;

            await this.notifyTaskCompletion(task);
            return;
        }

        // Create abort controller for cancellation
        const abortController = new AbortController();

        // Allocate resources (simulated)
        const resourceAllocation: IResourceAllocation = {
            cpu: 10,
            memory: 256,
            storage: 100,
            network: 10
        };

        // Add to active tasks
        this.activeTasks.set(task.id, {
            task,
            startTime: Date.now(),
            abortController,
            resourceAllocation
        });

        // Update task status
        task.status = TaskStatus.RUNNING;
        task.startedAt = new Date();

        // Create execution context
        const context: ITaskExecutionContext = {
            task,
            resources: resourceAllocation,
            environment: {
                agentId: this.context.config.id,
                timestamp: new Date()
            },
            cancellationToken: abortController.signal
        };

        // Set timeout
        const timeoutId = setTimeout(() => {
            abortController.abort();
        }, task.metadata?.timeout || this.executionPolicy.defaultTimeout);

        try {
            // Execute task
            const result = await handler(context);

            // Task completed successfully
            clearTimeout(timeoutId);
            task.status = TaskStatus.COMPLETED;
            task.result = result;
            task.completedAt = new Date();

            // Update stats
            this.stats.successfulTasks++;
            this.updateAverageExecutionTime(Date.now() - this.activeTasks.get(task.id)!.startTime);

        } catch (error: any) {
            // Task failed
            clearTimeout(timeoutId);

            if (abortController.signal.aborted) {
                task.status = TaskStatus.TIMEOUT;
                task.error = 'Task timeout';
                this.stats.timeoutTasks++;
            } else {
                task.status = TaskStatus.FAILED;
                task.error = error.message || 'Unknown error';
                this.stats.failedTasks++;

                // Check retry policy
                if (this.shouldRetry(task)) {
                    await this.scheduleRetry(task);
                    return;
                }
            }

            task.completedAt = new Date();
        } finally {
            // Clean up
            this.activeTasks.delete(task.id);
            this.moveToCompleted(task);
            this.stats.totalExecuted++;

            // Notify completion
            await this.notifyTaskCompletion(task);

            // Schedule next task
            await this.scheduleTasks();
        }
    }

    /**
     * Check if task should be retried
     */
    private shouldRetry(task: ITask): boolean {
        const retryCount = task.metadata?.retryCount || 0;
        const maxRetries = task.metadata?.maxRetries || this.executionPolicy.retryPolicy.maxRetries;

        return task.status === TaskStatus.FAILED && retryCount < maxRetries;
    }

    /**
     * Schedule task retry
     */
    private async scheduleRetry(task: ITask): Promise<void> {
        const retryCount = (task.metadata!.retryCount || 0) + 1;
        const backoff = Math.min(
            Math.pow(this.executionPolicy.retryPolicy.backoffMultiplier, retryCount - 1) * 1000,
            this.executionPolicy.retryPolicy.maxBackoff
        );

        // Clone task for retry
        const retryTask: ITask = {
            ...task,
            id: uuidv4(),
            status: TaskStatus.PENDING,
            metadata: {
                ...task.metadata,
                retryCount,
                scheduledFor: new Date(Date.now() + backoff),
                ...(task.metadata as any),
                originalTaskId: (task.metadata as any)?.originalTaskId || task.id
            },
            result: undefined,
            error: undefined,
            startedAt: undefined,
            completedAt: undefined
        };

        // Schedule retry
        setTimeout(() => {
            this.enqueueTask(retryTask);
        }, backoff);

        this.log('info', `Scheduled retry for task ${task.id} in ${backoff}ms`);
    }

    /**
     * Move task to completed history
     */
    private moveToCompleted(task: ITask): void {
        this.completedTasks.push(task);

        // Limit history size
        if (this.completedTasks.length > this.maxCompletedHistory) {
            this.completedTasks.shift();
        }
    }

    /**
     * Notify task completion
     */
    private async notifyTaskCompletion(task: ITask): Promise<void> {
        const messageType = task.status === TaskStatus.COMPLETED
            ? ExecutionMessageType.TASK_COMPLETED
            : ExecutionMessageType.TASK_FAILED;

        // Calculate resource usage
        const activeTask = this.activeTasks.get(task.id);
        const duration = activeTask
            ? Date.now() - activeTask.startTime
            : task.completedAt && task.startedAt
                ? task.completedAt.getTime() - task.startedAt.getTime()
                : 0;

        const resourceUsage: IResourceUsage = {
            cpu: { average: 5, peak: 10 },
            memory: { average: 128, peak: 256 },
            storage: { read: 50, write: 25 },
            network: { inbound: 10, outbound: 5 },
            duration
        };

        const result: ITaskExecutionResult = {
            taskId: task.id,
            status: task.status,
            result: task.result,
            error: task.error,
            duration,
            resourceUsage
        };

        // Notify creator
        if (task.metadata?.createdBy) {
            await this.sendMessage(
                task.metadata.createdBy,
                messageType,
                result,
                MessagePriority.NORMAL
            );
        }

        // Broadcast to interested parties
        await this.sendMessage(
            'broadcast',
            messageType,
            result,
            MessagePriority.LOW
        );

        // Log to audit trail
        await this.sendMessage(
            'audit-trail-agent',
            'LOG_AUDIT_ENTRY',
            {
                entry: {
                    actor: { type: 'agent', id: this.context.config.id },
                    action: 'task_completed',
                    resource: { type: 'task', id: task.id, name: task.name },
                    result: task.status === TaskStatus.COMPLETED ? 'success' : 'failure',
                    details: {
                        status: task.status,
                        duration,
                        error: task.error
                    }
                }
            },
            MessagePriority.LOW
        );
    }

    /**
     * Monitor running tasks
     */
    private async monitorTasks(): Promise<void> {
        const now = Date.now();
        const metrics = {
            activeTasks: this.activeTasks.size,
            queuedTasks: this.getQueuedTaskCount(),
            avgQueueTime: 0,
            longestRunning: 0
        };

        // Check for stuck tasks
        for (const [taskId, activeTask] of this.activeTasks) {
            const runtime = now - activeTask.startTime;

            if (runtime > metrics.longestRunning) {
                metrics.longestRunning = runtime;
            }

            // Alert on long-running tasks
            const timeout = activeTask.task.metadata?.timeout || this.executionPolicy.defaultTimeout;
            if (runtime > timeout * 0.8 && !(activeTask.task.metadata as any)?.longRunningAlerted) {
                (activeTask.task.metadata as any).longRunningAlerted = true;

                await this.sendMessage(
                    'broadcast',
                    ExecutionMessageType.PERFORMANCE_ALERT,
                    {
                        type: 'long_running_task',
                        taskId,
                        taskName: activeTask.task.name,
                        runtime,
                        timeout
                    },
                    MessagePriority.HIGH
                );
            }
        }

        // Send metrics
        if (this.activeTasks.size > 0 || this.getQueuedTaskCount() > 0) {
            await this.sendMessage(
                'broadcast',
                ExecutionMessageType.EXECUTION_METRICS,
                {
                    timestamp: new Date(),
                    tasks: {
                        total: this.stats.totalExecuted,
                        running: this.activeTasks.size,
                        completed: this.stats.successfulTasks,
                        failed: this.stats.failedTasks,
                        queued: this.getQueuedTaskCount()
                    },
                    performance: {
                        averageExecutionTime: this.stats.averageExecutionTime,
                        successRate: this.stats.totalExecuted > 0
                            ? (this.stats.successfulTasks / this.stats.totalExecuted) * 100
                            : 100,
                        throughput: this.calculateThroughput()
                    },
                    resources: this.calculateResourceUtilization()
                },
                MessagePriority.LOW
            );
        }
    }

    /**
     * Update average execution time
     */
    private updateAverageExecutionTime(duration: number): void {
        const total = this.stats.averageExecutionTime * (this.stats.successfulTasks - 1) + duration;
        this.stats.averageExecutionTime = total / this.stats.successfulTasks;
    }

    /**
     * Calculate throughput
     */
    private calculateThroughput(): number {
        // Simple throughput calculation (tasks per second)
        const recentTasks = this.completedTasks.filter(
            t => t.completedAt && t.completedAt.getTime() > Date.now() - 60000
        );
        return recentTasks.length / 60;
    }

    /**
     * Calculate resource utilization
     */
    private calculateResourceUtilization(): any {
        let totalCpu = 0;
        let totalMemory = 0;
        let totalStorage = 0;
        let totalNetwork = 0;

        for (const activeTask of this.activeTasks.values()) {
            if (activeTask.resourceAllocation) {
                totalCpu += activeTask.resourceAllocation.cpu || 0;
                totalMemory += activeTask.resourceAllocation.memory || 0;
                totalStorage += activeTask.resourceAllocation.storage || 0;
                totalNetwork += activeTask.resourceAllocation.network || 0;
            }
        }

        return {
            cpuUtilization: (totalCpu / this.executionPolicy.resourceLimits.cpu!) * 100,
            memoryUtilization: (totalMemory / this.executionPolicy.resourceLimits.memory!) * 100,
            storageUtilization: (totalStorage / this.executionPolicy.resourceLimits.storage!) * 100,
            networkUtilization: (totalNetwork / this.executionPolicy.resourceLimits.network!) * 100
        };
    }

    protected async onShutdown(): Promise<void> {
        // Cancel all active tasks
        for (const [taskId, activeTask] of this.activeTasks) {
            activeTask.abortController?.abort();
            activeTask.task.status = TaskStatus.CANCELLED;
            activeTask.task.error = 'Agent shutdown';
            this.moveToCompleted(activeTask.task);
        }

        this.activeTasks.clear();

        this.log('info', 'Task Executor Agent shut down', {
            stats: this.stats
        });
    }

    protected async onHealthCheck(): Promise<any> {
        return {
            stats: this.stats,
            activeTasks: this.activeTasks.size,
            queuedTasks: this.getQueuedTaskCount(),
            successRate: this.stats.totalExecuted > 0
                ? (this.stats.successfulTasks / this.stats.totalExecuted) * 100
                : 100,
            resourceUtilization: this.calculateResourceUtilization()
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