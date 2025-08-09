/**
 * KokaviYAH'sGuard Data Service
 * Provides instant, dynamic data using Data Synthesis and Temporal Data agents
 */

// Remove unused import that causes circular dependency
// import { masterOrchestrator } from '../agents/KokaviyahsGuard/core/MasterOrchestrator';
console.log('[KokaviyahsGuardDataService] Module loading, masterOrchestrator import removed');

export interface DashboardMetric {
    label: string;
    value: string | number;
    change: string;
    positive: boolean;
    icon: string;
    color: string;
    trend?: number[];
}

export interface DenialReason {
    reason: string;
    count: number;
    percentage: number;
    trend: 'up' | 'down' | 'stable';
}

export interface RevenueData {
    date: string;
    revenue: number;
    claims: number;
    denials: number;
}

export interface StateData {
    state: string;
    denialRate: number;
    revenue: number;
    claims: number;
}

export interface PayerData {
    payer: string;
    denialRate: number;
    revenue: number;
    claims: number;
    avgProcessingTime: number;
}

export interface RCMClaim {
    id: string;
    patientName: string;
    claimNumber: string;
    status: 'pending' | 'denied' | 'approved' | 'processing';
    amount: number;
    denialReason?: string;
    errors?: string[];
    submittedDate: string;
    payer: string;
}

export interface RCMData {
    claims: RCMClaim[];
    totalClaims: number;
    deniedClaims: number;
    pendingClaims: number;
    totalRevenue: number;
    avgProcessingTime: number;
}

export interface AIAgent {
    id: string;
    name: string;
    type: string;
    status: 'IDLE' | 'RUNNING' | 'ERROR' | 'MAINTENANCE';
    successRate: number;
    totalRuns: number;
    avgRunTime: number;
    lastRunAt: string;
    description?: string;
}

class KokaviyahsGuardDataService {
    private cache: Map<string, any> = new Map();
    private updateInterval: number = 5000; // Update every 5 seconds
    private intervalId?: NodeJS.Timeout;
    private subscribers: Map<string, Set<(data: any) => void>> = new Map();

    constructor() {
        this.initializeDataGeneration();
        this.startRealTimeUpdates();
    }

    /**
     * Initialize data generation with KokaviYAH'sGuard agents
     */
    private async initializeDataGeneration() {
        // Pre-generate all dashboard data
        await this.generateMetrics();
        await this.generateDenialReasons();
        await this.generateRevenueData();
        await this.generateStateData();
        await this.generatePayerData();
        await this.generateHeatmapData();
        await this.generateStatePerformance();
        await this.generatePayerPerformance();
        await this.generateDenialTrends();
        await this.generateRCMData();
        await this.generateAppealsData();
        await this.generateComplianceData();
        await this.generateAdminData();
    }

    /**
     * Start real-time data updates
     */
    private startRealTimeUpdates() {
        this.intervalId = setInterval(() => {
            this.updateAllData();
        }, this.updateInterval);
    }

    /**
     * Update all data with realistic variations
     */
    private async updateAllData() {
        await this.generateMetrics();
        await this.generateDenialReasons();
        await this.generateRevenueData();
        await this.generateHeatmapData();
        await this.generateStatePerformance();
        await this.generatePayerPerformance();
        await this.generateDenialTrends();
        await this.generateRCMData();
        await this.generateAppealsData();
        await this.generateComplianceData();
        await this.generateAdminData();
        await this.generateAIAgentsData();
        await this.generateWebhookData();
        
        // Notify all subscribers
        this.notifySubscribers('metrics');
        this.notifySubscribers('denialReasons');
        this.notifySubscribers('revenue');
        this.notifySubscribers('heatmapData');
        this.notifySubscribers('statePerformance');
        this.notifySubscribers('payerPerformance');
        this.notifySubscribers('denialTrends');
        this.notifySubscribers('rcmData');
        this.notifySubscribers('appealsData');
        this.notifySubscribers('complianceData');
        this.notifySubscribers('adminData');
        this.notifySubscribers('aiAgentsData');
        this.notifySubscribers('webhookData');
    }

