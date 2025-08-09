/**
 * AppealAce - Appeals Management Agent
 * Manages and optimizes the appeals process for denied claims
 */

import { BaseAgent, AgentConfig, ProcessResult, createAgentConfig, AgentType, AgentCategory, MessageType, MessagePriority, SystemLayer } from '../../core/BaseAgent';
export interface AppealRequest {
    claimId: string;
    denialReason?: string;
    appealType?: string;
    documentationProvided?: string[];
    previousAppeals?: any[];
    urgency?: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface AppealResult {
    appealId: string;
    successProbability: number;
    recommendedStrategy: string;
    requiredDocuments: string[];
    estimatedTimeline: string;
    keyFindings: string[];
    recommendations: string[];
}

export class AppealAce extends BaseAgent {
    private appealStrategies: Map<string, any>;
    private successRates: Map<string, number>;

    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'appeal-ace',
            'AppealAce',
            // @ts-ignore - TODO: Fix missing import

            AgentType.DR_CLARA_AI, // Using existing type until appeals types are added
            // @ts-ignore - TODO: Fix missing import

            AgentCategory.FINANCIAL,
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.LAYER_2_INTELLIGENCE,
            [
                'Appeals strategy development',
                'Success probability assessment',
                'Documentation requirements analysis',
                'Appeal timeline optimization',
                'Historical appeals analysis'
            ],
            [],
            1
        );

