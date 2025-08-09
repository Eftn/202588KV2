import { Agent, AgentStatus } from '../state/types';

export interface AgentExecutionRequest {
    agentId: string;
    useCaseId: string;
    parameters?: Record<string, any>;
}

export interface AgentExecutionResponse {
    executionId: string;
    status: AgentStatus;
    progress: number;
    logs: string[];
    result?: any;
    error?: string;
}

export interface AgentExecutionUpdate {
    executionId: string;
    status: AgentStatus;
    progress: number;
    log?: string;
    result?: any;
    error?: string;
}

class AgentExecutionService {
    private executions: Map<string, AgentExecutionResponse> = new Map();
    private listeners: Map<string, ((update: AgentExecutionUpdate) => void)[]> = new Map();

    /**
     * Start agent execution
     */
    async startExecution(request: AgentExecutionRequest): Promise<string> {
        const executionId = `exec-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        const execution: AgentExecutionResponse = {
            executionId,
            status: 'active',
            progress: 0,
            logs: [`Agent ${request.agentId} started`],
        };

        this.executions.set(executionId, execution);

        // Simulate agent execution
        this.simulateAgentExecution(executionId, request);

        return executionId;
    }

    /**
     * Get execution status
     */
    getExecutionStatus(executionId: string): AgentExecutionResponse | null {
        return this.executions.get(executionId) || null;
    }

    /**
     * Subscribe to execution updates
     */
    subscribeToExecution(executionId: string, callback: (update: AgentExecutionUpdate) => void): () => void {
        if (!this.listeners.has(executionId)) {
            this.listeners.set(executionId, []);
        }

        this.listeners.get(executionId)!.push(callback);

        // Return unsubscribe function
        return () => {
            const listeners = this.listeners.get(executionId);
            if (listeners) {
                const index = listeners.indexOf(callback);
                if (index > -1) {
                    listeners.splice(index, 1);
                }
            }
        };
    }

    /**
     * Cancel execution
     */
    async cancelExecution(executionId: string): Promise<void> {
        const execution = this.executions.get(executionId);
        if (execution && execution.status === 'active') {
            execution.status = 'error';
            execution.error = 'Execution cancelled by user';
            this.notifyListeners(executionId, {
                executionId,
                status: 'error',
                progress: execution.progress,
                error: 'Execution cancelled by user',
            });
        }
    }

    /**
     * Get all executions for a use case
     */
    getUseCaseExecutions(useCaseId: string): AgentExecutionResponse[] {
        // In a real implementation, this would filter by useCaseId
        return Array.from(this.executions.values());
    }

    /**
     * Clear completed executions
     */
    clearCompletedExecutions(): void {
        for (const [id, execution] of this.executions.entries()) {
            if (execution.status === 'completed' || execution.status === 'error') {
                this.executions.delete(id);
                this.listeners.delete(id);
            }
        }
    }

    /**
     * Simulate agent execution with progress updates
     */
    private simulateAgentExecution(executionId: string, request: AgentExecutionRequest): void {
        const execution = this.executions.get(executionId)!;
        const agentSimulations = this.getAgentSimulation(request.agentId);

        let stepIndex = 0;
        const interval = setInterval(() => {
            if (execution.status !== 'active') {
                clearInterval(interval);
                return;
            }

            if (stepIndex < agentSimulations.steps.length) {
                const step = agentSimulations.steps[stepIndex];
                execution.progress = step.progress;
                execution.logs.push(step.log);

                this.notifyListeners(executionId, {
                    executionId,
                    status: 'active',
                    progress: step.progress,
                    log: step.log,
                });

                stepIndex++;
            } else {
                // Complete execution
                execution.status = 'completed';
                execution.progress = 100;
                execution.result = agentSimulations.result;
                execution.logs.push('Agent execution completed successfully');

                this.notifyListeners(executionId, {
                    executionId,
                    status: 'completed',
                    progress: 100,
                    log: 'Agent execution completed successfully',
                    result: agentSimulations.result,
                });

                clearInterval(interval);
            }
        }, 1500); // Update every 1.5 seconds
    }

    /**
     * Get agent-specific simulation data
     */
    private getAgentSimulation(agentId: string): { steps: Array<{ progress: number; log: string }>, result: any } {
        const simulations: Record<string, { steps: Array<{ progress: number; log: string }>, result: any }> = {
            'data-collection': {
                steps: [
                    { progress: 10, log: 'Connecting to data sources...' },
                    { progress: 25, log: 'Retrieving claims data from database...' },
                    { progress: 40, log: 'Processing 15,234 claims records...' },
                    { progress: 60, log: 'Extracting relevant features...' },
                    { progress: 80, log: 'Validating data integrity...' },
                    { progress: 95, log: 'Finalizing data collection...' },
                ],
                result: {
                    totalRecords: 15234,
                    validRecords: 15102,
                    invalidRecords: 132,
                    features: ['claim_amount', 'diagnosis_code', 'provider_id', 'submission_date'],
                },
            },
            'pattern-analysis': {
                steps: [
                    { progress: 15, log: 'Loading analysis models...' },
                    { progress: 30, log: 'Analyzing denial patterns...' },
                    { progress: 45, log: 'Identifying common denial reasons...' },
                    { progress: 65, log: 'Correlating with provider data...' },
                    { progress: 85, log: 'Generating pattern insights...' },
                ],
                result: {
                    topDenialReasons: [
                        { reason: 'Missing documentation', percentage: 32 },
                        { reason: 'Coding errors', percentage: 28 },
                        { reason: 'Authorization issues', percentage: 21 },
                    ],
                    riskScore: 0.73,
                },
            },
            'strategy-generator': {
                steps: [
                    { progress: 20, log: 'Analyzing current strategies...' },
                    { progress: 40, log: 'Evaluating historical performance...' },
                    { progress: 60, log: 'Generating optimization recommendations...' },
                    { progress: 80, log: 'Calculating expected improvements...' },
                ],
                result: {
                    recommendations: [
                        'Implement automated documentation checks',
                        'Enhance coding validation rules',
                        'Streamline authorization workflow',
                    ],
                    expectedImprovement: '23% reduction in denials',
                },
            },
            'denial-predictor': {
                steps: [
                    { progress: 10, log: 'Loading predictive models...' },
                    { progress: 30, log: 'Analyzing claim attributes...' },
                    { progress: 50, log: 'Running risk assessment...' },
                    { progress: 70, log: 'Calculating denial probability...' },
                    { progress: 90, log: 'Generating risk report...' },
                ],
                result: {
                    denialProbability: 0.68,
                    riskFactors: ['High claim amount', 'Complex procedure code', 'New provider'],
                    recommendation: 'Review documentation before submission',
                },
            },
            'appeal-generator': {
                steps: [
                    { progress: 15, log: 'Analyzing denial details...' },
                    { progress: 35, log: 'Researching similar successful appeals...' },
                    { progress: 55, log: 'Generating appeal letter draft...' },
                    { progress: 75, log: 'Adding supporting documentation references...' },
                    { progress: 95, log: 'Finalizing appeal package...' },
                ],
                result: {
                    appealLetter: 'Generated appeal letter with 3 supporting arguments',
                    successProbability: 0.82,
                    recommendedActions: ['Attach medical records', 'Include physician notes'],
                },
            },
            'fraud-detector': {
                steps: [
                    { progress: 10, log: 'Initializing fraud detection algorithms...' },
                    { progress: 25, log: 'Scanning for anomalous patterns...' },
                    { progress: 45, log: 'Cross-referencing with known fraud indicators...' },
                    { progress: 65, log: 'Analyzing provider billing history...' },
                    { progress: 85, log: 'Generating fraud risk assessment...' },
                ],
                result: {
                    fraudRiskScore: 0.12,
                    suspiciousPatterns: ['None detected'],
                    recommendation: 'Low risk - proceed with normal processing',
                },
            },
        };

        return simulations[agentId] || {
            steps: [
                { progress: 25, log: 'Processing request...' },
                { progress: 50, log: 'Analyzing data...' },
                { progress: 75, log: 'Generating results...' },
            ],
            result: { status: 'completed', message: 'Agent execution completed' },
        };
    }

    /**
     * Notify all listeners of an execution update
     */
    private notifyListeners(executionId: string, update: AgentExecutionUpdate): void {
        const listeners = this.listeners.get(executionId);
        if (listeners) {
            listeners.forEach(callback => callback(update));
        }
    }
}

// Export singleton instance
export const agentExecutionService = new AgentExecutionService();