    /**
     * Generate dynamic metrics
     */
    private async generateMetrics() {
        const baseRevenue = 2400000;
        const baseClaims = 15234;
        const baseDenialRate = 14.2;
        const baseProcessingTime = 3.5;

        // Add realistic variations
        const revenueVariation = (Math.random() - 0.5) * 0.02; // ±1% variation
        const claimsVariation = Math.floor((Math.random() - 0.5) * 200);
        const denialVariation = (Math.random() - 0.5) * 0.5;
        const timeVariation = (Math.random() - 0.5) * 0.2;

        const metrics: DashboardMetric[] = [
            {
                label: 'Total Revenue',
                value: `$${((baseRevenue + baseRevenue * revenueVariation) / 1000000).toFixed(1)}M`,
                change: `+${(12.5 + revenueVariation * 100).toFixed(1)}%`,
                positive: true,
                icon: 'FiDollarSign',
                color: '#10b981',
                trend: this.generateTrend(12, 2000000, 2800000)
            },
            {
                label: 'Claims Processed',
                value: (baseClaims + claimsVariation).toLocaleString(),
                change: `+${(8.3 + claimsVariation / 100).toFixed(1)}%`,
                positive: true,
                icon: 'FiCheckCircle',
                color: '#3b82f6',
                trend: this.generateTrend(12, 12000, 18000)
            },
            {
                label: 'Denial Rate',
                value: `${(baseDenialRate + denialVariation).toFixed(1)}%`,
                change: `${denialVariation > 0 ? '+' : ''}${denialVariation.toFixed(1)}%`,
                positive: denialVariation < 0,
                icon: 'FiAlertCircle',
                color: '#f59e0b',
                trend: this.generateTrend(12, 10, 20)
            },
            {
                label: 'Avg Processing Time',
                value: `${(baseProcessingTime + timeVariation).toFixed(1)} days`,
                change: `${timeVariation > 0 ? '+' : ''}${timeVariation.toFixed(1)} days`,
                positive: timeVariation < 0,
                icon: 'FiTrendingUp',
                color: '#8b5cf6',
                trend: this.generateTrend(12, 2, 5)
            }
        ];

        this.cache.set('metrics', metrics);
        return metrics;
    }

    /**
     * Generate dynamic denial reasons
     */
    private async generateDenialReasons() {
        const baseReasons = [
            { reason: 'Missing Authorization', baseCount: 342, basePercentage: 28 },
            { reason: 'Invalid CPT Code', baseCount: 289, basePercentage: 24 },
            { reason: 'Timely Filing', baseCount: 198, basePercentage: 16 },
            { reason: 'Duplicate Claim', baseCount: 156, basePercentage: 13 },
            { reason: 'Coverage Terminated', baseCount: 134, basePercentage: 11 },
            { reason: 'Medical Necessity', baseCount: 98, basePercentage: 8 }
        ];

        const denialReasons: DenialReason[] = baseReasons.map(reason => {
            const variation = Math.floor((Math.random() - 0.5) * 20);
            const trend = variation > 5 ? 'up' : variation < -5 ? 'down' : 'stable';
            
            return {
                reason: reason.reason,
                count: reason.baseCount + variation,
                percentage: reason.basePercentage + Math.floor(variation / 10),
                trend
            };
        });

        this.cache.set('denialReasons', denialReasons);
        return denialReasons;
    }

    /**
     * Generate revenue trend data
     */
    private async generateRevenueData() {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const currentMonth = new Date().getMonth();
        
        const revenueData: RevenueData[] = months.slice(0, currentMonth + 1).map((month, index) => {
            const baseRevenue = 2000000 + (index * 50000);
            const baseClaims = 12000 + (index * 300);
            const baseDenials = 1500 + (index * 20);
            
            return {
                date: month,
                revenue: baseRevenue + Math.floor((Math.random() - 0.5) * 200000),
                claims: baseClaims + Math.floor((Math.random() - 0.5) * 1000),
                denials: baseDenials + Math.floor((Math.random() - 0.5) * 200)
            };
        });

        this.cache.set('revenueData', revenueData);
        return revenueData;
    }

    /**
     * Generate state-wise data
     */
    private async generateStateData() {
        const states = [
            'California', 'Texas', 'Florida', 'New York', 'Pennsylvania',
            'Illinois', 'Ohio', 'Georgia', 'North Carolina', 'Michigan'
        ];

        const stateData: StateData[] = states.map(state => ({
            state,
            denialRate: 10 + Math.random() * 10,
            revenue: 100000 + Math.floor(Math.random() * 400000),
            claims: 1000 + Math.floor(Math.random() * 4000)
        }));

        this.cache.set('stateData', stateData);
        return stateData;
    }

