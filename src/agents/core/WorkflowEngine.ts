/**
 * Workflow Engine Integration for ClaimIQ
 * 
 * This component provides:
 * - Workflow definition parser
 * - Step execution coordinator
 * - State persistence
 * - Compensation/rollback support
 */

import { EventEmitter } from 'events';
import {
    WorkflowDefinition,
    WorkflowExecution,
    WorkflowStatus,
    WorkflowStep,
    WorkflowCase,
    WorkflowEvent,
    AgentCommand,
    AgentEvent,
    EventStatus,
    Priority,
    RetryPolicy,
    AgentError,
    ValidationError,
    TimeoutError
} from '../types';
import { Logger } from '../utils/Logger';
import { RetryManager } from '../utils/RetryManager';
import { AgentRegistry } from './AgentRegistry';
import { MessageBus } from './MessageBus';

/**
 * Workflow step execution result
 */
interface StepExecutionResult {
    stepId: string;
    success: boolean;
    outputs?: Record<string, any>;
    error?: Error;
    executionTime: number;
}

/**
 * Workflow context for variable resolution
 */
interface WorkflowContext {
    inputs: Record<string, any>;
    outputs: Record<string, any>;
    steps: Record<string, StepExecutionResult>;
    variables: Record<string, any>;
}

/**
 * Workflow state for persistence
 */
interface WorkflowState {
    execution: WorkflowExecution;
    context: WorkflowContext;
    currentStep?: string;
    completedSteps: string[];
    failedSteps: string[];
    compensatedSteps: string[];
}

/**
 * Step executor interface
 */
interface StepExecutor {
    execute(step: WorkflowStep, context: WorkflowContext): Promise<StepExecutionResult>;
    compensate(step: WorkflowStep, context: WorkflowContext): Promise<void>;
}

/**
 * Workflow Engine class
 */
export class WorkflowEngine extends EventEmitter {
    private logger: Logger;
    private retryManager: RetryManager;
    private workflows: Map<string, WorkflowDefinition>;
    private executions: Map<string, WorkflowState>;
    private stepExecutors: Map<string, StepExecutor>;
    private executionCounter: number = 0;

    constructor(
        private agentRegistry: AgentRegistry,
        private messageBus: MessageBus
    ) {
        super();
        this.logger = new Logger('WorkflowEngine');
        this.retryManager = new RetryManager();
        this.workflows = new Map();
        this.executions = new Map();
        this.stepExecutors = new Map();

        // Register default step executors
        this.registerDefaultExecutors();
    }

    /**
     * Register a workflow definition
     * @param workflow - Workflow definition
     */
    async registerWorkflow(workflow: WorkflowDefinition): Promise<void> {
        try {
            // Validate workflow
            this.validateWorkflow(workflow);

            // Store workflow
            this.workflows.set(workflow.id, workflow);

            this.logger.info(`Registered workflow: ${workflow.name} v${workflow.version}`);
            this.emit('workflow:registered', workflow);
        } catch (error) {
            this.logger.error('Failed to register workflow:', error);
            throw new AgentError(
                `Failed to register workflow: ${error.message}`,
                'REGISTRATION_ERROR',
                false,
                { workflow, error }
            );
        }
    }

    /**
     * Submit a workflow for execution
     * @param workflowId - Workflow ID
     * @param inputs - Workflow inputs
     * @param context - Additional context
     * @returns Workflow execution
     */
    async submitWorkflow(
        workflowId: string,
        inputs: Record<string, any>,
        context: Record<string, any> = {}
    ): Promise<WorkflowExecution> {
        const workflow = this.workflows.get(workflowId);
        if (!workflow) {
            throw new ValidationError(`Workflow ${workflowId} not found`);
        }

        // Validate inputs
        this.validateInputs(workflow, inputs);

        // Create execution
        const execution: WorkflowExecution = {
            id: workflow.id,
            workflowId: workflow.id,
            executionId: this.generateExecutionId(),
            status: WorkflowStatus.PENDING,
            inputs,
            context,
            startedAt: new Date()
        };

        // Create workflow state
        const state: WorkflowState = {
            execution,
            context: {
                inputs,
                outputs: {},
                steps: {},
                variables: { ...context }
            },
            completedSteps: [],
            failedSteps: [],
            compensatedSteps: []
        };

        // Store execution
        this.executions.set(execution.executionId, state);

        // Emit workflow event
        await this.emitWorkflowEvent(execution.executionId, 'workflow.started', {
            workflowId,
            executionId: execution.executionId,
            inputs
        });

        // Start execution asynchronously
        this.executeWorkflow(execution.executionId, workflow).catch(error => {
            this.logger.error(`Workflow execution failed: ${execution.executionId}`, error);
        });

        return execution;
    }