        super(config);
        this.appealStrategies = new Map();
        this.successRates = new Map();
    }

    protected async onInitialize(): Promise<void> {
        // Initialize appeal strategies and success rate data
        this.loadAppealStrategies();
        this.loadHistoricalSuccessRates();

        this.log('info', 'AppealAce initialized with appeal strategies and success rate data');
    }

    protected async onProcess(request: AppealRequest): Promise<AppealResult> {
        this.log('info', `Processing appeal analysis for claim ${request.claimId}`);

        // Analyze denial reason
        const denialAnalysis = this.analyzeDenialReason(request.denialReason || '');

        // Determine best appeal strategy
        const strategy = this.determineAppealStrategy(denialAnalysis, request);

        // Calculate success probability
        const successProbability = this.calculateSuccessProbability(strategy, request);

        // Identify required documentation
        const requiredDocuments = this.identifyRequiredDocuments(strategy, denialAnalysis);

        // Estimate timeline
        const timeline = this.estimateAppealTimeline(strategy, request.urgency);

        return {
            appealId: `APPEAL-${request.claimId}-${Date.now()}`,
            successProbability,
            recommendedStrategy: strategy.name,
            requiredDocuments,
            estimatedTimeline: timeline,
            keyFindings: denialAnalysis.findings,
            recommendations: strategy.recommendations
        };
    }

    protected async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        const req = request as AppealRequest;

        if (!req.claimId) {
            return { isValid: false, error: 'Claim ID is required' };
        }

        return { isValid: true };
    }

    protected calculateConfidence(result: AppealResult): number {
        // Base confidence on success probability and data completeness
        return Math.min(95, result.successProbability + 10);
    }

    private loadAppealStrategies(): void {
        // Mock appeal strategies
        this.appealStrategies.set('medical_necessity', {
            name: 'Medical Necessity Appeal',
            requiredDocs: ['Clinical notes', 'Medical records', 'Physician letter'],
            timeline: '30-45 days',
            recommendations: [
                'Obtain detailed physician statement',
                'Include peer-reviewed studies',
                'Document treatment alternatives attempted'
            ]
        });

        this.appealStrategies.set('coding_error', {
            name: 'Coding Error Correction',
            requiredDocs: ['Original claim', 'Corrected codes', 'Supporting documentation'],
            timeline: '15-30 days',
            recommendations: [
                'Review coding guidelines',
                'Provide code crosswalk',
                'Include coder certification'
            ]
        });

        this.appealStrategies.set('authorization', {
            name: 'Authorization Appeal',
            requiredDocs: ['Authorization request', 'Clinical urgency documentation', 'Timeline evidence'],
            timeline: '20-35 days',
            recommendations: [
                'Document authorization attempts',
                'Show clinical urgency',
                'Include communication logs'
            ]
        });
    }

    private loadHistoricalSuccessRates(): void {
        // Mock historical success rates by denial type
        this.successRates.set('medical_necessity', 0.75);
        this.successRates.set('coding_error', 0.85);
        this.successRates.set('authorization', 0.70);
        this.successRates.set('timely_filing', 0.60);
        this.successRates.set('duplicate_claim', 0.90);
    }

    private analyzeDenialReason(denialReason: string): any {
        const findings: string[] = [];
        let denialType = 'general';

        // Simple keyword analysis
        const reasonLower = denialReason.toLowerCase();

        if (reasonLower.includes('medical necessity') || reasonLower.includes('not medically necessary')) {
            denialType = 'medical_necessity';
            findings.push('Denial based on medical necessity');
        } else if (reasonLower.includes('coding') || reasonLower.includes('incorrect code')) {
            denialType = 'coding_error';
            findings.push('Denial due to coding issues');
        } else if (reasonLower.includes('authorization') || reasonLower.includes('prior auth')) {
            denialType = 'authorization';
            findings.push('Denial due to authorization issues');
        } else if (reasonLower.includes('timely filing')) {
            denialType = 'timely_filing';
            findings.push('Denial due to timely filing');
        } else if (reasonLower.includes('duplicate')) {
            denialType = 'duplicate_claim';
            findings.push('Denial due to duplicate claim submission');
        }

        return {
            denialType,
            findings,
            severity: this.assessDenialSeverity(denialType)
        };
    }

    private assessDenialSeverity(denialType: string): 'HIGH' | 'MEDIUM' | 'LOW' {
        const severityMap: Record<string, 'HIGH' | 'MEDIUM' | 'LOW'> = {
            'medical_necessity': 'HIGH',
            'timely_filing': 'HIGH',
            'authorization': 'MEDIUM',
            'coding_error': 'LOW',
            'duplicate_claim': 'LOW'
        };

        return severityMap[denialType] || 'MEDIUM';
    }

    private determineAppealStrategy(denialAnalysis: any, request: AppealRequest): any {
        const strategy = this.appealStrategies.get(denialAnalysis.denialType) ||
            this.appealStrategies.get('medical_necessity'); // Default strategy

        // Customize strategy based on request specifics
        if (request.previousAppeals && request.previousAppeals.length > 0) {
            strategy.recommendations.push('Reference previous appeal attempts');
            strategy.recommendations.push('Address previous rejection reasons');
        }

        if (request.urgency === 'HIGH') {
            strategy.recommendations.unshift('Request expedited review');
        }

        return strategy;
    }

    private calculateSuccessProbability(strategy: any, request: AppealRequest): number {
        let baseProbability = this.successRates.get(strategy.name.toLowerCase().replace(' appeal', '').replace(' ', '_')) || 0.65;

        // Adjust based on documentation completeness
        if (request.documentationProvided && request.documentationProvided.length > 3) {
            baseProbability += 0.1;
        }

        // Adjust based on previous appeals
        if (request.previousAppeals && request.previousAppeals.length > 0) {
            baseProbability -= 0.05 * request.previousAppeals.length;
        }

        // Ensure probability stays within bounds
        return Math.max(0.1, Math.min(0.95, baseProbability)) * 100;
    }

    private identifyRequiredDocuments(strategy: any, denialAnalysis: any): string[] {
        const baseDocuments = strategy.requiredDocs || [];
        const additionalDocs: string[] = [];

        // Add specific documents based on denial type
        switch (denialAnalysis.denialType) {
            case 'medical_necessity':
                additionalDocs.push('Patient medical history', 'Treatment plan', 'Outcome data');
                break;
            case 'coding_error':
                additionalDocs.push('Coding audit report', 'Procedure notes');
                break;
            case 'authorization':
                additionalDocs.push('Authorization timeline', 'Urgency documentation');
                break;
        }

        return [...new Set([...baseDocuments, ...additionalDocs])];
    }

    private estimateAppealTimeline(strategy: any, urgency?: string): string {
        let baseTimeline = strategy.timeline || '30-45 days';

        if (urgency === 'HIGH') {
            return 'Expedited: 7-14 days';
        } else if (urgency === 'LOW') {
            return 'Standard: 45-60 days';
        }

        return baseTimeline;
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