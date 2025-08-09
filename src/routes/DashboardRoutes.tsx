import React from 'react';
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
const AuthGuard: React.FC<{ children: React.ReactNode; requiredRole?: string }> = ({
    children,
    requiredRole
}) => {
    // TODO: Implement actual auth check
    const isAuthenticated = true; // Placeholder
    const userRole = 'admin'; // Placeholder

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (requiredRole && userRole !== requiredRole && userRole !== 'admin') {
        return <Navigate to="/unauthorized" replace />;
    }

    return <>{children}</>;
};

export const DashboardRoutes: React.FC = () => {
    return (
        <ErrorBoundary>
            <Routes>
                <Route path="/dashboard" element={<DashboardLayout />}>
                    {/* Executive Journey */}
                    <Route
                        path="executive"
                        element={
                            <AuthGuard requiredRole="executive">
                                <ExecutiveDashboard />
                            </AuthGuard>
                        }
                    />

                    {/* RCM Analyst Journey */}
                    <Route
                        path="rcm"
                        element={
                            <AuthGuard requiredRole="rcm_analyst">
                                <RCMDashboard />
                            </AuthGuard>
                        }
                    />

                    {/* Appeals Nurse Journey */}
                    <Route
                        path="appeals"
                        element={
                            <AuthGuard requiredRole="appeals_nurse">
                                <AppealsDashboard />
                            </AuthGuard>
                        }
                    />

                    {/* Compliance Officer Journey */}
                    <Route
                        path="compliance"
                        element={
                            <AuthGuard requiredRole="compliance_officer">
                                <ComplianceDashboard />
                            </AuthGuard>
                        }
                    />

                    {/* Admin Journey */}
                    <Route
                        path="admin"
                        element={
                            <AuthGuard requiredRole="admin">
                                <AdminDashboard />
                            </AuthGuard>
                        }
                    />

                    {/* AgentShifts Dashboard - Available to all roles */}
                    <Route
                        path="agent-shifts"
                        element={
                            <AuthGuard>
                                <AgentShiftsDashboard />
                            </AuthGuard>
                        }
                    />

                    {/* Default redirect */}
                    <Route index element={<Navigate to="executive" replace />} />
                </Route>
            </Routes>
        </ErrorBoundary>
    );
};