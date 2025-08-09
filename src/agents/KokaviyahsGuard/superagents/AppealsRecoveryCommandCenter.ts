// @ts-nocheck
/**
 * Appeals & Recovery Command Center
 * Orchestrates 4 appeals agents for appeals management, denial prevention, payment recovery, and dispute resolution
 */

import {
    AgentType,
    AgentCategory,
    SystemLayer,
    AgentStatus,
    MessageType,
    MessagePriority
} from '../core/MasterOrchestrator';

// Import all appeals agents
import {
    AppealAce,
    DenialDefender,
    RecoveryRex,
    DisputeDynamo
} from '../agents/appeals';


import { BaseAgent, createAgentConfig, AgentType, AgentCategory, AgentConfig, ProcessResult } from '../core/BaseAgent';
export interface AppealsRecoveryRequest {
    claimId: string;
    providerId: string;
    payerId: string;
    serviceDate: Date;
    procedureCodes: string[];
    diagnosisCodes: string[];
    denialReason?: string;
    appealType?: AppealType;
    disputeDetails?: any;
    recoveryAmount?: number;
    documentationProvided?: string[];
    analysisType: AppealsAnalysisType;
}

export enum AppealType {
    MEDICAL_NECESSITY = 'MEDICAL_NECESSITY',
    CODING_ERROR = 'CODING_ERROR',
    AUTHORIZATION = 'AUTHORIZATION',
    TIMELY_FILING = 'TIMELY_FILING',
    DUPLICATE_CLAIM = 'DUPLICATE_CLAIM',
    OTHER = 'OTHER'
}

export enum AppealsAnalysisType {
    APPEAL_SUBMISSION = 'APPEAL_SUBMISSION',
    DENIAL_PREVENTION = 'DENIAL_PREVENTION',
    PAYMENT_RECOVERY = 'PAYMENT_RECOVERY',
    DISPUTE_RESOLUTION = 'DISPUTE_RESOLUTION',
    COMPREHENSIVE = 'COMPREHENSIVE'
}

export interface AppealsRecoveryResult {
    claimId: string;
    timestamp: Date;
    overallAssessment: AppealsAssessment;
    agentResults: Map<string, AgentAppealsResult>;
    recommendations: AppealsRecommendation[];
    recoveryOpportunities: RecoveryOpportunity[];
    denialRisks: DenialRisk[];
    disputeStatus: DisputeStatus;
    confidence: number;
    processingTime: number;
}

interface AppealsAssessment {
    appealSuccess: boolean;
    successProbability: number;
    summary: string;
    keyFindings: string[];
    estimatedRecovery: number;
}

interface AgentAppealsResult {
    agentId: string;
    agentName: string;
    findings: any;
    confidence: number;
    recommendations: string[];
}

interface AppealsRecommendation {
    type: 'IMMEDIATE_ACTION' | 'PREVENTIVE' | 'DOCUMENTATION' | 'PROCESS_IMPROVEMENT';
    priority: 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW';
    description: string;
    actionItems: string[];
    expectedOutcome: string;
}

interface RecoveryOpportunity {
    type: string;
    amount: number;
    probability: number;
    strategy: string;
    timeline: string;
}

interface DenialRisk {
    category: string;
    likelihood: 'HIGH' | 'MEDIUM' | 'LOW';
    impact: number;
    preventionStrategy: string;
}

interface DisputeStatus {
    hasDispute: boolean;
    disputeType?: string;
    resolution?: string;
    nextSteps?: string[];
}

// Interface to expose agent info
interface AppealsAgent extends BaseAgent {
    getConfig(): AgentConfig;
    getStatus(): string;
}

export class AppealsRecoveryCommandCenter extends BaseAgent {
    private appealsAgents: Map<string, AppealsAgent>;
    private analysisQueue: AppealsRecoveryRequest[] = [];
    private isProcessingQueue: boolean = false;

