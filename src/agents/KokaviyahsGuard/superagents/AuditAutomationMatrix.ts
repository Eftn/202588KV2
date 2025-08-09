// @ts-nocheck
/**
 * Audit Automation Matrix Orchestrator
 * Manages and coordinates all 10 audit automation agents
 */

import {
    AgentType,
    AgentCategory,
    SystemLayer,
    AgentStatus,
    MessageType,
    MessagePriority
} from '../core/MasterOrchestrator';

// Import all audit agents
import {
    AuditScanner,
    ComplianceChecker,
    DocumentAnalyzer,
    ProcessValidator,
    RiskAssessor,
    ControlTester,
    EvidenceCollector,
    ReportGenerator,
    FindingsTracker,
    RemediationMonitor
} from '../agents/audit';


import { BaseAgent, createAgentConfig, AgentType, AgentCategory, AgentConfig, ProcessResult } from '../core/BaseAgent';
export interface AuditAutomationRequest {
    auditId: string;
    organizationId: string;
    auditType: AuditType;
    scope: AuditScope;
    startDate: Date;
    endDate: Date;
    regulations?: string[];
    focusAreas?: string[];
    riskLevel?: 'HIGH' | 'MEDIUM' | 'LOW';
    documentIds?: string[];
    processIds?: string[];
    previousAuditId?: string;
}

export enum AuditType {
    COMPLIANCE_AUDIT = 'COMPLIANCE_AUDIT',
    FINANCIAL_AUDIT = 'FINANCIAL_AUDIT',
    OPERATIONAL_AUDIT = 'OPERATIONAL_AUDIT',
    SECURITY_AUDIT = 'SECURITY_AUDIT',
    QUALITY_AUDIT = 'QUALITY_AUDIT',
    REGULATORY_AUDIT = 'REGULATORY_AUDIT',
    INTERNAL_AUDIT = 'INTERNAL_AUDIT',
    EXTERNAL_AUDIT = 'EXTERNAL_AUDIT',
    COMPREHENSIVE = 'COMPREHENSIVE'
}

export interface AuditScope {
    departments?: string[];
    systems?: string[];
    processes?: string[];
    locations?: string[];
    includeThirdParties?: boolean;
}

export interface AuditAutomationResult {
    auditId: string;
    overallAssessment: AuditAssessment;
    agentResults: Map<string, AgentAuditResult>;
    findings: AuditFinding[];
    complianceStatus: ComplianceStatus;
    riskAssessment: RiskAssessment;
    recommendations: AuditRecommendation[];
    evidence: Evidence[];
    reportUrl?: string;
    confidence: number;
    processingTime: number;
}

interface AuditAssessment {
    status: 'PASSED' | 'FAILED' | 'CONDITIONAL' | 'IN_PROGRESS';
    score: number;
    summary: string;
    criticalFindings: number;
    majorFindings: number;
    minorFindings: number;
}

interface AgentAuditResult {
    agentId: string;
    agentName: string;
    findings: any;
    confidence: number;
    recommendations: string[];
    evidence: string[];
}

interface AuditFinding {
    id: string;
    severity: 'CRITICAL' | 'MAJOR' | 'MINOR' | 'OBSERVATION';
    category: string;
    title: string;
    description: string;
    impact: string;
    recommendation: string;
    evidence: string[];
    regulation?: string;
    status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'ACCEPTED';
}

interface ComplianceStatus {
    isCompliant: boolean;
    complianceScore: number;
    regulations: Map<string, RegulationCompliance>;
    gaps: ComplianceGap[];
}

interface RegulationCompliance {
    regulation: string;
    status: 'COMPLIANT' | 'NON_COMPLIANT' | 'PARTIAL';
    score: number;
    findings: string[];
}

interface ComplianceGap {
    regulation: string;
    requirement: string;
    currentState: string;
    requiredState: string;
    remediation: string;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
}

interface RiskAssessment {
    overallRisk: 'HIGH' | 'MEDIUM' | 'LOW';
    riskScore: number;
    riskFactors: RiskFactor[];
    mitigationStrategies: MitigationStrategy[];
}

interface RiskFactor {
    category: string;
    description: string;
    likelihood: number;
    impact: number;
    riskScore: number;
    controls: string[];
}

interface MitigationStrategy {
    riskId: string;
    strategy: string;
    priority: 'IMMEDIATE' | 'SHORT_TERM' | 'LONG_TERM';
    estimatedCost: number;
    estimatedEffort: string;
}

