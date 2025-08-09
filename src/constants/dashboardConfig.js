// Dashboard naming configuration for 2025-ready titles
export const DASHBOARD_NAMES = {
    // Old names mapped to new names
    executive: 'Revenue Intelligence Hub',
    analytics: 'Claims Trend Engine',
    aiAgents: 'AI Control Center',
    appeals: 'Clinical Appeals Studio',
    claims: 'ClaimOps Command Center',
    compliance: 'Audit & Risk Monitor',
    upload: 'Data Ingestion Portal',
    reports: 'Insights & Exports Lab',
    aiInsights: 'Predictive Guidance Console',
    landing: 'Persona Selector Gateway',
    realtime: 'Real-time Data Flow'
};
// Modernized role titles for 2025
export const ROLE_TITLES = {
    executive: 'Revenue Ops Leader',
    analyst: 'Revenue Workflow Engineer',
    nurse: 'Clinical Resolution Officer',
    compliance: 'Risk Governance Analyst',
    admin: 'AI Systems Administrator'
};
// Dashboard routes configuration
export const DASHBOARD_ROUTES = {
    landing: '/',
    executive: '/revenue-intelligence',
    analytics: '/claims-trends',
    aiAgents: '/ai-control',
    appeals: '/clinical-appeals',
    claims: '/claim-ops',
    compliance: '/audit-risk',
    upload: '/data-ingestion',
    reports: '/insights-exports',
    aiInsights: '/predictive-guidance',
    realtime: '/realtime'
};
// Persona configurations for demo mode
export const PERSONAS = [
    {
        id: 'revenue-ops',
        title: ROLE_TITLES.executive,
        icon: '📊',
        description: 'Monitor KPIs, revenue trends, and AI-driven insights',
        primaryDashboards: ['executive', 'analytics', 'reports'],
        demoSteps: [
            { step: 1, action: 'Review revenue KPIs', dashboard: 'executive' },
            { step: 2, action: 'Analyze denial trends', dashboard: 'analytics' },
            { step: 3, action: 'Export monthly report', dashboard: 'reports' }
        ]
    },
    {
        id: 'workflow-engineer',
        title: ROLE_TITLES.analyst,
        icon: '⚙️',
        description: 'Optimize claim workflows and monitor AI agent performance',
        primaryDashboards: ['claims', 'aiAgents', 'analytics'],
        demoSteps: [
            { step: 1, action: 'Check claim queue status', dashboard: 'claims' },
            { step: 2, action: 'Monitor AI agent actions', dashboard: 'aiAgents' },
            { step: 3, action: 'Identify bottlenecks', dashboard: 'analytics' }
        ]
    },
    {
        id: 'clinical-officer',
        title: ROLE_TITLES.nurse,
        icon: '🏥',
        description: 'Manage appeals, generate letters, and track outcomes',
        primaryDashboards: ['appeals', 'claims', 'aiInsights'],
        demoSteps: [
            { step: 1, action: 'Review pending appeals', dashboard: 'appeals' },
            { step: 2, action: 'Generate appeal letter', dashboard: 'appeals' },
            { step: 3, action: 'Check AI recommendations', dashboard: 'aiInsights' }
        ]
    },
    {
        id: 'risk-analyst',
        title: ROLE_TITLES.compliance,
        icon: '🛡️',
        description: 'Monitor compliance, audit trails, and risk metrics',
        primaryDashboards: ['compliance', 'reports', 'analytics'],
        demoSteps: [
            { step: 1, action: 'Review audit logs', dashboard: 'compliance' },
            { step: 2, action: 'Check compliance score', dashboard: 'compliance' },
            { step: 3, action: 'Generate compliance report', dashboard: 'reports' }
        ]
    },
    {
        id: 'ai-admin',
        title: ROLE_TITLES.admin,
        icon: '🤖',
        description: 'Configure AI systems, manage integrations, and monitor performance',
        primaryDashboards: ['aiAgents', 'upload', 'compliance'],
        demoSteps: [
            { step: 1, action: 'Configure AI agents', dashboard: 'aiAgents' },
            { step: 2, action: 'Upload training data', dashboard: 'upload' },
            { step: 3, action: 'Monitor system health', dashboard: 'aiAgents' }
        ]
    }
];
// Demo mode configuration
export const DEMO_CONFIG = {
    autoPlayDelay: 3000, // milliseconds between auto-play steps
    highlightDuration: 2000, // how long to highlight elements
    showTooltips: true,
    showProgressBar: true,
    allowSkip: true,
    allowPause: true
};
// Dashboard configurations for navigation
export const DASHBOARDS = [
    {
        id: 'revenue-intelligence',
        name: DASHBOARD_NAMES.executive,
        path: DASHBOARD_ROUTES.executive,
        icon: 'TrendingUp'
    },
    {
        id: 'claims-trend-engine',
        name: DASHBOARD_NAMES.analytics,
        path: DASHBOARD_ROUTES.analytics,
        icon: 'BarChart2'
    },
    {
        id: 'ai-control-center',
        name: DASHBOARD_NAMES.aiAgents,
        path: DASHBOARD_ROUTES.aiAgents,
        icon: 'Cpu'
    },
    {
        id: 'clinical-appeals-studio',
        name: DASHBOARD_NAMES.appeals,
        path: DASHBOARD_ROUTES.appeals,
        icon: 'Edit3'
    },
    {
        id: 'claimops-command',
        name: DASHBOARD_NAMES.claims,
        path: DASHBOARD_ROUTES.claims,
        icon: 'Activity'
    },
    {
        id: 'audit-risk-monitor',
        name: DASHBOARD_NAMES.compliance,
        path: DASHBOARD_ROUTES.compliance,
        icon: 'Shield'
    },
    {
        id: 'data-ingestion-portal',
        name: DASHBOARD_NAMES.upload,
        path: DASHBOARD_ROUTES.upload,
        icon: 'Upload'
    },
    {
        id: 'insights-exports-lab',
        name: DASHBOARD_NAMES.reports,
        path: DASHBOARD_ROUTES.reports,
        icon: 'FileText'
    },
    {
        id: 'realtime-data-flow',
        name: DASHBOARD_NAMES.realtime,
        path: DASHBOARD_ROUTES.realtime,
        icon: 'Activity'
    }
];
// Color palette for consistent theming
export const CLAIMIQ_COLORS = {
    primary: {
        blue: '#1E3A8A',
        lightBlue: '#3B82F6',
        cyan: '#06B6D4'
    },
    accent: {
        gold: '#F59E0B',
        teal: '#14B8A6',
        red: '#EF4444'
    },
    neutral: {
        dark: '#111827',
        medium: '#6B7280',
        light: '#F3F4F6'
    }
};
