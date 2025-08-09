/**
 * DenialDefender - Denial Prevention Agent
 * Proactively identifies and prevents claim denials before submission
 */
import { BaseAgent, createAgentConfig, AgentType, AgentCategory, SystemLayer } from '../../core/BaseAgent';
export class DenialDefender extends BaseAgent {
    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig('denial-defender', 'DenialDefender', 
        // @ts-ignore - TODO: Fix missing import
        AgentType.DR_CLARA_AI, // Using existing type until appeals types are added
        // @ts-ignore - TODO: Fix missing import
        AgentCategory.FINANCIAL, 
        // @ts-ignore - TODO: Fix missing import
        SystemLayer.LAYER_2_INTELLIGENCE, [
            'Denial risk assessment',
            'Preventive action recommendations',
            'Documentation gap analysis',
            'Payer-specific rule validation',
            'Compliance verification'
        ], [], 1);
        super(config);
        Object.defineProperty(this, "denialPatterns", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "payerRules", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.denialPatterns = new Map();
        this.payerRules = new Map();
    }
    async onInitialize() {
        // Initialize denial patterns and payer rules
        this.loadDenialPatterns();
        this.loadPayerRules();
        this.log('info', 'DenialDefender initialized with denial patterns and payer rules');
    }
    async onProcess(request) {
        this.log('info', `Analyzing denial risk for claim ${request.claimId}`);
        // Identify potential denial risks
        const risks = this.identifyDenialRisks(request);
        // Check documentation completeness
        const documentationGaps = this.checkDocumentationCompleteness(request);
        // Validate against payer-specific rules
        const payerValidation = this.validatePayerRules(request);
        // Check compliance issues
        const complianceIssues = this.checkComplianceIssues(request);
        // Generate preventive actions
        const preventiveActions = this.generatePreventiveActions(risks, documentationGaps, payerValidation);
        // Calculate overall risk score and denial probability
        const riskScore = this.calculateRiskScore(risks, documentationGaps, complianceIssues);
        const denialProbability = this.calculateDenialProbability(riskScore, risks);
        // Compile key findings
        const keyFindings = this.compileKeyFindings(risks, documentationGaps, complianceIssues);
        return {
            riskScore,
            denialProbability,
            identifiedRisks: risks,
            preventiveActions,
            documentationGaps,
            complianceIssues,
            keyFindings,
            recommendations: this.generateRecommendations(risks, preventiveActions)
        };
    }
    async validateRequest(request) {
        const req = request;
        if (!req.claimId || !req.providerId || !req.payerId) {
            return { isValid: false, error: 'Required identifiers missing' };
        }
        if (!req.procedureCodes || req.procedureCodes.length === 0) {
            return { isValid: false, error: 'Procedure codes are required' };
        }
        return { isValid: true };
    }
    calculateConfidence(result) {
        // Higher confidence when more data points are available
        let confidence = 80;
        if (result.documentationGaps.length === 0) {
            confidence += 10;
        }
        if (result.complianceIssues.length === 0) {
            confidence += 5;
        }
        return Math.min(95, confidence);
    }
    loadDenialPatterns() {
        // Common denial patterns
        this.denialPatterns.set('missing_auth', {
            pattern: 'Missing prior authorization',
            triggers: ['high-cost procedures', 'specialty referrals'],
            prevention: 'Obtain authorization before service'
        });
        this.denialPatterns.set('coding_mismatch', {
            pattern: 'Diagnosis-procedure mismatch',
            triggers: ['incompatible codes', 'missing modifiers'],
            prevention: 'Validate code combinations'
        });
        this.denialPatterns.set('timely_filing', {
            pattern: 'Timely filing deadline missed',
            triggers: ['submission delay', 'resubmission'],
            prevention: 'Submit within payer deadlines'
        });
        this.denialPatterns.set('eligibility', {
            pattern: 'Patient eligibility issues',
            triggers: ['coverage termination', 'benefit exclusion'],
            prevention: 'Verify eligibility before service'
        });
    }
    loadPayerRules() {
        // Mock payer-specific rules
        this.payerRules.set('medicare', {
            timelyfiling: 365,
            requiresAuth: ['70450', '70486', '93000'],
            documentationRequirements: ['Medical necessity', 'Progress notes']
        });
        this.payerRules.set('bcbs', {
            timelyFiling: 180,
            requiresAuth: ['physical therapy', 'imaging'],
            documentationRequirements: ['Treatment plan', 'Clinical notes']
        });
    }
    identifyDenialRisks(request) {
        const risks = [];
        // Check for authorization requirements
        if (this.requiresAuthorization(request.procedureCodes, request.payerId)) {
            if (!request.priorAuthorization) {
                risks.push({
                    category: 'Authorization',
                    likelihood: 'HIGH',
                    impact: 100,
                    description: 'Prior authorization required but not obtained',
                    prevention: 'Obtain prior authorization before service delivery'
                });
            }
        }
        // Check for coding issues
        const codingIssues = this.checkCodingIssues(request.procedureCodes, request.diagnosisCodes);
        if (codingIssues.length > 0) {
            risks.push({
                category: 'Coding',
                likelihood: 'MEDIUM',
                impact: 80,
                description: `Coding issues detected: ${codingIssues.join(', ')}`,
                prevention: 'Review and correct coding before submission'
            });
        }
        // Check eligibility
        if (request.patientEligibility && !request.patientEligibility.isActive) {
            risks.push({
                category: 'Eligibility',
                likelihood: 'HIGH',
                impact: 100,
                description: 'Patient eligibility not active',
                prevention: 'Verify current eligibility status'
            });
        }
        // Check timely filing
        const daysSinceService = this.calculateDaysSinceService(request.serviceDate);
        const filingDeadline = this.getFilingDeadline(request.payerId);
        if (daysSinceService > filingDeadline * 0.8) {
            risks.push({
                category: 'Timely Filing',
                likelihood: daysSinceService > filingDeadline ? 'HIGH' : 'MEDIUM',
                impact: 100,
                description: `Approaching or past timely filing deadline (${daysSinceService}/${filingDeadline} days)`,
                prevention: 'Submit claim immediately'
            });
        }
        return risks;
    }
    requiresAuthorization(procedureCodes, payerId) {
        const payerRules = this.payerRules.get(payerId.toLowerCase()) || this.payerRules.get('medicare');
        if (payerRules && payerRules.requiresAuth) {
            return procedureCodes.some(code => payerRules.requiresAuth.includes(code));
        }
        return false;
    }
    checkCodingIssues(procedureCodes, diagnosisCodes) {
        const issues = [];
        // Simple validation rules
        if (procedureCodes.length === 0) {
            issues.push('No procedure codes provided');
        }
        if (diagnosisCodes.length === 0) {
            issues.push('No diagnosis codes provided');
        }
        // Check for common coding mismatches
        // In production, this would use comprehensive coding databases
        if (procedureCodes.includes('99213') && !diagnosisCodes.some(d => d.startsWith('Z'))) {
            issues.push('Office visit without appropriate diagnosis');
        }
        return issues;
    }
    calculateDaysSinceService(serviceDate) {
        const today = new Date();
        const diffTime = Math.abs(today.getTime() - serviceDate.getTime());
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
    getFilingDeadline(payerId) {
        const payerRules = this.payerRules.get(payerId.toLowerCase());
        return payerRules?.timelyFiling || 365; // Default to Medicare deadline
    }
    checkDocumentationCompleteness(request) {
        const gaps = [];
        const requiredDocs = this.getRequiredDocumentation(request.payerId, request.procedureCodes);
        for (const required of requiredDocs) {
            if (!request.documentation || !request.documentation.some(doc => doc.toLowerCase().includes(required.toLowerCase()))) {
                gaps.push(required);
            }
        }
        return gaps;
    }
    getRequiredDocumentation(payerId, procedureCodes) {
        const baseRequirements = ['Clinical notes', 'Diagnosis documentation'];
        const payerRules = this.payerRules.get(payerId.toLowerCase());
        if (payerRules?.documentationRequirements) {
            baseRequirements.push(...payerRules.documentationRequirements);
        }
        // Add procedure-specific requirements
        if (procedureCodes.some(code => code.startsWith('7'))) {
            baseRequirements.push('Imaging order', 'Medical necessity documentation');
        }
        return [...new Set(baseRequirements)];
    }
    validatePayerRules(request) {
        const payerRules = this.payerRules.get(request.payerId.toLowerCase());
        const violations = [];
        if (!payerRules) {
            return { valid: true, violations: [] };
        }
        // Check specific payer requirements
        // This is simplified - in production would be more comprehensive
        if (payerRules.requiresReferral && request.procedureCodes.some(code => code.startsWith('99'))) {
            violations.push('Specialist visit requires referral');
        }
        return {
            valid: violations.length === 0,
            violations
        };
    }
    checkComplianceIssues(request) {
        const issues = [];
        // Check for duplicate billing
        if (request.procedureCodes.filter((code, index, self) => self.indexOf(code) !== index).length > 0) {
            issues.push('Duplicate procedure codes detected');
        }
        // Check for bundling issues
        if (this.hasBundlingIssues(request.procedureCodes)) {
            issues.push('Potential bundling compliance issue');
        }
        return issues;
    }
    hasBundlingIssues(procedureCodes) {
        // Simplified bundling check
        // In production, would use CCI edits and bundling rules
        const bundledPairs = [
            ['99213', '36415'], // Office visit with venipuncture
            ['70450', '70460'] // CT without and with contrast
        ];
        for (const [code1, code2] of bundledPairs) {
            if (procedureCodes.includes(code1) && procedureCodes.includes(code2)) {
                return true;
            }
        }
        return false;
    }
    generatePreventiveActions(risks, documentationGaps, payerValidation) {
        const actions = [];
        // Actions for high-risk items
        for (const risk of risks.filter(r => r.likelihood === 'HIGH')) {
            actions.push({
                action: risk.prevention,
                priority: 'URGENT',
                deadline: 'Immediate',
                expectedImpact: `Prevent ${risk.category} denial`
            });
        }
        // Actions for documentation gaps
        if (documentationGaps.length > 0) {
            actions.push({
                action: `Obtain missing documentation: ${documentationGaps.join(', ')}`,
                priority: 'HIGH',
                deadline: 'Before submission',
                expectedImpact: 'Reduce denial risk by 40%'
            });
        }
        // Actions for payer rule violations
        if (payerValidation.violations.length > 0) {
            actions.push({
                action: `Address payer requirements: ${payerValidation.violations.join(', ')}`,
                priority: 'HIGH',
                deadline: 'Before submission',
                expectedImpact: 'Ensure payer compliance'
            });
        }
        return actions;
    }
    calculateRiskScore(risks, documentationGaps, complianceIssues) {
        let score = 0;
        // Add risk scores
        for (const risk of risks) {
            const multiplier = risk.likelihood === 'HIGH' ? 1 : risk.likelihood === 'MEDIUM' ? 0.6 : 0.3;
            score += risk.impact * multiplier;
        }
        // Add documentation gap penalty
        score += documentationGaps.length * 20;
        // Add compliance issue penalty
        score += complianceIssues.length * 30;
        return Math.min(100, score / 10); // Normalize to 0-100
    }
    calculateDenialProbability(riskScore, risks) {
        // Base probability on risk score
        let probability = riskScore;
        // Adjust for high-impact risks
        const highRiskCount = risks.filter(r => r.likelihood === 'HIGH').length;
        probability += highRiskCount * 10;
        return Math.min(95, probability);
    }
    compileKeyFindings(risks, documentationGaps, complianceIssues) {
        const findings = [];
        // Add top risks
        risks.slice(0, 3).forEach(risk => {
            findings.push(`${risk.category} risk: ${risk.description}`);
        });
        // Add documentation gaps
        if (documentationGaps.length > 0) {
            findings.push(`Missing documentation: ${documentationGaps.slice(0, 2).join(', ')}`);
        }
        // Add compliance issues
        if (complianceIssues.length > 0) {
            findings.push(`Compliance issues: ${complianceIssues[0]}`);
        }
        return findings;
    }
    generateRecommendations(risks, actions) {
        const recommendations = [];
        // Priority recommendations based on risk level
        if (risks.some(r => r.likelihood === 'HIGH')) {
            recommendations.push('Address high-risk items immediately before submission');
        }
        // General best practices
        recommendations.push('Implement pre-submission checklist for all claims');
        recommendations.push('Establish real-time eligibility verification process');
        if (actions.length > 3) {
            recommendations.push('Consider phased approach to address all identified issues');
        }
        return recommendations;
    }
    /**
     * Get agent configuration
     */
    getConfig() {
        return this.context.config;
    }
    /**
     * Get agent status
     */
    getStatus() {
        return this.context.config.status;
    }
}