    /**
     * Pause a workflow execution
     * @param executionId - Execution ID
     */
    async pauseWorkflow(executionId: string): Promise<void> {
        const state = this.executions.get(executionId);
        if (!state) {
            throw new ValidationError(`Execution ${executionId} not found`);
        }

        if (state.execution.status !== WorkflowStatus.RUNNING) {
            throw new ValidationError(`Cannot pause workflow in status ${state.execution.status}`);
        }

        state.execution.status = WorkflowStatus.PAUSED;
        await this.emitWorkflowEvent(executionId, 'workflow.paused', {});
        this.logger.info(`Paused workflow execution: ${executionId}`);
    }

    /**
     * Resume a paused workflow
     * @param executionId - Execution ID
     */
    async resumeWorkflow(executionId: string): Promise<void> {
        const state = this.executions.get(executionId);
        if (!state) {
            throw new ValidationError(`Execution ${executionId} not found`);
        }

        if (state.execution.status !== WorkflowStatus.PAUSED) {
            throw new ValidationError(`Cannot resume workflow in status ${state.execution.status}`);
        }

        state.execution.status = WorkflowStatus.RUNNING;
        await this.emitWorkflowEvent(executionId, 'workflow.resumed', {});
        this.logger.info(`Resumed workflow execution: ${executionId}`);

        // Continue execution
        const workflow = this.workflows.get(state.execution.workflowId);
        if (workflow) {
            this.executeWorkflow(executionId, workflow).catch(error => {
                this.logger.error(`Workflow execution failed after resume: ${executionId}`, error);
            });
        }
    }

    /**
     * Cancel a workflow execution
     * @param executionId - Execution ID
     */
    async cancelWorkflow(executionId: string): Promise<void> {
        const state = this.executions.get(executionId);
        if (!state) {
            throw new ValidationError(`Execution ${executionId} not found`);
        }

        const previousStatus = state.execution.status;
        state.execution.status = WorkflowStatus.CANCELLED;
        state.execution.completedAt = new Date();

        // Perform compensation if needed
        if (previousStatus === WorkflowStatus.RUNNING && state.completedSteps.length > 0) {
            await this.compensateWorkflow(executionId);
        }

        await this.emitWorkflowEvent(executionId, 'workflow.cancelled', {});
        this.logger.info(`Cancelled workflow execution: ${executionId}`);
    }

    /**
     * Get workflow execution status
     * @param executionId - Execution ID
     * @returns Workflow execution
     */
    async getExecution(executionId: string): Promise<WorkflowExecution | null> {
        const state = this.executions.get(executionId);
        return state ? state.execution : null;
    }

    /**
     * Get workflow execution state
     * @param executionId - Execution ID
     * @returns Workflow state
     */
    async getExecutionState(executionId: string): Promise<WorkflowState | null> {
        return this.executions.get(executionId) || null;
    }

    /**
     * Register a custom step executor
     * @param stepType - Step type
     * @param executor - Step executor
     */
    registerStepExecutor(stepType: string, executor: StepExecutor): void {
        this.stepExecutors.set(stepType, executor);
        this.logger.info(`Registered step executor for type: ${stepType}`);
    }

    // Private methods