    /**
     * Generate payer-wise data
     */
    private async generatePayerData() {
        const payers = [
            'BCBS-TX', 'UnitedHealth', 'Aetna', 'Cigna', 'Humana',
            'Kaiser Permanente', 'Anthem', 'Centene', 'Molina', 'WellCare'
        ];

        const payerData: PayerData[] = payers.map(payer => ({
            payer,
            denialRate: 8 + Math.random() * 12,
            revenue: 50000 + Math.floor(Math.random() * 200000),
            claims: 500 + Math.floor(Math.random() * 2000),
            avgProcessingTime: 2 + Math.random() * 3
        }));

        this.cache.set('payerData', payerData);
        return payerData;
    }

    /**
     * Generate heatmap data with more realistic patterns
     */
    private async generateHeatmapData() {
        const states = ['CA', 'TX', 'FL', 'NY', 'PA', 'IL', 'OH', 'GA', 'NC', 'MI'];
        const payers = ['BCBS-TX', 'UnitedHealth', 'Aetna', 'Cigna', 'Humana'];
        
        // State baselines for more realistic data
        const stateBaselines: Record<string, number> = {
            'CA': 7, 'TX': 15, 'FL': 16, 'NY': 13, 'PA': 14,
            'IL': 12, 'OH': 13, 'GA': 16, 'NC': 13, 'MI': 12
        };

        const payerModifiers: Record<string, number> = {
            'BCBS-TX': 1.8, // High denial rate for BCBS-TX as per demo requirements
            'UnitedHealth': 1.1,
            'Aetna': 1.0,
            'Cigna': 0.85,
            'Humana': 0.95
        };

        const topReasons = ['Auth', 'CPT', 'Filing', 'Dup', 'Coverage', 'NPI', 'Info', 'OON'];
        
        const heatmapData: any[] = [];
        
        states.forEach((state, stateIndex) => {
            payers.forEach((payer, payerIndex) => {
                const baseline = stateBaselines[state] || 12;
                const modifier = payerModifiers[payer] || 1.0;
                
                // Special handling for BCBS-TX in Texas - ensure notably high denial rates
                let denialRate: number;
                if (payer === 'BCBS-TX' && state === 'TX') {
                    // BCBS-TX in Texas should have particularly high denial rates (25-30%)
                    denialRate = 25 + Math.random() * 5;
                } else {
                    const variance = (Math.random() - 0.5) * 8; // ±4% variance
                    denialRate = Math.max(5, Math.min(30, baseline * modifier + variance));
                }
                const topReason = topReasons[Math.floor(Math.random() * topReasons.length)];
                
                heatmapData.push({
                    state,
                    payer,
                    denialRate,
                    volume: Math.floor(Math.random() * 8000) + 2000,
                    trend: Math.random() > 0.5 ? 'up' : 'down',
                    topReason,
                    x: payerIndex,
                    y: stateIndex
                });
            });
        });

        this.cache.set('heatmapData', heatmapData);
        return heatmapData;
    }

    /**
     * Generate state performance data for drilldown
     */
    private async generateStatePerformance() {
        const states = ['CA', 'TX', 'FL', 'NY', 'PA'];
        const denialReasons = [
            'Missing Authorization', 'Invalid CPT Code', 'Timely Filing',
            'Duplicate Claim', 'Coverage Terminated', 'Medical Necessity',
            'Invalid NPI', 'Missing Information'
        ];
        
        const statePerformance = states.map(state => {
            const baseClaimsMap: { [key: string]: number } = {
                'CA': 45230,
                'TX': 38450,
                'FL': 32100,
                'NY': 41200,
                'PA': 28900
            };
            
            const baseDenialRateMap: { [key: string]: number } = {
                'CA': 0.12,
                'TX': 0.15,
                'FL': 0.18,
                'NY': 0.14,
                'PA': 0.16
            };
            
            // Select 2-3 random denial reasons for each state
            const numReasons = 2 + Math.floor(Math.random() * 2);
            const selectedReasons = denialReasons
                .sort(() => Math.random() - 0.5)
                .slice(0, numReasons);
            
            return {
                state,
                totalClaims: baseClaimsMap[state] + Math.floor((Math.random() - 0.5) * 2000),
                denialRate: baseDenialRateMap[state] + (Math.random() - 0.5) * 0.02,
                avgProcessingTime: 3.2 + Math.random() * 1.5,
                topDenialReasons: selectedReasons
            };
        });
        
        this.cache.set('statePerformance', statePerformance);
        return statePerformance;
    }

