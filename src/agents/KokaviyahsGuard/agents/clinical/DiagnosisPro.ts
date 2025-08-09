/**
 * DiagnosisPro - ICD-10 Code Optimization Agent
 * Ensures ICD-10 codes match clinical documentation and optimizes code specificity
 */

import { BaseAgent, AgentConfig, ProcessResult, createAgentConfig, AgentType, AgentCategory, MessageType, MessagePriority, SystemLayer } from '../../core/BaseAgent';
export interface DiagnosisValidationRequest {
    claimId: string;
    patientId: string;
    diagnosisCodes: string[];
    clinicalNotes?: string;
    symptoms?: string[];
    testResults?: any[];
    patientHistory?: any;
    encounterType?: string;
}

export interface DiagnosisValidationResult {
    isValid: boolean;
    score: number;
    confidence: number;
    keyFindings: string[];
    codeOptimizations: CodeOptimization[];
    missingCodes: MissingCode[];
    incorrectCodes: IncorrectCode[];
    recommendation: {
        type: 'APPROVE' | 'OPTIMIZE' | 'REVIEW';
        description: string;
        actions: string[];
    };
    compliance: {
        icd10Compliant: boolean;
        specificityScore: number;
        issues: string[];
    };
}

interface CodeOptimization {
    currentCode: string;
    currentDescription: string;
    suggestedCode: string;
    suggestedDescription: string;
    reason: string;
    impact: 'HIGH' | 'MEDIUM' | 'LOW';
}

interface MissingCode {
    code: string;
    description: string;
    clinicalEvidence: string;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
}

interface IncorrectCode {
    code: string;
    description: string;
    issue: string;
    recommendation: string;
}

export class DiagnosisPro extends BaseAgent {
    private icd10Database: Map<string, any>;
    private codeRelationships: Map<string, string[]>;
    private clinicalIndicators: Map<string, string[]>;

    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'diagnosis-pro',
            'DiagnosisPro',
            // @ts-ignore - TODO: Fix missing import

            AgentType.DIAGNOSIS_PRO,
            // @ts-ignore - TODO: Fix missing import

