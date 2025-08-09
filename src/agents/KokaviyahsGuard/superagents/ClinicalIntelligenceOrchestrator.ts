// @ts-nocheck
/**
 * Clinical Intelligence Orchestrator
 * Manages and coordinates all 9 ClaimIQ clinical intelligence agents
 */

import {
    AgentType,
    AgentCategory,
    SystemLayer,
    AgentStatus,
    MessageType,
    MessagePriority
} from '../core/MasterOrchestrator';

// Import all clinical agents from the index file
import {
    DrClaraAI,
    DiagnosisPro,
    ProcedureHawk,
    PharmaGuide,
    LabSentinel,
    SurgeryScout,
    EmergencyEye,
    RadiologyRex,
    TherapyTracker
} from '../agents/clinical';


import { BaseAgent, createAgentConfig, AgentType, AgentCategory, AgentConfig, ProcessResult } from '../core/BaseAgent';
export interface ClinicalAnalysisRequest {
    claimId: string;
    patientId: string;
    providerId: string;
    serviceDate: Date;
    diagnosisCodes: string[];
    procedureCodes: string[];
    medications?: string[];
    labOrders?: string[];
    imagingOrders?: string[];
    clinicalDocumentation?: any;
    analysisType: ClinicalAnalysisType;
}

export enum ClinicalAnalysisType {
    MEDICAL_NECESSITY = 'MEDICAL_NECESSITY',
    DIAGNOSIS_VALIDATION = 'DIAGNOSIS_VALIDATION',
    PROCEDURE_AUDIT = 'PROCEDURE_AUDIT',
    MEDICATION_REVIEW = 'MEDICATION_REVIEW',
    LAB_APPROPRIATENESS = 'LAB_APPROPRIATENESS',
    SURGICAL_REVIEW = 'SURGICAL_REVIEW',
    EMERGENCY_VALIDATION = 'EMERGENCY_VALIDATION',
    IMAGING_NECESSITY = 'IMAGING_NECESSITY',
    THERAPY_VALIDATION = 'THERAPY_VALIDATION',
    COMPREHENSIVE = 'COMPREHENSIVE'
}

export interface ClinicalAnalysisResult {
    claimId: string;
    overallAssessment: ClinicalAssessment;
    agentResults: Map<string, AgentAnalysisResult>;
    recommendations: ClinicalRecommendation[];
    riskFactors: RiskFactor[];
    complianceIssues: ComplianceIssue[];
    optimizationOpportunities: OptimizationOpportunity[];
    confidence: number;
    processingTime: number;
}

interface ClinicalAssessment {
    isValid: boolean;
    score: number;
    summary: string;
    keyFindings: string[];
}

interface AgentAnalysisResult {
    agentId: string;
    agentName: string;
    findings: any;
    confidence: number;
    recommendations: string[];
}

interface ClinicalRecommendation {
    type: 'APPROVAL' | 'DENIAL' | 'REVIEW' | 'DOCUMENTATION';
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    description: string;
    actionItems: string[];
}

interface RiskFactor {
    category: string;
    severity: 'HIGH' | 'MEDIUM' | 'LOW';
    description: string;
    mitigationStrategy: string;
}

interface ComplianceIssue {
    regulation: string;
    issue: string;
    severity: 'CRITICAL' | 'MAJOR' | 'MINOR';
    remediation: string;
}

interface OptimizationOpportunity {
    type: string;
    potentialSavings: number;
    description: string;
    implementation: string;
}

// New interfaces for Social Determinants of Health
interface PatientDemographics {
    age: number;
    gender: string;
    race?: string;
    ethnicity?: string;
    primaryLanguage?: string;
    incomeLevel?: string;
    educationLevel?: string;
    employmentStatus?: string;
    insuranceType?: string;
    socialSupport?: string;
}

interface SDOHFactor {
    category: string;
    factor: string;
    value: string;
    impact: string;
    riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
}