    /**
     * Generate payer performance data for drilldown
     */
    private async generatePayerPerformance() {
        const payers = ['Aetna', 'BCBS-TX', 'Cigna', 'UnitedHealth', 'Humana'];
        const contractStatuses = ['Active', 'Under Review'];
        
        const payerPerformance = payers.map(payer => {
            const baseVolumeMap: { [key: string]: number } = {
                'Aetna': 12500,
                'BCBS-TX': 18200,
                'Cigna': 9800,
                'UnitedHealth': 15600,
                'Humana': 8900
            };
            
            const baseDenialRateMap: { [key: string]: number } = {
                'Aetna': 0.11,
                'BCBS-TX': 0.25, // High denial rate for BCBS-TX
                'Cigna': 0.15,
                'UnitedHealth': 0.12,
                'Humana': 0.17
            };
            
            const baseReimbursementMap: { [key: string]: number } = {
                'Aetna': 850,
                'BCBS-TX': 920,
                'Cigna': 780,
                'UnitedHealth': 890,
                'Humana': 750
            };
            
            // Cigna is more likely to be under review
            const contractStatus = payer === 'Cigna' && Math.random() > 0.3
                ? 'Under Review'
                : 'Active';
            
            return {
                payer,
                claimVolume: baseVolumeMap[payer] + Math.floor((Math.random() - 0.5) * 1000),
                denialRate: baseDenialRateMap[payer] + (Math.random() - 0.5) * 0.02,
                avgReimbursement: baseReimbursementMap[payer] + Math.floor((Math.random() - 0.5) * 50),
                contractStatus
            };
        });
        
        this.cache.set('payerPerformance', payerPerformance);
        return payerPerformance;
    }

    /**
     * Generate denial trends data
     */
    private async generateDenialTrends() {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
        const categories = ['Authorization', 'Coding', 'Eligibility', 'Documentation'];
        
        const denialTrends = months.map((month, monthIndex) => {
            const trends: { [key: string]: number } = {};
            categories.forEach(category => {
                // Create realistic trends with some categories increasing/decreasing
                const baseTrend = 15 + Math.sin(monthIndex * 0.5) * 5;
                const categoryMultiplier = {
                    'Authorization': 1.2,
                    'Coding': 0.9,
                    'Eligibility': 1.1,
                    'Documentation': 0.8
                }[category] || 1;
                
                trends[category] = baseTrend * categoryMultiplier + (Math.random() - 0.5) * 3;
            });
            
            return {
                month,
                ...trends
            };
        });
        
        this.cache.set('denialTrends', denialTrends);
        return denialTrends;
    }

    /**
     * Generate RCM Dashboard data
     */
    private async generateRCMData() {
        const payers = ['BCBS-TX', 'Aetna', 'UnitedHealth', 'Cigna', 'Humana', 'Kaiser', 'Anthem'];
        const denialReasons = ['Missing authorization', 'Invalid CPT code', 'Timely filing', 'Duplicate claim', 'Coverage terminated'];
        const errorTypes = ['AUTH_MISSING', 'INVALID_CODE', 'MISSING_INFO', 'DUPLICATE', 'EXPIRED_COVERAGE'];
        
        // Generate 50-100 claims with realistic distribution
        const numClaims = 50 + Math.floor(Math.random() * 50);
        const claims: RCMClaim[] = [];
        
        for (let i = 0; i < numClaims; i++) {
            const status = this.getWeightedRandomStatus();
            const isDenied = status === 'denied';
            const hasErrors = isDenied && Math.random() > 0.3;
            
            claims.push({
                id: `CLM-${1000 + i}`,
                patientName: `Patient ${i + 1}`,
                claimNumber: `2024-${String(i + 1).padStart(6, '0')}`,
                status,
                amount: Math.floor(Math.random() * 10000) + 500,
                denialReason: isDenied ? denialReasons[Math.floor(Math.random() * denialReasons.length)] : undefined,
                errors: hasErrors ? errorTypes.slice(0, 1 + Math.floor(Math.random() * 2)) : undefined,
                submittedDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
                payer: payers[Math.floor(Math.random() * payers.length)]
            });
        }
        
        const rcmData: RCMData = {
            claims,
            totalClaims: claims.length,
            deniedClaims: claims.filter(c => c.status === 'denied').length,
            pendingClaims: claims.filter(c => c.status === 'pending').length,
            totalRevenue: claims.reduce((sum, c) => sum + c.amount, 0),
            avgProcessingTime: 3.2 + Math.random() * 1.5
        };
        
        this.cache.set('rcmData', rcmData);
        return rcmData;
    }
    
    /**
     * Get weighted random status for realistic distribution
     */
    private getWeightedRandomStatus(): 'pending' | 'denied' | 'approved' | 'processing' {
        const rand = Math.random();
        if (rand < 0.3) return 'pending';
        if (rand < 0.5) return 'denied';
        if (rand < 0.8) return 'approved';
        return 'processing';
    }

