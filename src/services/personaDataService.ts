import { PersonaType } from '../state/demoStore';

interface PersonaData {
    claims: {
        filters?: any;
        sortBy?: string;
        viewMode?: string;
    };
    appeals: {
        filters?: any;
        priorityQueue?: string[];
    };
    analytics: {
        dateRange?: string;
        metrics?: string[];
        comparison?: boolean;
    };
    dashboard: {
        widgets?: string[];
        layout?: string;
    };
}

// Preloaded data configurations for each persona
const personaDataConfigs: Record<PersonaType, PersonaData> = {
    executive: {
        claims: {
            filters: {
                status: ['pending', 'denied'],
                priority: 'high',
                amountRange: { min: 10000, max: null }
            },
            sortBy: 'amount_desc',
            viewMode: 'summary'
        },
        appeals: {
            filters: {
                urgency: 'high',
                potentialValue: { min: 50000 }
            },
            priorityQueue: ['appeal-001', 'appeal-045', 'appeal-078']
        },
        analytics: {
            dateRange: 'last_quarter',
            metrics: ['revenue_impact', 'denial_rate', 'processing_time'],
            comparison: true
        },
        dashboard: {
            widgets: ['revenue_overview', 'denial_trends', 'team_performance', 'ai_insights'],
            layout: 'executive'
        }
    },

    manager: {
        claims: {
            filters: {
                assignedTeam: 'team_a',
                status: ['in_review', 'pending'],
                dueDate: 'this_week'
            },
            sortBy: 'due_date_asc',
            viewMode: 'detailed'
        },
        appeals: {
            filters: {
                assignedTo: 'my_team',
                status: ['open', 'in_progress']
            },
            priorityQueue: ['appeal-023', 'appeal-034', 'appeal-056']
        },
        analytics: {
            dateRange: 'last_month',
            metrics: ['team_productivity', 'sla_compliance', 'workload_distribution'],
            comparison: false
        },
        dashboard: {
            widgets: ['team_overview', 'workload_balance', 'sla_tracker', 'performance_metrics'],
            layout: 'manager'
        }
    },

    analyst: {
        claims: {
            filters: {
                denialReason: ['coding_error', 'documentation'],
                payer: ['BlueCross', 'Aetna'],
                dateRange: { start: '2024-01-01', end: '2024-12-31' }
            },
            sortBy: 'denial_rate_desc',
            viewMode: 'analytical'
        },
        appeals: {
            filters: {
                outcome: ['successful', 'partial'],
                appealReason: ['medical_necessity', 'coding_dispute']
            },
            priorityQueue: []
        },
        analytics: {
            dateRange: 'custom',
            metrics: ['denial_patterns', 'payer_behavior', 'procedure_analysis', 'trend_forecast'],
            comparison: true
        },
        dashboard: {
            widgets: ['pattern_analysis', 'predictive_insights', 'data_explorer', 'report_builder'],
            layout: 'analyst'
        }
    },

    operator: {
        claims: {
            filters: {
                assignedTo: 'current_user',
                status: ['new', 'pending_info'],
                priority: ['urgent', 'high']
            },
            sortBy: 'created_date_asc',
            viewMode: 'workflow'
        },
        appeals: {
            filters: {
                myQueue: true,
                status: ['assigned', 'pending_review']
            },
            priorityQueue: ['appeal-012', 'appeal-015']
        },
        analytics: {
            dateRange: 'today',
            metrics: ['personal_productivity', 'accuracy_rate', 'processing_speed'],
            comparison: false
        },
        dashboard: {
            widgets: ['my_queue', 'quick_actions', 'daily_stats', 'recent_activity'],
            layout: 'operator'
        }
    }
};

// Sample data generators for each persona
const generateClaimsData = (persona: PersonaType) => {
    const baseClaimsCount = {
        executive: 1247,
        manager: 156,
        analyst: 892,
        operator: 42
    };

    const claimTemplates = {
        executive: [
            {
                id: 'CLM-2024-0001',
                amount: 125000,
                status: 'denied',
                payer: 'BlueCross',
                denialReason: 'Medical necessity not established',
                riskScore: 85,
                appealPotential: 'high'
            },
            {
                id: 'CLM-2024-0002',
                amount: 87500,
                status: 'pending',
                payer: 'Aetna',
                riskScore: 72,
                processingDays: 15
            }
        ],
        manager: [
            {
                id: 'CLM-2024-0101',
                amount: 15000,
                status: 'in_review',
                assignedTo: 'John Doe',
                team: 'Team A',
                slaStatus: 'at_risk',
                dueIn: '2 days'
            },
            {
                id: 'CLM-2024-0102',
                amount: 8500,
                status: 'pending',
                assignedTo: 'Jane Smith',
                team: 'Team A',
                slaStatus: 'on_track'
            }
        ],
        analyst: [
            {
                id: 'CLM-2024-0201',
                amount: 45000,
                status: 'denied',
                denialCode: 'CO-50',
                pattern: 'recurring_documentation',
                similarCases: 23,
                successRate: 0.78
            }
        ],
        operator: [
            {
                id: 'CLM-2024-0301',
                amount: 5500,
                status: 'new',
                priority: 'urgent',
                assignedTime: '10:30 AM',
                estimatedTime: '15 min',
                requiredDocs: ['EOB', 'Medical Records']
            }
        ]
    };

    return {
        total: baseClaimsCount[persona],
        data: claimTemplates[persona] || []
    };
};