interface SDOHIntervention {
    type: string;
    description: string;
    resources: string[];
    priority: 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW';
    expectedOutcome: string;
}

interface CareDeliveryImpact {
    accessBarriers: string[];
    complianceRisk: number;
    outcomeRisk: number;
    costImpact: number;
    qualityImpact: string;
}

interface SDOHRiskAssessment {
    overallRisk: 'HIGH' | 'MEDIUM' | 'LOW';
    primaryConcerns: string[];
    mitigationPriority: 'URGENT' | 'STANDARD';
}

interface SocialDeterminantsAnalysis {
    patientId: string;
    sdohFactors: SDOHFactor[];
    healthEquityScore: number;
    interventions: SDOHIntervention[];
    careImpact: CareDeliveryImpact;
    riskAssessment: SDOHRiskAssessment;
    recommendations: string[];
    confidence: number;
}

// Interface to expose agent info without accessing protected properties
interface ClinicalAgent extends BaseAgent {
    getConfig(): AgentConfig;
    getStatus(): string;
}

export class ClinicalIntelligenceOrchestrator extends BaseAgent {
    private clinicalAgents: Map<string, ClinicalAgent>;
    private analysisQueue: ClinicalAnalysisRequest[] = [];
    private isProcessingQueue: boolean = false;

    constructor() {
        const config: AgentConfig = {
            id: 'clinical-intelligence-orchestrator',
            name: 'Clinical Intelligence Orchestrator',
            type: AgentType.DR_CLARA_AI, // Primary type
            category: AgentCategory.CLINICAL,
            layer: SystemLayer.SUPERAGENT_LAYER,
            capabilities: [
                'Medical necessity validation',
                'Clinical documentation analysis',
                'Diagnosis and procedure code optimization',
                'Drug interaction checking',
                'Lab and imaging appropriateness',
                'Clinical pathway adherence',
                'Comprehensive clinical review'
            ],
            dependencies: [
                'dr-clara-ai',
                'diagnosis-pro',
                'procedure-hawk',
                'pharma-guide',
                'lab-sentinel',
                'surgery-scout',
                'emergency-eye',
                'radiology-rex',
                'therapy-tracker'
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
        this.clinicalAgents = new Map();
    }

    protected async onInitialize(): Promise<void> {
        this.log('info', 'Initializing Clinical Intelligence Orchestrator...');

        // Initialize all clinical agents
        const agents = [
            { id: 'dr-clara-ai', agent: new DrClaraAI() as ClinicalAgent },
            { id: 'diagnosis-pro', agent: new DiagnosisPro() as ClinicalAgent },
            { id: 'procedure-hawk', agent: new ProcedureHawk() as ClinicalAgent },
            { id: 'pharma-guide', agent: new PharmaGuide() as ClinicalAgent },
            { id: 'lab-sentinel', agent: new LabSentinel() as ClinicalAgent },
            { id: 'surgery-scout', agent: new SurgeryScout() as ClinicalAgent },
            { id: 'emergency-eye', agent: new EmergencyEye() as ClinicalAgent },
            { id: 'radiology-rex', agent: new RadiologyRex() as ClinicalAgent },
            { id: 'therapy-tracker', agent: new TherapyTracker() as ClinicalAgent }
        ];

        // Initialize each agent
        for (const { id, agent } of agents) {
            try {
                await agent.initialize();
                this.clinicalAgents.set(id, agent);
                this.log('info', `Initialized ${id} successfully`);
            } catch (error) {
                this.log('error', `Failed to initialize ${id}`, error);
                throw error;
            }
        }

        // Start queue processor
        this.startQueueProcessor();

        this.log('info', 'Clinical Intelligence Orchestrator initialized with all agents');
    }

    protected async onProcess(request: ClinicalAnalysisRequest): Promise<ClinicalAnalysisResult> {
        const startTime = Date.now();

        this.log('info', `Processing clinical analysis for claim ${request.claimId}`);

        // Determine which agents to use based on analysis type
        const agentsToUse = this.selectAgentsForAnalysis(request.analysisType);

        // Run parallel analysis with selected agents
        const agentResults = new Map<string, AgentAnalysisResult>();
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
            overallAssessment: aggregatedResult.assessment,
            agentResults,
            recommendations: aggregatedResult.recommendations,
            riskFactors: aggregatedResult.riskFactors,
            complianceIssues: aggregatedResult.complianceIssues,
            optimizationOpportunities: aggregatedResult.opportunities,
            confidence,
            processingTime
        };
    }

    protected async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        if (!request.claimId || !request.patientId || !request.providerId) {
            return { isValid: false, error: 'Missing required identifiers' };
        }

        if (!request.diagnosisCodes || request.diagnosisCodes.length === 0) {
            return { isValid: false, error: 'No diagnosis codes provided' };
        }

        if (!request.procedureCodes || request.procedureCodes.length === 0) {
            return { isValid: false, error: 'No procedure codes provided' };
        }

        return { isValid: true };
    }