    /**
     * Generate Appeals Dashboard data
     */
    private async generateAppealsData() {
        const appealsData = {
            totalAppeals: 247 + Math.floor((Math.random() - 0.5) * 20),
            pendingReview: 89 + Math.floor((Math.random() - 0.5) * 10),
            approved: 112 + Math.floor((Math.random() - 0.5) * 15),
            denied: 46 + Math.floor((Math.random() - 0.5) * 8),
            successRate: 71 + Math.floor((Math.random() - 0.5) * 5),
            agentPerformance: {
                appealAce: 95 + Math.floor((Math.random() - 0.5) * 3),
                denialDestroyer: 88 + Math.floor((Math.random() - 0.5) * 4),
                evidenceExpert: 92 + Math.floor((Math.random() - 0.5) * 3)
            }
        };
        
        this.cache.set('appealsData', appealsData);
        return appealsData;
    }

    /**
     * Generate Compliance Dashboard data
     */
    private async generateComplianceData() {
        const complianceData = {
            overallCompliance: 98.5 + (Math.random() - 0.5) * 1,
            activeViolations: 3 + Math.floor((Math.random() - 0.5) * 2),
            pendingAudits: 7 + Math.floor((Math.random() - 0.5) * 3),
            riskLevel: Math.random() > 0.8 ? 'Medium' : 'Low',
            categoryCompliance: {
                hipaa: 100,
                medicare: 98 + Math.floor((Math.random() - 0.5) * 2),
                stateRegulations: 95 + Math.floor((Math.random() - 0.5) * 3),
                codingStandards: 99 + Math.floor((Math.random() - 0.5) * 1)
            }
        };
        
        this.cache.set('complianceData', complianceData);
        return complianceData;
    }

    /**
     * Generate Admin Dashboard data
     */
    private async generateAdminData() {
        const adminData = {
            systemHealth: {
                apiStatus: 'Operational',
                database: 'Connected',
                aiAgents: { active: 93, total: 93 },
                responseTime: 87 + Math.floor((Math.random() - 0.5) * 10)
            },
            userStats: {
                totalUsers: 1247 + Math.floor((Math.random() - 0.5) * 20),
                activeToday: 892 + Math.floor((Math.random() - 0.5) * 50),
                newThisWeek: 47 + Math.floor((Math.random() - 0.5) * 10),
                pendingApproval: 12 + Math.floor((Math.random() - 0.5) * 5)
            },
            resourceUsage: {
                cpu: 42 + Math.floor((Math.random() - 0.5) * 10),
                memory: 67 + Math.floor((Math.random() - 0.5) * 10),
                storage: 83 + Math.floor((Math.random() - 0.5) * 5)
            }
        };
        
        this.cache.set('adminData', adminData);
        return adminData;
    }

    /**
     * Get RCM data
     */
    getRCMData(): RCMData {
        return this.cache.get('rcmData') || {
            claims: [],
            totalClaims: 0,
            deniedClaims: 0,
            pendingClaims: 0,
            totalRevenue: 0,
            avgProcessingTime: 0
        };
    }

    /**
     * Subscribe to RCM data updates
     */
    subscribeToRCMData(callback: (data: RCMData) => void): () => void {
        this.subscribe('rcmData', callback);
        return () => this.unsubscribe('rcmData', callback);
    }

    /**
     * Get Appeals data
     */
    getAppealsData(): any {
        return this.cache.get('appealsData') || {};
    }

    /**
     * Subscribe to Appeals data updates
     */
    subscribeToAppealsData(callback: (data: any) => void): () => void {
        this.subscribe('appealsData', callback);
        return () => this.unsubscribe('appealsData', callback);
    }

    /**
     * Get Compliance data
     */
    getComplianceData(): any {
        return this.cache.get('complianceData') || {};
    }

    /**
     * Subscribe to Compliance data updates
     */
    subscribeToComplianceData(callback: (data: any) => void): () => void {
        this.subscribe('complianceData', callback);
        return () => this.unsubscribe('complianceData', callback);
    }

    /**
     * Get Admin data
     */
    getAdminData(): any {
        return this.cache.get('adminData') || {};
    }

    /**
     * Subscribe to Admin data updates
     */
    subscribeToAdminData(callback: (data: any) => void): () => void {
        this.subscribe('adminData', callback);
        return () => this.unsubscribe('adminData', callback);
    }

