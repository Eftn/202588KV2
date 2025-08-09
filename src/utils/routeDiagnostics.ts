// Route diagnostics utility to identify mismatches
export const routeDiagnostics = {
    // Expected routes from user journeys
    expectedRoutes: {
        executive: '/dashboard/executive',
        rcm: '/dashboard/rcm',
        appeals: '/dashboard/appeals',
        compliance: '/dashboard/compliance',
        admin: '/dashboard/admin'
    },

    // Actual routes from dashboardConfig.ts
    configuredRoutes: {
        executive: '/revenue-intelligence',
        analytics: '/claims-trends',
        appeals: '/clinical-appeals',
        compliance: '/audit-risk',
        admin: '/admin'
    },

    // Routes in AppShell.tsx toggle bar
    appShellRoutes: {
        executive: '/revenue-intelligence-hub',
        rcmAnalyst: '/claims-trend-engine',
        appealsNurse: '/clinical-appeals-studio',
        compliance: '/audit-risk-monitor',
        admin: '/admin'
    },

    // Log all route mismatches
    logRouteMismatches: () => {
        console.group('🚨 Route Mismatch Diagnostics');

        console.log('Expected Routes (from user journeys):');
        console.table(routeDiagnostics.expectedRoutes);

        console.log('\nConfigured Routes (dashboardConfig.ts):');
        console.table(routeDiagnostics.configuredRoutes);

        console.log('\nAppShell Toggle Routes:');
        console.table(routeDiagnostics.appShellRoutes);

        console.log('\n❌ Mismatches Found:');
        console.log('- Executive: expects /dashboard/executive, got multiple variants');
        console.log('- RCM: expects /dashboard/rcm, no direct mapping exists');
        console.log('- Appeals: expects /dashboard/appeals, got /clinical-appeals variants');
        console.log('- Compliance: expects /dashboard/compliance, got /audit-risk variants');
        console.log('- Admin: ✅ Correctly mapped to /admin');

        console.groupEnd();
    },

    // Check if a route exists
    checkRoute: (path: string): boolean => {
        const allRoutes = [
            '/',
            '/signin',
            '/dashboard',
            // Journey-specific routes (aliases)
            '/dashboard/executive',
            '/dashboard/rcm',
            '/dashboard/analyst',
            '/dashboard/appeals',
            '/dashboard/nurse',
            '/dashboard/compliance',
            '/dashboard/admin',
            // Actual application routes
            '/revenue-intelligence',
            '/revenue-intelligence-hub',
            '/claims-trends',
            '/claims-processing',
            '/claims-trend-engine',
            '/clinical-appeals',
            '/appeals-management',
            '/clinical-appeals-studio',
            '/audit-risk',
            '/compliance-monitoring',
            '/audit-risk-monitor',
            '/admin',
            '/ai-control',
            '/ai-agents',
            '/claim-ops',
            '/data-ingestion',
            '/insights-exports',
            '/realtime',
            '/unified',
            '/analytics/denial-detail'
        ];

        return allRoutes.includes(path);
    }
};

// Auto-run diagnostics when imported
if (typeof window !== 'undefined') {
    (window as any).routeDiagnostics = routeDiagnostics;
    console.log('💡 Route diagnostics loaded. Run window.routeDiagnostics.logRouteMismatches() to see issues.');
}