    protected calculateConfidence(result: ClinicalAnalysisResult): number {
        return result.confidence;
    }

    private selectAgentsForAnalysis(analysisType: ClinicalAnalysisType): Map<string, ClinicalAgent> {
        const selectedAgents = new Map<string, ClinicalAgent>();

        switch (analysisType) {
            case ClinicalAnalysisType.COMPREHENSIVE:
                // Use all agents for comprehensive analysis
                return this.clinicalAgents;

            case ClinicalAnalysisType.MEDICAL_NECESSITY:
                selectedAgents.set('dr-clara-ai', this.clinicalAgents.get('dr-clara-ai')!);
                selectedAgents.set('diagnosis-pro', this.clinicalAgents.get('diagnosis-pro')!);
                selectedAgents.set('procedure-hawk', this.clinicalAgents.get('procedure-hawk')!);
                break;

            case ClinicalAnalysisType.DIAGNOSIS_VALIDATION:
                selectedAgents.set('diagnosis-pro', this.clinicalAgents.get('diagnosis-pro')!);
                selectedAgents.set('dr-clara-ai', this.clinicalAgents.get('dr-clara-ai')!);
                break;

            case ClinicalAnalysisType.PROCEDURE_AUDIT:
                selectedAgents.set('procedure-hawk', this.clinicalAgents.get('procedure-hawk')!);
                selectedAgents.set('surgery-scout', this.clinicalAgents.get('surgery-scout')!);
                break;

            case ClinicalAnalysisType.MEDICATION_REVIEW:
                selectedAgents.set('pharma-guide', this.clinicalAgents.get('pharma-guide')!);
                break;

            case ClinicalAnalysisType.LAB_APPROPRIATENESS:
                selectedAgents.set('lab-sentinel', this.clinicalAgents.get('lab-sentinel')!);
                break;

            case ClinicalAnalysisType.SURGICAL_REVIEW:
                selectedAgents.set('surgery-scout', this.clinicalAgents.get('surgery-scout')!);
                selectedAgents.set('procedure-hawk', this.clinicalAgents.get('procedure-hawk')!);
                break;

            case ClinicalAnalysisType.EMERGENCY_VALIDATION:
                selectedAgents.set('emergency-eye', this.clinicalAgents.get('emergency-eye')!);
                break;

            case ClinicalAnalysisType.IMAGING_NECESSITY:
                selectedAgents.set('radiology-rex', this.clinicalAgents.get('radiology-rex')!);
                break;

            case ClinicalAnalysisType.THERAPY_VALIDATION:
                selectedAgents.set('therapy-tracker', this.clinicalAgents.get('therapy-tracker')!);
                break;
        }

        return selectedAgents;
    }

    private async runAgentAnalysis(
        agentId: string,
        agent: ClinicalAgent,
        request: ClinicalAnalysisRequest
    ): Promise<AgentAnalysisResult> {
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
        // Extract recommendations from agent findings
        if (findings.recommendations && Array.isArray(findings.recommendations)) {
            return findings.recommendations;
        }
        return [];
    }

