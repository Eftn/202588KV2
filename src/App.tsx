// @ts-nocheck
console.log('[App.tsx] File loading started at', new Date().toISOString());
console.log('[App.tsx] typeof window:', typeof window);
console.log('[App.tsx] typeof BaseAgent:', typeof (globalThis as any).BaseAgent);
console.log('[App.tsx] Current URL:', window.location.href);

import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
console.log('[App.tsx] React Router imports successful');

try {
  console.log('[App.tsx] Starting component imports...');
  
  var ExecutiveDashboard = require('./components/dashboards/ExecutiveDashboard').ExecutiveDashboard;
  console.log('[App.tsx] ✓ ExecutiveDashboard imported');
  
  var SignIn = require('./pages/SignIn').default;
  console.log('[App.tsx] ✓ SignIn imported');
  
  var LandingDashboard = require('./pages/LandingDashboard').default;
  console.log('[App.tsx] ✓ LandingDashboard imported');
  
  var AnalyticsDashboard = require('./pages/AnalyticsDashboard').default;
  console.log('[App.tsx] ✓ AnalyticsDashboard imported');
  
  var DenialDetailView = require('./pages/DenialDetailView').default;
  console.log('[App.tsx] ✓ DenialDetailView imported');
  
  var ClaimReviewQueue = require('./pages/ClaimReviewQueue').default;
  console.log('[App.tsx] ✓ ClaimReviewQueue imported');
  
  var ClaimReviewQueueTest = require('./pages/ClaimReviewQueueTest').default;
  console.log('[App.tsx] ✓ ClaimReviewQueueTest imported');
  
  var DirectClaimTest = require('./pages/DirectClaimTest').default;
  console.log('[App.tsx] ✓ DirectClaimTest imported');
  
  var AIAgentsDashboard = require('./pages/AIAgentsDashboard').default;
  console.log('[App.tsx] ✓ AIAgentsDashboard imported');
  
  var AppealsManagement = require('./pages/AppealsManagement').default;
  console.log('[App.tsx] ✓ AppealsManagement imported');
  
  var ClaimsProcessing = require('./pages/ClaimsProcessing').default;
  console.log('[App.tsx] ✓ ClaimsProcessing imported');
  
  var RCMDashboard = require('./components/dashboards/RCMDashboard').RCMDashboard;
  console.log('[App.tsx] ✓ RCMDashboard imported');
  
  var ComplianceDashboard = require('./pages/ComplianceDashboard').default;
  console.log('[App.tsx] ✓ ComplianceDashboard imported');
  
  var UploadCenter = require('./pages/UploadCenter').default;
  console.log('[App.tsx] ✓ UploadCenter imported');
  
  var ReportsCenter = require('./pages/ReportsCenter').default;
  console.log('[App.tsx] ✓ ReportsCenter imported');
  
  var RealtimeDashboard = require('./pages/RealtimeDashboard').default;
  console.log('[App.tsx] ✓ RealtimeDashboard imported');
  
  var AdminDashboard = require('./pages/AdminDashboard').default;
  console.log('[App.tsx] ✓ AdminDashboard imported');
  
  var OperationsDashboard = require('./pages/OperationsDashboard').default;
  console.log('[App.tsx] ✓ OperationsDashboard imported');
  
  var Settings = require('./pages/Settings').default;
  console.log('[App.tsx] ✓ Settings imported');
  
  var Profile = require('./pages/Profile').default;
  console.log('[App.tsx] ✓ Profile imported');
  
  var AppShell = require('./components/AppShell').default;
  console.log('[App.tsx] ✓ AppShell imported');
  
  var UnifiedDashboard = require('./components/UnifiedDashboard').UnifiedDashboard;
  console.log('[App.tsx] ✓ UnifiedDashboard imported');
  
} catch (error) {
  console.error('[App.tsx] ERROR importing components:', error);
  console.error('[App.tsx] Failed component:', error.message);
}
try {
  console.log('[App.tsx] Starting provider imports...');
  
  var RoleProvider = require('./components/RoleBasedUIFilter').RoleProvider;
  console.log('[App.tsx] ✓ RoleProvider imported');
  
  var BreadcrumbProvider = require('./components/BreadcrumbNavigation').BreadcrumbProvider;
  console.log('[App.tsx] ✓ BreadcrumbProvider imported');
  
  var ThemeProvider = require('styled-components').ThemeProvider;
  console.log('[App.tsx] ✓ ThemeProvider imported');
  
  var GlobalStyles = require('./assets/styles/GlobalStyles').default;
  console.log('[App.tsx] ✓ GlobalStyles imported');
  
  var theme = require('./assets/styles/theme').default;
  console.log('[App.tsx] ✓ theme imported');
  
  var React = require('react');
  var useState = React.useState;
  var useEffect = React.useEffect;
  console.log('[App.tsx] ✓ React hooks imported');
  
  var ToastProvider = require('./contexts/ToastContext').ToastProvider;
  console.log('[App.tsx] ✓ ToastProvider imported');
  
  var ApiProvider = require('./contexts/ApiContext').ApiProvider;
  console.log('[App.tsx] ✓ ApiProvider imported');
  
  var AuthProviderImport = require('./contexts/AuthContext');
  var AuthProvider = AuthProviderImport.AuthProvider;
  var useAuth = AuthProviderImport.useAuth;
  console.log('[App.tsx] ✓ AuthProvider and useAuth imported');
  
  var DASHBOARD_ROUTES = require('./constants/dashboardConfig').DASHBOARD_ROUTES;
  console.log('[App.tsx] ✓ DASHBOARD_ROUTES imported');
  
  var HoverEffectProvider = require('./components/animations/GlobalHoverIntegration').HoverEffectProvider;
  console.log('[App.tsx] ✓ HoverEffectProvider imported');
  
  var DemoBar = require('./components/DemoBar').default;
  console.log('[App.tsx] ✓ DemoBar imported');
  
  var AnimatePresence = require('framer-motion').AnimatePresence;
  console.log('[App.tsx] ✓ AnimatePresence imported');
  
  var AgentSimulatorToggle = require('./components/demo/EmbeddedAgentSimulator').AgentSimulatorToggle;
  console.log('[App.tsx] ✓ AgentSimulatorToggle imported');
  
  var AuditLoggerToggle = require('./components/demo/AuditLoggerOverlay').AuditLoggerToggle;
  console.log('[App.tsx] ✓ AuditLoggerToggle imported');
  
  var ResetManager = require('./components/ResetManager').default;
  console.log('[App.tsx] ✓ ResetManager imported');
  
  var JourneyDiagnostics = require('./components/demo/JourneyDiagnostics').default;
  console.log('[App.tsx] ✓ JourneyDiagnostics imported');
  
  var JourneyAssessment = require('./components/demo/JourneyAssessment').default;
  console.log('[App.tsx] ✓ JourneyAssessment imported');
  
  var DiagnosticPanel = require('./components/DiagnosticPanel').default;
  console.log('[App.tsx] ✓ DiagnosticPanel imported');
  
  var ConsoleViewer = require('./components/ConsoleViewer').default;
  console.log('[App.tsx] ✓ ConsoleViewer imported');
  
  var consoleCapture = require('./utils/consoleLogCapture').consoleCapture;
  console.log('[App.tsx] ✓ consoleCapture imported');
  
  var kokaviyahsGuardDataService = require('./services/KokaviyahsGuardDataService').kokaviyahsGuardDataService;
  console.log('[App.tsx] ✓ kokaviyahsGuardDataService imported');
  
  var KokaviyahsGuardStatus = require('./components/KokaviyahsGuardStatus').KokaviyahsGuardStatus;
  console.log('[App.tsx] ✓ KokaviyahsGuardStatus imported');
  
  var KokaviyahsGuardDashboard = require('./pages/KokaviyahsGuardDashboard').default;
  console.log('[App.tsx] ✓ KokaviyahsGuardDashboard imported');
  
} catch (error) {
  console.error('[App.tsx] ERROR importing providers/utilities:', error);
  console.error('[App.tsx] Failed import:', error.message);
}