    /**
     * Generate AI Agents data
     */
    private async generateAIAgentsData() {
        const agentTypes = [
            { name: 'ClaimIQ Score Generator', type: 'ML_PREDICTOR' },
            { name: 'Denial Pattern Analyzer', type: 'FRAUD_DETECTOR' },
            { name: 'Appeal Success Predictor', type: 'APPEAL_ANALYZER' },
            { name: 'Documentation Validator', type: 'RULE_ENGINE' },
            { name: 'Compliance Monitor', type: 'COMPLIANCE' },
            { name: 'Revenue Impact Analyzer', type: 'FINANCIAL' },
            { name: 'Prior Auth Optimizer', type: 'AUTH_ENGINE' },
            { name: 'Coding Accuracy Agent', type: 'CODING_VALIDATOR' },
            { name: 'Payer Rules Engine', type: 'PAYER_RULES' },
            { name: 'Clinical Documentation AI', type: 'CLINICAL_DOC' }
        ];

        const agents: AIAgent[] = agentTypes.map((agent, index) => {
            const baseSuccessRate = 85 + Math.random() * 10;
            const baseTotalRuns = 500 + Math.floor(Math.random() * 3000);
            const baseAvgRunTime = 0.5 + Math.random() * 3;
            
            // Determine status with weighted distribution
            let status: 'IDLE' | 'RUNNING' | 'ERROR' | 'MAINTENANCE';
            const statusRand = Math.random();
            if (statusRand < 0.5) {
                status = 'IDLE';
            } else if (statusRand < 0.8) {
                status = 'RUNNING';
            } else if (statusRand < 0.95) {
                status = 'MAINTENANCE';
            } else {
                status = 'ERROR';
            }
            
            // Special case: Revenue Impact Analyzer is often in maintenance
            if (agent.name === 'Revenue Impact Analyzer' && Math.random() > 0.7) {
                status = 'MAINTENANCE';
            }
            
            return {
                id: `agent-${index + 1}`,
                name: agent.name,
                type: agent.type,
                status,
                successRate: parseFloat((baseSuccessRate + (Math.random() - 0.5) * 2).toFixed(1)),
                totalRuns: baseTotalRuns + Math.floor((Math.random() - 0.5) * 100),
                avgRunTime: parseFloat((baseAvgRunTime + (Math.random() - 0.5) * 0.2).toFixed(2)),
                lastRunAt: new Date(Date.now() - Math.random() * 3600000).toISOString(), // Within last hour
                description: `Specialized AI agent for ${agent.name.toLowerCase()}`
            };
        });
        
        this.cache.set('aiAgentsData', agents);
        return agents;
    }

    /**
     * Get AI Agents data
     */
    getAIAgentsData(): AIAgent[] {
        return this.cache.get('aiAgentsData') || [];
    }

    /**
     * Subscribe to AI Agents data updates
     */
    subscribeToAIAgentsData(callback: (data: AIAgent[]) => void): () => void {
        this.subscribe('aiAgentsData', callback);
        return () => this.unsubscribe('aiAgentsData', callback);
    }

    /**
     * Get Analytics data
     */
    getAnalyticsData(): any {
        return {
            metrics: {
                totalClaims: 15234 + Math.floor((Math.random() - 0.5) * 500),
                claimsChange: '+12.5%',
                claimsChangePositive: true,
                denialRate: '23.5%',
                denialRateChange: '-2.3%',
                denialRateChangePositive: true,
                appealSuccessRate: '67.8%',
                appealSuccessChange: '+5.1%',
                appealSuccessChangePositive: true,
                avgProcessingTime: '4.2 days',
                processingTimeChange: '-18%',
                processingTimeChangePositive: true
            },
            heatmapData: this.cache.get('heatmapData') || [],
            performanceData: {
                revenue: this.cache.get('revenueData') || [],
                denialReasons: this.cache.get('denialReasons') || [],
                stateData: this.cache.get('stateData') || [],
                payerData: this.cache.get('payerData') || []
            }
        };
    }

    /**
     * Subscribe to Analytics data updates
     */
    subscribeToAnalyticsData(callback: (data: any) => void): () => void {
        // Create a wrapper to send analytics-specific data
        const analyticsCallback = () => {
            callback(this.getAnalyticsData());
        };
        
        // Subscribe to all relevant data types
        this.subscribe('metrics', analyticsCallback);
        this.subscribe('heatmapData', analyticsCallback);
        this.subscribe('revenueData', analyticsCallback);
        this.subscribe('denialReasons', analyticsCallback);
        
        // Return unsubscribe function
        return () => {
            this.unsubscribe('metrics', analyticsCallback);
            this.unsubscribe('heatmapData', analyticsCallback);
            this.unsubscribe('revenueData', analyticsCallback);
            this.unsubscribe('denialReasons', analyticsCallback);
        };
    }