    constructor() {
        const config: AgentConfig = {
            id: 'appeals-recovery-command-center',
            name: 'Appeals & Recovery Command Center',
            type: AgentType.DR_CLARA_AI, // Using existing type until appeals types are added
            category: AgentCategory.FINANCIAL, // Appeals are financial in nature
            layer: SystemLayer.SUPERAGENT_LAYER,
            capabilities: [
                'Appeals management and submission',
                'Denial prevention and analysis',
                'Payment recovery optimization',
                'Dispute resolution and mediation',
                'Appeal success prediction',
                'Recovery opportunity identification',
                'Comprehensive appeals strategy'
            ],
            dependencies: [
                'appeal-ace',
                'denial-defender',
                'recovery-rex',
                'dispute-dynamo'
            ],
            priority: 1,
            status: AgentStatus.INITIALIZING,
            performance: {
                responseTime: 0,
                accuracy: 100,
                successRate: 100,
                errorRate: 0,
                lastActive: new Date(),
                totalProcessed: 0
            }
        };

        super(config);
        this.appealsAgents = new Map();
    }

    protected async onInitialize(): Promise<void> {
        this.log('info', 'Initializing Appeals & Recovery Command Center...');

        // Initialize all appeals agents
        const agents = [
            { id: 'appeal-ace', agent: new AppealAce() as AppealsAgent },
            { id: 'denial-defender', agent: new DenialDefender() as AppealsAgent },
            { id: 'recovery-rex', agent: new RecoveryRex() as AppealsAgent },
            { id: 'dispute-dynamo', agent: new DisputeDynamo() as AppealsAgent }
        ];

        // Initialize each agent
        for (const { id, agent } of agents) {
            try {
                await agent.initialize();
                this.appealsAgents.set(id, agent);
                this.log('info', `Initialized ${id} successfully`);
            } catch (error) {
                this.log('error', `Failed to initialize ${id}`, error);
                throw error;
            }
        }

        // Start queue processor
        this.startQueueProcessor();

        this.log('info', 'Appeals & Recovery Command Center initialized with all agents');
    }

    protected async onProcess(request: AppealsRecoveryRequest): Promise<AppealsRecoveryResult> {
        const startTime = Date.now();

        this.log('info', `Processing appeals analysis for claim ${request.claimId}`);

        // Determine which agents to use based on analysis type
        const agentsToUse = this.selectAgentsForAnalysis(request.analysisType);

        // Run parallel analysis with selected agents
        const agentResults = new Map<string, AgentAppealsResult>();
        const analysisPromises = [];

        for (const [agentId, agent] of agentsToUse) {
            analysisPromises.push(
                this.runAgentAnalysis(agentId, agent, request)
                    .then(result => agentResults.set(agentId, result))
                    .catch(error => {
                        this.log('error', `Agent ${agentId} failed`, error);
                        agentResults.set(agentId, {
                            agentId,
                            agentName: agent.getConfig().name,
                            findings: { error: error.message },
                            confidence: 0,
                            recommendations: []
                        });
                    })
            );
        }

        // Wait for all agents to complete
        await Promise.all(analysisPromises);

        // Aggregate results
        const aggregatedResult = this.aggregateAgentResults(request, agentResults);

        // Calculate overall confidence
        const confidence = this.calculateOverallConfidence(agentResults);

        const processingTime = Date.now() - startTime;

        return {
            claimId: request.claimId,
            timestamp: new Date(),
            overallAssessment: aggregatedResult.assessment,
            agentResults,
            recommendations: aggregatedResult.recommendations,
            recoveryOpportunities: aggregatedResult.recoveryOpportunities,
            denialRisks: aggregatedResult.denialRisks,
            disputeStatus: aggregatedResult.disputeStatus,
            confidence,
            processingTime
        };
    }

    protected async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        if (!request.claimId || !request.providerId || !request.payerId) {
            return { isValid: false, error: 'Missing required identifiers' };
        }