try {
  console.log('[App.tsx] Starting monitoring system imports...');
  
  // Import Monitoring System
  var MonitoringProvider = require('./contexts/MonitoringContext').MonitoringProvider;
  console.log('[App.tsx] ✓ MonitoringProvider imported');
  
  var MonitoringDemo = require('./components/MonitoringDemo').MonitoringDemo;
  console.log('[App.tsx] ✓ MonitoringDemo imported');
  
  var AgentShiftsDashboard = require('./components/dashboards/AgentShiftsDashboard').AgentShiftsDashboard;
  console.log('[App.tsx] ✓ AgentShiftsDashboard imported');
  
  var ModalTestingDashboard = require('./components/dashboards/ModalTestingDashboard').ModalTestingDashboard;
  console.log('[App.tsx] ✓ ModalTestingDashboard imported');

  // DIAGNOSTIC: Import Modal Action Example to check if it's being used
  var ModalActionExample = require('./components/ModalActionExample').default;
  console.log('[App.tsx] ✓ ModalActionExample imported');

  // Navigation Performance Monitor
  var NavigationPerformanceMonitor = require('./components/NavigationPerformanceMonitor').default;
  console.log('[App.tsx] ✓ NavigationPerformanceMonitor imported');
  
  var useNavigationPerformance = require('./hooks/useNavigationPerformance').useNavigationPerformance;
  console.log('[App.tsx] ✓ useNavigationPerformance imported');

  // Import the new RoleProtectedRoute
  var RoleProtectedRoute = require('./components/RoleProtectedRoute').RoleProtectedRoute;
  console.log('[App.tsx] ✓ RoleProtectedRoute imported');
  
  var UserRole = require('./types/auth').UserRole;
  console.log('[App.tsx] ✓ UserRole imported');
  
  console.log('[App.tsx] ALL IMPORTS SUCCESSFUL!');
  
} catch (error) {
  console.error('[App.tsx] ERROR importing monitoring/auth components:', error);
  console.error('[App.tsx] Failed import:', error.message);
}