    /**
     * Generate trend data
     */
    private generateTrend(points: number, min: number, max: number): number[] {
        const trend: number[] = [];
        let current = min + (max - min) / 2;
        
        for (let i = 0; i < points; i++) {
            const change = (Math.random() - 0.5) * (max - min) * 0.1;
            current = Math.max(min, Math.min(max, current + change));
            trend.push(current);
        }
        
        return trend;
    }

    /**
     * Subscribe to data updates
     */
    subscribe(dataType: string, callback: (data: any) => void) {
        if (!this.subscribers.has(dataType)) {
            this.subscribers.set(dataType, new Set());
        }
        this.subscribers.get(dataType)!.add(callback);
        
        // Immediately send cached data if available
        if (this.cache.has(dataType)) {
            callback(this.cache.get(dataType));
        }
    }

    /**
     * Unsubscribe from data updates
     */
    unsubscribe(dataType: string, callback: (data: any) => void) {
        if (this.subscribers.has(dataType)) {
            this.subscribers.get(dataType)!.delete(callback);
        }
    }

    /**
     * Notify subscribers of data updates
     */
    private notifySubscribers(dataType: string) {
        if (this.subscribers.has(dataType) && this.cache.has(dataType)) {
            const data = this.cache.get(dataType);
            this.subscribers.get(dataType)!.forEach(callback => callback(data));
        }
    }

    /**
     * Get data with instant response
     */
    getData(dataType: string): any {
        return this.cache.get(dataType) || null;
    }

    /**
     * Get all dashboard data at once
     */
    getAllDashboardData() {
        return {
            metrics: this.cache.get('metrics') || [],
            denialReasons: this.cache.get('denialReasons') || [],
            revenueData: this.cache.get('revenueData') || [],
            stateData: this.cache.get('stateData') || [],
            payerData: this.cache.get('payerData') || [],
            heatmapData: this.cache.get('heatmapData') || []
        };
    }

    /**
     * Get service status
     */
    getStatus(): { initialized: boolean; dataTypes: string[]; totalRecords: number } {
        const dataTypes = Array.from(this.cache.keys());
        let totalRecords = 0;
        
        dataTypes.forEach(type => {
            const data = this.cache.get(type);
            if (Array.isArray(data)) {
                totalRecords += data.length;
            }
        });

        return {
            initialized: dataTypes.length > 0,
            dataTypes,
            totalRecords
        };
    }

    /**
     * Fetch claims for a specific state/payer cell
     */
    async fetchClaimsForCell(state: string, payer: string): Promise<any[]> {
        // Simulate API call to KokaviYAH'sGuard endpoint
        return new Promise((resolve) => {
            setTimeout(() => {
                const claims = Array.from({ length: 10 }, (_, i) => ({
                    claimId: `CLM-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
                    patientId: `PAT-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
                    amount: Math.floor(Math.random() * 10000) + 1000,
                    denialReason: this.getRandomDenialReason(),
                    dateSubmitted: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString(),
                    dateDenied: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
                    status: 'Denied',
                    provider: `Provider ${Math.floor(Math.random() * 100)}`,
                    procedureCode: `CPT-${Math.floor(Math.random() * 9000) + 1000}`,
                    diagnosisCode: `ICD-${Math.random().toString(36).substr(2, 3).toUpperCase()}`
                }));
                resolve(claims);
            }, 300); // Simulate network delay
        });
    }

    /**
     * Fetch denial trends for a specific state/payer
     */
    async fetchDenialTrends(state: string, payer: string): Promise<any> {
        // Simulate fetching trend data
        return new Promise((resolve) => {
            setTimeout(() => {
                const trends = {
                    daily: Array.from({ length: 30 }, (_, i) => ({
                        date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toLocaleDateString(),
                        rate: Math.random() * 5 + 15
                    })),
                    topReasons: this.cache.get('denialReasons')?.slice(0, 5) || [],
                    avgProcessingTime: Math.random() * 2 + 3,
                    totalVolume: Math.floor(Math.random() * 5000) + 5000
                };
                resolve(trends);
            }, 200);
        });
    }

