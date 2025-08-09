/**
 * RecoveryRex - Payment Recovery Agent
 * Specializes in recovering denied or underpaid claims
 */

import { BaseAgent, AgentConfig, ProcessResult, createAgentConfig, AgentType, AgentCategory, MessageType, MessagePriority, SystemLayer } from '../../core/BaseAgent';
export interface RecoveryRequest {
    claimId: string;
    originalAmount: number;
    paidAmount: number;
    deniedAmount: number;
    denialDate?: Date;
    payerId: string;
    providerId: string;
    recoveryAttempts?: number;
    lastAttemptDate?: Date;
}

export interface RecoveryResult {
    recoveryId: string;
    recoverableAmount: number;
    recoveryProbability: number;
    recommendedStrategy: RecoveryStrategy;
    timeline: string;
    requiredActions: RecoveryAction[];
    costBenefitAnalysis: CostBenefitAnalysis;
    keyFindings: string[];
    recommendations: string[];
}

interface RecoveryStrategy {
    name: string;
    approach: string;
    successRate: number;
    estimatedDuration: string;
    steps: string[];
}

interface RecoveryAction {
    action: string;
    priority: 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW';
    deadline: string;
    responsibleParty: string;
    expectedOutcome: string;
}

interface CostBenefitAnalysis {
    estimatedRecovery: number;
    estimatedCost: number;
    netBenefit: number;
    roi: number;
    breakEvenPoint: string;
}

export class RecoveryRex extends BaseAgent {
    private recoveryStrategies: Map<string, RecoveryStrategy>;
    private historicalRecoveryRates: Map<string, number>;

    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'recovery-rex',
            'RecoveryRex',
            // @ts-ignore - TODO: Fix missing import

            AgentType.DR_CLARA_AI, // Using existing type until appeals types are added
            // @ts-ignore - TODO: Fix missing import

