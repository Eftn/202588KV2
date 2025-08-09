import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { Routes, Route, Navigate } from 'react-router-dom';
import { DashboardLayout } from '../components/layouts/DashboardLayout';
// Dashboard Components (to be implemented)
import { ExecutiveDashboard } from '../components/dashboards/ExecutiveDashboard';
import { RCMDashboard } from '../components/dashboards/RCMDashboard';
import { AppealsDashboard } from '../components/dashboards/AppealsDashboard';
import { ComplianceDashboard } from '../components/dashboards/ComplianceDashboard';
import { AdminDashboard } from '../components/dashboards/AdminDashboard';
import { AgentShiftsDashboard } from '../components/dashboards/AgentShiftsDashboard';
// Error Boundary
import { ErrorBoundary } from '../components/common/ErrorBoundary';
// Auth Guard (placeholder for now)
const AuthGuard = ({ children, requiredRole }) => {
    // TODO: Implement actual auth check
    const isAuthenticated = true; // Placeholder
    const userRole = 'admin'; // Placeholder
    if (!isAuthenticated) {
        return _jsx(Navigate, { to: "/login", replace: true });
    }
    if (requiredRole && userRole !== requiredRole && userRole !== 'admin') {
        return _jsx(Navigate, { to: "/unauthorized", replace: true });
    }
    return _jsx(_Fragment, { children: children });
};
export const DashboardRoutes = () => {
    return (_jsx(ErrorBoundary, { children: _jsx(Routes, { children: _jsxs(Route, { path: "/dashboard", element: _jsx(DashboardLayout, {}), children: [_jsx(Route, { path: "executive", element: _jsx(AuthGuard, { requiredRole: "executive", children: _jsx(ExecutiveDashboard, {}) }) }), _jsx(Route, { path: "rcm", element: _jsx(AuthGuard, { requiredRole: "rcm_analyst", children: _jsx(RCMDashboard, {}) }) }), _jsx(Route, { path: "appeals", element: _jsx(AuthGuard, { requiredRole: "appeals_nurse", children: _jsx(AppealsDashboard, {}) }) }), _jsx(Route, { path: "compliance", element: _jsx(AuthGuard, { requiredRole: "compliance_officer", children: _jsx(ComplianceDashboard, {}) }) }), _jsx(Route, { path: "admin", element: _jsx(AuthGuard, { requiredRole: "admin", children: _jsx(AdminDashboard, {}) }) }), _jsx(Route, { path: "agent-shifts", element: _jsx(AuthGuard, { children: _jsx(AgentShiftsDashboard, {}) }) }), _jsx(Route, { index: true, element: _jsx(Navigate, { to: "executive", replace: true }) })] }) }) }));
};