        if (!request.analysisType) {
            return { isValid: false, error: 'Analysis type not specified' };
        }

        return { isValid: true };
    }

    protected calculateConfidence(result: AppealsRecoveryResult): number {
        return result.confidence;
    }

    private selectAgentsForAnalysis(analysisType: AppealsAnalysisType): Map<string, AppealsAgent> {
        const selectedAgents = new Map<string, AppealsAgent>();

        switch (analysisType) {
            case AppealsAnalysisType.COMPREHENSIVE:
                // Use all agents for comprehensive analysis
                return this.appealsAgents;

            case AppealsAnalysisType.APPEAL_SUBMISSION:
                selectedAgents.set('appeal-ace', this.appealsAgents.get('appeal-ace')!);
                selectedAgents.set('denial-defender', this.appealsAgents.get('denial-defender')!);
                break;

            case AppealsAnalysisType.DENIAL_PREVENTION:
                selectedAgents.set('denial-defender', this.appealsAgents.get('denial-defender')!);
                selectedAgents.set('appeal-ace', this.appealsAgents.get('appeal-ace')!);
                break;

            case AppealsAnalysisType.PAYMENT_RECOVERY:
                selectedAgents.set('recovery-rex', this.appealsAgents.get('recovery-rex')!);
                selectedAgents.set('dispute-dynamo', this.appealsAgents.get('dispute-dynamo')!);
                break;

            case AppealsAnalysisType.DISPUTE_RESOLUTION:
                selectedAgents.set('dispute-dynamo', this.appealsAgents.get('dispute-dynamo')!);
                selectedAgents.set('appeal-ace', this.appealsAgents.get('appeal-ace')!);
                break;
        }

        return selectedAgents;
    }

    private async runAgentAnalysis(
        agentId: string,
        agent: AppealsAgent,
        request: AppealsRecoveryRequest
    ): Promise<AgentAppealsResult> {
        const result = await agent.process(request);

        return {
            agentId,
            agentName: agent.getConfig().name,
            findings: result.data,
            confidence: result.confidence || 0,
            recommendations: this.extractRecommendations(result.data)
        };
    }

    private extractRecommendations(findings: any): string[] {
        if (findings.recommendations && Array.isArray(findings.recommendations)) {
            return findings.recommendations;
        }
        return [];
    }

    private aggregateAgentResults(
        request: AppealsRecoveryRequest,
        agentResults: Map<string, AgentAppealsResult>
    ): {
        assessment: AppealsAssessment;
        recommendations: AppealsRecommendation[];
        recoveryOpportunities: RecoveryOpportunity[];
        denialRisks: DenialRisk[];
        disputeStatus: DisputeStatus;
    } {
        // Aggregate findings from all agents
        let totalSuccessProbability = 0;
        let validAgents = 0;
        const keyFindings: string[] = [];
        const recommendations: AppealsRecommendation[] = [];
        const recoveryOpportunities: RecoveryOpportunity[] = [];
        const denialRisks: DenialRisk[] = [];
        let estimatedRecovery = 0;

        for (const [agentId, result] of agentResults) {
            if (result.confidence > 0) {
                totalSuccessProbability += result.findings.successProbability || 0;
                validAgents++;

                // Collect key findings
                if (result.findings.keyFindings) {
                    keyFindings.push(...result.findings.keyFindings);
                }

                // Collect recommendations
                if (result.findings.recommendations) {
                    recommendations.push(...this.createRecommendations(result.findings.recommendations));
                }

                // Collect recovery opportunities
                if (result.findings.recoveryOpportunities) {
                    recoveryOpportunities.push(...this.createRecoveryOpportunities(result.findings.recoveryOpportunities));
                }

                // Collect denial risks
                if (result.findings.denialRisks) {
                    denialRisks.push(...this.createDenialRisks(result.findings.denialRisks));
                }

                // Sum estimated recovery
                estimatedRecovery += result.findings.estimatedRecovery || 0;
            }
        }

        const avgSuccessProbability = validAgents > 0 ? totalSuccessProbability / validAgents : 0;
        const appealSuccess = avgSuccessProbability >= 60; // 60% threshold for likely success

        // Determine dispute status
        const disputeStatus = this.determineDisputeStatus(request, agentResults);

        return {
            assessment: {
                appealSuccess,
                successProbability: avgSuccessProbability,
                summary: this.generateSummary(appealSuccess, avgSuccessProbability, keyFindings),
                keyFindings: keyFindings.slice(0, 5), // Top 5 findings
                estimatedRecovery
            },
            recommendations: this.prioritizeRecommendations(recommendations),
            recoveryOpportunities: this.prioritizeRecoveryOpportunities(recoveryOpportunities),
            denialRisks: this.prioritizeDenialRisks(denialRisks),
            disputeStatus
        };
    }

    private generateSummary(appealSuccess: boolean, probability: number, findings: string[]): string {
        if (appealSuccess) {
            return `Appeal has ${probability.toFixed(1)}% probability of success. Strong case for recovery. Key factors: ${findings.slice(0, 3).join('; ')}.`;
        } else {
            return `Appeal success probability is ${probability.toFixed(1)}%. Additional documentation or strategy adjustment recommended. Issues: ${findings.slice(0, 3).join('; ')}.`;
        }
    }

    private createRecommendations(recs: any[]): AppealsRecommendation[] {
        return recs.map(rec => ({
            type: rec.type || 'DOCUMENTATION',
            priority: rec.priority || 'MEDIUM',
            description: rec.description || '',
            actionItems: rec.actions || [],
            expectedOutcome: rec.outcome || ''
        }));
    }

    private createRecoveryOpportunities(opportunities: any[]): RecoveryOpportunity[] {
        return opportunities.map(opp => ({
            type: opp.type || 'Payment Recovery',
            amount: opp.amount || 0,
            probability: opp.probability || 50,
            strategy: opp.strategy || '',
            timeline: opp.timeline || '30-60 days'
        }));
    }

    private createDenialRisks(risks: any[]): DenialRisk[] {
        return risks.map(risk => ({
            category: risk.category || 'General',
            likelihood: risk.likelihood || 'MEDIUM',
            impact: risk.impact || 0,
            preventionStrategy: risk.prevention || ''
        }));
    }

    private determineDisputeStatus(
        request: AppealsRecoveryRequest,
        agentResults: Map<string, AgentAppealsResult>
    ): DisputeStatus {
        const disputeAgentResult = agentResults.get('dispute-dynamo');

        if (disputeAgentResult && disputeAgentResult.findings.hasDispute) {
            return {
                hasDispute: true,
                disputeType: disputeAgentResult.findings.disputeType,
                resolution: disputeAgentResult.findings.resolution,
                nextSteps: disputeAgentResult.findings.nextSteps || []
            };
        }

        return {
            hasDispute: false
        };
    }

    private prioritizeRecommendations(recs: AppealsRecommendation[]): AppealsRecommendation[] {
        return recs.sort((a, b) => {
            const priorityOrder = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        }).slice(0, 10); // Top 10 recommendations
    }

    private prioritizeRecoveryOpportunities(opportunities: RecoveryOpportunity[]): RecoveryOpportunity[] {
        return opportunities.sort((a, b) => {
            // Sort by expected value (amount * probability)
            const aValue = a.amount * (a.probability / 100);
            const bValue = b.amount * (b.probability / 100);
            return bValue - aValue;
        }).slice(0, 5); // Top 5 opportunities
    }

    private prioritizeDenialRisks(risks: DenialRisk[]): DenialRisk[] {
        return risks.sort((a, b) => {
            const likelihoodOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
            return likelihoodOrder[a.likelihood] - likelihoodOrder[b.likelihood];
        }).slice(0, 5); // Top 5 risks
    }

    private calculateOverallConfidence(agentResults: Map<string, AgentAppealsResult>): number {
        let totalConfidence = 0;
        let validAgents = 0;

        for (const result of agentResults.values()) {
            if (result.confidence > 0) {
                totalConfidence += result.confidence;
                validAgents++;
            }
        }

        return validAgents > 0 ? totalConfidence / validAgents : 0;
    }

    private startQueueProcessor(): void {
        setInterval(() => {
            if (!this.isProcessingQueue && this.analysisQueue.length > 0) {
                this.processQueue();
            }
        }, 100); // Check every 100ms
    }

    private async processQueue(): Promise<void> {
        this.isProcessingQueue = true;

        while (this.analysisQueue.length > 0) {
            const request = this.analysisQueue.shift();
            if (request) {
                try {
                    await this.process(request);
                } catch (error) {
                    this.log('error', `Failed to process queued request`, error);
                }
            }
        }

        this.isProcessingQueue = false;
    }

    /**
     * Queue an appeals analysis request
     */
    public queueAnalysis(request: AppealsRecoveryRequest): void {
        this.analysisQueue.push(request);
        this.log('info', `Queued appeals analysis for claim ${request.claimId}`);
    }

    /**
     * Get status of all appeals agents
     */
    public getAgentStatuses(): Map<string, AgentStatus> {
        const statuses = new Map<string, AgentStatus>();

        for (const [id, agent] of this.appealsAgents) {
            statuses.set(id, agent.getStatus() as AgentStatus);
        }

        return statuses;
    }

    /**
     * Submit an appeal
     */
    public async submitAppeal(claimId: string, appealType: AppealType, documentation: string[]): Promise<any> {
        const request: AppealsRecoveryRequest = {
            claimId,
            providerId: '',
            payerId: '',
            serviceDate: new Date(),
            procedureCodes: [],
            diagnosisCodes: [],
            appealType,
            documentationProvided: documentation,
            analysisType: AppealsAnalysisType.APPEAL_SUBMISSION
        };

        return this.process(request);
    }

    /**
     * Analyze denial risk
     */
    public async analyzeDenialRisk(claimId: string, procedureCodes: string[], diagnosisCodes: string[]): Promise<any> {
        const request: AppealsRecoveryRequest = {
            claimId,
            providerId: '',
            payerId: '',
            serviceDate: new Date(),
            procedureCodes,
            diagnosisCodes,
            analysisType: AppealsAnalysisType.DENIAL_PREVENTION
        };

        return this.process(request);
    }

    /**
     * Track recovery progress
     */
    public async trackRecovery(claimId: string, recoveryAmount: number): Promise<any> {
        const request: AppealsRecoveryRequest = {
            claimId,
            providerId: '',
            payerId: '',
            serviceDate: new Date(),
            procedureCodes: [],
            diagnosisCodes: [],
            recoveryAmount,
            analysisType: AppealsAnalysisType.PAYMENT_RECOVERY
        };

        return this.process(request);
    }

    /**
     * Manage dispute
     */
    public async manageDispute(claimId: string, disputeDetails: any): Promise<any> {
        const request: AppealsRecoveryRequest = {
            claimId,
            providerId: '',
            payerId: '',
            serviceDate: new Date(),
            procedureCodes: [],
            diagnosisCodes: [],
            disputeDetails,
            analysisType: AppealsAnalysisType.DISPUTE_RESOLUTION
        };

        return this.process(request);
    }

    protected async onShutdown(): Promise<void> {
        // Shutdown all appeals agents
        for (const [id, agent] of this.appealsAgents) {
            try {
                await agent.shutdown();
                this.log('info', `Shutdown ${id} successfully`);
            } catch (error) {
                this.log('error', `Failed to shutdown ${id}`, error);
            }
        }
    }
}