// Legacy Protected Route component (for backward compatibility)
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true'
  return isAuthenticated ? <>{children}</> : <Navigate to="/signin" replace />
}

// Layout component for authenticated pages using AppShell
const AuthenticatedLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <AppShell>
      {children}
    </AppShell>
  )
}

// Separate component to handle routes with auth context
function AppRoutes() {
  console.log('[AppRoutes] Component function called');
  console.log('[AppRoutes] Starting hooks...');
  
  const location = useLocation()
  console.log('[AppRoutes] ✓ useLocation hook successful');
  
  const { isAuthenticated, isLoading } = useAuth()
  console.log('[AppRoutes] ✓ useAuth hook successful, isAuthenticated:', isAuthenticated, 'isLoading:', isLoading);
  
  const { startNavigation } = useNavigationPerformance()
  console.log('[AppRoutes] ✓ useNavigationPerformance hook successful');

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
  }, [location])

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
      console.log('[AppRoutes] Starting dynamic import of KokaviyahsGuard...');
      
      // Add error boundary for the import
      window.addEventListener('error', (event) => {
        if (event.message && event.message.includes('BaseAgent')) {
          console.error('[AppRoutes] BaseAgent error caught during import:', {
            message: event.message,
            filename: event.filename,
            lineno: event.lineno,
            colno: event.colno,
            stack: event.error?.stack
          });
        }
      }, { once: true });
      
      // Import the main KokaviYAH'sGuard instance
      import('./agents/KokaviyahsGuard').then(module => {
        console.log('[AppRoutes] ✓ KokaviyahsGuard module loaded');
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
        console.error('[KokaviYAH\'sGuard] Error details:', error.message, error.stack);
      });
      
      console.log('[AppRoutes] Starting dynamic import of MasterOrchestrator...');
      // Check master orchestrator
      import('./agents/KokaviyahsGuard/core/MasterOrchestrator').then(module => {
        console.log('[AppRoutes] ✓ MasterOrchestrator module loaded');
        const { masterOrchestrator } = module;
        console.log('[KokaviYAH\'sGuard] Master Orchestrator available:', !!masterOrchestrator);
        
        // Get system health
        const health = masterOrchestrator.getSystemHealth();
        console.log('[KokaviYAH\'sGuard] System Health:', health);
      }).catch(error => {
        console.error('[KokaviYAH\'sGuard] Failed to import master orchestrator:', error);
        console.error('[KokaviYAH\'sGuard] Error details:', error.message, error.stack);
      });
      
    } catch (error) {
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
      } catch (error) {
        console.error('[KokaviYAH\'sGuard] Failed to check data service status:', error);
      }
    }, 1000); // Give the service 1 second to initialize
  }, []);

  // Show loading screen while authentication is initializing
  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h2>Loading ClaimIQ...</h2>
          <p>Initializing authentication...</p>
        </div>
      </div>
    );
  }

  console.log('[AppRoutes] Rendering component...');
  
  return (
    <>
                    <Routes>
                      {/* Public routes */}
                      <Route path="/signin" element={
                        isAuthenticated ? <Navigate to="/" replace /> : <SignIn />
                      } />

                      {/* Protected routes */}
                      <Route path="/" element={
                        <RoleProtectedRoute>
                          <AuthenticatedLayout>
                            <LandingDashboard />
                          </AuthenticatedLayout>
                        </RoleProtectedRoute>
                      } />

                      {/* Dashboard route (legacy support) */}
                      <Route path="/dashboard" element={
                        <RoleProtectedRoute>
                          <AuthenticatedLayout>
                            <LandingDashboard />
                          </AuthenticatedLayout>
                        </RoleProtectedRoute>
                      } />

                      {/* Revenue Intelligence Hub (formerly Executive Dashboard) */}
                      <Route path={DASHBOARD_ROUTES.executive} element={
                        <RoleProtectedRoute requiredRoles={[UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.ANALYST]}>
                          <AuthenticatedLayout>
                            <ExecutiveDashboard />
                          </AuthenticatedLayout>
                        </RoleProtectedRoute>
                      } />

                      {/* Legacy route support */}
                      <Route path="/executive-dashboard" element={
                        <Navigate to={DASHBOARD_ROUTES.executive} replace />
                      } />

                      {/* User journey route support */}
                      <Route path="/dashboard/executive" element={
                        <RoleProtectedRoute requiredRoles={[UserRole.ADMIN, UserRole.SUPERVISOR]}>
                          <AuthenticatedLayout>
                            <ExecutiveDashboard />
                          </AuthenticatedLayout>
                        </RoleProtectedRoute>
                      } />

                      {/* Claims Trend Engine (formerly Analytics Dashboard) */}
                      <Route path={DASHBOARD_ROUTES.analytics} element={
                        <ProtectedRoute>
                          <AuthenticatedLayout>
                            <AnalyticsDashboard />
                          </AuthenticatedLayout>
                        </ProtectedRoute>
                      } />

                      {/* Legacy route support */}
                      <Route path="/analytics" element={
                        <Navigate to={DASHBOARD_ROUTES.analytics} replace />
                      } />

                      {/* User journey route support - RCM Analyst */}
                      <Route path="/dashboard/rcm" element={
                        <RoleProtectedRoute requiredRoles={[UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AGENT]}>
                          <AuthenticatedLayout>
                            <RCMDashboard />
                          </AuthenticatedLayout>
                        </RoleProtectedRoute>
                      } />

                      {/* AI Control Center (formerly AI Agents Dashboard) */}
                      <Route path={DASHBOARD_ROUTES.aiAgents} element={
                        <RoleProtectedRoute requiredRoles={[UserRole.ADMIN, UserRole.SUPERVISOR]}>
                          <AuthenticatedLayout>
                            <AIAgentsDashboard />
                          </AuthenticatedLayout>
                        </RoleProtectedRoute>
                      } />

                      {/* Legacy route support */}
                      <Route path="/ai-agents" element={
                        <Navigate to={DASHBOARD_ROUTES.aiAgents} replace />
                      } />

                      {/* Clinical Appeals Studio (formerly Appeals Management) */}
                      <Route path={DASHBOARD_ROUTES.appeals} element={
                        <ProtectedRoute>
                          <AuthenticatedLayout>
                            <AppealsManagement />
                          </AuthenticatedLayout>
                        </ProtectedRoute>
                      } />

                      {/* Legacy route support */}
                      <Route path="/appeals" element={
                        <Navigate to={DASHBOARD_ROUTES.appeals} replace />
                      } />

                      {/* User journey route support */}
                      <Route path="/dashboard/appeals" element={
                        <RoleProtectedRoute requiredRoles={[UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AGENT]}>
                          <AuthenticatedLayout>
                            <AppealsManagement />
                          </AuthenticatedLayout>
                        </RoleProtectedRoute>
                      } />

                      {/* ClaimOps Command Center (formerly Claims Processing) */}
                      <Route path={DASHBOARD_ROUTES.claims} element={
                        <RoleProtectedRoute requiredRoles={[UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AGENT]}>
                          <AuthenticatedLayout>
                            <ClaimsProcessing />
                          </AuthenticatedLayout>
                        </RoleProtectedRoute>
                      } />

                      {/* Legacy route support */}
                      <Route path="/claims" element={
                        <Navigate to={DASHBOARD_ROUTES.claims} replace />
                      } />

                      {/* Audit & Risk Monitor (formerly Compliance Dashboard) */}
                      <Route path={DASHBOARD_ROUTES.compliance} element={
                        <RoleProtectedRoute requiredRoles={[UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AUDITOR]}>
                          <AuthenticatedLayout>
                            <ComplianceDashboard />
                          </AuthenticatedLayout>
                        </RoleProtectedRoute>
                      } />

                      {/* Legacy route support */}
                      <Route path="/compliance" element={
                        <Navigate to={DASHBOARD_ROUTES.compliance} replace />
                      } />

                      {/* User journey route support */}
                      <Route path="/dashboard/compliance" element={
                        <RoleProtectedRoute requiredRoles={[UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AUDITOR]}>
                          <AuthenticatedLayout>
                            <ComplianceDashboard />
                          </AuthenticatedLayout>
                        </RoleProtectedRoute>
                      } />

                      {/* Data Ingestion Portal (formerly Upload Center) */}
                      <Route path={DASHBOARD_ROUTES.upload} element={
                        <ProtectedRoute>
                          <AuthenticatedLayout>
                            <UploadCenter />
                          </AuthenticatedLayout>
                        </ProtectedRoute>
                      } />

                      {/* Legacy route support */}
                      <Route path="/upload" element={
                        <Navigate to={DASHBOARD_ROUTES.upload} replace />
                      } />

                      {/* Insights & Exports Lab (formerly Reports Center) */}
                      <Route path={DASHBOARD_ROUTES.reports} element={
                        <ProtectedRoute>
                          <AuthenticatedLayout>
                            <ReportsCenter />
                          </AuthenticatedLayout>
                        </ProtectedRoute>
                      } />

                      {/* Legacy route support */}
                      <Route path="/reports" element={
                        <Navigate to={DASHBOARD_ROUTES.reports} replace />
                      } />

                      {/* System routes (not renamed) */}
                      <Route path="/logs" element={
                        <ProtectedRoute>
                          <AuthenticatedLayout>
                            <div>System Logs (Coming Soon)</div>
                          </AuthenticatedLayout>
                        </ProtectedRoute>
                      } />

                      <Route path="/admin" element={
                        <ProtectedRoute>
                          <AuthenticatedLayout>
                            <AdminDashboard />
                          </AuthenticatedLayout>
                        </ProtectedRoute>
                      } />

                      {/* User journey route support */}
                      <Route path="/dashboard/admin" element={
                        <RoleProtectedRoute requiredRoles={[UserRole.ADMIN]}>
                          <AuthenticatedLayout>
                            <AdminDashboard />
                          </AuthenticatedLayout>
                        </RoleProtectedRoute>
                      } />

                      {/* Operations Dashboard Route */}
                      <Route path="/operations" element={
                        <RoleProtectedRoute requiredRoles={[UserRole.ADMIN, UserRole.SUPERVISOR]}>
                          <AuthenticatedLayout>
                            <OperationsDashboard />
                          </AuthenticatedLayout>
                        </RoleProtectedRoute>
                      } />

                      {/* KokaviYAH's Guard Dashboard Route */}
                      <Route path="/kokaviyahs-guard" element={
                        <RoleProtectedRoute requiredRoles={[UserRole.ADMIN, UserRole.SUPERVISOR]}>
                          <AuthenticatedLayout>
                            <KokaviyahsGuardDashboard />
                          </AuthenticatedLayout>
                        </RoleProtectedRoute>
                      } />

                      {/* Analytics detail route for drill-down */}
                      <Route path="/analytics/denial-detail" element={
                        <ProtectedRoute>
                          <AuthenticatedLayout>
                            <DenialDetailView />
                          </AuthenticatedLayout>
                        </ProtectedRoute>
                      } />

                      {/* Claim Review Queue Route */}
                      <Route path="/claim-review-queue" element={
                        <RoleProtectedRoute requiredRoles={[UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AGENT]}>
                          <AuthenticatedLayout>
                            <ClaimReviewQueue />
                          </AuthenticatedLayout>
                        </RoleProtectedRoute>
                      } />

                      {/* Claim Review Queue Test Route */}
                      <Route path="/claim-review-test" element={
                        <RoleProtectedRoute requiredRoles={[UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AGENT]}>
                          <AuthenticatedLayout>
                            <ClaimReviewQueueTest />
                          </AuthenticatedLayout>
                        </RoleProtectedRoute>
                      } />

                      {/* Direct Navigation Test Route */}
                      <Route path="/direct-test" element={
                        <ProtectedRoute>
                          <AuthenticatedLayout>
                            <DirectClaimTest />
                          </AuthenticatedLayout>
                        </ProtectedRoute>
                      } />

                      {/* Unified Dashboard Route */}
                      <Route path="/unified" element={
                        <ProtectedRoute>
                          <AuthenticatedLayout>
                            <UnifiedDashboard />
                          </AuthenticatedLayout>
                        </ProtectedRoute>
                      } />

                      {/* Real-time Dashboard Route */}
                      <Route path="/realtime" element={
                        <ProtectedRoute>
                          <AuthenticatedLayout>
                            <RealtimeDashboard />
                          </AuthenticatedLayout>
                        </ProtectedRoute>
                      } />

                      {/* Settings Route */}
                      <Route path="/settings" element={
                        <ProtectedRoute>
                          <AuthenticatedLayout>
                            <Settings />
                          </AuthenticatedLayout>
                        </ProtectedRoute>
                      } />

                      {/* Profile Route */}
                      <Route path="/profile" element={
                        <ProtectedRoute>
                          <AuthenticatedLayout>
                            <Profile />
                          </AuthenticatedLayout>
                        </ProtectedRoute>
                      } />

                      {/* Journey Assessment Route - for testing */}
                      <Route path="/journey-assessment" element={
                        <ProtectedRoute>
                          <AuthenticatedLayout>
                            <JourneyAssessment />
                          </AuthenticatedLayout>
                        </ProtectedRoute>
                      } />

                      {/* DIAGNOSTIC: Test route for Modal Action Example */}
                      <Route path="/test-modal-registry" element={
                        <ProtectedRoute>
                          <AuthenticatedLayout>
                            <ModalActionExample />
                          </AuthenticatedLayout>
                        </ProtectedRoute>
                      } />

                      {/* Monitoring Demo Route */}
                      <Route path="/monitoring-demo" element={
                        <RoleProtectedRoute requiredRoles={[UserRole.ADMIN, UserRole.SUPERVISOR]}>
                          <AuthenticatedLayout>
                            <MonitoringDemo />
                          </AuthenticatedLayout>
                        </RoleProtectedRoute>
                      } />

                      {/* Agent Shifts Dashboard Route */}
                      <Route path="/agent-shifts" element={
                        <RoleProtectedRoute requiredRoles={[UserRole.ADMIN, UserRole.SUPERVISOR]}>
                          <AuthenticatedLayout>
                            <AgentShiftsDashboard />
                          </AuthenticatedLayout>
                        </RoleProtectedRoute>
                      } />

                      {/* Modal Testing Dashboard Route */}
                      <Route path="/modal-testing" element={
                        <RoleProtectedRoute requiredRoles={[UserRole.ADMIN, UserRole.SUPERVISOR]}>
                          <AuthenticatedLayout>
                            <ModalTestingDashboard />
                          </AuthenticatedLayout>
                        </RoleProtectedRoute>
                      } />

                      {/* Catch all - redirect to signin if not authenticated */}
                      <Route path="*" element={<Navigate to={isAuthenticated ? "/" : "/signin"} replace />} />
                    </Routes>

      {/* Persistent DemoBar - only show when authenticated */}
      <AnimatePresence>
        {isAuthenticated && <DemoBar />}
      </AnimatePresence>

      {/* Persistent Agent Simulator - only show when authenticated */}
      {isAuthenticated && <AgentSimulatorToggle />}

      {/* Persistent Audit Logger - only show when authenticated */}
      {isAuthenticated && <AuditLoggerToggle />}

      {/* Reset Manager - only show when authenticated */}
      {isAuthenticated && <ResetManager />}

      {/* Journey Diagnostics - only show when authenticated */}
      {/* Disabled for demo flow - {isAuthenticated && <JourneyDiagnostics />} */}

      {/* Diagnostic Panel - shows when ?debug=true is in URL */}
      <DiagnosticPanel />

      {/* Console Viewer - always available */}
      <ConsoleViewer />
      
      {/* KokaviYAH's Guard Status Banner */}
      {isAuthenticated && <KokaviyahsGuardStatus />}
      
      {/* Navigation Performance Monitor */}
      {isAuthenticated && <NavigationPerformanceMonitor />}
      
    </>
  );
}