            AgentCategory.CLINICAL,
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.LAYER_2_INTELLIGENCE,
            [
                'ICD-10 code validation',
                'Code specificity optimization',
                'Clinical documentation matching',
                'Missing diagnosis detection',
                'Code relationship analysis'
            ],
            ['dr-clara-ai', 'pattern-analyzer'],
            1
        );

        super(config);
        this.icd10Database = new Map();
        this.codeRelationships = new Map();
        this.clinicalIndicators = new Map();
    }

    protected async onInitialize(): Promise<void> {
        // Load ICD-10 database and relationships
        await this.loadICD10Database();
        await this.loadCodeRelationships();
        await this.loadClinicalIndicators();

        this.log('info', 'DiagnosisPro initialized with ICD-10 database');
    }

    protected async onProcess(request: DiagnosisValidationRequest): Promise<DiagnosisValidationResult> {
        this.log('info', `Validating diagnosis codes for claim ${request.claimId}`);

        // Step 1: Validate existing codes
        const codeValidation = await this.validateDiagnosisCodes(request.diagnosisCodes);

        // Step 2: Check code specificity
        const specificityAnalysis = await this.analyzeCodeSpecificity(request.diagnosisCodes);

        // Step 3: Match codes with clinical documentation
        const documentationMatch = await this.matchCodesWithDocumentation(
            request.diagnosisCodes,
            request.clinicalNotes,
            request.symptoms
        );

        // Step 4: Identify missing codes
        const missingCodes = await this.identifyMissingCodes(request);

        // Step 5: Find optimization opportunities
        const optimizations = await this.findCodeOptimizations(
            request.diagnosisCodes,
            request.clinicalNotes,
            request.testResults
        );

        // Step 6: Check for incorrect codes
        const incorrectCodes = await this.identifyIncorrectCodes(
            request.diagnosisCodes,
            request
        );

        // Step 7: Calculate overall score and generate recommendation
        const overallResult = this.calculateOverallResult({
            codeValidation,
            specificityAnalysis,
            documentationMatch,
            missingCodes,
            optimizations,
            incorrectCodes
        });

        return overallResult;
    }

    protected async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        const req = request as DiagnosisValidationRequest;

        if (!req.claimId || !req.patientId) {
            return { isValid: false, error: 'Missing claim or patient ID' };
        }

        if (!req.diagnosisCodes || req.diagnosisCodes.length === 0) {
            return { isValid: false, error: 'No diagnosis codes provided' };
        }

        return { isValid: true };
    }

    protected calculateConfidence(result: DiagnosisValidationResult): number {
        return result.confidence;
    }

    private async loadICD10Database(): Promise<void> {
        // In production, this would load from a comprehensive ICD-10 database
        // For now, using sample data
        this.icd10Database.set('I10', {
            description: 'Essential (primary) hypertension',
            category: 'Diseases of the circulatory system',
            specificity: 'low',
            commonlyMissedSpecific: ['I10.0', 'I11.9', 'I12.9']
        });

        this.icd10Database.set('E11.9', {
            description: 'Type 2 diabetes mellitus without complications',
            category: 'Endocrine, nutritional and metabolic diseases',
            specificity: 'medium',
            relatedCodes: ['E11.65', 'E11.21', 'E11.22']
        });

        this.icd10Database.set('J44.0', {
            description: 'COPD with acute lower respiratory infection',
            category: 'Diseases of the respiratory system',
            specificity: 'high',
            requiredDocumentation: ['infection type', 'severity']
        });
    }

    private async loadCodeRelationships(): Promise<void> {
        // Load relationships between codes
        this.codeRelationships.set('I10', ['I11', 'I12', 'I13', 'I15']);
        this.codeRelationships.set('E11', ['E11.2', 'E11.3', 'E11.4', 'E11.5', 'E11.6']);
        this.codeRelationships.set('J44', ['J44.0', 'J44.1', 'J43', 'J41']);
    }

    private async loadClinicalIndicators(): Promise<void> {
        // Map symptoms/findings to potential diagnosis codes
        this.clinicalIndicators.set('chest pain', ['I20', 'I21', 'R07']);
        this.clinicalIndicators.set('shortness of breath', ['J44', 'I50', 'R06']);
        this.clinicalIndicators.set('elevated blood pressure', ['I10', 'I11', 'I15']);
        this.clinicalIndicators.set('hyperglycemia', ['E11', 'E10', 'R73']);
    }

    private async validateDiagnosisCodes(codes: string[]): Promise<{
        valid: boolean;
        invalidCodes: string[];
        findings: string[];
    }> {
        const invalidCodes: string[] = [];
        const findings: string[] = [];

        for (const code of codes) {
            if (!this.isValidICD10Format(code)) {
                invalidCodes.push(code);
                findings.push(`Invalid ICD-10 format: ${code}`);
            } else if (!this.icd10Database.has(code)) {
                // In production, would check comprehensive database
                findings.push(`Code ${code} validated`);
            }
        }

        return {
            valid: invalidCodes.length === 0,
            invalidCodes,
            findings
        };
    }

    private isValidICD10Format(code: string): boolean {
        // ICD-10 format: Letter + 2-7 alphanumeric characters
        const icd10Pattern = /^[A-Z]\d{2}(\.\d{1,4})?$/;
        return icd10Pattern.test(code);
    }

    private async analyzeCodeSpecificity(codes: string[]): Promise<{
        score: number;
        lowSpecificityCodes: string[];
        recommendations: string[];
    }> {
        const lowSpecificityCodes: string[] = [];
        const recommendations: string[] = [];
        let totalSpecificity = 0;

        for (const code of codes) {
            const specificity = this.getCodeSpecificity(code);
            totalSpecificity += specificity;

            if (specificity < 70) {
                lowSpecificityCodes.push(code);
                recommendations.push(`Consider more specific code for ${code}`);
            }
        }

        const avgSpecificity = codes.length > 0 ? totalSpecificity / codes.length : 0;

        return {
            score: avgSpecificity,
            lowSpecificityCodes,
            recommendations
        };
    }

    private getCodeSpecificity(code: string): number {
        // Calculate specificity based on code structure
        const parts = code.split('.');

        if (parts.length === 1) {
            return 50; // Category-level code, low specificity
        } else if (parts[1].length === 1) {
            return 70; // One decimal place
        } else if (parts[1].length >= 2) {
            return 90; // Two or more decimal places, high specificity
        }

        return 60; // Default
    }

    private async matchCodesWithDocumentation(
        codes: string[],
        clinicalNotes?: string,
        symptoms?: string[]
    ): Promise<{
        matchScore: number;
        supportedCodes: string[];
        unsupportedCodes: string[];
        findings: string[];
    }> {
        const supportedCodes: string[] = [];
        const unsupportedCodes: string[] = [];
        const findings: string[] = [];

        if (!clinicalNotes && (!symptoms || symptoms.length === 0)) {
            return {
                matchScore: 0,
                supportedCodes: [],
                unsupportedCodes: codes,
                findings: ['No clinical documentation provided for validation']
            };
        }

        const documentationText = (clinicalNotes || '').toLowerCase() + ' ' +
            (symptoms || []).join(' ').toLowerCase();

        for (const code of codes) {
            const codeInfo = this.icd10Database.get(code);
            const isSupported = this.isCodeSupportedByDocumentation(code, documentationText);

            if (isSupported) {
                supportedCodes.push(code);
                findings.push(`Code ${code} supported by documentation`);
            } else {
                unsupportedCodes.push(code);
                findings.push(`Code ${code} lacks supporting documentation`);
            }
        }

        const matchScore = codes.length > 0 ?
            (supportedCodes.length / codes.length) * 100 : 0;

        return {
            matchScore,
            supportedCodes,
            unsupportedCodes,
            findings
        };
    }

    private isCodeSupportedByDocumentation(code: string, documentation: string): boolean {
        // Check if documentation contains relevant keywords for the diagnosis
        const codeKeywords = this.getKeywordsForCode(code);

        return codeKeywords.some(keyword =>
            documentation.includes(keyword.toLowerCase())
        );
    }

    private getKeywordsForCode(code: string): string[] {
        // Map codes to relevant clinical keywords
        const keywordMap: Record<string, string[]> = {
            'I10': ['hypertension', 'high blood pressure', 'elevated bp', 'htn'],
            'E11': ['diabetes', 'type 2', 'dm2', 'hyperglycemia', 'glucose'],
            'J44': ['copd', 'chronic obstructive', 'emphysema', 'chronic bronchitis'],
            'I21': ['myocardial infarction', 'heart attack', 'mi', 'stemi', 'nstemi'],
            'N18': ['chronic kidney disease', 'ckd', 'renal failure', 'kidney disease']
        };

        const baseCode = code.split('.')[0];
        return keywordMap[baseCode] || [code.toLowerCase()];
    }

    private async identifyMissingCodes(
        request: DiagnosisValidationRequest
    ): Promise<MissingCode[]> {
        const missingCodes: MissingCode[] = [];

        // Check for commonly missed comorbidities
        if (request.diagnosisCodes.includes('E11.9')) {
            // Diabetes without complications - check for common complications
            const diabetesComplications = this.checkForDiabeticComplications(request);
            missingCodes.push(...diabetesComplications);
        }

        // Check for missing codes based on symptoms
        if (request.symptoms) {
            const symptomBasedCodes = this.identifyCodesFromSymptoms(
                request.symptoms,
                request.diagnosisCodes
            );
            missingCodes.push(...symptomBasedCodes);
        }

        // Check for missing codes based on test results
        if (request.testResults) {
            const testBasedCodes = this.identifyCodesFromTests(
                request.testResults,
                request.diagnosisCodes
            );
            missingCodes.push(...testBasedCodes);
        }

        return missingCodes;
    }

    private checkForDiabeticComplications(request: DiagnosisValidationRequest): MissingCode[] {
        const complications: MissingCode[] = [];

        // Check clinical notes for evidence of complications
        const notes = (request.clinicalNotes || '').toLowerCase();

        if (notes.includes('neuropathy') && !request.diagnosisCodes.some(c => c.startsWith('E11.4'))) {
            complications.push({
                code: 'E11.40',
                description: 'Type 2 diabetes mellitus with diabetic neuropathy, unspecified',
                clinicalEvidence: 'Clinical notes mention neuropathy',
                priority: 'HIGH'
            });
        }

        if (notes.includes('retinopathy') && !request.diagnosisCodes.some(c => c.startsWith('E11.3'))) {
            complications.push({
                code: 'E11.319',
                description: 'Type 2 diabetes mellitus with unspecified diabetic retinopathy',
                clinicalEvidence: 'Clinical notes mention retinopathy',
                priority: 'HIGH'
            });
        }

        return complications;
    }

    private identifyCodesFromSymptoms(
        symptoms: string[],
        existingCodes: string[]
    ): MissingCode[] {
        const missingCodes: MissingCode[] = [];

        for (const symptom of symptoms) {
            const potentialCodes = this.clinicalIndicators.get(symptom.toLowerCase()) || [];

            for (const code of potentialCodes) {
                if (!existingCodes.some(ec => ec.startsWith(code))) {
                    const codeInfo = this.icd10Database.get(code);
                    if (codeInfo) {
                        missingCodes.push({
                            code,
                            description: codeInfo.description,
                            clinicalEvidence: `Patient reported: ${symptom}`,
                            priority: 'MEDIUM'
                        });
                    }
                }
            }
        }

        return missingCodes;
    }

    private identifyCodesFromTests(
        testResults: any[],
        existingCodes: string[]
    ): MissingCode[] {
        const missingCodes: MissingCode[] = [];

        for (const test of testResults) {
            // Check for abnormal results that should be coded
            if (test.name === 'HbA1c' && test.value > 6.5 &&
                !existingCodes.some(c => c.startsWith('E11'))) {
                missingCodes.push({
                    code: 'E11.9',
                    description: 'Type 2 diabetes mellitus without complications',
                    clinicalEvidence: `HbA1c: ${test.value}% (>6.5%)`,
                    priority: 'HIGH'
                });
            }

            if (test.name === 'eGFR' && test.value < 60 &&
                !existingCodes.some(c => c.startsWith('N18'))) {
                missingCodes.push({
                    code: 'N18.3',
                    description: 'Chronic kidney disease, stage 3',
                    clinicalEvidence: `eGFR: ${test.value} (CKD Stage 3)`,
                    priority: 'HIGH'
                });
            }
        }

        return missingCodes;
    }

    private async findCodeOptimizations(
        codes: string[],
        clinicalNotes?: string,
        testResults?: any[]
    ): Promise<CodeOptimization[]> {
        const optimizations: CodeOptimization[] = [];

        for (const code of codes) {
            // Check if more specific code is available
            const moreSpecific = this.findMoreSpecificCode(code, clinicalNotes, testResults);
            if (moreSpecific) {
                optimizations.push(moreSpecific);
            }

            // Check for combination codes
            const combinationCode = this.checkForCombinationCode(code, codes);
            if (combinationCode) {
                optimizations.push(combinationCode);
            }
        }

        return optimizations;
    }

    private findMoreSpecificCode(
        code: string,
        clinicalNotes?: string,
        testResults?: any[]
    ): CodeOptimization | null {
        const codeInfo = this.icd10Database.get(code);

        if (code === 'I10' && clinicalNotes) {
            // Check for hypertensive heart disease
            if (clinicalNotes.toLowerCase().includes('left ventricular hypertrophy')) {
                return {
                    currentCode: 'I10',
                    currentDescription: 'Essential (primary) hypertension',
                    suggestedCode: 'I11.0',
                    suggestedDescription: 'Hypertensive heart disease with heart failure',
                    reason: 'Clinical documentation indicates cardiac involvement',
                    impact: 'HIGH'
                };
            }
        }

        if (code === 'E11.9' && testResults) {
            // Check for diabetic complications based on test results
            const a1c = testResults.find(t => t.name === 'HbA1c');
            if (a1c && a1c.value > 9) {
                return {
                    currentCode: 'E11.9',
                    currentDescription: 'Type 2 diabetes mellitus without complications',
                    suggestedCode: 'E11.65',
                    suggestedDescription: 'Type 2 diabetes mellitus with hyperglycemia',
                    reason: 'HbA1c indicates poor control with hyperglycemia',
                    impact: 'MEDIUM'
                };
            }
        }

        return null;
    }

    private checkForCombinationCode(code: string, allCodes: string[]): CodeOptimization | null {
        // Check if multiple codes can be combined into one
        if (code === 'I10' && allCodes.includes('I50.9')) {
            return {
                currentCode: 'I10 + I50.9',
                currentDescription: 'Hypertension and heart failure (separate codes)',
                suggestedCode: 'I11.0',
                suggestedDescription: 'Hypertensive heart disease with heart failure',
                reason: 'Combination code available for these conditions',
                impact: 'MEDIUM'
            };
        }

        return null;
    }

    private async identifyIncorrectCodes(
        codes: string[],
        request: DiagnosisValidationRequest
    ): Promise<IncorrectCode[]> {
        const incorrectCodes: IncorrectCode[] = [];

        for (const code of codes) {
            // Check for excludes notes
            const excludesViolation = this.checkExcludesNotes(code, codes);
            if (excludesViolation) {
                incorrectCodes.push(excludesViolation);
            }

            // Check for age/gender appropriateness
            if (request.patientHistory) {
                const demographicIssue = this.checkDemographicAppropriateness(
                    code,
                    request.patientHistory
                );
                if (demographicIssue) {
                    incorrectCodes.push(demographicIssue);
                }
            }

            // Check for sequencing issues
            const sequencingIssue = this.checkSequencing(code, codes);
            if (sequencingIssue) {
                incorrectCodes.push(sequencingIssue);
            }
        }

        return incorrectCodes;
    }

    private checkExcludesNotes(code: string, allCodes: string[]): IncorrectCode | null {
        // Check ICD-10 excludes notes
        if (code === 'E11.9' && allCodes.some(c => c.startsWith('E10'))) {
            return {
                code: 'E11.9',
                description: 'Type 2 diabetes mellitus',
                issue: 'Cannot be coded with Type 1 diabetes (E10)',
                recommendation: 'Remove conflicting diabetes type code'
            };
        }

        return null;
    }

    private checkDemographicAppropriateness(
        code: string,
        patientHistory: any
    ): IncorrectCode | null {
        // Check age and gender appropriateness
        if (code.startsWith('O') && patientHistory.gender === 'M') {
            return {
                code,
                description: 'Pregnancy-related code',
                issue: 'Pregnancy codes not applicable to male patients',
                recommendation: 'Remove pregnancy-related diagnosis'
            };
        }

        if (code === 'E28.2' && patientHistory.age < 18) {
            return {
                code: 'E28.2',
                description: 'Polycystic ovarian syndrome',
                issue: 'PCOS typically not diagnosed in pediatric patients',
                recommendation: 'Verify diagnosis or use age-appropriate code'
            };
        }

        return null;
    }

    private checkSequencing(code: string, allCodes: string[]): IncorrectCode | null {
        // Check for proper code sequencing
        const manifestationCodes = ['E11.21', 'E11.22', 'E11.29']; // Diabetic nephropathy codes

        if (manifestationCodes.includes(code) && !allCodes.some(c => c.startsWith('E11'))) {
            return {
                code,
                description: 'Diabetic complication code',
                issue: 'Manifestation code requires underlying diabetes code',
                recommendation: 'Add primary diabetes diagnosis code first'
            };
        }

        return null;
    }

    private calculateOverallResult(components: any): DiagnosisValidationResult {
        // Calculate overall score
        const weights = {
            validation: 0.2,
            specificity: 0.3,
            documentation: 0.3,
            optimization: 0.2
        };

        const validationScore = components.codeValidation.valid ? 100 : 50;
        const score =
            validationScore * weights.validation +
            components.specificityAnalysis.score * weights.specificity +
            components.documentationMatch.matchScore * weights.documentation +
            (100 - components.incorrectCodes.length * 10) * weights.optimization;

        // Calculate confidence
        let confidence = 100;
        if (components.documentationMatch.unsupportedCodes.length > 0) {
            confidence -= components.documentationMatch.unsupportedCodes.length * 10;
        }
        if (components.incorrectCodes.length > 0) {
            confidence -= components.incorrectCodes.length * 15;
        }

        // Generate recommendation
        let recommendationType: 'APPROVE' | 'OPTIMIZE' | 'REVIEW';
        let description: string;
        const actions: string[] = [];

        if (score >= 85 && components.incorrectCodes.length === 0) {
            recommendationType = 'APPROVE';
            description = 'Diagnosis coding meets standards';
        } else if (score >= 70 && components.optimizations.length > 0) {
            recommendationType = 'OPTIMIZE';
            description = 'Diagnosis coding can be improved';
            actions.push(...components.optimizations.map((o: any) =>
                `Change ${o.currentCode} to ${o.suggestedCode}`
            ));
        } else {
            recommendationType = 'REVIEW';
            description = 'Diagnosis coding requires review';
            actions.push('Review clinical documentation');
            actions.push('Verify all diagnosis codes');
        }

        // Compile key findings
        const keyFindings = [
            ...components.codeValidation.findings.slice(0, 2),
            ...components.documentationMatch.findings.slice(0, 2),
            ...components.specificityAnalysis.recommendations.slice(0, 2)
        ];

        return {
            isValid: score >= 70,
            score: Math.round(score),
            confidence: Math.max(50, confidence),
            keyFindings,
            codeOptimizations: components.optimizations,
            missingCodes: components.missingCodes,
            incorrectCodes: components.incorrectCodes,
            recommendation: {
                type: recommendationType,
                description,
                actions: actions.slice(0, 5)
            },
            compliance: {
                icd10Compliant: components.codeValidation.valid,
                specificityScore: components.specificityAnalysis.score,
                issues: [
                    ...components.codeValidation.findings.filter((f: string) => f.includes('Invalid')),
                    ...components.specificityAnalysis.recommendations
                ]
            }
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
}