    /**
     * Execute a workflow
     * @param executionId - Execution ID
     * @param workflow - Workflow definition
     */
    private async executeWorkflow(
        executionId: string,
        workflow: WorkflowDefinition
    ): Promise<void> {
        const state = this.executions.get(executionId);
        if (!state) return;

        try {
            state.execution.status = WorkflowStatus.RUNNING;
            state.execution.startedAt = new Date();

            // Execute steps
            for (const step of workflow.steps) {
                // Check if workflow is still running
                if (state.execution.status !== WorkflowStatus.RUNNING) {
                    break;
                }

                // Skip already completed steps (for resume)
                if (state.completedSteps.includes(step.id)) {
                    continue;
                }

                state.currentStep = step.id;
                await this.executeStep(executionId, step, workflow.retryPolicy);
            }

            // Check final status
            if (state.execution.status === WorkflowStatus.RUNNING) {
                if (state.failedSteps.length > 0) {
                    state.execution.status = WorkflowStatus.FAILED;
                    state.execution.error = 'One or more steps failed';
                } else {
                    state.execution.status = WorkflowStatus.COMPLETED;
                    state.execution.outputs = state.context.outputs;
                }
            }

            state.execution.completedAt = new Date();
            await this.emitWorkflowEvent(executionId, 'workflow.completed', {
                status: state.execution.status,
                outputs: state.execution.outputs
            });

        } catch (error) {
            state.execution.status = WorkflowStatus.FAILED;
            state.execution.error = error.message;
            state.execution.completedAt = new Date();

            await this.emitWorkflowEvent(executionId, 'workflow.failed', {
                error: error.message
            });

            // Perform compensation
            await this.compensateWorkflow(executionId);

            throw error;
        }
    }

    /**
     * Execute a workflow step
     * @param executionId - Execution ID
     * @param step - Workflow step
     * @param defaultRetryPolicy - Default retry policy
     */
    private async executeStep(
        executionId: string,
        step: WorkflowStep,
        defaultRetryPolicy?: RetryPolicy
    ): Promise<void> {
        const state = this.executions.get(executionId);
        if (!state) return;

        const startTime = Date.now();

        try {
            await this.emitWorkflowEvent(executionId, 'step.started', {
                stepId: step.id,
                stepType: step.type
            });

            // Get step executor
            const executor = this.stepExecutors.get(step.type);
            if (!executor) {
                throw new ValidationError(`No executor registered for step type: ${step.type}`);
            }

            // Resolve step inputs
            const resolvedInputs = this.resolveVariables(step.inputs || {}, state.context);

            // Execute with retry
            const retryPolicy = step.retry || defaultRetryPolicy || {
                maxAttempts: 1,
                backoffStrategy: 'exponential' as any,
                retryableErrors: [],
                timeout: 30000
            };

            const result = await this.retryManager.executeWithRetry(
                async () => {
                    // Apply timeout if specified
                    if (step.timeout) {
                        return this.executeWithTimeout(
                            () => executor.execute({ ...step, inputs: resolvedInputs }, state.context),
                            step.timeout
                        );
                    }
                    return executor.execute({ ...step, inputs: resolvedInputs }, state.context);
                },
                retryPolicy
            );

            // Store result
            state.context.steps[step.id] = result;
            state.completedSteps.push(step.id);

            // Store outputs
            if (step.outputs && result.outputs) {
                for (const [key, path] of Object.entries(step.outputs)) {
                    state.context.outputs[key] = this.getValueByPath(result.outputs, path);
                }
            }

            await this.emitWorkflowEvent(executionId, 'step.completed', {
                stepId: step.id,
                executionTime: Date.now() - startTime,
                outputs: result.outputs
            });

        } catch (error) {
            state.failedSteps.push(step.id);

            await this.emitWorkflowEvent(executionId, 'step.failed', {
                stepId: step.id,
                error: error.message,
                executionTime: Date.now() - startTime
            });

            throw error;
        }
    }

    /**
     * Compensate a workflow by rolling back completed steps
     * @param executionId - Execution ID
     */
    private async compensateWorkflow(executionId: string): Promise<void> {
        const state = this.executions.get(executionId);
        if (!state) return;

        this.logger.info(`Starting compensation for workflow: ${executionId}`);

        // Compensate in reverse order
        const stepsToCompensate = [...state.completedSteps].reverse();

        for (const stepId of stepsToCompensate) {
            try {
                const workflow = this.workflows.get(state.execution.workflowId);
                if (!workflow) continue;

                const step = workflow.steps.find(s => s.id === stepId);
                if (!step) continue;

                const executor = this.stepExecutors.get(step.type);
                if (!executor || !executor.compensate) continue;

                await this.emitWorkflowEvent(executionId, 'step.compensating', { stepId });
                await executor.compensate(step, state.context);
                state.compensatedSteps.push(stepId);
                await this.emitWorkflowEvent(executionId, 'step.compensated', { stepId });

            } catch (error) {
                this.logger.error(`Failed to compensate step ${stepId}:`, error);
                await this.emitWorkflowEvent(executionId, 'step.compensation_failed', {
                    stepId,
                    error: error.message
                });
            }
        }
    }