function App() {
  console.log('[App] Main App component function called at', new Date().toISOString());
  console.log('[App] App component is rendering!');
  
  // Add a simple test div to see if anything renders
  if (typeof window !== 'undefined' && !window.appRendered) {
    window.appRendered = true;
    console.log('[App] First render of App component');
  }
  
  try {
    console.log('[App] Starting provider tree render...');
    
    // Return the full provider tree
    return (
    <ThemeProvider theme={theme}>
      {console.log('[App] ✓ ThemeProvider rendered')}
      <GlobalStyles />
      {console.log('[App] ✓ GlobalStyles rendered')}
      <HoverEffectProvider>
        {console.log('[App] ✓ HoverEffectProvider rendered')}
        <ToastProvider>
          {console.log('[App] ✓ ToastProvider rendered')}
          <ApiProvider>
            {console.log('[App] ✓ ApiProvider rendered')}
            <AuthProvider>
              {console.log('[App] ✓ AuthProvider rendered')}
              <RoleProvider>
                {console.log('[App] ✓ RoleProvider rendered')}
                <BreadcrumbProvider>
                  {console.log('[App] ✓ BreadcrumbProvider rendered')}
                  <MonitoringProvider>
                    {console.log('[App] ✓ MonitoringProvider rendered')}
                    <AppRoutes />
                    {console.log('[App] ✓ AppRoutes rendered')}
                  </MonitoringProvider>
                </BreadcrumbProvider>
              </RoleProvider>
            </AuthProvider>
          </ApiProvider>
        </ToastProvider>
      </HoverEffectProvider>
    </ThemeProvider>
  )
  } catch (error) {
    console.error('[App] CRITICAL ERROR in App component:', error);
    console.error('[App] Error details:', error.message, error.stack);
    
    // Return a fallback UI
    return (
      <div style={{ padding: '20px', color: 'red' }}>
        <h1>Critical Error in App Component</h1>
        <p>{error.message}</p>
        <pre>{error.stack}</pre>
      </div>
    );
  }
}

console.log('[App.tsx] App component defined, exporting...');

export default App

console.log('[App.tsx] File loading completed');