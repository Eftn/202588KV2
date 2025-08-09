import { auditLogger, AuditEventType, AuditSeverity } from '../security/auditLogger';
import { dataRetentionService, DataType } from '../security/dataRetentionPolicy';
import { keyManagementService } from '../encryption/keyManagement';
export var ComplianceReportType;
(function (ComplianceReportType) {
    ComplianceReportType["AUDIT_TRAIL"] = "AUDIT_TRAIL";
    ComplianceReportType["DATA_PRIVACY"] = "DATA_PRIVACY";
    ComplianceReportType["ACCESS_CONTROL"] = "ACCESS_CONTROL";
    ComplianceReportType["DATA_RETENTION"] = "DATA_RETENTION";
    ComplianceReportType["ENCRYPTION_STATUS"] = "ENCRYPTION_STATUS";
    ComplianceReportType["INCIDENT_RESPONSE"] = "INCIDENT_RESPONSE";
    ComplianceReportType["RISK_ASSESSMENT"] = "RISK_ASSESSMENT";
    ComplianceReportType["COMPLIANCE_SUMMARY"] = "COMPLIANCE_SUMMARY";
})(ComplianceReportType || (ComplianceReportType = {}));
export var ComplianceRegulation;
(function (ComplianceRegulation) {
    ComplianceRegulation["HIPAA"] = "HIPAA";
    ComplianceRegulation["GDPR"] = "GDPR";
    ComplianceRegulation["SOC2"] = "SOC2";
    ComplianceRegulation["PCI_DSS"] = "PCI_DSS";
    ComplianceRegulation["CCPA"] = "CCPA";
    ComplianceRegulation["ISO_27001"] = "ISO_27001";
    ComplianceRegulation["NIST"] = "NIST";
    ComplianceRegulation["CUSTOM"] = "CUSTOM";
})(ComplianceRegulation || (ComplianceRegulation = {}));
export var ReportStatus;
(function (ReportStatus) {
    ReportStatus["DRAFT"] = "DRAFT";
    ReportStatus["PENDING_REVIEW"] = "PENDING_REVIEW";
    ReportStatus["APPROVED"] = "APPROVED";
    ReportStatus["SUBMITTED"] = "SUBMITTED";
    ReportStatus["ARCHIVED"] = "ARCHIVED";
})(ReportStatus || (ReportStatus = {}));
export class ComplianceReportingService {
    constructor() {
        Object.defineProperty(this, "reports", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "STORAGE_KEY", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 'compliance-reports'
        });
        this.loadReports();
    }
    static getInstance() {
        if (!ComplianceReportingService.instance) {
            ComplianceReportingService.instance = new ComplianceReportingService();
        }
        return ComplianceReportingService.instance;
    }
    loadReports() {
        try {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            if (stored) {
                const reports = JSON.parse(stored);
                reports.forEach(report => {
                    this.reports.set(report.id, {
                        ...report,
                        generatedAt: new Date(report.generatedAt),
                        period: {
                            ...report.period,
                            startDate: new Date(report.period.startDate),
                            endDate: new Date(report.period.endDate)
                        }
                    });
                });
            }
        }
        catch (error) {
            console.error('Failed to load compliance reports:', error);
        }
    }
    saveReports() {
        try {
            const reports = Array.from(this.reports.values());
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(reports));
        }
        catch (error) {
            console.error('Failed to save compliance reports:', error);
        }
    }
    async generateReport(type, regulation, period, userId) {
        const id = this.generateReportId();
        const findings = [];
        const metrics = await this.calculateMetrics(type, regulation, period);
        const recommendations = this.generateRecommendations(type, findings, metrics);
        // Generate findings based on report type
        switch (type) {
            case ComplianceReportType.AUDIT_TRAIL:
                findings.push(...await this.analyzeAuditTrail(period));
                break;
            case ComplianceReportType.DATA_PRIVACY:
                findings.push(...await this.analyzeDataPrivacy(period));
                break;
            case ComplianceReportType.ACCESS_CONTROL:
                findings.push(...await this.analyzeAccessControl(period));
                break;
            case ComplianceReportType.DATA_RETENTION:
                findings.push(...await this.analyzeDataRetention(period));
                break;
            case ComplianceReportType.ENCRYPTION_STATUS:
                findings.push(...await this.analyzeEncryption(period));
                break;
            case ComplianceReportType.INCIDENT_RESPONSE:
                findings.push(...await this.analyzeIncidents(period));
                break;
            case ComplianceReportType.RISK_ASSESSMENT:
                findings.push(...await this.assessRisks(period));
                break;
            case ComplianceReportType.COMPLIANCE_SUMMARY:
                findings.push(...await this.generateComplianceSummary(period, regulation));
                break;
        }
        const report = {
            id,
            type,
            regulation,
            period,
            generatedAt: new Date(),
            generatedBy: userId,
            status: ReportStatus.DRAFT,
            findings,
            metrics,
            recommendations
        };
        this.reports.set(id, report);
        this.saveReports();
        await auditLogger.log(AuditEventType.DATA_EXPORTED, 'success', {
            action: 'compliance_report_generated',
            reportId: id,
            reportType: type,
            regulation,
            findingsCount: findings.length,
            overallScore: metrics.overallScore
        });
        return report;
    }
    async analyzeAuditTrail(period) {
        const findings = [];
        // Get audit logs for the period
        const logs = await auditLogger.query({
            startDate: period.startDate,
            endDate: period.endDate
        });
        // Check for suspicious activities
        const suspiciousLogs = logs.filter(log => log.type === AuditEventType.SUSPICIOUS_ACTIVITY ||
            log.severity === AuditSeverity.CRITICAL);
        if (suspiciousLogs.length > 0) {
            findings.push({
                id: this.generateFindingId(),
                severity: 'HIGH',
                category: 'Security',
                description: `Found ${suspiciousLogs.length} suspicious activities in audit trail`,
                evidence: suspiciousLogs,
                remediation: 'Review and investigate each suspicious activity',
                status: 'OPEN',
                discoveredAt: new Date()
            });
        }
        // Check for failed login attempts
        const failedLogins = logs.filter(log => log.type === AuditEventType.LOGIN_FAILURE);
        if (failedLogins.length > 100) {
            findings.push({
                id: this.generateFindingId(),
                severity: 'MEDIUM',
                category: 'Authentication',
                description: `High number of failed login attempts: ${failedLogins.length}`,
                evidence: failedLogins.slice(0, 10),
                remediation: 'Implement rate limiting and account lockout policies',
                status: 'OPEN',
                discoveredAt: new Date()
            });
        }
        // Check for unauthorized access attempts
        const unauthorizedAccess = logs.filter(log => log.type === AuditEventType.PERMISSION_DENIED);
        if (unauthorizedAccess.length > 50) {
            findings.push({
                id: this.generateFindingId(),
                severity: 'MEDIUM',
                category: 'Access Control',
                description: `Multiple unauthorized access attempts detected: ${unauthorizedAccess.length}`,
                evidence: unauthorizedAccess.slice(0, 10),
                remediation: 'Review user permissions and access control policies',
                status: 'OPEN',
                discoveredAt: new Date()
            });
        }
        return findings;
    }
    async analyzeDataPrivacy(period) {
        const findings = [];
        // Check PII handling
        const logs = await auditLogger.query({
            startDate: period.startDate,
            endDate: period.endDate
        });
        const piiExposures = logs.filter(log => log.details?.piiDetected ||
            log.details?.message?.includes('PII'));
        if (piiExposures.length > 0) {
            findings.push({
                id: this.generateFindingId(),
                severity: 'CRITICAL',
                category: 'Data Privacy',
                description: `Potential PII exposure detected in ${piiExposures.length} instances`,
                evidence: piiExposures,
                remediation: 'Implement PII masking and encryption for all sensitive data',
                status: 'OPEN',
                discoveredAt: new Date()
            });
        }
        // Check data encryption status
        // Check for encryption failures in logs
        const encryptionFailures = logs.filter(log => log.type === AuditEventType.SYSTEM_ERROR &&
            log.details?.error?.includes('encrypt'));
        if (encryptionFailures.length > 0) {
            findings.push({
                id: this.generateFindingId(),
                severity: 'HIGH',
                category: 'Encryption',
                description: `${encryptionFailures.length} encryption operations failed`,
                evidence: encryptionFailures.slice(0, 5),
                remediation: 'Review and fix encryption implementation',
                status: 'OPEN',
                discoveredAt: new Date()
            });
        }
        return findings;
    }
    async analyzeAccessControl(period) {
        const findings = [];
        // Analyze permission denials
        const logs = await auditLogger.query({
            startDate: period.startDate,
            endDate: period.endDate,
            type: AuditEventType.PERMISSION_DENIED
        });
        // Group by user to find patterns
        const denialsByUser = new Map();
        logs.forEach(log => {
            const userId = log.userId || 'unknown';
            denialsByUser.set(userId, (denialsByUser.get(userId) || 0) + 1);
        });
        // Find users with excessive denials
        denialsByUser.forEach((count, userId) => {
            if (count > 20) {
                findings.push({
                    id: this.generateFindingId(),
                    severity: 'MEDIUM',
                    category: 'Access Control',
                    description: `User ${userId} had ${count} permission denials`,
                    evidence: logs.filter(log => log.userId === userId).slice(0, 5),
                    remediation: 'Review and update user permissions',
                    status: 'OPEN',
                    discoveredAt: new Date()
                });
            }
        });
        return findings;
    }
    async analyzeDataRetention(period) {
        const findings = [];
        // Check retention policies
        const policies = dataRetentionService.getAllPolicies();
        const inactivePolicies = policies.filter(p => !p.enabled);
        if (inactivePolicies.length > 0) {
            findings.push({
                id: this.generateFindingId(),
                severity: 'MEDIUM',
                category: 'Data Retention',
                description: `${inactivePolicies.length} data retention policies are disabled`,
                evidence: inactivePolicies,
                remediation: 'Review and enable necessary retention policies',
                status: 'OPEN',
                discoveredAt: new Date()
            });
        }
        // Check for overdue executions
        const overduePolicies = policies.filter(p => p.enabled && p.nextExecution && new Date() > p.nextExecution);
        if (overduePolicies.length > 0) {
            findings.push({
                id: this.generateFindingId(),
                severity: 'HIGH',
                category: 'Data Retention',
                description: `${overduePolicies.length} retention policies are overdue for execution`,
                evidence: overduePolicies,
                remediation: 'Execute overdue retention policies immediately',
                status: 'OPEN',
                discoveredAt: new Date()
            });
        }
        return findings;
    }
    async analyzeEncryption(period) {
        const findings = [];
        // Check encryption key status
        const allKeys = await keyManagementService.listKeys();
        // Check for expired keys
        const expiredKeys = allKeys.filter(key => key.expiresAt && Date.now() > key.expiresAt);
        if (expiredKeys.length > 0) {
            findings.push({
                id: this.generateFindingId(),
                severity: 'CRITICAL',
                category: 'Encryption',
                description: `${expiredKeys.length} encryption keys have expired`,
                evidence: expiredKeys,
                remediation: 'Rotate expired encryption keys immediately',
                status: 'OPEN',
                discoveredAt: new Date()
            });
        }
        // Check key rotation
        const keysNeedingRotation = allKeys.filter(key => {
            const daysSinceCreation = (Date.now() - key.createdAt) / (1000 * 60 * 60 * 24);
            return daysSinceCreation > 90; // 90 days rotation policy
        });
        if (keysNeedingRotation.length > 0) {
            findings.push({
                id: this.generateFindingId(),
                severity: 'MEDIUM',
                category: 'Encryption',
                description: `${keysNeedingRotation.length} keys need rotation (>90 days old)`,
                evidence: keysNeedingRotation,
                remediation: 'Implement regular key rotation schedule',
                status: 'OPEN',
                discoveredAt: new Date()
            });
        }
        return findings;
    }
    async analyzeIncidents(period) {
        const findings = [];
        // Get system errors and critical events
        const logs = await auditLogger.query({
            startDate: period.startDate,
            endDate: period.endDate,
            severity: [AuditSeverity.ERROR, AuditSeverity.CRITICAL]
        });
        if (logs.length > 0) {
            // Group by type
            const incidentsByType = new Map();
            logs.forEach(log => {
                const type = log.type;
                if (!incidentsByType.has(type)) {
                    incidentsByType.set(type, []);
                }
                incidentsByType.get(type).push(log);
            });
            incidentsByType.forEach((incidents, type) => {
                findings.push({
                    id: this.generateFindingId(),
                    severity: incidents.some(i => i.severity === AuditSeverity.CRITICAL) ? 'HIGH' : 'MEDIUM',
                    category: 'Incident Response',
                    description: `${incidents.length} ${type} incidents occurred`,
                    evidence: incidents.slice(0, 5),
                    remediation: 'Investigate and resolve root cause of incidents',
                    status: 'OPEN',
                    discoveredAt: new Date()
                });
            });
        }
        return findings;
    }
    async assessRisks(period) {
        const findings = [];
        // Assess various risk factors
        const logs = await auditLogger.query({
            startDate: period.startDate,
            endDate: period.endDate
        });
        // Risk: High privilege operations
        const highPrivilegeOps = logs.filter(log => log.details?.privilege === 'admin' ||
            log.details?.role === 'administrator');
        if (highPrivilegeOps.length > 100) {
            findings.push({
                id: this.generateFindingId(),
                severity: 'MEDIUM',
                category: 'Risk Assessment',
                description: 'High volume of administrative operations detected',
                evidence: [{ count: highPrivilegeOps.length }],
                remediation: 'Implement principle of least privilege',
                status: 'OPEN',
                discoveredAt: new Date()
            });
        }
        // Risk: Data access patterns
        const dataAccessLogs = logs.filter(log => log.type === AuditEventType.DATA_ACCESSED);
        const uniqueUsers = new Set(dataAccessLogs.map(log => log.userId).filter(Boolean));
        if (uniqueUsers.size < 5 && dataAccessLogs.length > 1000) {
            findings.push({
                id: this.generateFindingId(),
                severity: 'HIGH',
                category: 'Risk Assessment',
                description: 'Data access concentrated among few users',
                evidence: [{ userCount: uniqueUsers.size, accessCount: dataAccessLogs.length }],
                remediation: 'Review data access patterns and implement segregation of duties',
                status: 'OPEN',
                discoveredAt: new Date()
            });
        }
        return findings;
    }
    async generateComplianceSummary(period, regulation) {
        const findings = [];
        // Run all analyses
        const auditFindings = await this.analyzeAuditTrail(period);
        const privacyFindings = await this.analyzeDataPrivacy(period);
        const accessFindings = await this.analyzeAccessControl(period);
        const retentionFindings = await this.analyzeDataRetention(period);
        const encryptionFindings = await this.analyzeEncryption(period);
        const incidentFindings = await this.analyzeIncidents(period);
        const riskFindings = await this.assessRisks(period);
        // Combine all findings
        findings.push(...auditFindings, ...privacyFindings, ...accessFindings, ...retentionFindings, ...encryptionFindings, ...incidentFindings, ...riskFindings);
        // Add regulation-specific checks
        switch (regulation) {
            case ComplianceRegulation.HIPAA:
                findings.push(...await this.checkHIPAACompliance(period));
                break;
            case ComplianceRegulation.GDPR:
                findings.push(...await this.checkGDPRCompliance(period));
                break;
            case ComplianceRegulation.SOC2:
                findings.push(...await this.checkSOC2Compliance(period));
                break;
        }
        return findings;
    }
    async checkHIPAACompliance(period) {
        const findings = [];
        // HIPAA-specific checks
        // Check for PHI access logging
        const logs = await auditLogger.query({
            startDate: period.startDate,
            endDate: period.endDate
        });
        const phiAccessWithoutReason = logs.filter(log => log.type === AuditEventType.DATA_ACCESSED &&
            (!log.details?.accessReason || log.details.accessReason === ''));
        if (phiAccessWithoutReason.length > 0) {
            findings.push({
                id: this.generateFindingId(),
                severity: 'HIGH',
                category: 'HIPAA Compliance',
                description: 'PHI accessed without documented reason',
                evidence: phiAccessWithoutReason.slice(0, 5),
                remediation: 'Implement mandatory access reason logging for PHI',
                status: 'OPEN',
                discoveredAt: new Date()
            });
        }
        return findings;
    }
    async checkGDPRCompliance(period) {
        const findings = [];
        // GDPR-specific checks
        // Check for data retention compliance
        const policies = dataRetentionService.getAllPolicies();
        const userDataPolicies = policies.filter(p => p.dataType === DataType.USER_DATA);
        if (userDataPolicies.length === 0) {
            findings.push({
                id: this.generateFindingId(),
                severity: 'CRITICAL',
                category: 'GDPR Compliance',
                description: 'No data retention policy for user data',
                evidence: [],
                remediation: 'Implement GDPR-compliant data retention policy',
                status: 'OPEN',
                discoveredAt: new Date()
            });
        }
        return findings;
    }
    async checkSOC2Compliance(period) {
        const findings = [];
        // SOC2-specific checks
        // Check for security monitoring
        const securityLogs = await auditLogger.query({
            startDate: period.startDate,
            endDate: period.endDate,
            type: [AuditEventType.SUSPICIOUS_ACTIVITY, AuditEventType.PERMISSION_DENIED]
        });
        if (securityLogs.length === 0) {
            findings.push({
                id: this.generateFindingId(),
                severity: 'MEDIUM',
                category: 'SOC2 Compliance',
                description: 'No security monitoring events recorded',
                evidence: [],
                remediation: 'Implement comprehensive security monitoring',
                status: 'OPEN',
                discoveredAt: new Date()
            });
        }
        return findings;
    }
    async calculateMetrics(type, regulation, period) {
        const categoryScores = {};
        const trendsData = [];
        const benchmarks = {};
        // Calculate scores based on findings
        const logs = await auditLogger.query({
            startDate: period.startDate,
            endDate: period.endDate
        });
        // Security score
        const securityIssues = logs.filter(log => log.severity === AuditSeverity.ERROR ||
            log.severity === AuditSeverity.CRITICAL).length;
        categoryScores.security = Math.max(0, 100 - (securityIssues * 2));
        // Privacy score
        const privacyIssues = logs.filter(log => log.details?.piiDetected ||
            log.type === AuditEventType.DATA_ACCESSED).length;
        categoryScores.privacy = Math.max(0, 100 - (privacyIssues / 10));
        // Availability score
        const systemErrors = logs.filter(log => log.type === AuditEventType.SYSTEM_ERROR).length;
        categoryScores.availability = Math.max(0, 100 - (systemErrors * 5));
        // Compliance score
        categoryScores.compliance = (categoryScores.security + categoryScores.privacy + categoryScores.availability) / 3;
        // Overall score
        const overallScore = Object.values(categoryScores).reduce((a, b) => a + b, 0) / Object.keys(categoryScores).length;
        // Set benchmarks based on regulation
        switch (regulation) {
            case ComplianceRegulation.HIPAA:
                benchmarks.security = 95;
                benchmarks.privacy = 98;
                benchmarks.availability = 99;
                break;
            case ComplianceRegulation.GDPR:
                benchmarks.security = 90;
                benchmarks.privacy = 95;
                benchmarks.dataProtection = 95;
                break;
            default:
                benchmarks.security = 90;
                benchmarks.privacy = 90;
                benchmarks.availability = 95;
        }
        return {
            overallScore,
            categoryScores,
            trendsData,
            benchmarks
        };
    }
    generateRecommendations(type, findings, metrics) {
        const recommendations = [];
        // Critical findings recommendations
        const criticalFindings = findings.filter(f => f.severity === 'CRITICAL');
        if (criticalFindings.length > 0) {
            recommendations.push('Address all critical findings immediately to ensure compliance');
        }
        // Score-based recommendations
        Object.entries(metrics.categoryScores).forEach(([category, score]) => {
            if (score < 80) {
                recommendations.push(`Improve ${category} practices to meet compliance standards`);
            }
        });
        // Type-specific recommendations
        switch (type) {
            case ComplianceReportType.DATA_PRIVACY:
                recommendations.push('Implement comprehensive PII detection and masking');
                recommendations.push('Regular privacy impact assessments');
                break;
            case ComplianceReportType.ENCRYPTION_STATUS:
                recommendations.push('Establish regular key rotation schedule');
                recommendations.push('Implement encryption for all data at rest and in transit');
                break;
            case ComplianceReportType.ACCESS_CONTROL:
                recommendations.push('Review and update access control policies quarterly');
                recommendations.push('Implement principle of least privilege');
                break;
        }
        return recommendations;
    }
    async exportReportPDF(reportId) {
        const report = this.reports.get(reportId);
        if (!report)
            throw new Error('Report not found');
        // Create PDF content as HTML
        let pdfContent = `
      <h1>Compliance Report</h1>
      <h2>Report Information</h2>
      <p><strong>Type:</strong> ${report.type}</p>
      <p><strong>Regulation:</strong> ${report.regulation}</p>
      <p><strong>Period:</strong> ${report.period.startDate.toLocaleDateString()} - ${report.period.endDate.toLocaleDateString()}</p>
      <p><strong>Generated:</strong> ${report.generatedAt.toLocaleString()}</p>
      <p><strong>Overall Score:</strong> ${report.metrics.overallScore.toFixed(1)}%</p>
      
      <h2>Findings Summary</h2>
    `;
        const findingsBySeverity = {
            CRITICAL: report.findings.filter(f => f.severity === 'CRITICAL').length,
            HIGH: report.findings.filter(f => f.severity === 'HIGH').length,
            MEDIUM: report.findings.filter(f => f.severity === 'MEDIUM').length,
            LOW: report.findings.filter(f => f.severity === 'LOW').length
        };
        Object.entries(findingsBySeverity).forEach(([severity, count]) => {
            pdfContent += `<p>${severity}: ${count}</p>`;
        });
        pdfContent += '<h2>Detailed Findings</h2>';
        report.findings.forEach((finding, index) => {
            pdfContent += `
        <div>
          <h3>${index + 1}. [${finding.severity}] ${finding.description}</h3>
          ${finding.remediation ? `<p><strong>Remediation:</strong> ${finding.remediation}</p>` : ''}
        </div>
      `;
        });
        if (report.recommendations.length > 0) {
            pdfContent += '<h2>Recommendations</h2><ul>';
            report.recommendations.forEach(rec => {
                pdfContent += `<li>${rec}</li>`;
            });
            pdfContent += '</ul>';
        }
        // Return as data URL for now (in production, use jsPDF)
        return `data:text/html;charset=utf-8,${encodeURIComponent(pdfContent)}`;
    }
    async exportReportExcel(reportId) {
        const report = this.reports.get(reportId);
        if (!report)
            throw new Error('Report not found');
        // Create CSV content
        let csvContent = 'Compliance Report\n\n';
        csvContent += `Report Type,${report.type}\n`;
        csvContent += `Regulation,${report.regulation}\n`;
        csvContent += `Period Start,${report.period.startDate.toLocaleDateString()}\n`;
        csvContent += `Period End,${report.period.endDate.toLocaleDateString()}\n`;
        csvContent += `Generated At,${report.generatedAt.toLocaleString()}\n`;
        csvContent += `Generated By,${report.generatedBy}\n`;
        csvContent += `Overall Score,${report.metrics.overallScore.toFixed(1)}%\n\n`;
        csvContent += 'Category Scores\n';
        Object.entries(report.metrics.categoryScores).forEach(([category, score]) => {
            csvContent += `${category},${score.toFixed(1)}%\n`;
        });
        csvContent += '\nFindings\n';
        csvContent += 'Severity,Category,Description,Status,Remediation\n';
        report.findings.forEach(finding => {
            csvContent += `${finding.severity},${finding.category},"${finding.description}",${finding.status},"${finding.remediation || ''}"\n`;
        });
        csvContent += '\nRecommendations\n';
        report.recommendations.forEach(rec => {
            csvContent += `"${rec}"\n`;
        });
        // Return as data URL
        return `data:text/csv;charset=utf-8,${encodeURIComponent(csvContent)}`;
    }
    generateReportId() {
        return `report-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    }
    generateFindingId() {
        return `finding-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    }
}
// Export singleton instance
export const complianceReportingService = ComplianceReportingService.getInstance();
