import { diagnosticLogger } from '../utils/diagnosticLogger';
// Utility functions for generating mock data
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomFloat = (min, max, decimals = 2) => parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
const randomElement = (array) => array[Math.floor(Math.random() * array.length)];
const randomDate = (daysAgo) => {
    const date = new Date();
    date.setDate(date.getDate() - randomInt(0, daysAgo));
    return date;
};
// Mock data arrays
const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Lisa', 'James', 'Mary'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];
const hospitalNames = ['General', 'Memorial', 'Regional', 'Community', 'University', 'Children\'s', 'Saint Mary\'s', 'Presbyterian'];
const hospitalSuffixes = ['Hospital', 'Medical Center', 'Healthcare', 'Clinic', 'Health System'];
const diagnoses = [
    'Type 2 Diabetes Mellitus',
    'Essential Hypertension',
    'Acute Bronchitis',
    'Lower Back Pain',
    'Major Depressive Disorder',
    'Coronary Artery Disease',
    'Asthma',
    'Chronic Kidney Disease',
    'Osteoarthritis',
    'Anxiety Disorder'
];
const procedures = [
    'Office Visit - Level 3',
    'MRI Brain w/o Contrast',
    'Physical Therapy Session',
    'Laboratory Panel',
    'Surgical Consultation',
    'X-Ray Chest',
    'Echocardiogram',
    'Colonoscopy',
    'CT Scan Abdomen',
    'Emergency Room Visit'
];
const insurancePlans = [
    'Blue Cross PPO',
    'Aetna HMO',
    'United Healthcare',
    'Cigna Choice',
    'Medicare Advantage',
    'Humana Gold',
    'Kaiser Permanente',
    'Anthem Blue Shield'
];
const denialReasons = [
    'Medical necessity not established',
    'Prior authorization required',
    'Service not covered',
    'Invalid coding',
    'Timely filing limit exceeded',
    'Out of network provider',
    'Experimental treatment',
    'Duplicate claim'
];
// Mock data generators
class MockApiService {
    constructor() {
        Object.defineProperty(this, "claims", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "appeals", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "agents", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        this.initializeData();
    }
    initializeData() {
        // Generate mock claims
        this.claims = Array.from({ length: 500 }, () => this.generateClaim());
        // Generate appeals for some denied claims
        const deniedClaims = this.claims.filter(c => c.status === 'denied');
        this.appeals = deniedClaims.slice(0, 50).map(claim => this.generateAppeal(claim.id));
        // Generate AI agents
        this.agents = [
            {
                id: 'agent-1',
                name: 'ClaimsPro',
                type: 'claims_processor',
                status: 'active',
                accuracy: 96.5,
                processingSpeed: 120,
                lastActive: new Date(),
                tasksCompleted: 1247,
                tasksInQueue: 23
            },
            {
                id: 'agent-2',
                name: 'DenialDetective',
                type: 'denial_analyzer',
                status: 'active',
                accuracy: 94.2,
                processingSpeed: 85,
                lastActive: new Date(),
                tasksCompleted: 892,
                tasksInQueue: 15
            },
            {
                id: 'agent-3',
                name: 'AppealGenius',
                type: 'appeal_generator',
                status: 'idle',
                accuracy: 91.8,
                processingSpeed: 45,
                lastActive: new Date(Date.now() - 3600000),
                tasksCompleted: 456,
                tasksInQueue: 0
            },
            {
                id: 'agent-4',
                name: 'ComplianceGuard',
                type: 'compliance_monitor',
                status: 'active',
                accuracy: 98.1,
                processingSpeed: 200,
                lastActive: new Date(),
                tasksCompleted: 3421,
                tasksInQueue: 67
            }
        ];
    }
    generateClaim() {
        const statuses = ['pending', 'approved', 'denied', 'in_review', 'appealed'];
        const priorities = ['low', 'medium', 'high', 'critical'];
        const status = randomElement(statuses);
        return {
            id: `CLM-${randomInt(10000, 99999)}`,
            patientName: `${randomElement(firstNames)} ${randomElement(lastNames)}`,
            patientId: `PAT-${randomInt(1000, 9999)}`,
            providerId: `PRV-${randomInt(100, 999)}`,
            providerName: `${randomElement(hospitalNames)} ${randomElement(hospitalSuffixes)}`,
            dateOfService: randomDate(90),
            submittedDate: randomDate(30),
            amount: randomFloat(100, 50000),
            status,
            denialReason: status === 'denied' ? randomElement(denialReasons) : undefined,
            denialCode: status === 'denied' ? randomElement(['CO-50', 'CO-97', 'PR-96', 'CO-151', 'CO-29']) : undefined,
            diagnosis: randomElement(diagnoses),
            procedure: randomElement(procedures),
            insurancePlan: randomElement(insurancePlans),
            priority: randomElement(priorities)
        };
    }
    generateAppeal(claimId) {
        const types = ['medical_necessity', 'prior_auth', 'coverage', 'coding'];
        const statuses = ['draft', 'submitted', 'in_review', 'approved', 'denied'];
        const letterTemplates = [
            'Dear Insurance Provider,\n\nWe are writing to appeal the denial of claim {{claimId}}. Based on the medical necessity and clinical documentation provided, we believe this decision should be reconsidered.\n\nThe patient\'s condition requires the prescribed treatment as documented by the attending physician. All relevant medical records and supporting documentation are attached for your review.\n\nWe respectfully request that you reverse this denial and approve the claim for payment.',
            'To Whom It May Concern,\n\nThis letter serves as a formal appeal for the denied claim {{claimId}}. The services provided were medically necessary and appropriate for the patient\'s diagnosis.\n\nThe denial reason cited does not accurately reflect the clinical situation. Our medical team has thoroughly documented the necessity of this treatment.\n\nWe urge you to reconsider this decision based on the enclosed documentation.',
            'Re: Appeal for Claim {{claimId}}\n\nWe are formally requesting reconsideration of the denial decision for the above-referenced claim. The treatment provided was essential for the patient\'s health and well-being.\n\nAll prior authorization requirements were met, and the services fall within the coverage guidelines of the patient\'s insurance plan.\n\nPlease review the attached clinical notes and supporting evidence for a complete picture of the medical necessity.'
        ];
        return {
            id: `APL-${randomInt(1000, 9999)}`,
            claimId,
            status: randomElement(statuses),
            submittedDate: randomDate(14),
            dueDate: new Date(Date.now() + randomInt(7, 30) * 24 * 60 * 60 * 1000),
            appealType: randomElement(types),
            letterContent: randomElement(letterTemplates).replace('{{claimId}}', claimId),
            supportingDocs: Array.from({ length: randomInt(1, 5) }, () => randomElement(['Medical Records', 'Test Results', 'Physician Notes', 'Prior Auth Form', 'Coverage Policy'])),
            assignedTo: `${randomElement(firstNames)} ${randomElement(lastNames)}`,
            successProbability: randomFloat(0.4, 0.95)
        };
    }
    // Dashboard API Methods
    async getExecutiveMetrics() {
        diagnosticLogger.apiCall('/api/dashboard/metrics', 'GET');
        await this.simulateDelay();
        const totalClaims = this.claims.length;
        const approvedClaims = this.claims.filter(c => c.status === 'approved').length;
        const deniedClaims = this.claims.filter(c => c.status === 'denied').length;
        const totalAmount = this.claims.reduce((sum, c) => sum + c.amount, 0);
        const approvedAmount = this.claims.filter(c => c.status === 'approved')
            .reduce((sum, c) => sum + c.amount, 0);
        const metrics = {
            totalSavings: randomFloat(2000000, 5000000),
            roi: randomFloat(250, 450),
            activeAgents: this.agents.filter(a => a.status === 'active').length,
            todaysImpact: randomFloat(50000, 150000),
            claimsProcessed: randomInt(200, 500),
            aiAccuracy: randomFloat(92, 98, 1),
            savingsGenerated: `+${randomInt(10, 25)}% vs last month`,
            claimsCount: `${randomInt(200, 500)} today`,
            performanceStatus: 'Above target'
        };
        diagnosticLogger.apiResponse('/api/dashboard/metrics', 200, metrics);
        return metrics;
    }
    async getAlerts() {
        diagnosticLogger.apiCall('/api/dashboard/alerts', 'GET');
        await this.simulateDelay();
        const alertTemplates = [
            {
                severity: 'critical',
                title: 'High-Value Claims Pending',
                description: 'Multiple claims over $50K require immediate review',
                action: 'Review Now',
                claims: `${randomInt(3, 8)} claims`
            },
            {
                severity: 'warning',
                title: 'Appeal Deadline Approaching',
                description: 'Several appeals are nearing submission deadlines',
                action: 'View Appeals',
                claims: `${randomInt(5, 12)} appeals`
            },
            {
                severity: 'warning',
                title: 'Denial Rate Spike',
                description: 'Unusual increase in denials from Blue Cross',
                action: 'Analyze Pattern',
                claims: `+${randomInt(15, 30)}% today`
            },
            {
                severity: 'info',
                title: 'AI Agent Performance',
                description: 'ClaimsPro accuracy dropped below threshold',
                action: 'View Details',
                claims: '92.3% accuracy'
            }
        ];
        // Return 2-4 random alerts
        const numAlerts = randomInt(2, 4);
        const alerts = [];
        for (let i = 0; i < numAlerts; i++) {
            const template = randomElement(alertTemplates);
            alerts.push({
                id: i + 1,
                ...template,
                timestamp: new Date(Date.now() - randomInt(0, 3600000)).toISOString()
            });
        }
        diagnosticLogger.apiResponse('/api/dashboard/alerts', 200, alerts);
        return alerts;
    }
    async getInsights() {
        diagnosticLogger.apiCall('/api/dashboard/insights', 'GET');
        await this.simulateDelay();
        const insights = [
            {
                id: 1,
                title: 'Revenue Optimization',
                icon: 'TrendingUp',
                color: '#10b981',
                metric: '$2.4M',
                description: 'Potential savings identified in Q4 claims',
                action: 'View Opportunities'
            },
            {
                id: 2,
                title: 'Process Efficiency',
                icon: 'Clock',
                color: '#3b82f6',
                metric: '2.1 days',
                description: 'Average processing time improved by 18%',
                action: 'See Breakdown'
            },
            {
                id: 3,
                title: 'AI Performance',
                icon: 'Brain',
                color: '#8b5cf6',
                metric: '96.5%',
                description: 'Overall AI accuracy this week',
                action: 'View Report'
            },
            {
                id: 4,
                title: 'Peak Processing',
                icon: 'Activity',
                color: '#f59e0b',
                metric: '347/hour',
                description: 'Current claim processing rate',
                action: 'Monitor Live'
            },
            {
                id: 5,
                title: 'Denial Prevention',
                icon: 'Shield',
                color: '#ef4444',
                metric: '82%',
                description: 'Claims saved from denial by AI intervention',
                action: 'View Details'
            },
            {
                id: 6,
                title: 'Compliance Score',
                icon: 'CheckCircle',
                color: '#06b6d4',
                metric: '98.2%',
                description: 'Current compliance rate across all claims',
                action: 'View Audit'
            }
        ];
        diagnosticLogger.apiResponse('/api/dashboard/insights', 200, insights);
        return insights;
    }
    async getRevenueTrends() {
        await this.simulateDelay();
        // Generate data for the last 30 days
        const data = [];
        const today = new Date();
        for (let i = 29; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            data.push({
                date: date.toISOString().split('T')[0],
                revenue: randomFloat(80000, 150000),
                claims: randomInt(150, 300),
                denials: randomInt(20, 50),
                appeals: randomInt(5, 20)
            });
        }
        return {
            period: '30d',
            data,
            summary: {
                totalRevenue: data.reduce((sum, d) => sum + d.revenue, 0),
                avgDailyRevenue: data.reduce((sum, d) => sum + d.revenue, 0) / data.length,
                trend: randomFloat(-5, 15, 1),
                projection: randomFloat(3000000, 5000000)
            }
        };
    }
    async getPriorityAlerts() {
        await this.simulateDelay();
        const alerts = [];
        const alertTypes = [
            {
                type: 'claim_review',
                title: 'Urgent Claim Review Required',
                severity: 'critical',
                icon: 'AlertTriangle'
            },
            {
                type: 'compliance',
                title: 'Compliance Issue Detected',
                severity: 'warning',
                icon: 'Shield'
            },
            {
                type: 'ai_anomaly',
                title: 'AI Anomaly Detected',
                severity: 'info',
                icon: 'Brain'
            },
            {
                type: 'deadline',
                title: 'Appeal Deadline Approaching',
                severity: 'warning',
                icon: 'Clock'
            }
        ];
        // Generate 3-6 alerts
        const numAlerts = randomInt(3, 6);
        for (let i = 0; i < numAlerts; i++) {
            const alertType = randomElement(alertTypes);
            const claim = randomElement(this.claims);
            alerts.push({
                id: `ALERT-${randomInt(1000, 9999)}`,
                ...alertType,
                claimId: claim.id,
                patientName: claim.patientName,
                amount: claim.amount,
                deadline: new Date(Date.now() + randomInt(1, 7) * 24 * 60 * 60 * 1000),
                createdAt: new Date(Date.now() - randomInt(0, 24) * 60 * 60 * 1000)
            });
        }
        return alerts.sort((a, b) => {
            // Sort by severity (critical > warning > info) then by date
            const severityOrder = { critical: 0, warning: 1, info: 2 };
            if (a.severity !== b.severity) {
                return severityOrder[a.severity] - severityOrder[b.severity];
            }
            return b.createdAt.getTime() - a.createdAt.getTime();
        });
    }
    async getAISummary() {
        await this.simulateDelay();
        const summaryData = {
            lastUpdated: new Date().toISOString(),
            overallHealth: randomFloat(85, 98, 1),
            activeModels: this.agents.length,
            totalPredictions: randomInt(10000, 50000),
            accuracyTrend: randomFloat(-2, 5, 1),
            insights: [
                {
                    type: 'success',
                    message: `Prevented ${randomInt(200, 500)} denials this week`,
                    impact: `$${randomFloat(500000, 1500000).toLocaleString()}`
                },
                {
                    type: 'warning',
                    message: 'Denial pattern detected for cardiac procedures',
                    impact: `${randomInt(20, 50)} claims affected`
                },
                {
                    type: 'info',
                    message: 'New ML model ready for deployment',
                    impact: 'Expected 15% improvement'
                }
            ],
            modelPerformance: this.agents.map(agent => ({
                id: agent.id,
                name: agent.name,
                accuracy: agent.accuracy,
                processingSpeed: agent.processingSpeed,
                status: agent.status,
                trend: randomFloat(-2, 3, 1)
            }))
        };
        return summaryData;
    }
    async getUseCases() {
        diagnosticLogger.apiCall('/api/usecases', 'GET');
        await this.simulateDelay();
        const useCases = [
            {
                id: 'data-collection',
                title: 'Data Collection & Validation',
                description: 'Automated collection and validation of claims data from multiple sources',
                category: 'data_processing',
                status: 'active',
                metrics: {
                    accuracy: 96.5,
                    timeSaved: '72%',
                    volumeProcessed: randomInt(1000, 2000)
                },
                lastRun: new Date(Date.now() - randomInt(0, 3600000)),
                nextRun: new Date(Date.now() + randomInt(3600000, 7200000))
            },
            {
                id: 'pattern-analysis',
                title: 'Denial Pattern Analysis',
                description: 'Analyze denial patterns and identify trends for prevention',
                category: 'analytics',
                status: 'active',
                metrics: {
                    accuracy: 94.2,
                    denialsPrevented: randomInt(100, 300),
                    savingsGenerated: randomFloat(200000, 500000)
                },
                lastRun: new Date(Date.now() - randomInt(0, 3600000)),
                nextRun: new Date(Date.now() + randomInt(3600000, 7200000))
            },
            {
                id: 'strategy-generator',
                title: 'Strategy Optimization',
                description: 'Generate optimization strategies based on data analysis',
                category: 'optimization',
                status: 'active',
                metrics: {
                    successRate: 78.5,
                    strategiesGenerated: randomInt(50, 150),
                    avgImpact: '23% improvement'
                },
                lastRun: new Date(Date.now() - randomInt(0, 3600000)),
                nextRun: new Date(Date.now() + randomInt(3600000, 7200000))
            },
            {
                id: 'denial-predictor',
                title: 'Denial Risk Prediction',
                description: 'Predict denial probability for claims before submission',
                category: 'prediction',
                status: 'active',
                metrics: {
                    accuracy: 91.2,
                    claimsAnalyzed: randomInt(500, 1000),
                    risksPrevented: randomInt(100, 200)
                },
                lastRun: new Date(Date.now() - randomInt(0, 3600000)),
                nextRun: new Date(Date.now() + randomInt(3600000, 7200000))
            },
            {
                id: 'appeal-generator',
                title: 'Appeal Letter Generation',
                description: 'Generate compelling appeal letters with supporting evidence',
                category: 'appeals',
                status: 'active',
                metrics: {
                    successRate: 82.5,
                    lettersGenerated: randomInt(50, 150),
                    avgGenerationTime: '45 seconds'
                },
                lastRun: new Date(Date.now() - randomInt(0, 3600000)),
                nextRun: new Date(Date.now() + randomInt(3600000, 7200000))
            },
            {
                id: 'fraud-detector',
                title: 'Fraud Detection',
                description: 'Detect potential fraudulent claims and patterns',
                category: 'compliance',
                status: 'active',
                metrics: {
                    accuracy: 98.2,
                    fraudsDetected: randomInt(5, 20),
                    falsePositives: randomInt(1, 5)
                },
                lastRun: new Date(Date.now() - randomInt(0, 3600000)),
                nextRun: new Date(Date.now() + randomInt(3600000, 7200000))
            }
        ];
        diagnosticLogger.apiResponse('/api/usecases', 200, useCases);
        return useCases;
    }
    // API Methods
    async getClaims(filters) {
        await this.simulateDelay();
        let filtered = [...this.claims];
        if (filters) {
            if (filters.status) {
                filtered = filtered.filter(c => c.status === filters.status);
            }
            if (filters.priority) {
                filtered = filtered.filter(c => c.priority === filters.priority);
            }
            if (filters.dateRange) {
                filtered = filtered.filter(c => c.submittedDate >= filters.dateRange.start &&
                    c.submittedDate <= filters.dateRange.end);
            }
            if (filters.search) {
                const search = filters.search.toLowerCase();
                filtered = filtered.filter(c => c.patientName.toLowerCase().includes(search) ||
                    c.id.toLowerCase().includes(search) ||
                    c.diagnosis.toLowerCase().includes(search));
            }
        }
        return filtered;
    }
    async getClaimById(id) {
        await this.simulateDelay();
        return this.claims.find(c => c.id === id) || null;
    }
    async updateClaimStatus(id, status) {
        await this.simulateDelay();
        const claim = this.claims.find(c => c.id === id);
        if (!claim)
            throw new Error('Claim not found');
        claim.status = status;
        return claim;
    }
    async getAppeals(filters) {
        await this.simulateDelay();
        let filtered = [...this.appeals];
        if (filters) {
            if (filters.status) {
                filtered = filtered.filter(a => a.status === filters.status);
            }
            if (filters.claimId) {
                filtered = filtered.filter(a => a.claimId === filters.claimId);
            }
        }
        return filtered;
    }
    async createAppeal(claimId, data) {
        await this.simulateDelay();
        const appeal = {
            id: `APL-${randomInt(1000, 9999)}`,
            claimId,
            status: 'draft',
            dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            appealType: 'medical_necessity',
            supportingDocs: [],
            assignedTo: `${randomElement(firstNames)} ${randomElement(lastNames)}`,
            successProbability: 0.7,
            ...data
        };
        this.appeals.push(appeal);
        return appeal;
    }
    async getDenialPatterns() {
        await this.simulateDelay();
        const denialCodes = ['CO-50', 'CO-97', 'PR-96', 'CO-151', 'CO-29'];
        const descriptions = [
            'Medical necessity not established',
            'Prior authorization required',
            'Service not covered by plan',
            'Invalid or missing information',
            'Timely filing limit exceeded'
        ];
        return denialCodes.map((code, index) => ({
            code,
            description: descriptions[index],
            frequency: randomInt(50, 200),
            totalAmount: randomFloat(50000, 500000),
            avgAmount: randomFloat(500, 5000),
            trend: randomElement(['increasing', 'decreasing', 'stable']),
            topProviders: Array.from({ length: 3 }, () => `${randomElement(hospitalNames)} ${randomElement(hospitalSuffixes)}`),
            topDiagnoses: Array.from({ length: 3 }, () => randomElement(diagnoses))
        }));
    }
    async getComplianceAlerts() {
        await this.simulateDelay();
        const alertTitles = [
            'HIPAA Privacy Violation Detected',
            'Coding Compliance Issue',
            'New CMS Regulation Update',
            'Annual Compliance Training Due',
            'Audit Finding - Documentation',
            'Billing Compliance Alert',
            'Security Protocol Update Required',
            'Quality Measure Non-Compliance'
        ];
        const alertDescriptions = [
            'Unauthorized access to patient records detected',
            'Incorrect coding patterns identified in recent claims',
            'New regulations require immediate attention',
            'Staff compliance training is overdue',
            'Missing documentation in audited claims',
            'Billing practices require review',
            'Security protocols need updating',
            'Quality metrics below threshold'
        ];
        return Array.from({ length: 10 }, (_, i) => ({
            id: `ALT-${randomInt(1000, 9999)}`,
            type: randomElement(['policy_violation', 'audit_finding', 'regulatory_update', 'training_due']),
            severity: randomElement(['low', 'medium', 'high', 'critical']),
            title: alertTitles[i % alertTitles.length],
            description: alertDescriptions[i % alertDescriptions.length],
            affectedClaims: randomInt(1, 100),
            dueDate: new Date(Date.now() + randomInt(1, 30) * 24 * 60 * 60 * 1000),
            status: randomElement(['open', 'in_progress', 'resolved'])
        }));
    }
    async getAIAgents() {
        await this.simulateDelay();
        // Update agent stats slightly to simulate activity
        this.agents.forEach(agent => {
            if (agent.status === 'active') {
                agent.tasksCompleted += randomInt(0, 5);
                agent.tasksInQueue = Math.max(0, agent.tasksInQueue + randomInt(-2, 3));
                agent.lastActive = new Date();
                agent.accuracy = Math.min(100, Math.max(85, agent.accuracy + randomFloat(-0.1, 0.1, 1)));
            }
        });
        return this.agents;
    }
    async getKPIMetrics() {
        await this.simulateDelay();
        const approved = this.claims.filter(c => c.status === 'approved').length;
        const denied = this.claims.filter(c => c.status === 'denied').length;
        const totalRevenue = this.claims
            .filter(c => c.status === 'approved')
            .reduce((sum, c) => sum + c.amount, 0);
        return {
            totalClaims: this.claims.length,
            approvalRate: (approved / this.claims.length) * 100,
            avgProcessingTime: randomFloat(2, 5, 1),
            totalRevenue,
            denialRate: (denied / this.claims.length) * 100,
            appealSuccessRate: randomFloat(65, 85, 1)
        };
    }
    // Real-time simulation methods
    simulateRealtimeUpdate() {
        const newClaim = this.generateClaim();
        this.claims.unshift(newClaim);
        // Keep array size manageable
        if (this.claims.length > 1000) {
            this.claims.pop();
        }
        return newClaim;
    }
    simulateClaimStatusUpdate() {
        const pendingClaims = this.claims.filter(c => c.status === 'pending' || c.status === 'in_review');
        if (pendingClaims.length === 0)
            return null;
        const claim = randomElement(pendingClaims);
        const oldStatus = claim.status;
        const newStatus = randomElement(['approved', 'denied', 'in_review']);
        claim.status = newStatus;
        return { claimId: claim.id, oldStatus, newStatus };
    }
    // Agent Execution Methods
    async getAgentsByUseCase(useCaseId) {
        await this.simulateDelay();
        // Map use cases to their respective agents
        const useCaseAgentMap = {
            'data-collection': [
                {
                    id: 'data-collection',
                    name: 'Data Collection Agent',
                    status: 'idle',
                    description: 'Collects and validates claims data from multiple sources',
                    useCaseId: 'data-collection'
                }
            ],
            'pattern-analysis': [
                {
                    id: 'pattern-analysis',
                    name: 'Pattern Analysis Agent',
                    status: 'idle',
                    description: 'Analyzes denial patterns and identifies trends',
                    useCaseId: 'pattern-analysis'
                }
            ],
            'strategy-generator': [
                {
                    id: 'strategy-generator',
                    name: 'Strategy Generator Agent',
                    status: 'idle',
                    description: 'Generates optimization strategies based on analysis',
                    useCaseId: 'strategy-generator'
                }
            ],
            'denial-predictor': [
                {
                    id: 'denial-predictor',
                    name: 'Denial Risk Predictor',
                    status: 'idle',
                    description: 'Predicts denial probability for claims',
                    useCaseId: 'denial-predictor'
                }
            ],
            'appeal-generator': [
                {
                    id: 'appeal-generator',
                    name: 'Appeal Letter Generator',
                    status: 'idle',
                    description: 'Generates compelling appeal letters with supporting evidence',
                    useCaseId: 'appeal-generator'
                }
            ],
            'fraud-detector': [
                {
                    id: 'fraud-detector',
                    name: 'Fraud Detection Agent',
                    status: 'idle',
                    description: 'Detects potential fraudulent claims and patterns',
                    useCaseId: 'fraud-detector'
                }
            ]
        };
        return useCaseAgentMap[useCaseId] || [];
    }
    async startAgentExecution(agentId, useCaseId) {
        diagnosticLogger.apiCall('/api/agent/execute', 'POST', { agentId, useCaseId });
        await this.simulateDelay();
        // This would integrate with the agentExecutionService in a real implementation
        const executionId = `exec-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        diagnosticLogger.apiResponse('/api/agent/execute', 200, { executionId });
        return { executionId };
    }
    async getAgentExecutionStatus(executionId) {
        await this.simulateDelay();
        // Simulate execution status
        return {
            status: 'active',
            progress: randomInt(0, 100),
            logs: [
                'Agent initialized',
                'Processing data...',
                'Analysis in progress...'
            ]
        };
    }
    async getUseCaseAgents(useCaseId) {
        await this.simulateDelay();
        const useCases = await this.getUseCases();
        const useCase = useCases.find(uc => uc.id === useCaseId);
        if (!useCase) {
            throw new Error('Use case not found');
        }
        const agents = await this.getAgentsByUseCase(useCaseId);
        return {
            useCase: {
                id: useCase.id,
                title: useCase.title,
                description: useCase.description,
                status: 'idle'
            },
            agents
        };
    }
    // Utility method to simulate API delay
    simulateDelay(ms = randomInt(100, 500)) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
// Export singleton instance
export const mockApi = new MockApiService();
