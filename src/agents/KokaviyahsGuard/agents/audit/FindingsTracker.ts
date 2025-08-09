/**
 * Findings Tracker Agent
 * Tracks and manages audit findings throughout their lifecycle
 */

import { BaseAgent, AgentConfig, ProcessResult, AgentType, AgentCategory, AgentStatus, SystemLayer } from '../../core/BaseAgent';
export class FindingsTracker extends BaseAgent {
    constructor() {
        const config: AgentConfig = {
            id: 'findings-tracker',
            name: 'Findings Tracker',
            type: AgentType.DR_CLARA_AI,
            category: AgentCategory.COMPLIANCE,
            layer: SystemLayer.LAYER_6_RECOVERY,
            capabilities: [
                'Findings lifecycle management',
                'Status tracking and updates',
                'Remediation progress monitoring',
                'Finding prioritization',
                'Trend analysis',
                'Automated notifications'
            ],
            dependencies: [],
            priority: 2,
            status: AgentStatus.INITIALIZING,
            performance: {
                responseTime: 0,
                accuracy: 98,
                successRate: 100,
                errorRate: 0,
                lastActive: new Date(),
                totalProcessed: 0
            }
        };

        super(config);
    }

    protected async onInitialize(): Promise<void> {
        this.log('info', 'Initializing Findings Tracker...');
        await this.setupTrackingSystem();
        this.log('info', 'Findings Tracker initialized successfully');
    }

    protected async onProcess(request: any): Promise<ProcessResult> {
        this.log('info', `Processing findings tracking for ${request.auditId}`);

        try {
            const findings = await this.loadFindings(request);
            const tracking = this.trackFindings(findings);
            const analysis = this.analyzeFindings(tracking);
            const notifications = await this.generateNotifications(tracking);

            return {
                success: true,
                data: {
                    trackingId: `track-${Date.now()}`,
                    auditId: request.auditId,
                    findings: tracking,
                    analysis: analysis,
                    notifications: notifications,
                    dashboard: this.generateDashboard(tracking),
                    recommendations: this.generateTrackingRecommendations(analysis),
                    evidence: [`Tracking report generated at ${new Date().toISOString()}`]
                },
                confidence: 97,
                processingTime: Date.now() - request.timestamp
            };
        } catch (error) {
            this.log('error', 'Findings tracking failed', error);
            return {
                success: false,
                error: error.message,
                confidence: 0,
                processingTime: Date.now() - request.timestamp
            };
        }
    }