    private aggregateAgentResults(
        request: ClinicalAnalysisRequest,
        agentResults: Map<string, AgentAnalysisResult>
    ): {
        assessment: ClinicalAssessment;
        recommendations: ClinicalRecommendation[];
        riskFactors: RiskFactor[];
        complianceIssues: ComplianceIssue[];
        opportunities: OptimizationOpportunity[];
    } {
        // Aggregate findings from all agents
        let totalScore = 0;
        let validAgents = 0;
        const keyFindings: string[] = [];
        const recommendations: ClinicalRecommendation[] = [];
        const riskFactors: RiskFactor[] = [];
        const complianceIssues: ComplianceIssue[] = [];
        const opportunities: OptimizationOpportunity[] = [];

        for (const [agentId, result] of agentResults) {
            if (result.confidence > 0) {
                totalScore += result.findings.score || 0;
                validAgents++;

                // Collect key findings
                if (result.findings.keyFindings) {
                    keyFindings.push(...result.findings.keyFindings);
                }

                // Collect recommendations
                if (result.findings.recommendation) {
                    recommendations.push(this.createRecommendation(result.findings.recommendation));
                }

                // Collect risk factors
                if (result.findings.risks) {
                    riskFactors.push(...this.createRiskFactors(result.findings.risks));
                }

                // Collect compliance issues
                if (result.findings.compliance) {
                    complianceIssues.push(...this.createComplianceIssues(result.findings.compliance));
                }

                // Collect optimization opportunities
                if (result.findings.optimizations) {
                    opportunities.push(...this.createOptimizations(result.findings.optimizations));
                }
            }
        }

        const avgScore = validAgents > 0 ? totalScore / validAgents : 0;
        const isValid = avgScore >= 70; // 70% threshold for validity

        return {
            assessment: {
                isValid,
                score: avgScore,
                summary: this.generateSummary(isValid, avgScore, keyFindings),
                keyFindings: keyFindings.slice(0, 5) // Top 5 findings
            },
            recommendations: this.prioritizeRecommendations(recommendations),
            riskFactors: this.prioritizeRiskFactors(riskFactors),
            complianceIssues: this.prioritizeComplianceIssues(complianceIssues),
            opportunities: this.prioritizeOpportunities(opportunities)
        };
    }

    private generateSummary(isValid: boolean, score: number, findings: string[]): string {
        if (isValid) {
            return `Clinical review completed with ${score.toFixed(1)}% confidence. The claim meets medical necessity criteria. Key findings: ${findings.slice(0, 3).join('; ')}.`;
        } else {
            return `Clinical review identified concerns with ${(100 - score).toFixed(1)}% confidence. Further review recommended. Issues: ${findings.slice(0, 3).join('; ')}.`;
        }
    }

    private createRecommendation(rec: any): ClinicalRecommendation {
        return {
            type: rec.type || 'REVIEW',
            priority: rec.priority || 'MEDIUM',
            description: rec.description || '',
            actionItems: rec.actions || []
        };
    }

    private createRiskFactors(risks: any[]): RiskFactor[] {
        return risks.map(risk => ({
            category: risk.category || 'Clinical',
            severity: risk.severity || 'MEDIUM',
            description: risk.description || '',
            mitigationStrategy: risk.mitigation || ''
        }));
    }

    private createComplianceIssues(issues: any[]): ComplianceIssue[] {
        return issues.map(issue => ({
            regulation: issue.regulation || 'General',
            issue: issue.description || '',
            severity: issue.severity || 'MINOR',
            remediation: issue.remediation || ''
        }));
    }

    private createOptimizations(opts: any[]): OptimizationOpportunity[] {
        return opts.map(opt => ({
            type: opt.type || 'Cost',
            potentialSavings: opt.savings || 0,
            description: opt.description || '',
            implementation: opt.implementation || ''
        }));
    }

