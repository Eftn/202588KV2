import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types/auth';
import styled from 'styled-components';
import { AlertCircle } from 'lucide-react';
const AccessDeniedContainer = styled.div `
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  padding: 40px;
  text-align: center;
`;
const IconWrapper = styled.div `
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.error}20;
  color: ${({ theme }) => theme.colors.error};
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
`;
const Title = styled.h2 `
  font-size: 24px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 12px;
`;
const Message = styled.p `
  font-size: 16px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0 0 24px;
  max-width: 400px;
`;
const BackButton = styled.button `
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  border: none;
  border-radius: 8px;
  padding: 10px 24px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.primaryDark};
    transform: translateY(-1px);
  }
`;
export const ProtectedRoute = ({ children, requiredRoles = [], requiredPermissions = [], fallbackPath = '/login' }) => {
    const { user, isAuthenticated, hasRole, hasPermission } = useAuth();
    const location = useLocation();
    // Check if user is authenticated
    if (!isAuthenticated) {
        return _jsx(Navigate, { to: fallbackPath, state: { from: location }, replace: true });
    }
    // Check role requirements
    if (requiredRoles.length > 0) {
        const hasRequiredRole = requiredRoles.some(role => hasRole(role));
        if (!hasRequiredRole) {
            return (_jsxs(AccessDeniedContainer, { children: [_jsx(IconWrapper, { children: _jsx(AlertCircle, { size: 40 }) }), _jsx(Title, { children: "Access Denied" }), _jsx(Message, { children: "You don't have the required role to access this page. Please contact your administrator if you believe this is an error." }), _jsx(BackButton, { onClick: () => window.history.back(), children: "Go Back" })] }));
        }
    }
    // Check permission requirements
    if (requiredPermissions.length > 0) {
        const hasRequiredPermissions = requiredPermissions.every(permission => hasPermission(permission));
        if (!hasRequiredPermissions) {
            return (_jsxs(AccessDeniedContainer, { children: [_jsx(IconWrapper, { children: _jsx(AlertCircle, { size: 40 }) }), _jsx(Title, { children: "Insufficient Permissions" }), _jsx(Message, { children: "You don't have the necessary permissions to access this feature. Please contact your administrator to request access." }), _jsx(BackButton, { onClick: () => window.history.back(), children: "Go Back" })] }));
        }
    }
    // All checks passed, render children
    return _jsx(_Fragment, { children: children });
};
// Route configuration with role requirements
export const routeConfig = {
    dashboard: {
        path: '/',
        requiredRoles: [],
        requiredPermissions: ['view_dashboard']
    },
    claims: {
        path: '/claims',
        requiredRoles: [UserRole.AGENT, UserRole.SUPERVISOR, UserRole.ADMIN],
        requiredPermissions: ['view_claims']
    },
    appeals: {
        path: '/appeals',
        requiredRoles: [UserRole.AGENT, UserRole.SUPERVISOR, UserRole.ADMIN],
        requiredPermissions: ['view_appeals', 'manage_appeals']
    },
    reports: {
        path: '/reports',
        requiredRoles: [UserRole.SUPERVISOR, UserRole.ADMIN, UserRole.ANALYST],
        requiredPermissions: ['view_reports', 'generate_reports']
    },
    analytics: {
        path: '/analytics',
        requiredRoles: [UserRole.ANALYST, UserRole.ADMIN],
        requiredPermissions: ['view_analytics']
    },
    agents: {
        path: '/agents',
        requiredRoles: [UserRole.SUPERVISOR, UserRole.ADMIN],
        requiredPermissions: ['view_agents', 'manage_agents']
    },
    rules: {
        path: '/rules',
        requiredRoles: [UserRole.ADMIN],
        requiredPermissions: ['view_rules', 'manage_rules']
    },
    settings: {
        path: '/settings',
        requiredRoles: [UserRole.ADMIN],
        requiredPermissions: ['view_settings', 'manage_settings']
    },
    webhooks: {
        path: '/webhooks',
        requiredRoles: [UserRole.ADMIN],
        requiredPermissions: ['manage_webhooks']
    },
    audit: {
        path: '/audit',
        requiredRoles: [UserRole.ADMIN, UserRole.AUDITOR],
        requiredPermissions: ['view_audit_logs']
    }
};
export const CanAccess = ({ roles = [], permissions = [], children, fallback = null }) => {
    const { hasRole, hasPermission } = useAuth();
    const canAccessByRole = roles.length === 0 || roles.some(role => hasRole(role));
    const canAccessByPermission = permissions.length === 0 ||
        permissions.every(permission => hasPermission(permission));
    if (canAccessByRole && canAccessByPermission) {
        return _jsx(_Fragment, { children: children });
    }
    return _jsx(_Fragment, { children: fallback });
};
// Hook for checking access programmatically
export const useCanAccess = (roles = [], permissions = []) => {
    const { hasRole, hasPermission } = useAuth();
    const canAccessByRole = roles.length === 0 || roles.some(role => hasRole(role));
    const canAccessByPermission = permissions.length === 0 ||
        permissions.every(permission => hasPermission(permission));
    return canAccessByRole && canAccessByPermission;
};