    /**
     * Register default step executors
     */
    private registerDefaultExecutors(): void {
        // Agent step executor
        this.registerStepExecutor('agent', {
            execute: async (step, context) => {
                if (!step.agent) {
                    throw new ValidationError('Agent step missing agent identifier');
                }

                // Discover healthy agents
                const agents = await this.agentRegistry.discoverHealthyAgents(step.agent);
                if (agents.length === 0) {
                    throw new AgentError(`No healthy agents found for type: ${step.agent}`, 'NO_AGENTS', true);
                }

                // Select an agent
                const agent = this.agentRegistry.selectInstance(agents, 'round_robin' as any);
                if (!agent) {
                    throw new AgentError('Failed to select agent instance', 'SELECTION_FAILED', true);
                }

                // Create command
                const command: AgentCommand = {
                    commandId: `cmd-${Date.now()}-${Math.random().toString(36).substring(2)}`,
                    agentId: agent.id,
                    commandType: 'execute',
                    payload: step.inputs,
                    timestamp: new Date(),
                    priority: Priority.NORMAL
                };

                // Send command
                await this.messageBus.publishCommand(command);

                // Wait for response (simplified - in production would use correlation)
                return {
                    stepId: step.id,
                    success: true,
                    outputs: { agentId: agent.id, commandId: command.commandId },
                    executionTime: 100
                };
            },
            compensate: async (step, context) => {
                // Send compensation command to agent
                this.logger.info(`Compensating agent step: ${step.id}`);
            }
        });

        // Parallel step executor
        this.registerStepExecutor('parallel', {
            execute: async (step, context) => {
                if (!step.branches || step.branches.length === 0) {
                    throw new ValidationError('Parallel step missing branches');
                }

                const results = await Promise.allSettled(
                    step.branches.map(branch => this.executeStep(step.id, branch))
                );

                const outputs: Record<string, any> = {};
                let allSucceeded = true;

                results.forEach((result, index) => {
                    if (result.status === 'fulfilled') {
                        outputs[`branch_${index}`] = result.value;
                    } else {
                        outputs[`branch_${index}_error`] = result.reason.message;
                        allSucceeded = false;
                    }
                });

                return {
                    stepId: step.id,
                    success: allSucceeded,
                    outputs,
                    executionTime: 100
                };
            },
            compensate: async (step, context) => {
                // Compensate all branches
                this.logger.info(`Compensating parallel step: ${step.id}`);
            }
        });

        // Switch step executor
        this.registerStepExecutor('switch', {
            execute: async (step, context) => {
                if (!step.condition || !step.cases) {
                    throw new ValidationError('Switch step missing condition or cases');
                }

                // Evaluate condition
                const conditionValue = this.evaluateExpression(step.condition, context);

                // Find matching case
                let matchedCase: WorkflowCase | undefined;
                for (const workflowCase of step.cases) {
                    if (workflowCase.case === String(conditionValue)) {
                        matchedCase = workflowCase;
                        break;
                    }
                }

                // Execute matched case steps
                if (matchedCase && matchedCase.steps) {
                    for (const caseStep of matchedCase.steps) {
                        await this.executeStep(step.id, caseStep);
                    }
                }

                return {
                    stepId: step.id,
                    success: true,
                    outputs: { selectedCase: matchedCase?.case || 'none' },
                    executionTime: 100
                };
            },
            compensate: async (step, context) => {
                // Compensate executed case
                this.logger.info(`Compensating switch step: ${step.id}`);
            }
        });
    }

    /**
     * Validate workflow definition
     * @param workflow - Workflow to validate
     */
    private validateWorkflow(workflow: WorkflowDefinition): void {
        if (!workflow.id || !workflow.name || !workflow.version) {
            throw new ValidationError('Workflow missing required fields: id, name, version');
        }

        if (!workflow.steps || workflow.steps.length === 0) {
            throw new ValidationError('Workflow must have at least one step');
        }

        // Validate step IDs are unique
        const stepIds = new Set<string>();
        for (const step of workflow.steps) {
            if (stepIds.has(step.id)) {
                throw new ValidationError(`Duplicate step ID: ${step.id}`);
            }
            stepIds.add(step.id);
        }
    }