    private prioritizeRecommendations(recs: ClinicalRecommendation[]): ClinicalRecommendation[] {
        return recs.sort((a, b) => {
            const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        }).slice(0, 5); // Top 5 recommendations
    }

    private prioritizeRiskFactors(risks: RiskFactor[]): RiskFactor[] {
        return risks.sort((a, b) => {
            const severityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
            return severityOrder[a.severity] - severityOrder[b.severity];
        }).slice(0, 5);
    }

    private prioritizeComplianceIssues(issues: ComplianceIssue[]): ComplianceIssue[] {
        return issues.sort((a, b) => {
            const severityOrder = { CRITICAL: 0, MAJOR: 1, MINOR: 2 };
            return severityOrder[a.severity] - severityOrder[b.severity];
        }).slice(0, 5);
    }

    private prioritizeOpportunities(opps: OptimizationOpportunity[]): OptimizationOpportunity[] {
        return opps.sort((a, b) => b.potentialSavings - a.potentialSavings).slice(0, 5);
    }

    private calculateOverallConfidence(agentResults: Map<string, AgentAnalysisResult>): number {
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
     * Queue a clinical analysis request
     */
    public queueAnalysis(request: ClinicalAnalysisRequest): void {
        this.analysisQueue.push(request);
        this.log('info', `Queued analysis for claim ${request.claimId}`);
    }

    /**
     * Get status of all clinical agents
     */
    public getAgentStatuses(): Map<string, AgentStatus> {
        const statuses = new Map<string, AgentStatus>();

        for (const [id, agent] of this.clinicalAgents) {
            statuses.set(id, agent.getStatus() as AgentStatus);
        }

        return statuses;
    }

    /**
     * Analyze Social Determinants of Health (SDOH)
     * Evaluates how social factors impact patient health outcomes and claim validity
     */
    public async analyzeSocialDeterminants(data: {
        patientId: string;
        demographics: PatientDemographics;
        zipCode: string;
        claimHistory?: any[];
        clinicalData?: any;
    }): Promise<SocialDeterminantsAnalysis> {
        this.log('info', `Analyzing social determinants for patient ${data.patientId}`);

        // Use Dr. Clara AI for comprehensive analysis
        const drClaraAI = this.clinicalAgents.get('dr-clara-ai');
        if (!drClaraAI) {
            throw new Error('Dr. Clara AI agent not available');
        }

        // Prepare SDOH analysis request
        const sdohRequest = {
            patientId: data.patientId,
            analysisType: 'SOCIAL_DETERMINANTS',
            demographics: data.demographics,
            location: {
                zipCode: data.zipCode,
                urbanRural: this.classifyUrbanRural(data.zipCode)
            },
            historicalData: data.claimHistory || [],
            clinicalContext: data.clinicalData
        };

        // Run SDOH analysis
        const analysisResult = await drClaraAI.process(sdohRequest);

        // Extract SDOH factors
        const sdohFactors = this.extractSDOHFactors(data, analysisResult.data);

        // Calculate health equity score
        const healthEquityScore = this.calculateHealthEquityScore(sdohFactors);

        // Generate intervention recommendations
        const interventions = this.generateSDOHInterventions(sdohFactors);

        // Assess impact on care delivery
        const careImpact = this.assessCareDeliveryImpact(sdohFactors);

        return {
            patientId: data.patientId,
            sdohFactors,
            healthEquityScore,
            interventions,
            careImpact,
            riskAssessment: this.assessSDOHRisk(sdohFactors),
            recommendations: this.generateSDOHRecommendations(sdohFactors, interventions),
            confidence: analysisResult.confidence || 85
        };
    }

    /**
     * Extract SDOH factors from analysis
     */
    private extractSDOHFactors(data: any, analysisData: any): SDOHFactor[] {
        const factors: SDOHFactor[] = [];

        // Economic Stability
        factors.push({
            category: 'Economic Stability',
            factor: 'Income Level',
            value: data.demographics.incomeLevel || 'Unknown',
            impact: this.assessIncomeImpact(data.demographics.incomeLevel),
            riskLevel: this.calculateEconomicRisk(data.demographics)
        });

        // Education Access
        factors.push({
            category: 'Education',
            factor: 'Health Literacy',
            value: data.demographics.educationLevel || 'Unknown',
            impact: this.assessEducationImpact(data.demographics.educationLevel),
            riskLevel: this.calculateEducationRisk(data.demographics)
        });

        // Healthcare Access
        factors.push({
            category: 'Healthcare Access',
            factor: 'Transportation',
            value: this.assessTransportationAccess(data.zipCode),
            impact: 'Affects ability to attend appointments',
            riskLevel: this.calculateTransportationRisk(data.zipCode)
        });

        // Neighborhood Environment
        factors.push({
            category: 'Neighborhood',
            factor: 'Safety & Environment',
            value: this.assessNeighborhoodQuality(data.zipCode),
            impact: 'Influences health behaviors and stress levels',
            riskLevel: this.calculateEnvironmentRisk(data.zipCode)
        });

        // Social Context
        factors.push({
            category: 'Social Context',
            factor: 'Support System',
            value: data.demographics.socialSupport || 'Unknown',
            impact: 'Affects treatment adherence and outcomes',
            riskLevel: this.calculateSocialRisk(data.demographics)
        });

        // Food Security
        factors.push({
            category: 'Food Security',
            factor: 'Nutrition Access',
            value: this.assessFoodSecurity(data.zipCode),
            impact: 'Impacts chronic disease management',
            riskLevel: this.calculateFoodSecurityRisk(data.zipCode)
        });

        return factors;
    }

    /**
     * Calculate health equity score
     */
    private calculateHealthEquityScore(factors: SDOHFactor[]): number {
        let totalScore = 0;
        let weightSum = 0;

        const weights = {
            'Economic Stability': 0.25,
            'Education': 0.15,
            'Healthcare Access': 0.25,
            'Neighborhood': 0.15,
            'Social Context': 0.10,
            'Food Security': 0.10
        };

        for (const factor of factors) {
            const weight = weights[factor.category as keyof typeof weights] || 0.1;
            const riskScore = this.convertRiskToScore(factor.riskLevel);
            totalScore += riskScore * weight;
            weightSum += weight;
        }

        return weightSum > 0 ? (totalScore / weightSum) * 100 : 50;
    }

    /**
     * Generate SDOH interventions
     */
    private generateSDOHInterventions(factors: SDOHFactor[]): SDOHIntervention[] {
        const interventions: SDOHIntervention[] = [];

        for (const factor of factors) {
            if (factor.riskLevel === 'HIGH' || factor.riskLevel === 'MEDIUM') {
                interventions.push(...this.getInterventionsForFactor(factor));
            }
        }

        // Sort by priority
        return interventions.sort((a, b) => {
            const priorityOrder = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        });
    }

    /**
     * Get specific interventions for SDOH factor
     */
    private getInterventionsForFactor(factor: SDOHFactor): SDOHIntervention[] {
        const interventionMap: Record<string, SDOHIntervention[]> = {
            'Economic Stability': [
                {
                    type: 'Financial Assistance',
                    description: 'Connect with financial counseling services',
                    resources: ['Patient financial advocates', 'Charity care programs', 'Payment plans'],
                    priority: 'HIGH',
                    expectedOutcome: 'Reduced financial barriers to care'
                }
            ],
            'Healthcare Access': [
                {
                    type: 'Transportation Support',
                    description: 'Arrange medical transportation services',
                    resources: ['Medical transport vouchers', 'Ride-sharing programs', 'Telehealth options'],
                    priority: 'URGENT',
                    expectedOutcome: 'Improved appointment attendance'
                }
            ],
            'Food Security': [
                {
                    type: 'Nutrition Programs',
                    description: 'Enroll in food assistance programs',
                    resources: ['SNAP benefits', 'Food banks', 'Meal delivery services'],
                    priority: 'HIGH',
                    expectedOutcome: 'Better nutrition and medication adherence'
                }
            ],
            'Social Context': [
                {
                    type: 'Support Groups',
                    description: 'Connect with community support networks',
                    resources: ['Patient support groups', 'Care coordinators', 'Community health workers'],
                    priority: 'MEDIUM',
                    expectedOutcome: 'Enhanced treatment compliance'
                }
            ]
        };

        return interventionMap[factor.category] || [];
    }

    /**
     * Assess care delivery impact
     */
    private assessCareDeliveryImpact(factors: SDOHFactor[]): CareDeliveryImpact {
        const highRiskFactors = factors.filter(f => f.riskLevel === 'HIGH').length;
        const mediumRiskFactors = factors.filter(f => f.riskLevel === 'MEDIUM').length;

        return {
            accessBarriers: this.identifyAccessBarriers(factors),
            complianceRisk: this.calculateComplianceRisk(highRiskFactors, mediumRiskFactors),
            outcomeRisk: this.calculateOutcomeRisk(factors),
            costImpact: this.estimateCostImpact(factors),
            qualityImpact: this.assessQualityImpact(factors)
        };
    }

    /**
     * Helper methods for SDOH analysis
     */
    private classifyUrbanRural(zipCode: string): string {
        // Simplified classification - in production, use actual geographic data
        const urbanZipPrefixes = ['100', '200', '300', '400', '500'];
        return urbanZipPrefixes.some(prefix => zipCode.startsWith(prefix)) ? 'Urban' : 'Rural';
    }

    private assessIncomeImpact(incomeLevel: string): string {
        const impacts = {
            'Low': 'High risk of medication non-adherence and delayed care',
            'Medium': 'Moderate risk of financial barriers to specialty care',
            'High': 'Low risk of financial barriers to care',
            'Unknown': 'Unable to assess financial impact on care'
        };
        return impacts[incomeLevel as keyof typeof impacts] || impacts['Unknown'];
    }

    private assessEducationImpact(educationLevel: string): string {
        const impacts = {
            'Low': 'May need additional support for treatment understanding',
            'Medium': 'Standard patient education materials appropriate',
            'High': 'Can manage complex treatment regimens',
            'Unknown': 'Education impact on care unclear'
        };
        return impacts[educationLevel as keyof typeof impacts] || impacts['Unknown'];
    }

    private assessTransportationAccess(zipCode: string): string {
        // Simplified assessment - in production, use actual transportation data
        const urbanRural = this.classifyUrbanRural(zipCode);
        return urbanRural === 'Urban' ? 'Good public transport access' : 'Limited transport options';
    }

    private assessNeighborhoodQuality(zipCode: string): string {
        // Simplified assessment - in production, use actual neighborhood data
        return 'Average neighborhood conditions';
    }

    private assessFoodSecurity(zipCode: string): string {
        // Simplified assessment - in production, use actual food security data
        return 'Moderate food access';
    }

    private calculateEconomicRisk(demographics: any): 'HIGH' | 'MEDIUM' | 'LOW' {
        if (demographics.incomeLevel === 'Low') return 'HIGH';
        if (demographics.incomeLevel === 'Medium') return 'MEDIUM';
        return 'LOW';
    }

    private calculateEducationRisk(demographics: any): 'HIGH' | 'MEDIUM' | 'LOW' {
        if (demographics.educationLevel === 'Low') return 'HIGH';
        if (demographics.educationLevel === 'Medium') return 'MEDIUM';
        return 'LOW';
    }

    private calculateTransportationRisk(zipCode: string): 'HIGH' | 'MEDIUM' | 'LOW' {
        const urbanRural = this.classifyUrbanRural(zipCode);
        return urbanRural === 'Rural' ? 'HIGH' : 'LOW';
    }

    private calculateEnvironmentRisk(zipCode: string): 'HIGH' | 'MEDIUM' | 'LOW' {
        // Simplified - in production, use actual environmental data
        return 'MEDIUM';
    }

    private calculateSocialRisk(demographics: any): 'HIGH' | 'MEDIUM' | 'LOW' {
        if (demographics.socialSupport === 'Low') return 'HIGH';
        if (demographics.socialSupport === 'Medium') return 'MEDIUM';
        return 'LOW';
    }

    private calculateFoodSecurityRisk(zipCode: string): 'HIGH' | 'MEDIUM' | 'LOW' {
        // Simplified - in production, use actual food security data
        return 'MEDIUM';
    }

    private convertRiskToScore(riskLevel: string): number {
        const scores = { 'LOW': 80, 'MEDIUM': 50, 'HIGH': 20 };
        return scores[riskLevel as keyof typeof scores] || 50;
    }

    private assessSDOHRisk(factors: SDOHFactor[]): SDOHRiskAssessment {
        const highRiskCount = factors.filter(f => f.riskLevel === 'HIGH').length;
        const overallRisk = highRiskCount >= 3 ? 'HIGH' : highRiskCount >= 1 ? 'MEDIUM' : 'LOW';

        return {
            overallRisk,
            primaryConcerns: factors.filter(f => f.riskLevel === 'HIGH').map(f => f.category),
            mitigationPriority: overallRisk === 'HIGH' ? 'URGENT' : 'STANDARD'
        };
    }

    private generateSDOHRecommendations(factors: SDOHFactor[], interventions: SDOHIntervention[]): string[] {
        const recommendations: string[] = [];

        // Add general recommendations
        recommendations.push('Implement comprehensive care coordination');

        // Add specific recommendations based on high-risk factors
        const highRiskFactors = factors.filter(f => f.riskLevel === 'HIGH');
        for (const factor of highRiskFactors) {
            recommendations.push(`Address ${factor.category} through targeted interventions`);
        }

        // Add intervention-based recommendations
        if (interventions.length > 0) {
            recommendations.push(`Prioritize ${interventions[0].type} implementation`);
        }

        return recommendations.slice(0, 5); // Top 5 recommendations
    }

    private identifyAccessBarriers(factors: SDOHFactor[]): string[] {
        const barriers: string[] = [];

        for (const factor of factors) {
            if (factor.riskLevel === 'HIGH' || factor.riskLevel === 'MEDIUM') {
                barriers.push(`${factor.category}: ${factor.impact}`);
            }
        }

        return barriers;
    }

    private calculateComplianceRisk(highRisk: number, mediumRisk: number): number {
        return Math.min(100, (highRisk * 30) + (mediumRisk * 15));
    }

    private calculateOutcomeRisk(factors: SDOHFactor[]): number {
        const riskScores = factors.map(f =>
            f.riskLevel === 'HIGH' ? 40 : f.riskLevel === 'MEDIUM' ? 20 : 5
        );
        return Math.min(100, riskScores.reduce((a, b) => a + b, 0));
    }

    private estimateCostImpact(factors: SDOHFactor[]): number {
        const highRiskCount = factors.filter(f => f.riskLevel === 'HIGH').length;
        return highRiskCount * 2500; // Estimated additional cost per high-risk factor
    }

    private assessQualityImpact(factors: SDOHFactor[]): string {
        const highRiskCount = factors.filter(f => f.riskLevel === 'HIGH').length;
        if (highRiskCount >= 3) return 'Significant quality concerns';
        if (highRiskCount >= 1) return 'Moderate quality impact';
        return 'Minimal quality impact';
    }

    protected async onShutdown(): Promise<void> {
        // Shutdown all clinical agents
        for (const [id, agent] of this.clinicalAgents) {
            try {
                await agent.shutdown();
                this.log('info', `Shutdown ${id} successfully`);
            } catch (error) {
                this.log('error', `Failed to shutdown ${id}`, error);
            }
        }
    }
}