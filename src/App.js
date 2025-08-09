import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ExecutiveDashboard } from './components/dashboards/ExecutiveDashboard';
import SignIn from './pages/SignIn';
import LandingDashboard from './pages/LandingDashboard';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import DenialDetailView from './pages/DenialDetailView';
import ClaimReviewQueue from './pages/ClaimReviewQueue';
import ClaimReviewQueueTest from './pages/ClaimReviewQueueTest';
import DirectClaimTest from './pages/DirectClaimTest';
import AIAgentsDashboard from './pages/AIAgentsDashboard';
import AppealsManagement from './pages/AppealsManagement';
import ClaimsProcessing from './pages/ClaimsProcessing';
import { RCMDashboard } from './components/dashboards/RCMDashboard';
import ComplianceDashboard from './pages/ComplianceDashboard';
import UploadCenter from './pages/UploadCenter';
import ReportsCenter from './pages/ReportsCenter';
import RealtimeDashboard from './pages/RealtimeDashboard';
import AdminDashboard from './pages/AdminDashboard';
import OperationsDashboard from './pages/OperationsDashboard';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import AppShell from './components/AppShell';
import { UnifiedDashboard } from './components/UnifiedDashboard';
import { RoleProvider } from './components/RoleBasedUIFilter';
import { BreadcrumbProvider } from './components/BreadcrumbNavigation';
import { ThemeProvider } from 'styled-components';
import GlobalStyles from './assets/styles/GlobalStyles';
import theme from './assets/styles/theme';
import { useEffect } from 'react';
import { ToastProvider } from './contexts/ToastContext';
import { ApiProvider } from './contexts/ApiContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DASHBOARD_ROUTES } from './constants/dashboardConfig';
import { HoverEffectProvider } from './components/animations/GlobalHoverIntegration';
import DemoBar from './components/DemoBar';
import { AnimatePresence } from 'framer-motion';
import { AgentSimulatorToggle } from './components/demo/EmbeddedAgentSimulator';
import { AuditLoggerToggle } from './components/demo/AuditLoggerOverlay';
import ResetManager from './components/ResetManager';
import JourneyAssessment from './components/demo/JourneyAssessment';
import DiagnosticPanel from './components/DiagnosticPanel';
import ConsoleViewer from './components/ConsoleViewer';
import { kokaviyahsGuardDataService } from './services/KokaviyahsGuardDataService';
import { KokaviyahsGuardStatus } from './components/KokaviyahsGuardStatus';
import KokaviyahsGuardDashboard from './pages/KokaviyahsGuardDashboard';
// Import Monitoring System
import { MonitoringProvider } from './contexts/MonitoringContext';
import { MonitoringDemo } from './components/MonitoringDemo';
import { AgentShiftsDashboard } from './components/dashboards/AgentShiftsDashboard';
import { ModalTestingDashboard } from './components/dashboards/ModalTestingDashboard';
// DIAGNOSTIC: Import Modal Action Example to check if it's being used
import ModalActionExample from './components/ModalActionExample';
// Navigation Performance Monitor
import NavigationPerformanceMonitor from './components/NavigationPerformanceMonitor';
import { useNavigationPerformance } from './hooks/useNavigationPerformance';
// Import the new RoleProtectedRoute
import { RoleProtectedRoute } from './components/RoleProtectedRoute';
import { UserRole } from './types/auth';
// Legacy Protected Route component (for backward compatibility)
const ProtectedRoute = ({ children }) => {
    const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
    return isAuthenticated ? _jsx(_Fragment, { children: children }) : _jsx(Navigate, { to: "/signin", replace: true });
};
// Layout component for authenticated pages using AppShell
const AuthenticatedLayout = ({ children }) => {
    return (_jsx(AppShell, { children: children }));
};
// Separate component to handle routes with auth context
function AppRoutes() {
    const location = useLocation();
    const { isAuthenticated, isLoading } = useAuth();
    const { startNavigation } = useNavigationPerformance();
    useEffect(() => {
        // Debug navigation changes
        console.log('[App] Location changed:', {
            pathname: location.pathname,
            search: location.search,
            state: location.state,
            key: location.key
        });
        // RBAC DEBUG: Check route protection
        console.log('[RBAC DEBUG] Route Protection Analysis:', {
            currentPath: location.pathname,
            protectionType: 'Simple ProtectedRoute (auth only, no role check)',
            issue: 'Routes are NOT using KokaviyahsGuardProtectedRoute',
            recommendation: 'Should use KokaviyahsGuardProtectedRoute for role-based access'
        });
    }, [location]);
    // Initialize console capture on mount
    useEffect(() => {
        // Console capture is automatically initialized when imported
        console.log('[App] ClaimIQ Application Started');
        console.log('[App] Console capture initialized');
        // DIAGNOSTIC: Check if Modal Action Registry components exist
        console.log('[DIAGNOSTIC] Modal Action Registry Check:');
        console.log('- ModalActionExample component exists:', typeof ModalActionExample !== 'undefined');
        console.log('- Current routes:', window.location.pathname);
        // Initialize KokaviYAH'sGuard Data Service
        console.log('[KokaviYAH\'sGuard] Initializing data service...');
        // Monitoring System is now handled by MonitoringProvider
        console.log('[Monitoring] Using global MonitoringProvider for dashboard monitoring');
        // DIAGNOSTIC: Check KokaviYAH'sGuard authentication layer
        console.log('\n[KokaviYAH\'sGuard Authentication Layer Check]');
        console.log('==============================================');
        // Check if authentication agents are available
        try {
            // Import the main KokaviYAH'sGuard instance
            import('./agents/KokaviyahsGuard').then(module => {
                const { kokaviyahsGuard } = module;
                console.log('[KokaviYAH\'sGuard] Main instance available:', !!kokaviyahsGuard);
                // Check system status
                const systemStatus = kokaviyahsGuard.getSystemStatus();
                console.log('[KokaviYAH\'sGuard] System Status:', systemStatus);
                // Check for authentication agents
                console.log('[KokaviYAH\'sGuard] Checking for authentication agents...');
                console.log('- Status:', systemStatus.status);
                console.log('- Superagents:', systemStatus.superagents);
                // Initialize if not already initialized
                if (systemStatus.status === 'NOT_INITIALIZED') {
                    console.log('[KokaviYAH\'sGuard] System not initialized, initializing now...');
                    kokaviyahsGuard.initialize({
                        enableAllAgents: true
                    }).then(() => {
                        console.log('[KokaviYAH\'sGuard] ✅ System initialized successfully');
                        const newStatus = kokaviyahsGuard.getSystemStatus();
                        console.log('[KokaviYAH\'sGuard] Updated status:', newStatus);
                    }).catch(error => {
                        console.error('[KokaviYAH\'sGuard] ❌ Failed to initialize:', error);
                    });
                }
            }).catch(error => {
                console.error('[KokaviYAH\'sGuard] Failed to import main instance:', error);
            });
            // Check master orchestrator
            import('./agents/KokaviyahsGuard/core/MasterOrchestrator').then(module => {
                const { masterOrchestrator } = module;
                console.log('[KokaviYAH\'sGuard] Master Orchestrator available:', !!masterOrchestrator);
                // Get system health
                const health = masterOrchestrator.getSystemHealth();
                console.log('[KokaviYAH\'sGuard] System Health:', health);
            }).catch(error => {
                console.error('[KokaviYAH\'sGuard] Failed to import master orchestrator:', error);
            });
        }
        catch (error) {
            console.error('[KokaviYAH\'sGuard] Error checking authentication layer:', error);
        }
        // Wait a moment for the service to initialize its data
        setTimeout(() => {
            try {
                const status = kokaviyahsGuardDataService.getStatus();
                console.log('[KokaviYAH\'sGuard] Data service status:', status);
                console.log('[KokaviYAH\'sGuard] Service initialized:', status.initialized);
                console.log('[KokaviYAH\'sGuard] Available data types:', status.dataTypes);
                console.log('[KokaviYAH\'sGuard] Total records:', status.totalRecords);
                // Test getting some data
                const metrics = kokaviyahsGuardDataService.getData('metrics');
                console.log('[KokaviYAH\'sGuard] Sample metrics available:', metrics ? metrics.length : 0);
            }
            catch (error) {
                console.error('[KokaviYAH\'sGuard] Failed to check data service status:', error);
            }
        }, 1000); // Give the service 1 second to initialize
    }, []);
    // Show loading screen while authentication is initializing
    if (isLoading) {
        return (_jsx("div", { style: {
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
            }, children: _jsxs("div", { style: { textAlign: 'center' }, children: [_jsx("h2", { children: "Loading ClaimIQ..." }), _jsx("p", { children: "Initializing authentication..." })] }) }));
    }
    return (_jsxs(_Fragment, { children: [_jsxs(Routes, { children: [_jsx(Route, { path: "/signin", element: isAuthenticated ? _jsx(Navigate, { to: "/", replace: true }) : _jsx(SignIn, {}) }), _jsx(Route, { path: "/", element: _jsx(RoleProtectedRoute, { children: _jsx(AuthenticatedLayout, { children: _jsx(LandingDashboard, {}) }) }) }), _jsx(Route, { path: "/dashboard", element: _jsx(RoleProtectedRoute, { children: _jsx(AuthenticatedLayout, { children: _jsx(LandingDashboard, {}) }) }) }), _jsx(Route, { path: DASHBOARD_ROUTES.executive, element: _jsx(RoleProtectedRoute, { requiredRoles: [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.ANALYST], children: _jsx(AuthenticatedLayout, { children: _jsx(ExecutiveDashboard, {}) }) }) }), _jsx(Route, { path: "/executive-dashboard", element: _jsx(Navigate, { to: DASHBOARD_ROUTES.executive, replace: true }) }), _jsx(Route, { path: "/dashboard/executive", element: _jsx(RoleProtectedRoute, { requiredRoles: [UserRole.ADMIN, UserRole.SUPERVISOR], children: _jsx(AuthenticatedLayout, { children: _jsx(ExecutiveDashboard, {}) }) }) }), _jsx(Route, { path: DASHBOARD_ROUTES.analytics, element: _jsx(ProtectedRoute, { children: _jsx(AuthenticatedLayout, { children: _jsx(AnalyticsDashboard, {}) }) }) }), _jsx(Route, { path: "/analytics", element: _jsx(Navigate, { to: DASHBOARD_ROUTES.analytics, replace: true }) }), _jsx(Route, { path: "/dashboard/rcm", element: _jsx(RoleProtectedRoute, { requiredRoles: [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AGENT], children: _jsx(AuthenticatedLayout, { children: _jsx(RCMDashboard, {}) }) }) }), _jsx(Route, { path: DASHBOARD_ROUTES.aiAgents, element: _jsx(RoleProtectedRoute, { requiredRoles: [UserRole.ADMIN, UserRole.SUPERVISOR], children: _jsx(AuthenticatedLayout, { children: _jsx(AIAgentsDashboard, {}) }) }) }), _jsx(Route, { path: "/ai-agents", element: _jsx(Navigate, { to: DASHBOARD_ROUTES.aiAgents, replace: true }) }), _jsx(Route, { path: DASHBOARD_ROUTES.appeals, element: _jsx(ProtectedRoute, { children: _jsx(AuthenticatedLayout, { children: _jsx(AppealsManagement, {}) }) }) }), _jsx(Route, { path: "/appeals", element: _jsx(Navigate, { to: DASHBOARD_ROUTES.appeals, replace: true }) }), _jsx(Route, { path: "/dashboard/appeals", element: _jsx(RoleProtectedRoute, { requiredRoles: [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AGENT], children: _jsx(AuthenticatedLayout, { children: _jsx(AppealsManagement, {}) }) }) }), _jsx(Route, { path: DASHBOARD_ROUTES.claims, element: _jsx(RoleProtectedRoute, { requiredRoles: [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AGENT], children: _jsx(AuthenticatedLayout, { children: _jsx(ClaimsProcessing, {}) }) }) }), _jsx(Route, { path: "/claims", element: _jsx(Navigate, { to: DASHBOARD_ROUTES.claims, replace: true }) }), _jsx(Route, { path: DASHBOARD_ROUTES.compliance, element: _jsx(RoleProtectedRoute, { requiredRoles: [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AUDITOR], children: _jsx(AuthenticatedLayout, { children: _jsx(ComplianceDashboard, {}) }) }) }), _jsx(Route, { path: "/compliance", element: _jsx(Navigate, { to: DASHBOARD_ROUTES.compliance, replace: true }) }), _jsx(Route, { path: "/dashboard/compliance", element: _jsx(RoleProtectedRoute, { requiredRoles: [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AUDITOR], children: _jsx(AuthenticatedLayout, { children: _jsx(ComplianceDashboard, {}) }) }) }), _jsx(Route, { path: DASHBOARD_ROUTES.upload, element: _jsx(ProtectedRoute, { children: _jsx(AuthenticatedLayout, { children: _jsx(UploadCenter, {}) }) }) }), _jsx(Route, { path: "/upload", element: _jsx(Navigate, { to: DASHBOARD_ROUTES.upload, replace: true }) }), _jsx(Route, { path: DASHBOARD_ROUTES.reports, element: _jsx(ProtectedRoute, { children: _jsx(AuthenticatedLayout, { children: _jsx(ReportsCenter, {}) }) }) }), _jsx(Route, { path: "/reports", element: _jsx(Navigate, { to: DASHBOARD_ROUTES.reports, replace: true }) }), _jsx(Route, { path: "/logs", element: _jsx(ProtectedRoute, { children: _jsx(AuthenticatedLayout, { children: _jsx("div", { children: "System Logs (Coming Soon)" }) }) }) }), _jsx(Route, { path: "/admin", element: _jsx(ProtectedRoute, { children: _jsx(AuthenticatedLayout, { children: _jsx(AdminDashboard, {}) }) }) }), _jsx(Route, { path: "/dashboard/admin", element: _jsx(RoleProtectedRoute, { requiredRoles: [UserRole.ADMIN], children: _jsx(AuthenticatedLayout, { children: _jsx(AdminDashboard, {}) }) }) }), _jsx(Route, { path: "/operations", element: _jsx(RoleProtectedRoute, { requiredRoles: [UserRole.ADMIN, UserRole.SUPERVISOR], children: _jsx(AuthenticatedLayout, { children: _jsx(OperationsDashboard, {}) }) }) }), _jsx(Route, { path: "/kokaviyahs-guard", element: _jsx(RoleProtectedRoute, { requiredRoles: [UserRole.ADMIN, UserRole.SUPERVISOR], children: _jsx(AuthenticatedLayout, { children: _jsx(KokaviyahsGuardDashboard, {}) }) }) }), _jsx(Route, { path: "/analytics/denial-detail", element: _jsx(ProtectedRoute, { children: _jsx(AuthenticatedLayout, { children: _jsx(DenialDetailView, {}) }) }) }), _jsx(Route, { path: "/claim-review-queue", element: _jsx(RoleProtectedRoute, { requiredRoles: [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AGENT], children: _jsx(AuthenticatedLayout, { children: _jsx(ClaimReviewQueue, {}) }) }) }), _jsx(Route, { path: "/claim-review-test", element: _jsx(RoleProtectedRoute, { requiredRoles: [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AGENT], children: _jsx(AuthenticatedLayout, { children: _jsx(ClaimReviewQueueTest, {}) }) }) }), _jsx(Route, { path: "/direct-test", element: _jsx(ProtectedRoute, { children: _jsx(AuthenticatedLayout, { children: _jsx(DirectClaimTest, {}) }) }) }), _jsx(Route, { path: "/unified", element: _jsx(ProtectedRoute, { children: _jsx(AuthenticatedLayout, { children: _jsx(UnifiedDashboard, {}) }) }) }), _jsx(Route, { path: "/realtime", element: _jsx(ProtectedRoute, { children: _jsx(AuthenticatedLayout, { children: _jsx(RealtimeDashboard, {}) }) }) }), _jsx(Route, { path: "/settings", element: _jsx(ProtectedRoute, { children: _jsx(AuthenticatedLayout, { children: _jsx(Settings, {}) }) }) }), _jsx(Route, { path: "/profile", element: _jsx(ProtectedRoute, { children: _jsx(AuthenticatedLayout, { children: _jsx(Profile, {}) }) }) }), _jsx(Route, { path: "/journey-assessment", element: _jsx(ProtectedRoute, { children: _jsx(AuthenticatedLayout, { children: _jsx(JourneyAssessment, {}) }) }) }), _jsx(Route, { path: "/test-modal-registry", element: _jsx(ProtectedRoute, { children: _jsx(AuthenticatedLayout, { children: _jsx(ModalActionExample, {}) }) }) }), _jsx(Route, { path: "/monitoring-demo", element: _jsx(RoleProtectedRoute, { requiredRoles: [UserRole.ADMIN, UserRole.SUPERVISOR], children: _jsx(AuthenticatedLayout, { children: _jsx(MonitoringDemo, {}) }) }) }), _jsx(Route, { path: "/agent-shifts", element: _jsx(RoleProtectedRoute, { requiredRoles: [UserRole.ADMIN, UserRole.SUPERVISOR], children: _jsx(AuthenticatedLayout, { children: _jsx(AgentShiftsDashboard, {}) }) }) }), _jsx(Route, { path: "/modal-testing", element: _jsx(RoleProtectedRoute, { requiredRoles: [UserRole.ADMIN, UserRole.SUPERVISOR], children: _jsx(AuthenticatedLayout, { children: _jsx(ModalTestingDashboard, {}) }) }) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: isAuthenticated ? "/" : "/signin", replace: true }) })] }), _jsx(AnimatePresence, { children: isAuthenticated && _jsx(DemoBar, {}) }), isAuthenticated && _jsx(AgentSimulatorToggle, {}), isAuthenticated && _jsx(AuditLoggerToggle, {}), isAuthenticated && _jsx(ResetManager, {}), _jsx(DiagnosticPanel, {}), _jsx(ConsoleViewer, {}), isAuthenticated && _jsx(KokaviyahsGuardStatus, {}), isAuthenticated && _jsx(NavigationPerformanceMonitor, {})] }));
}
function App() {
    return (_jsxs(ThemeProvider, { theme: theme, children: [_jsx(GlobalStyles, {}), _jsx(HoverEffectProvider, { children: _jsx(ToastProvider, { children: _jsx(ApiProvider, { children: _jsx(AuthProvider, { children: _jsx(RoleProvider, { children: _jsx(BreadcrumbProvider, { children: _jsx(MonitoringProvider, { children: _jsx(AppRoutes, {}) }) }) }) }) }) }) })] }));
}
export default App;