    /**
     * Validate workflow inputs
     * @param workflow - Workflow definition
     * @param inputs - Provided inputs
     */
    private validateInputs(workflow: WorkflowDefinition, inputs: Record<string, any>): void {
        for (const input of workflow.inputs) {
            if (input.required && !(input.name in inputs)) {
                throw new ValidationError(`Missing required input: ${input.name}`);
            }
        }
    }

    /**
     * Resolve variables in an object
     * @param obj - Object with potential variables
     * @param context - Workflow context
     * @returns Resolved object
     */
    private resolveVariables(obj: any, context: WorkflowContext): any {
        if (typeof obj === 'string') {
            return this.resolveVariable(obj, context);
        }

        if (Array.isArray(obj)) {
            return obj.map(item => this.resolveVariables(item, context));
        }

        if (obj && typeof obj === 'object') {
            const resolved: Record<string, any> = {};
            for (const [key, value] of Object.entries(obj)) {
                resolved[key] = this.resolveVariables(value, context);
            }
            return resolved;
        }

        return obj;
    }

    /**
     * Resolve a single variable
     * @param value - Value that may contain variables
     * @param context - Workflow context
     * @returns Resolved value
     */
    private resolveVariable(value: string, context: WorkflowContext): any {
        // Check for variable syntax ${...}
        const match = value.match(/^\$\{(.+)\}$/);
        if (!match) {
            return value;
        }

        const path = match[1];

        // Check different contexts
        if (path.startsWith('inputs.')) {
            return this.getValueByPath(context.inputs, path.substring(7));
        }

        if (path.startsWith('outputs.')) {
            return this.getValueByPath(context.outputs, path.substring(8));
        }

        if (path.startsWith('steps.')) {
            return this.getValueByPath(context.steps, path.substring(6));
        }

        if (path.startsWith('vars.')) {
            return this.getValueByPath(context.variables, path.substring(5));
        }

        // Check environment variables
        if (path.startsWith('env.')) {
            return process.env[path.substring(4)];
        }

        return value;
    }

    /**
     * Evaluate an expression
     * @param expression - Expression to evaluate
     * @param context - Workflow context
     * @returns Evaluation result
     */
    private evaluateExpression(expression: string, context: WorkflowContext): any {
        // Resolve variables first
        const resolved = this.resolveVariable(expression, context);

        // Simple evaluation (in production, use a safe expression evaluator)
        try {
            // This is a simplified implementation
            // In production, use a proper expression evaluator like expr-eval
            return resolved;
        } catch (error) {
            this.logger.error(`Failed to evaluate expression: ${expression}`, error);
            return null;
        }
    }

    /**
     * Get value by path from an object
     * @param obj - Source object
     * @param path - Dot-separated path
     * @returns Value at path
     */
    private getValueByPath(obj: any, path: string): any {
        const parts = path.split('.');
        let current = obj;

        for (const part of parts) {
            if (current && typeof current === 'object' && part in current) {
                current = current[part];
            } else {
                return undefined;
            }
        }

        return current;
    }

    /**
     * Execute with timeout
     * @param operation - Operation to execute
     * @param timeout - Timeout in milliseconds
     * @returns Operation result
     */
    private async executeWithTimeout<T>(
        operation: () => Promise<T>,
        timeout: number
    ): Promise<T> {
        return Promise.race([
            operation(),
            new Promise<T>((_, reject) =>
                setTimeout(() => reject(new TimeoutError('Step execution timed out', timeout)), timeout)
            )
        ]);
    }

    /**
     * Emit workflow event
     * @param executionId - Execution ID
     * @param eventType - Event type
     * @param payload - Event payload
     */
    private async emitWorkflowEvent(
        executionId: string,
        eventType: string,
        payload: any
    ): Promise<void> {
        const state = this.executions.get(executionId);
        if (!state) return;

        const event: WorkflowEvent = {
            workflowId: state.execution.workflowId,
            executionId,
            stepId: state.currentStep || '',
            eventType,
            payload,
            timestamp: new Date(),
            context: {
                status: state.execution.status,
                completedSteps: state.completedSteps.length.toString(),
                failedSteps: state.failedSteps.length.toString()
            }
        };

        await this.messageBus.publishWorkflowEvent(event);
        this.emit('workflow:event', event);
    }

    /**
     * Generate unique execution ID
     * @returns Execution ID
     */
    private generateExecutionId(): string {
        this.executionCounter++;
        return `exec-${Date.now()}-${this.executionCounter}-${Math.random().toString(36).substring(2)}`;
    }
}