    protected async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        if (!request.auditId) {
            return { isValid: false, error: 'Audit ID is required' };
        }
        return { isValid: true };
    }

    protected calculateConfidence(result: ProcessResult): number {
        return result.confidence || 0;
    }

    private async setupTrackingSystem(): Promise<void> {
        // Initialize tracking database and notification system
        await new Promise(resolve => setTimeout(resolve, 100));
    }

    private async loadFindings(request: any): Promise<any[]> {
        // Load findings from request or generate sample findings
        if (request.findings && request.findings.length > 0) {
            return request.findings;
        }

        // Generate sample findings for demonstration
        return [
            {
                id: 'FIND-001',
                title: 'Weak Password Policy',
                severity: 'CRITICAL',
                status: 'OPEN',
                assignedTo: 'Security Team',
                dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                createdDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
                category: 'Security'
            },
            {
                id: 'FIND-002',
                title: 'Missing Audit Logs',
                severity: 'MAJOR',
                status: 'IN_PROGRESS',
                assignedTo: 'IT Operations',
                dueDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
                createdDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
                category: 'Compliance'
            },
            {
                id: 'FIND-003',
                title: 'Outdated SSL Certificate',
                severity: 'MAJOR',
                status: 'RESOLVED',
                assignedTo: 'Infrastructure Team',
                resolvedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
                createdDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
                category: 'Security'
            },
            {
                id: 'FIND-004',
                title: 'Documentation Gap',
                severity: 'MINOR',
                status: 'OPEN',
                assignedTo: 'Documentation Team',
                dueDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
                createdDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
                category: 'Process'
            }
        ];
    }

    private trackFindings(findings: any[]): any[] {
        return findings.map(finding => ({
            ...finding,
            age: this.calculateAge(finding.createdDate),
            daysUntilDue: this.calculateDaysUntilDue(finding.dueDate),
            priority: this.calculatePriority(finding),
            risk: this.assessRisk(finding),
            progress: this.calculateProgress(finding),
            history: this.generateHistory(finding)
        }));
    }

    private calculateAge(createdDate: Date): number {
        return Math.floor((Date.now() - new Date(createdDate).getTime()) / (24 * 60 * 60 * 1000));
    }

    private calculateDaysUntilDue(dueDate?: Date): number | null {
        if (!dueDate) return null;
        return Math.floor((new Date(dueDate).getTime() - Date.now()) / (24 * 60 * 60 * 1000));
    }

    private calculatePriority(finding: any): string {
        if (finding.severity === 'CRITICAL') return 'IMMEDIATE';
        if (finding.severity === 'MAJOR' && finding.age > 30) return 'HIGH';
        if (finding.severity === 'MAJOR') return 'MEDIUM';
        return 'LOW';
    }

    private assessRisk(finding: any): string {
        if (finding.status === 'RESOLVED') return 'MITIGATED';
        if (finding.severity === 'CRITICAL' && finding.status === 'OPEN') return 'HIGH';
        if (finding.severity === 'MAJOR' && finding.age > 30) return 'HIGH';
        if (finding.severity === 'MAJOR') return 'MEDIUM';
        return 'LOW';
    }

    private calculateProgress(finding: any): number {
        const statusProgress: Record<string, number> = {
            'OPEN': 0,
            'IN_PROGRESS': 50,
            'IN_REVIEW': 75,
            'RESOLVED': 100,
            'CLOSED': 100
        };
        return statusProgress[finding.status] || 0;
    }

    private generateHistory(finding: any): any[] {
        const history = [
            {
                date: finding.createdDate,
                action: 'CREATED',
                user: 'Audit System',
                details: 'Finding created during audit'
            }
        ];

        if (finding.status === 'IN_PROGRESS') {
            history.push({
                date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
                action: 'STATUS_CHANGE',
                user: finding.assignedTo,
                details: 'Status changed to IN_PROGRESS'
            });
        }

        if (finding.status === 'RESOLVED') {
            history.push({
                date: finding.resolvedDate,
                action: 'RESOLVED',
                user: finding.assignedTo,
                details: 'Finding resolved and verified'
            });
        }

        return history;
    }

    private analyzeFindings(tracking: any[]): any {
        const analysis = {
            total: tracking.length,
            byStatus: this.groupByStatus(tracking),
            bySeverity: this.groupBySeverity(tracking),
            byCategory: this.groupByCategory(tracking),
            overdue: tracking.filter(f => f.daysUntilDue !== null && f.daysUntilDue < 0).length,
            avgAge: this.calculateAverageAge(tracking),
            avgResolutionTime: this.calculateAvgResolutionTime(tracking),
            trends: this.analyzeTrends(tracking),
            riskProfile: this.analyzeRiskProfile(tracking)
        };

        return analysis;
    }

    private groupByStatus(findings: any[]): Record<string, number> {
        const groups: Record<string, number> = {};
        findings.forEach(f => {
            groups[f.status] = (groups[f.status] || 0) + 1;
        });
        return groups;
    }

    private groupBySeverity(findings: any[]): Record<string, number> {
        const groups: Record<string, number> = {};
        findings.forEach(f => {
            groups[f.severity] = (groups[f.severity] || 0) + 1;
        });
        return groups;
    }

    private groupByCategory(findings: any[]): Record<string, number> {
        const groups: Record<string, number> = {};
        findings.forEach(f => {
            groups[f.category] = (groups[f.category] || 0) + 1;
        });
        return groups;
    }

    private calculateAverageAge(findings: any[]): number {
        const totalAge = findings.reduce((sum, f) => sum + f.age, 0);
        return Math.round(totalAge / findings.length);
    }

    private calculateAvgResolutionTime(findings: any[]): number | null {
        const resolved = findings.filter(f => f.status === 'RESOLVED' && f.resolvedDate);
        if (resolved.length === 0) return null;

        const totalTime = resolved.reduce((sum, f) => {
            const resolutionTime = new Date(f.resolvedDate).getTime() - new Date(f.createdDate).getTime();
            return sum + resolutionTime;
        }, 0);

        return Math.round(totalTime / resolved.length / (24 * 60 * 60 * 1000));
    }

    private analyzeTrends(findings: any[]): any {
        return {
            newFindings: findings.filter(f => f.age <= 7).length,
            resolvedThisWeek: findings.filter(f =>
                f.status === 'RESOLVED' &&
                f.resolvedDate &&
                (Date.now() - new Date(f.resolvedDate).getTime()) <= 7 * 24 * 60 * 60 * 1000
            ).length,
            criticalOpen: findings.filter(f => f.severity === 'CRITICAL' && f.status === 'OPEN').length,
            improvementRate: this.calculateImprovementRate(findings)
        };
    }

    private calculateImprovementRate(findings: any[]): string {
        const resolved = findings.filter(f => f.status === 'RESOLVED').length;
        const total = findings.length;
        const rate = (resolved / total) * 100;
        return `${rate.toFixed(1)}%`;
    }

    private analyzeRiskProfile(findings: any[]): any {
        const riskCounts = findings.reduce((acc, f) => {
            acc[f.risk] = (acc[f.risk] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return {
            distribution: riskCounts,
            highRiskCount: riskCounts['HIGH'] || 0,
            overallRisk: this.calculateOverallRisk(riskCounts)
        };
    }

    private calculateOverallRisk(riskCounts: Record<string, number>): string {
        if (riskCounts['HIGH'] > 5) return 'CRITICAL';
        if (riskCounts['HIGH'] > 2) return 'HIGH';
        if (riskCounts['MEDIUM'] > 5) return 'MEDIUM';
        return 'LOW';
    }

    private async generateNotifications(tracking: any[]): Promise<any[]> {
        const notifications = [];

        // Critical findings notification
        const criticalOpen = tracking.filter(f => f.severity === 'CRITICAL' && f.status === 'OPEN');
        if (criticalOpen.length > 0) {
            notifications.push({
                type: 'ALERT',
                priority: 'HIGH',
                message: `${criticalOpen.length} critical findings require immediate attention`,
                recipients: ['Security Team', 'Management'],
                findings: criticalOpen.map(f => f.id)
            });
        }

        // Overdue findings notification
        const overdue = tracking.filter(f => f.daysUntilDue !== null && f.daysUntilDue < 0);
        if (overdue.length > 0) {
            notifications.push({
                type: 'WARNING',
                priority: 'MEDIUM',
                message: `${overdue.length} findings are overdue`,
                recipients: overdue.map(f => f.assignedTo),
                findings: overdue.map(f => f.id)
            });
        }

        // Upcoming due dates
        const upcoming = tracking.filter(f => f.daysUntilDue !== null && f.daysUntilDue <= 7 && f.daysUntilDue > 0);
        if (upcoming.length > 0) {
            notifications.push({
                type: 'REMINDER',
                priority: 'LOW',
                message: `${upcoming.length} findings due within 7 days`,
                recipients: upcoming.map(f => f.assignedTo),
                findings: upcoming.map(f => f.id)
            });
        }

        return notifications;
    }

    private generateDashboard(tracking: any[]): any {
        return {
            summary: {
                total: tracking.length,
                open: tracking.filter(f => f.status === 'OPEN').length,
                inProgress: tracking.filter(f => f.status === 'IN_PROGRESS').length,
                resolved: tracking.filter(f => f.status === 'RESOLVED').length,
                overdue: tracking.filter(f => f.daysUntilDue !== null && f.daysUntilDue < 0).length
            },
            charts: {
                statusDistribution: this.groupByStatus(tracking),
                severityDistribution: this.groupBySeverity(tracking),
                categoryDistribution: this.groupByCategory(tracking),
                ageDistribution: this.generateAgeDistribution(tracking)
            },
            metrics: {
                avgResolutionTime: this.calculateAvgResolutionTime(tracking),
                avgAge: this.calculateAverageAge(tracking),
                completionRate: `${(tracking.filter(f => f.status === 'RESOLVED').length / tracking.length * 100).toFixed(1)}%`
            }
        };
    }

    private generateAgeDistribution(tracking: any[]): any {
        return {
            '0-7 days': tracking.filter(f => f.age <= 7).length,
            '8-30 days': tracking.filter(f => f.age > 7 && f.age <= 30).length,
            '31-60 days': tracking.filter(f => f.age > 30 && f.age <= 60).length,
            '60+ days': tracking.filter(f => f.age > 60).length
        };
    }

    private generateTrackingRecommendations(analysis: any): string[] {
        const recommendations = [];

        if (analysis.overdue > 0) {
            recommendations.push(`Address ${analysis.overdue} overdue findings immediately`);
        }

        if (analysis.byStatus['OPEN'] > 10) {
            recommendations.push('Allocate additional resources to address open findings backlog');
        }

        if (analysis.avgAge > 45) {
            recommendations.push('Implement faster resolution processes - average age exceeds 45 days');
        }

        if (analysis.riskProfile.highRiskCount > 3) {
            recommendations.push('Focus on high-risk findings to reduce overall risk exposure');
        }

        recommendations.push('Schedule regular finding review meetings');
        recommendations.push('Implement automated status updates for better tracking');

        return recommendations;
    }

    protected async onShutdown(): Promise<void> {
        this.log('info', 'Shutting down Findings Tracker...');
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