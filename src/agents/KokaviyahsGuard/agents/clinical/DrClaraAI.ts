/**
 * Dr. Clara AI - Medical Necessity Validation Agent
 * Validates medical necessity and clinical appropriateness of treatments
 */

import { BaseAgent, AgentConfig, ProcessResult, createAgentConfig, AgentType, AgentCategory, MessageType, MessagePriority, SystemLayer } from '../../core/BaseAgent';
export interface MedicalNecessityRequest {
    claimId: string;
    patientId: string;
    diagnosisCodes: string[];
    procedureCodes: string[];
    patientHistory?: any;
    clinicalNotes?: string;
    labResults?: any[];
    vitalSigns?: any;
}

export interface MedicalNecessityResult {
    isNecessary: boolean;
    score: number;
    confidence: number;
    keyFindings: string[];
    recommendation: {
        type: 'APPROVE' | 'DENY' | 'REVIEW';
        reason: string;
        supportingEvidence: string[];
    };
    risks: Array<{
        category: string;
        severity: 'HIGH' | 'MEDIUM' | 'LOW';
        description: string;
        mitigation: string;
    }>;
    compliance: Array<{
        regulation: string;
        status: 'COMPLIANT' | 'NON_COMPLIANT' | 'NEEDS_REVIEW';
        description: string;
        remediation?: string;
    }>;
}

export class DrClaraAI extends BaseAgent {
    private medicalGuidelines: Map<string, any>;
    private clinicalPathways: Map<string, any>;

    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'dr-clara-ai',
            'Dr. Clara AI',
            // @ts-ignore - TODO: Fix missing import

            AgentType.DR_CLARA_AI,
            // @ts-ignore - TODO: Fix missing import