            AgentCategory.FINANCIAL,
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.LAYER_2_INTELLIGENCE,
            [
                'Payment recovery optimization',
                'Recovery strategy development',
                'Cost-benefit analysis',
                'Recovery timeline estimation',
                'Historical recovery pattern analysis'
            ],
            [],
            1
        );

        super(config);
        this.recoveryStrategies = new Map();
        this.historicalRecoveryRates = new Map();
    }

    protected async onInitialize(): Promise<void> {
        // Initialize recovery strategies and historical data
        this.loadRecoveryStrategies();
        this.loadHistoricalRecoveryRates();

        this.log('info', 'RecoveryRex initialized with recovery strategies and historical data');
    }

    protected async onProcess(request: RecoveryRequest): Promise<RecoveryResult> {
        this.log('info', `Processing recovery analysis for claim ${request.claimId}`);

        // Calculate recoverable amount
        const recoverableAmount = this.calculateRecoverableAmount(request);

        // Determine best recovery strategy
        const strategy = this.determineRecoveryStrategy(request, recoverableAmount);

        // Calculate recovery probability
        const recoveryProbability = this.calculateRecoveryProbability(request, strategy);

        // Generate required actions
        const requiredActions = this.generateRequiredActions(request, strategy);

        // Perform cost-benefit analysis
        const costBenefitAnalysis = this.performCostBenefitAnalysis(
            recoverableAmount,
            recoveryProbability,
            strategy
        );

        // Estimate timeline
        const timeline = this.estimateRecoveryTimeline(request, strategy);

        // Compile key findings
        const keyFindings = this.compileKeyFindings(request, recoverableAmount, recoveryProbability);

        return {
            recoveryId: `REC-${request.claimId}-${Date.now()}`,
            recoverableAmount,
            recoveryProbability,
            recommendedStrategy: strategy,
            timeline,
            requiredActions,
            costBenefitAnalysis,
            keyFindings,
            recommendations: this.generateRecommendations(costBenefitAnalysis, strategy)
        };
    }

    protected async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        const req = request as RecoveryRequest;

        if (!req.claimId) {
            return { isValid: false, error: 'Claim ID is required' };
        }

        if (req.originalAmount <= 0) {
            return { isValid: false, error: 'Original amount must be positive' };
        }

        return { isValid: true };
    }

    protected calculateConfidence(result: RecoveryResult): number {
        // Base confidence on recovery probability and data completeness
        return Math.min(95, result.recoveryProbability + 15);
    }

    private loadRecoveryStrategies(): void {
        // Define recovery strategies
        this.recoveryStrategies.set('standard_appeal', {
            name: 'Standard Appeal Process',
            approach: 'Follow standard payer appeal procedures',
            successRate: 0.65,
            estimatedDuration: '30-45 days',
            steps: [
                'Submit formal appeal letter',
                'Include supporting documentation',
                'Follow up at regular intervals',
                'Escalate if necessary'
            ]
        });

        this.recoveryStrategies.set('expedited_review', {
            name: 'Expedited Review Request',
            approach: 'Request urgent review due to financial impact',
            successRate: 0.75,
            estimatedDuration: '15-20 days',
            steps: [
                'Document financial hardship',
                'Request expedited processing',
                'Provide all documentation upfront',
                'Daily follow-up'
            ]
        });

        this.recoveryStrategies.set('peer_to_peer', {
            name: 'Peer-to-Peer Review',
            approach: 'Physician-to-physician discussion',
            successRate: 0.80,
            estimatedDuration: '10-15 days',
            steps: [
                'Schedule peer review',
                'Prepare clinical documentation',
                'Conduct review call',
                'Document outcome'
            ]
        });

        this.recoveryStrategies.set('external_review', {
            name: 'External Review Process',
            approach: 'Independent third-party review',
            successRate: 0.70,
            estimatedDuration: '45-60 days',
            steps: [
                'Exhaust internal appeals',
                'File external review request',
                'Submit comprehensive documentation',
                'Await independent decision'
            ]
        });
    }

    private loadHistoricalRecoveryRates(): void {
        // Mock historical recovery rates by payer
        this.historicalRecoveryRates.set('medicare', 0.72);
        this.historicalRecoveryRates.set('medicaid', 0.68);
        this.historicalRecoveryRates.set('bcbs', 0.75);
        this.historicalRecoveryRates.set('united', 0.70);
        this.historicalRecoveryRates.set('aetna', 0.73);
        this.historicalRecoveryRates.set('default', 0.70);
    }

    private calculateRecoverableAmount(request: RecoveryRequest): number {
        const totalDenied = request.deniedAmount || (request.originalAmount - request.paidAmount);

        // Apply recovery factors
        let recoverablePercentage = 1.0;

        // Reduce recoverable amount based on age of denial
        if (request.denialDate) {
            const daysSinceDenial = this.calculateDaysSince(request.denialDate);
            if (daysSinceDenial > 180) {
                recoverablePercentage *= 0.7;
            } else if (daysSinceDenial > 90) {
                recoverablePercentage *= 0.85;
            }
        }

        // Reduce based on number of previous attempts
        if (request.recoveryAttempts && request.recoveryAttempts > 0) {
            recoverablePercentage *= Math.max(0.5, 1 - (request.recoveryAttempts * 0.15));
        }

        return totalDenied * recoverablePercentage;
    }

    private calculateDaysSince(date: Date): number {
        const today = new Date();
        const diffTime = Math.abs(today.getTime() - date.getTime());
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    private determineRecoveryStrategy(request: RecoveryRequest, recoverableAmount: number): RecoveryStrategy {
        // Select strategy based on amount and circumstances
        if (recoverableAmount > 50000) {
            return this.recoveryStrategies.get('peer_to_peer')!;
        }

        if (request.recoveryAttempts && request.recoveryAttempts >= 2) {
            return this.recoveryStrategies.get('external_review')!;
        }

        if (recoverableAmount > 10000) {
            return this.recoveryStrategies.get('expedited_review')!;
        }

        return this.recoveryStrategies.get('standard_appeal')!;
    }

    private calculateRecoveryProbability(request: RecoveryRequest, strategy: RecoveryStrategy): number {
        // Start with strategy base success rate
        let probability = strategy.successRate;

        // Adjust based on payer historical rates
        const payerRate = this.historicalRecoveryRates.get(request.payerId.toLowerCase()) ||
            this.historicalRecoveryRates.get('default')!;
        probability = (probability + payerRate) / 2;

        // Adjust based on previous attempts
        if (request.recoveryAttempts) {
            probability *= Math.max(0.3, 1 - (request.recoveryAttempts * 0.2));
        }

        // Adjust based on time since denial
        if (request.denialDate) {
            const daysSinceDenial = this.calculateDaysSince(request.denialDate);
            if (daysSinceDenial > 120) {
                probability *= 0.8;
            }
        }

        return Math.max(0.1, Math.min(0.95, probability)) * 100;
    }

    private generateRequiredActions(request: RecoveryRequest, strategy: RecoveryStrategy): RecoveryAction[] {
        const actions: RecoveryAction[] = [];

        // Add strategy-specific actions
        strategy.steps.forEach((step, index) => {
            actions.push({
                action: step,
                priority: index === 0 ? 'URGENT' : index < 2 ? 'HIGH' : 'MEDIUM',
                deadline: `Day ${(index + 1) * 5}`,
                responsibleParty: index === 2 && strategy.name.includes('Peer') ? 'Physician' : 'Billing Team',
                expectedOutcome: 'Progress toward recovery'
            });
        });

        // Add general recovery actions
        if (!request.recoveryAttempts || request.recoveryAttempts === 0) {
            actions.unshift({
                action: 'Gather all original claim documentation',
                priority: 'URGENT',
                deadline: 'Immediate',
                responsibleParty: 'Billing Team',
                expectedOutcome: 'Complete documentation package'
            });
        }

        return actions;
    }

    private performCostBenefitAnalysis(
        recoverableAmount: number,
        recoveryProbability: number,
        strategy: RecoveryStrategy
    ): CostBenefitAnalysis {
        // Estimate costs based on strategy
        const hourlyRate = 50; // $50/hour for staff time
        const hoursRequired = this.estimateHoursRequired(strategy);
        const estimatedCost = hourlyRate * hoursRequired;

        // Calculate expected recovery
        const expectedRecovery = recoverableAmount * (recoveryProbability / 100);

        // Calculate net benefit and ROI
        const netBenefit = expectedRecovery - estimatedCost;
        const roi = estimatedCost > 0 ? (netBenefit / estimatedCost) * 100 : 0;

        // Determine break-even point
        const breakEvenProbability = estimatedCost / recoverableAmount;
        const breakEvenPoint = `${(breakEvenProbability * 100).toFixed(1)}% success rate`;

        return {
            estimatedRecovery: expectedRecovery,
            estimatedCost,
            netBenefit,
            roi,
            breakEvenPoint
        };
    }

    private estimateHoursRequired(strategy: RecoveryStrategy): number {
        const baseHours: Record<string, number> = {
            'Standard Appeal Process': 8,
            'Expedited Review Request': 12,
            'Peer-to-Peer Review': 6,
            'External Review Process': 20
        };

        return baseHours[strategy.name] || 10;
    }

    private estimateRecoveryTimeline(request: RecoveryRequest, strategy: RecoveryStrategy): string {
        let timeline = strategy.estimatedDuration;

        // Adjust for payer-specific timelines
        if (request.payerId.toLowerCase() === 'medicare') {
            timeline = timeline.replace(/(\d+)-(\d+)/, (match, min, max) =>
                `${parseInt(min) - 5}-${parseInt(max) - 5}`
            );
        }

        // Add buffer for multiple attempts
        if (request.recoveryAttempts && request.recoveryAttempts > 0) {
            timeline += ' (additional time due to previous attempts)';
        }

        return timeline;
    }

    private compileKeyFindings(
        request: RecoveryRequest,
        recoverableAmount: number,
        recoveryProbability: number
    ): string[] {
        const findings: string[] = [];

        findings.push(`Recoverable amount: $${recoverableAmount.toFixed(2)}`);
        findings.push(`Recovery probability: ${recoveryProbability.toFixed(1)}%`);

        if (request.recoveryAttempts && request.recoveryAttempts > 0) {
            findings.push(`Previous recovery attempts: ${request.recoveryAttempts}`);
        }

        if (request.denialDate) {
            const daysSince = this.calculateDaysSince(request.denialDate);
            findings.push(`Days since denial: ${daysSince}`);
        }

        const denialPercentage = ((request.deniedAmount || 0) / request.originalAmount) * 100;
        findings.push(`Denial percentage: ${denialPercentage.toFixed(1)}%`);

        return findings;
    }

    private generateRecommendations(
        costBenefit: CostBenefitAnalysis,
        strategy: RecoveryStrategy
    ): string[] {
        const recommendations: string[] = [];

        // ROI-based recommendations
        if (costBenefit.roi > 200) {
            recommendations.push('Strongly recommend pursuing recovery - excellent ROI');
        } else if (costBenefit.roi > 100) {
            recommendations.push('Recovery effort justified - positive ROI expected');
        } else if (costBenefit.roi > 50) {
            recommendations.push('Consider recovery if resources available');
        } else {
            recommendations.push('Evaluate if recovery effort is worth the investment');
        }

        // Strategy-specific recommendations
        if (strategy.name.includes('Peer')) {
            recommendations.push('Ensure physician availability for peer-to-peer review');
        }

        if (strategy.name.includes('External')) {
            recommendations.push('Prepare comprehensive documentation package');
        }

        // General best practices
        recommendations.push('Track all recovery efforts for future analysis');
        recommendations.push('Consider bundling similar denials for efficiency');

        return recommendations;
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