const generateMetricsData = (persona: PersonaType) => {
    const metricsMap = {
        executive: {
            totalRevenue: 23500000,
            revenueAtRisk: 2300000,
            denialRate: 12.5,
            appealSuccessRate: 78,
            avgProcessingTime: 3.2,
            aiAutomationRate: 45,
            monthlyTrend: '+15%',
            projectedSavings: 850000
        },
        manager: {
            teamProductivity: 94,
            slaCompliance: 96.5,
            avgHandleTime: 18.5,
            backlog: 48,
            teamUtilization: 87,
            qualityScore: 98.2,
            dailyProcessed: 156,
            pendingReviews: 23
        },
        analyst: {
            patternsIdentified: 28,
            dataPointsAnalyzed: 50000,
            accuracyRate: 99.2,
            reportsGenerated: 12,
            insightsDelivered: 45,
            forecastAccuracy: 92,
            anomaliesDetected: 7,
            trendsIdentified: 15
        },
        operator: {
            claimsProcessed: 42,
            avgProcessingTime: 3.2,
            accuracyRate: 98,
            dailyTarget: 50,
            completionRate: 84,
            firstPassRate: 95,
            escalations: 2,
            pendingTasks: 15
        }
    };

    return metricsMap[persona] || {};
};

const generateRecentActivity = (persona: PersonaType) => {
    const activityMap = {
        executive: [
            { action: 'Reviewed Q4 denial trends report', time: '2 hours ago', impact: 'high' },
            { action: 'Approved new AI automation strategy', time: '4 hours ago', impact: 'high' },
            { action: 'Analyzed revenue impact dashboard', time: '1 day ago', impact: 'medium' }
        ],
        manager: [
            { action: 'Assigned high-priority claims to team', time: '30 minutes ago', impact: 'medium' },
            { action: 'Reviewed team performance metrics', time: '2 hours ago', impact: 'low' },
            { action: 'Updated SLA thresholds', time: '3 hours ago', impact: 'high' }
        ],
        analyst: [
            { action: 'Generated denial pattern analysis', time: '1 hour ago', impact: 'high' },
            { action: 'Created predictive model for Q1', time: '3 hours ago', impact: 'high' },
            { action: 'Exported payer behavior report', time: '5 hours ago', impact: 'medium' }
        ],
        operator: [
            { action: 'Processed claim CLM-2024-0301', time: '15 minutes ago', impact: 'low' },
            { action: 'Updated documentation for 3 claims', time: '1 hour ago', impact: 'medium' },
            { action: 'Resolved complex eligibility case', time: '2 hours ago', impact: 'high' }
        ]
    };

    return activityMap[persona] || [];
};

// Main service class
class PersonaDataService {
    private currentPersona: PersonaType = 'executive';

    setPersona(persona: PersonaType) {
        this.currentPersona = persona;
    }

    getPersonaConfig(): PersonaData {
        return personaDataConfigs[this.currentPersona];
    }

    getClaimsData() {
        return generateClaimsData(this.currentPersona);
    }

    getMetricsData() {
        return generateMetricsData(this.currentPersona);
    }

    getRecentActivity() {
        return generateRecentActivity(this.currentPersona);
    }

    getDefaultFilters() {
        return personaDataConfigs[this.currentPersona].claims.filters || {};
    }

    getDashboardLayout() {
        return personaDataConfigs[this.currentPersona].dashboard;
    }

    // Apply persona-specific data to API responses
    enhanceApiResponse(endpoint: string, data: any): any {
        const config = this.getPersonaConfig();

        switch (endpoint) {
            case '/api/claims':
                return {
                    ...data,
                    filters: config.claims.filters,
                    viewMode: config.claims.viewMode
                };

            case '/api/appeals':
                return {
                    ...data,
                    priorityQueue: config.appeals.priorityQueue
                };

            case '/api/analytics/metrics':
                return {
                    ...data,
                    personaMetrics: this.getMetricsData()
                };

            case '/api/dashboard':
                return {
                    ...data,
                    layout: config.dashboard.layout,
                    widgets: config.dashboard.widgets,
                    recentActivity: this.getRecentActivity()
                };

            default:
                return data;
        }
    }

    // Get initial state for stores based on persona
    getInitialStoreState() {
        const config = this.getPersonaConfig();

        return {
            claims: {
                filters: config.claims.filters || {},
                sortBy: config.claims.sortBy || 'created_date_desc',
                viewMode: config.claims.viewMode || 'standard'
            },
            appeals: {
                filters: config.appeals.filters || {},
                priorityQueue: config.appeals.priorityQueue || []
            },
            analytics: {
                dateRange: config.analytics.dateRange || 'last_30_days',
                selectedMetrics: config.analytics.metrics || [],
                comparisonEnabled: config.analytics.comparison || false
            },
            dashboard: {
                activeWidgets: config.dashboard.widgets || [],
                layout: config.dashboard.layout || 'default'
            }
        };
    }

    // Preload data when switching personas
    async preloadPersonaData() {
        const promises = [
            // Simulate API calls with persona-specific data
            new Promise(resolve => setTimeout(() => resolve(this.getClaimsData()), 100)),
            new Promise(resolve => setTimeout(() => resolve(this.getMetricsData()), 150)),
            new Promise(resolve => setTimeout(() => resolve(this.getRecentActivity()), 200))
        ];

        const [claims, metrics, activity] = await Promise.all(promises);

        return {
            claims,
            metrics,
            activity,
            config: this.getPersonaConfig()
        };
    }
}

// Export singleton instance
export const personaDataService = new PersonaDataService();

// Hook for React components
export const usePersonaData = () => {
    const personaDataService = new PersonaDataService();
    return {
        getClaimsData: () => personaDataService.getClaimsData(),
        getMetricsData: () => personaDataService.getMetricsData(),
        getRecentActivity: () => personaDataService.getRecentActivity(),
        getPersonaConfig: () => personaDataService.getPersonaConfig(),
        preloadPersonaData: () => personaDataService.preloadPersonaData()
    };
};

export default personaDataService;