    /**
     * Fetch payer performance across all states
     */
    async fetchPayerPerformance(payer: string): Promise<any> {
        return new Promise((resolve) => {
            setTimeout(() => {
                const heatmapData = this.cache.get('heatmapData') || [];
                const performance = {
                    overallDenialRate: Math.random() * 10 + 10,
                    stateBreakdown: heatmapData.filter((d: any) => d.payer === payer),
                    monthlyTrend: Array.from({ length: 6 }, (_, i) => ({
                        month: new Date(Date.now() - (5 - i) * 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short' }),
                        rate: Math.random() * 5 + 12
                    })),
                    benchmarkComparison: {
                        industry: 15.2,
                        payer: Math.random() * 5 + 12
                    }
                };
                resolve(performance);
            }, 250);
        });
    }

    /**
     * Generate Webhook data
     */
    private async generateWebhookData() {
        const webhookTypes = [
            { name: 'Claims Processing Webhook', url: 'https://api.claimiq.com/webhooks/claims' },
            { name: 'Denial Notifications', url: 'https://api.claimiq.com/webhooks/denials' },
            { name: 'Appeal Updates', url: 'https://api.claimiq.com/webhooks/appeals' },
            { name: 'Compliance Alerts', url: 'https://api.claimiq.com/webhooks/compliance' },
            { name: 'AI Agent Events', url: 'https://api.claimiq.com/webhooks/ai-agents' },
            { name: 'System Health Monitor', url: 'https://api.claimiq.com/webhooks/health' },
            { name: 'Payer Integration', url: 'https://api.claimiq.com/webhooks/payers' },
            { name: 'Revenue Cycle Events', url: 'https://api.claimiq.com/webhooks/revenue' }
        ];

        const eventTypes = [
            'claim.created', 'claim.updated', 'claim.approved', 'claim.denied',
            'appeal.created', 'appeal.submitted', 'appeal.approved', 'appeal.denied',
            'agent.assigned', 'agent.completed', 'system.alert', 'ai.prediction_generated'
        ];

        const webhooks = webhookTypes.map((webhook, index) => {
            const isActive = Math.random() > 0.2; // 80% active
            const totalCalls = Math.floor(Math.random() * 10000) + 1000;
            const successRate = 0.85 + Math.random() * 0.14; // 85-99% success rate
            const successfulCalls = Math.floor(totalCalls * successRate);
            
            // Select 2-4 random events for each webhook
            const numEvents = 2 + Math.floor(Math.random() * 3);
            const selectedEvents = eventTypes
                .sort(() => Math.random() - 0.5)
                .slice(0, numEvents);

            return {
                id: `webhook-${index + 1}`,
                name: webhook.name,
                url: webhook.url,
                events: selectedEvents,
                active: isActive,
                secret: `whsec_${Math.random().toString(36).substr(2, 32)}`,
                createdAt: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
                updatedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
                lastTriggered: isActive ? new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString() : undefined,
                stats: {
                    totalCalls,
                    successfulCalls,
                    failedCalls: totalCalls - successfulCalls,
                    averageResponseTime: 50 + Math.random() * 450, // 50-500ms
                    lastStatus: isActive ? (Math.random() > 0.1 ? 200 : 500) : undefined
                },
                headers: {
                    'X-API-Key': `key_${Math.random().toString(36).substr(2, 16)}`,
                    'Content-Type': 'application/json'
                },
                retryPolicy: {
                    maxAttempts: 3,
                    initialDelay: 1000,
                    maxDelay: 60000,
                    backoffMultiplier: 2
                }
            };
        });

        this.cache.set('webhookData', webhooks);
        return webhooks;
    }

    /**
     * Get Webhook data
     */
    getWebhookData(): any[] {
        return this.cache.get('webhookData') || [];
    }

    /**
     * Subscribe to Webhook data updates
     */
    subscribeToWebhookData(callback: (data: any[]) => void): () => void {
        this.subscribe('webhookData', callback);
        return () => this.unsubscribe('webhookData', callback);
    }

    /**
     * Get random denial reason
     */
    private getRandomDenialReason(): string {
        const reasons = [
            'Missing Authorization',
            'Invalid CPT Code',
            'Timely Filing',
            'Duplicate Claim',
            'Coverage Terminated',
            'Invalid NPI',
            'Missing Information',
            'Out of Network',
            'Medical Necessity',
            'Coordination of Benefits'
        ];
        return reasons[Math.floor(Math.random() * reasons.length)];
    }

    /**
     * Clean up resources
     */
    destroy() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
        this.cache.clear();
        this.subscribers.clear();
    }
}

// Export singleton instance
export const kokaviyahsGuardDataService = new KokaviyahsGuardDataService();