interface AuditRecommendation {
    id: string;
    type: 'PROCESS' | 'CONTROL' | 'POLICY' | 'TECHNOLOGY' | 'TRAINING';
    priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    title: string;
    description: string;
    benefit: string;
    implementation: string;
    timeline: string;
}

interface Evidence {
    id: string;
    type: 'DOCUMENT' | 'SCREENSHOT' | 'LOG' | 'INTERVIEW' | 'OBSERVATION';
    title: string;
    description: string;
    source: string;
    collectedDate: Date;
    relevantFindings: string[];
    url?: string;
}

// Interface to expose agent info
interface AuditAgent extends BaseAgent {
    getConfig(): AgentConfig;
    getStatus(): string;
}

export class AuditAutomationMatrix extends BaseAgent {
    private auditAgents: Map<string, AuditAgent>;
    private auditQueue: AuditAutomationRequest[] = [];
    private isProcessingQueue: boolean = false;
    private activeAudits: Map<string, AuditAutomationResult> = new Map();

    constructor() {
        const config: AgentConfig = {
            id: 'audit-automation-matrix',
            name: 'Audit Automation Matrix',
            type: AgentType.DR_CLARA_AI, // Using existing type until AUDIT_SCANNER is added
            category: AgentCategory.COMPLIANCE,
            layer: SystemLayer.SUPERAGENT_LAYER,
            capabilities: [
                'Automated audit scanning',
                'Compliance verification',
                'Document analysis',
                'Process validation',
                'Risk assessment',
                'Control testing',
                'Evidence collection',
                'Audit report generation',
                'Findings tracking',
                'Remediation monitoring'
            ],
            dependencies: [
                'audit-scanner',
                'compliance-checker',
                'document-analyzer',
                'process-validator',
                'risk-assessor',
                'control-tester',
                'evidence-collector',
                'report-generator',
                'findings-tracker',
                'remediation-monitor'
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
        this.auditAgents = new Map();
    }

    protected async onInitialize(): Promise<void> {
        this.log('info', 'Initializing Audit Automation Matrix...');

        // Initialize all audit agents
        const agents = [
            { id: 'audit-scanner', agent: new AuditScanner() as AuditAgent },
            { id: 'compliance-checker', agent: new ComplianceChecker() as AuditAgent },
            { id: 'document-analyzer', agent: new DocumentAnalyzer() as AuditAgent },
            { id: 'process-validator', agent: new ProcessValidator() as AuditAgent },
            { id: 'risk-assessor', agent: new RiskAssessor() as AuditAgent },
            { id: 'control-tester', agent: new ControlTester() as AuditAgent },
            { id: 'evidence-collector', agent: new EvidenceCollector() as AuditAgent },
            { id: 'report-generator', agent: new ReportGenerator() as AuditAgent },
            { id: 'findings-tracker', agent: new FindingsTracker() as AuditAgent },
            { id: 'remediation-monitor', agent: new RemediationMonitor() as AuditAgent }
        ];

        // Initialize each agent
        for (const { id, agent } of agents) {
            try {
                await agent.initialize();
                this.auditAgents.set(id, agent);
                this.log('info', `Initialized ${id} successfully`);
            } catch (error) {
                this.log('error', `Failed to initialize ${id}`, error);
                throw error;
            }
        }

        // Start queue processor
        this.startQueueProcessor();

        this.log('info', 'Audit Automation Matrix initialized with all agents');
    }

    protected async onProcess(request: AuditAutomationRequest): Promise<AuditAutomationResult> {
        const startTime = Date.now();

        this.log('info', `Processing audit automation for audit ${request.auditId}`);

        // Store active audit
        const initialResult: AuditAutomationResult = {
            auditId: request.auditId,
            overallAssessment: {
                status: 'IN_PROGRESS',
                score: 0,
                summary: 'Audit in progress',
                criticalFindings: 0,
                majorFindings: 0,
                minorFindings: 0
            },
            agentResults: new Map(),
            findings: [],
            complianceStatus: {
                isCompliant: false,
                complianceScore: 0,
                regulations: new Map(),
                gaps: []
            },
            riskAssessment: {
                overallRisk: 'MEDIUM',
                riskScore: 0,
                riskFactors: [],
                mitigationStrategies: []
            },
            recommendations: [],
            evidence: [],
            confidence: 0,
            processingTime: 0
        };

        this.activeAudits.set(request.auditId, initialResult);

        // Determine which agents to use based on audit type
        const agentsToUse = this.selectAgentsForAudit(request.auditType);

        // Run parallel analysis with selected agents
        const agentResults = new Map<string, AgentAuditResult>();
        const analysisPromises = [];

        for (const [agentId, agent] of agentsToUse) {
            analysisPromises.push(
                this.runAgentAudit(agentId, agent, request)
                    .then(result => agentResults.set(agentId, result))
                    .catch(error => {
                        this.log('error', `Agent ${agentId} failed`, error);
                        agentResults.set(agentId, {
                            agentId,
                            agentName: agent.getConfig().name,
                            findings: { error: error.message },
                            confidence: 0,
                            recommendations: [],
                            evidence: []
                        });
                    })
            );
        }

        // Wait for all agents to complete
        await Promise.all(analysisPromises);

        // Aggregate results
        const aggregatedResult = this.aggregateAuditResults(request, agentResults);

        // Generate audit report
        const reportUrl = await this.generateAuditReport(request, aggregatedResult);

        // Calculate overall confidence
        const confidence = this.calculateOverallConfidence(agentResults);

        const processingTime = Date.now() - startTime;

        const finalResult: AuditAutomationResult = {
            auditId: request.auditId,
            overallAssessment: aggregatedResult.assessment,
            agentResults,
            findings: aggregatedResult.findings,
            complianceStatus: aggregatedResult.complianceStatus,
            riskAssessment: aggregatedResult.riskAssessment,
            recommendations: aggregatedResult.recommendations,
            evidence: aggregatedResult.evidence,
            reportUrl,
            confidence,
            processingTime
        };

        // Update active audit
        this.activeAudits.set(request.auditId, finalResult);

        return finalResult;
    }

    protected async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        if (!request.auditId || !request.organizationId) {
            return { isValid: false, error: 'Missing required identifiers' };
        }

        if (!request.auditType) {
            return { isValid: false, error: 'Audit type not specified' };
        }

        if (!request.scope || Object.keys(request.scope).length === 0) {
            return { isValid: false, error: 'Audit scope not defined' };
        }

        return { isValid: true };
    }

    protected calculateConfidence(result: AuditAutomationResult): number {
        return result.confidence;
    }

    private selectAgentsForAudit(auditType: AuditType): Map<string, AuditAgent> {
        const selectedAgents = new Map<string, AuditAgent>();

        switch (auditType) {
            case AuditType.COMPREHENSIVE:
                // Use all agents for comprehensive audit
                return this.auditAgents;

            case AuditType.COMPLIANCE_AUDIT:
                selectedAgents.set('compliance-checker', this.auditAgents.get('compliance-checker')!);
                selectedAgents.set('document-analyzer', this.auditAgents.get('document-analyzer')!);
                selectedAgents.set('evidence-collector', this.auditAgents.get('evidence-collector')!);
                selectedAgents.set('report-generator', this.auditAgents.get('report-generator')!);
                break;

            case AuditType.FINANCIAL_AUDIT:
                selectedAgents.set('audit-scanner', this.auditAgents.get('audit-scanner')!);
                selectedAgents.set('process-validator', this.auditAgents.get('process-validator')!);
                selectedAgents.set('control-tester', this.auditAgents.get('control-tester')!);
                selectedAgents.set('evidence-collector', this.auditAgents.get('evidence-collector')!);
                break;

            case AuditType.OPERATIONAL_AUDIT:
                selectedAgents.set('process-validator', this.auditAgents.get('process-validator')!);
                selectedAgents.set('risk-assessor', this.auditAgents.get('risk-assessor')!);
                selectedAgents.set('control-tester', this.auditAgents.get('control-tester')!);
                selectedAgents.set('findings-tracker', this.auditAgents.get('findings-tracker')!);
                break;

            case AuditType.SECURITY_AUDIT:
                selectedAgents.set('audit-scanner', this.auditAgents.get('audit-scanner')!);
                selectedAgents.set('risk-assessor', this.auditAgents.get('risk-assessor')!);
                selectedAgents.set('control-tester', this.auditAgents.get('control-tester')!);
                selectedAgents.set('remediation-monitor', this.auditAgents.get('remediation-monitor')!);
                break;

            case AuditType.QUALITY_AUDIT:
                selectedAgents.set('process-validator', this.auditAgents.get('process-validator')!);
                selectedAgents.set('document-analyzer', this.auditAgents.get('document-analyzer')!);
                selectedAgents.set('findings-tracker', this.auditAgents.get('findings-tracker')!);
                selectedAgents.set('report-generator', this.auditAgents.get('report-generator')!);
                break;

            case AuditType.REGULATORY_AUDIT:
                selectedAgents.set('compliance-checker', this.auditAgents.get('compliance-checker')!);
                selectedAgents.set('document-analyzer', this.auditAgents.get('document-analyzer')!);
                selectedAgents.set('risk-assessor', this.auditAgents.get('risk-assessor')!);
                selectedAgents.set('evidence-collector', this.auditAgents.get('evidence-collector')!);
                break;

            default:
                // Default to core audit agents
                selectedAgents.set('audit-scanner', this.auditAgents.get('audit-scanner')!);
                selectedAgents.set('compliance-checker', this.auditAgents.get('compliance-checker')!);
                selectedAgents.set('findings-tracker', this.auditAgents.get('findings-tracker')!);
                selectedAgents.set('report-generator', this.auditAgents.get('report-generator')!);
        }

        return selectedAgents;
    }

    private async runAgentAudit(
        agentId: string,
        agent: AuditAgent,
        request: AuditAutomationRequest
    ): Promise<AgentAuditResult> {
        const result = await agent.process(request);

        return {
            agentId,
            agentName: agent.getConfig().name,
            findings: result.data,
            confidence: result.confidence || 0,
            recommendations: this.extractRecommendations(result.data),
            evidence: this.extractEvidence(result.data)
        };
    }

    private extractRecommendations(findings: any): string[] {
        if (findings.recommendations && Array.isArray(findings.recommendations)) {
            return findings.recommendations;
        }
        return [];
    }

    private extractEvidence(findings: any): string[] {
        if (findings.evidence && Array.isArray(findings.evidence)) {
            return findings.evidence;
        }
        return [];
    }

    private aggregateAuditResults(
        request: AuditAutomationRequest,
        agentResults: Map<string, AgentAuditResult>
    ): {
        assessment: AuditAssessment;
        findings: AuditFinding[];
        complianceStatus: ComplianceStatus;
        riskAssessment: RiskAssessment;
        recommendations: AuditRecommendation[];
        evidence: Evidence[];
    } {
        // Aggregate findings from all agents
        let totalScore = 0;
        let validAgents = 0;
        const findings: AuditFinding[] = [];
        const recommendations: AuditRecommendation[] = [];
        const evidence: Evidence[] = [];
        let criticalCount = 0;
        let majorCount = 0;
        let minorCount = 0;

        // Process agent results
        for (const [agentId, result] of agentResults) {
            if (result.confidence > 0) {
                totalScore += result.findings.score || 0;
                validAgents++;

                // Collect findings
                if (result.findings.findings) {
                    const agentFindings = this.processAgentFindings(result.findings.findings);
                    findings.push(...agentFindings);

                    // Count findings by severity
                    agentFindings.forEach(f => {
                        switch (f.severity) {
                            case 'CRITICAL': criticalCount++; break;
                            case 'MAJOR': majorCount++; break;
                            case 'MINOR': minorCount++; break;
                        }
                    });
                }

                // Collect recommendations
                if (result.findings.recommendations) {
                    recommendations.push(...this.processAgentRecommendations(result.findings.recommendations));
                }

                // Collect evidence
                if (result.findings.evidence) {
                    evidence.push(...this.processAgentEvidence(result.findings.evidence));
                }
            }
        }

        const avgScore = validAgents > 0 ? totalScore / validAgents : 0;
        const status = this.determineAuditStatus(avgScore, criticalCount, majorCount);

        // Build compliance status
        const complianceStatus = this.buildComplianceStatus(agentResults);

        // Build risk assessment
        const riskAssessment = this.buildRiskAssessment(agentResults);

        return {
            assessment: {
                status,
                score: avgScore,
                summary: this.generateAuditSummary(status, avgScore, criticalCount, majorCount, minorCount),
                criticalFindings: criticalCount,
                majorFindings: majorCount,
                minorFindings: minorCount
            },
            findings: this.prioritizeFindings(findings),
            complianceStatus,
            riskAssessment,
            recommendations: this.prioritizeRecommendations(recommendations),
            evidence: evidence.slice(0, 50) // Limit evidence items
        };
    }

    private determineAuditStatus(score: number, criticalCount: number, majorCount: number): 'PASSED' | 'FAILED' | 'CONDITIONAL' {
        if (criticalCount > 0) return 'FAILED';
        if (score < 60) return 'FAILED';
        if (majorCount > 5 || score < 80) return 'CONDITIONAL';
        return 'PASSED';
    }

    private generateAuditSummary(
        status: string,
        score: number,
        critical: number,
        major: number,
        minor: number
    ): string {
        const total = critical + major + minor;

        switch (status) {
            case 'PASSED':
                return `Audit completed successfully with ${score.toFixed(1)}% compliance score. Found ${total} findings (${minor} minor).`;
            case 'CONDITIONAL':
                return `Audit completed with conditions. ${score.toFixed(1)}% compliance score. Found ${total} findings (${major} major, ${minor} minor). Remediation required.`;
            case 'FAILED':
                return `Audit failed with ${score.toFixed(1)}% compliance score. Found ${total} findings (${critical} critical, ${major} major). Immediate action required.`;
            default:
                return `Audit in progress. Current score: ${score.toFixed(1)}%.`;
        }
    }

    private processAgentFindings(findings: any[]): AuditFinding[] {
        if (!Array.isArray(findings)) return [];

        return findings.map((f, index) => ({
            id: f.id || `finding-${Date.now()}-${index}`,
            severity: f.severity || 'MINOR',
            category: f.category || 'General',
            title: f.title || 'Untitled Finding',
            description: f.description || '',
            impact: f.impact || '',
            recommendation: f.recommendation || '',
            evidence: f.evidence || [],
            regulation: f.regulation,
            status: f.status || 'OPEN'
        }));
    }

    private processAgentRecommendations(recs: any[]): AuditRecommendation[] {
        if (!Array.isArray(recs)) return [];

        return recs.map((r, index) => ({
            id: r.id || `rec-${Date.now()}-${index}`,
            type: r.type || 'PROCESS',
            priority: r.priority || 'MEDIUM',
            title: r.title || 'Untitled Recommendation',
            description: r.description || '',
            benefit: r.benefit || '',
            implementation: r.implementation || '',
            timeline: r.timeline || '30 days'
        }));
    }

    private processAgentEvidence(evidenceItems: any[]): Evidence[] {
        if (!Array.isArray(evidenceItems)) return [];

        return evidenceItems.map((e, index) => ({
            id: e.id || `evidence-${Date.now()}-${index}`,
            type: e.type || 'DOCUMENT',
            title: e.title || 'Untitled Evidence',
            description: e.description || '',
            source: e.source || 'Unknown',
            collectedDate: e.collectedDate || new Date(),
            relevantFindings: e.relevantFindings || [],
            url: e.url
        }));
    }

    private buildComplianceStatus(agentResults: Map<string, AgentAuditResult>): ComplianceStatus {
        const regulations = new Map<string, RegulationCompliance>();
        const gaps: ComplianceGap[] = [];
        let totalScore = 0;
        let regulationCount = 0;

        // Extract compliance data from agent results
        for (const result of agentResults.values()) {
            if (result.findings.compliance) {
                const compliance = result.findings.compliance;

                if (compliance.regulations) {
                    for (const [reg, data] of Object.entries(compliance.regulations)) {
                        regulations.set(reg, data as RegulationCompliance);
                        totalScore += (data as any).score || 0;
                        regulationCount++;
                    }
                }

                if (compliance.gaps) {
                    gaps.push(...compliance.gaps);
                }
            }
        }

        const complianceScore = regulationCount > 0 ? totalScore / regulationCount : 0;
        const isCompliant = complianceScore >= 80 && gaps.filter(g => g.priority === 'HIGH').length === 0;

        return {
            isCompliant,
            complianceScore,
            regulations,
            gaps: gaps.slice(0, 20) // Limit gaps
        };
    }

    private buildRiskAssessment(agentResults: Map<string, AgentAuditResult>): RiskAssessment {
        const riskFactors: RiskFactor[] = [];
        const mitigationStrategies: MitigationStrategy[] = [];
        let totalRiskScore = 0;
        let riskCount = 0;

        // Extract risk data from agent results
        for (const result of agentResults.values()) {
            if (result.findings.risks) {
                const risks = result.findings.risks;

                if (Array.isArray(risks.factors)) {
                    riskFactors.push(...risks.factors);
                    risks.factors.forEach((f: any) => {
                        totalRiskScore += f.riskScore || 0;
                        riskCount++;
                    });
                }

                if (Array.isArray(risks.mitigations)) {
                    mitigationStrategies.push(...risks.mitigations);
                }
            }
        }

        const avgRiskScore = riskCount > 0 ? totalRiskScore / riskCount : 0;
        const overallRisk = avgRiskScore > 70 ? 'HIGH' : avgRiskScore > 40 ? 'MEDIUM' : 'LOW';

        return {
            overallRisk,
            riskScore: avgRiskScore,
            riskFactors: riskFactors.slice(0, 20), // Limit risk factors
            mitigationStrategies: mitigationStrategies.slice(0, 15) // Limit strategies
        };
    }

    private prioritizeFindings(findings: AuditFinding[]): AuditFinding[] {
        return findings.sort((a, b) => {
            const severityOrder = { CRITICAL: 0, MAJOR: 1, MINOR: 2, OBSERVATION: 3 };
            return severityOrder[a.severity] - severityOrder[b.severity];
        }).slice(0, 100); // Limit findings
    }

    private prioritizeRecommendations(recs: AuditRecommendation[]): AuditRecommendation[] {
        return recs.sort((a, b) => {
            const priorityOrder = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        }).slice(0, 20); // Limit recommendations
    }

    private calculateOverallConfidence(agentResults: Map<string, AgentAuditResult>): number {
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

    private async generateAuditReport(
        request: AuditAutomationRequest,
        aggregatedResult: any
    ): Promise<string> {
        // In a real implementation, this would generate an actual report
        // For now, return a placeholder URL
        return `https://audit-reports.example.com/${request.auditId}`;
    }

    private startQueueProcessor(): void {
        setInterval(() => {
            if (!this.isProcessingQueue && this.auditQueue.length > 0) {
                this.processQueue();
            }
        }, 100); // Check every 100ms
    }

    private async processQueue(): Promise<void> {
        this.isProcessingQueue = true;

        while (this.auditQueue.length > 0) {
            const request = this.auditQueue.shift();
            if (request) {
                try {
                    await this.process(request);
                } catch (error) {
                    this.log('error', `Failed to process queued audit request`, error);
                }
            }
        }

        this.isProcessingQueue = false;
    }

    /**
     * Queue an audit automation request
     */
    public queueAudit(request: AuditAutomationRequest): void {
        this.auditQueue.push(request);
        this.log('info', `Queued audit ${request.auditId} for processing`);
    }

    /**
     * Get status of all audit agents
     */
    public getAgentStatuses(): Map<string, AgentStatus> {
        const statuses = new Map<string, AgentStatus>();

        for (const [id, agent] of this.auditAgents) {
            statuses.set(id, agent.getStatus() as AgentStatus);
        }

        return statuses;
    }

    /**
     * Get active audit status
     */
    public getAuditStatus(auditId: string): AuditAutomationResult | undefined {
        return this.activeAudits.get(auditId);
    }

    /**
     * Update audit findings
     */
    public async updateFindings(auditId: string, findings: AuditFinding[]): Promise<void> {
        const audit = this.activeAudits.get(auditId);
        if (audit) {
            audit.findings.push(...findings);

            // Recalculate assessment
            const critical = audit.findings.filter(f => f.severity === 'CRITICAL').length;
            const major = audit.findings.filter(f => f.severity === 'MAJOR').length;
            const minor = audit.findings.filter(f => f.severity === 'MINOR').length;

            audit.overallAssessment.criticalFindings = critical;
            audit.overallAssessment.majorFindings = major;
            audit.overallAssessment.minorFindings = minor;

            this.log('info', `Updated findings for audit ${auditId}`);
        }
    }

    /**
     * Track remediation progress
     */
    public async trackRemediation(auditId: string, findingId: string, status: string): Promise<void> {
        const audit = this.activeAudits.get(auditId);
        if (audit) {
            const finding = audit.findings.find(f => f.id === findingId);
            if (finding) {
                finding.status = status as any;
                this.log('info', `Updated remediation status for finding ${findingId} in audit ${auditId}`);
            }
        }
    }

    protected async onShutdown(): Promise<void> {
        // Shutdown all audit agents
        for (const [id, agent] of this.auditAgents) {
            try {
                await agent.shutdown();
                this.log('info', `Shutdown ${id} successfully`);
            } catch (error) {
                this.log('error', `Failed to shutdown ${id}`, error);
            }
        }
    }
}