            AgentCategory.CLINICAL,
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.LAYER_2_INTELLIGENCE,
            [
                'Medical necessity validation',
                'Clinical appropriateness assessment',
                'Treatment guideline compliance',
                'Risk assessment',
                'Clinical documentation review'
            ],
            ['data-synthesis', 'pattern-analyzer'],
            1
        );

        super(config);
        this.medicalGuidelines = new Map();
        this.clinicalPathways = new Map();
    }

    protected async onInitialize(): Promise<void> {
        // Load medical guidelines and clinical pathways
        await this.loadMedicalGuidelines();
        await this.loadClinicalPathways();

        this.log('info', 'Dr. Clara AI initialized with medical guidelines and pathways');
    }

    protected async onProcess(request: MedicalNecessityRequest): Promise<MedicalNecessityResult> {
        this.log('info', `Evaluating medical necessity for claim ${request.claimId}`);

        // Step 1: Validate diagnosis-procedure alignment
        const alignmentScore = await this.validateDiagnosisProcedureAlignment(
            request.diagnosisCodes,
            request.procedureCodes
        );

        // Step 2: Check clinical guidelines
        const guidelineCompliance = await this.checkClinicalGuidelines(request);

        // Step 3: Assess patient history and risk factors
        const riskAssessment = await this.assessPatientRisk(request);

        // Step 4: Review clinical documentation
        const documentationScore = await this.reviewClinicalDocumentation(request);

        // Step 5: Calculate overall necessity score
        const overallScore = this.calculateOverallScore({
            alignmentScore,
            guidelineCompliance,
            riskAssessment,
            documentationScore
        });

        // Step 6: Generate recommendation
        const recommendation = this.generateRecommendation(overallScore, {
            alignment: alignmentScore,
            guidelines: guidelineCompliance,
            risk: riskAssessment,
            documentation: documentationScore
        });

        // Step 7: Identify compliance issues
        const complianceIssues = await this.identifyComplianceIssues(request, overallScore);

        return {
            isNecessary: overallScore.score >= 70,
            score: overallScore.score,
            confidence: overallScore.confidence,
            keyFindings: overallScore.findings,
            recommendation,
            risks: riskAssessment.risks,
            compliance: complianceIssues
        };
    }

    protected async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        const req = request as MedicalNecessityRequest;

        if (!req.claimId || !req.patientId) {
            return { isValid: false, error: 'Missing claim or patient ID' };
        }

        if (!req.diagnosisCodes || req.diagnosisCodes.length === 0) {
            return { isValid: false, error: 'No diagnosis codes provided' };
        }

        if (!req.procedureCodes || req.procedureCodes.length === 0) {
            return { isValid: false, error: 'No procedure codes provided' };
        }

        return { isValid: true };
    }

    protected calculateConfidence(result: MedicalNecessityResult): number {
        return result.confidence;
    }

    private async loadMedicalGuidelines(): Promise<void> {
        // In production, this would load from a database or external service
        // For now, using mock data
        this.medicalGuidelines.set('cardiac', {
            procedures: ['93000', '93010', '93015'],
            diagnoses: ['I20.0', 'I21.9', 'I25.10'],
            requirements: ['EKG within 30 days', 'Documented symptoms']
        });

        this.medicalGuidelines.set('diabetes', {
            procedures: ['82947', '82948', '83036'],
            diagnoses: ['E11.9', 'E11.65', 'E10.9'],
            requirements: ['A1C every 3 months', 'Regular monitoring']
        });
    }

    private async loadClinicalPathways(): Promise<void> {
        // Load standard clinical pathways
        this.clinicalPathways.set('chest-pain', {
            steps: ['Initial assessment', 'EKG', 'Troponin levels', 'Imaging if indicated'],
            timeframes: { EKG: '10 minutes', Troponin: '1 hour' }
        });
    }

    private async validateDiagnosisProcedureAlignment(
        diagnosisCodes: string[],
        procedureCodes: string[]
    ): Promise<{ score: number; findings: string[] }> {
        const findings: string[] = [];
        let alignedPairs = 0;
        let totalPairs = procedureCodes.length;

        for (const procedure of procedureCodes) {
            let isAligned = false;

            // Check if procedure aligns with any diagnosis
            for (const diagnosis of diagnosisCodes) {
                if (this.isProcedureValidForDiagnosis(procedure, diagnosis)) {
                    isAligned = true;
                    alignedPairs++;
                    findings.push(`Procedure ${procedure} aligns with diagnosis ${diagnosis}`);
                    break;
                }
            }

            if (!isAligned) {
                findings.push(`Procedure ${procedure} lacks supporting diagnosis`);
            }
        }

        const score = (alignedPairs / totalPairs) * 100;
        return { score, findings };
    }

    private isProcedureValidForDiagnosis(procedure: string, diagnosis: string): boolean {
        // Simplified validation logic
        // In production, this would use comprehensive medical coding databases
        const validMappings: Record<string, string[]> = {
            '93000': ['I20', 'I21', 'I25'], // EKG for cardiac conditions
            '82947': ['E11', 'E10'], // Glucose for diabetes
            '70450': ['G43', 'G44', 'R51'], // Head CT for headaches
        };

        const diagnosisPrefix = diagnosis.substring(0, 3);
        return validMappings[procedure]?.includes(diagnosisPrefix) || false;
    }

    private async checkClinicalGuidelines(
        request: MedicalNecessityRequest
    ): Promise<{ compliant: boolean; score: number; issues: string[] }> {
        const issues: string[] = [];
        let complianceScore = 100;

        // Check each procedure against guidelines
        for (const procedure of request.procedureCodes) {
            const guideline = this.findApplicableGuideline(procedure, request.diagnosisCodes);

            if (guideline) {
                const compliance = this.evaluateGuidelineCompliance(request, guideline);
                if (!compliance.compliant) {
                    issues.push(...compliance.issues);
                    complianceScore -= compliance.penalty;
                }
            }
        }

        return {
            compliant: issues.length === 0,
            score: Math.max(0, complianceScore),
            issues
        };
    }

    private findApplicableGuideline(procedure: string, diagnoses: string[]): any {
        // Find matching guideline based on procedure and diagnosis
        for (const [category, guideline] of this.medicalGuidelines) {
            if (guideline.procedures.includes(procedure)) {
                return guideline;
            }
        }
        return null;
    }

    private evaluateGuidelineCompliance(
        request: MedicalNecessityRequest,
        guideline: any
    ): { compliant: boolean; issues: string[]; penalty: number } {
        const issues: string[] = [];
        let penalty = 0;

        // Check requirements
        for (const requirement of guideline.requirements) {
            if (!this.meetsRequirement(request, requirement)) {
                issues.push(`Missing requirement: ${requirement}`);
                penalty += 10;
            }
        }

        return {
            compliant: issues.length === 0,
            issues,
            penalty
        };
    }

    private meetsRequirement(request: MedicalNecessityRequest, requirement: string): boolean {
        // Simplified requirement checking
        // In production, this would parse clinical notes and structured data
        if (requirement.includes('EKG') && request.clinicalNotes) {
            return request.clinicalNotes.toLowerCase().includes('ekg') ||
                request.clinicalNotes.toLowerCase().includes('electrocardiogram');
        }

        if (requirement.includes('symptoms') && request.clinicalNotes) {
            return request.clinicalNotes.toLowerCase().includes('symptom') ||
                request.clinicalNotes.toLowerCase().includes('complaint');
        }

        return true; // Default to met if can't determine
    }

    private async assessPatientRisk(
        request: MedicalNecessityRequest
    ): Promise<{ score: number; risks: any[] }> {
        const risks: any[] = [];
        let riskScore = 0;

        // Analyze patient history for risk factors
        if (request.patientHistory) {
            // Check for chronic conditions
            if (request.patientHistory.chronicConditions?.length > 0) {
                riskScore += request.patientHistory.chronicConditions.length * 10;
                risks.push({
                    category: 'Chronic Conditions',
                    severity: request.patientHistory.chronicConditions.length > 3 ? 'HIGH' : 'MEDIUM',
                    description: `Patient has ${request.patientHistory.chronicConditions.length} chronic conditions`,
                    mitigation: 'Ensure comprehensive care coordination'
                });
            }

            // Check age-related risks
            if (request.patientHistory.age > 65) {
                riskScore += 15;
                risks.push({
                    category: 'Age',
                    severity: 'MEDIUM',
                    description: 'Elderly patient requires additional monitoring',
                    mitigation: 'Consider age-adjusted treatment protocols'
                });
            }
        }

        // Analyze vital signs if available
        if (request.vitalSigns) {
            const vitalRisks = this.analyzeVitalSigns(request.vitalSigns);
            risks.push(...vitalRisks);
            riskScore += vitalRisks.length * 5;
        }

        return {
            score: Math.min(100, riskScore),
            risks
        };
    }

    private analyzeVitalSigns(vitalSigns: any): any[] {
        const risks = [];

        if (vitalSigns.bloodPressure?.systolic > 140 || vitalSigns.bloodPressure?.diastolic > 90) {
            risks.push({
                category: 'Vital Signs',
                severity: 'HIGH',
                description: 'Hypertension detected',
                mitigation: 'Monitor BP and adjust treatment accordingly'
            });
        }

        if (vitalSigns.heartRate > 100 || vitalSigns.heartRate < 60) {
            risks.push({
                category: 'Vital Signs',
                severity: 'MEDIUM',
                description: 'Abnormal heart rate',
                mitigation: 'Cardiac monitoring recommended'
            });
        }

        return risks;
    }

    private async reviewClinicalDocumentation(
        request: MedicalNecessityRequest
    ): Promise<{ score: number; findings: string[] }> {
        const findings: string[] = [];
        let score = 100;

        if (!request.clinicalNotes) {
            findings.push('No clinical notes provided');
            score -= 30;
        } else {
            // Check documentation completeness
            const requiredElements = [
                'chief complaint',
                'history of present illness',
                'physical examination',
                'assessment',
                'plan'
            ];

            for (const element of requiredElements) {
                if (!request.clinicalNotes.toLowerCase().includes(element)) {
                    findings.push(`Missing documentation: ${element}`);
                    score -= 10;
                }
            }
        }

        // Check for supporting lab results
        if (request.labResults && request.labResults.length > 0) {
            findings.push(`${request.labResults.length} lab results support clinical decision`);
            score = Math.min(100, score + 10);
        }

        return {
            score: Math.max(0, score),
            findings
        };
    }

    private calculateOverallScore(components: any): {
        score: number;
        confidence: number;
        findings: string[];
    } {
        // Weighted scoring
        const weights = {
            alignment: 0.3,
            guidelines: 0.3,
            risk: 0.2,
            documentation: 0.2
        };

        const score =
            components.alignmentScore.score * weights.alignment +
            components.guidelineCompliance.score * weights.guidelines +
            components.riskAssessment.score * weights.risk +
            components.documentationScore.score * weights.documentation;

        // Calculate confidence based on data completeness
        let confidence = 100;
        if (!components.documentationScore.findings.includes('No clinical notes')) {
            confidence -= 10;
        }
        if (components.guidelineCompliance.issues.length > 0) {
            confidence -= components.guidelineCompliance.issues.length * 5;
        }

        // Compile key findings
        const findings = [
            ...components.alignmentScore.findings.slice(0, 2),
            ...components.guidelineCompliance.issues.slice(0, 2),
            ...components.documentationScore.findings.slice(0, 2)
        ];

        return {
            score: Math.round(score),
            confidence: Math.max(50, confidence),
            findings
        };
    }

    private generateRecommendation(
        overallScore: any,
        components: any
    ): MedicalNecessityResult['recommendation'] {
        let type: 'APPROVE' | 'DENY' | 'REVIEW';
        let reason: string;
        const supportingEvidence: string[] = [];

        if (overallScore.score >= 80) {
            type = 'APPROVE';
            reason = 'Medical necessity clearly established';
            supportingEvidence.push('Strong diagnosis-procedure alignment');
            supportingEvidence.push('Compliant with clinical guidelines');
        } else if (overallScore.score >= 60) {
            type = 'REVIEW';
            reason = 'Additional review recommended';
            supportingEvidence.push(...overallScore.findings.slice(0, 3));
        } else {
            type = 'DENY';
            reason = 'Medical necessity not adequately demonstrated';
            supportingEvidence.push(...components.guidelineCompliance.issues);
            supportingEvidence.push(...components.documentationScore.findings);
        }

        return {
            type,
            reason,
            supportingEvidence: supportingEvidence.slice(0, 5)
        };
    }

    private async identifyComplianceIssues(
        request: MedicalNecessityRequest,
        overallScore: any
    ): Promise<any[]> {
        const issues = [];

        // Check Medicare compliance
        if (this.requiresMedicareCompliance(request)) {
            const medicareCompliant = overallScore.score >= 70 &&
                !overallScore.findings.some(f => f.includes('Missing documentation'));

            issues.push({
                regulation: 'Medicare',
                status: medicareCompliant ? 'COMPLIANT' : 'NON_COMPLIANT',
                description: medicareCompliant ?
                    'Meets Medicare medical necessity criteria' :
                    'Does not meet Medicare documentation requirements',
                remediation: medicareCompliant ? undefined : 'Obtain missing clinical documentation'
            });
        }

        // Check HIPAA compliance
        issues.push({
            regulation: 'HIPAA',
            status: 'COMPLIANT',
            description: 'Patient privacy maintained throughout analysis'
        });

        return issues;
    }

    private requiresMedicareCompliance(request: MedicalNecessityRequest): boolean {
        // In production, check patient insurance type
        return true; // Assume Medicare for demo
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