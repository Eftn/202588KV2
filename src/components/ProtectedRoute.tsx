import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types/auth';
import styled from 'styled-components';
import { AlertCircle } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: UserRole[];
  requiredPermissions?: string[];
  fallbackPath?: string;
}

const AccessDeniedContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  padding: 40px;
  text-align: center;
`;

const IconWrapper = styled.div`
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

const Title = styled.h2`
  font-size: 24px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 12px;
`;

const Message = styled.p`
  font-size: 16px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0 0 24px;
  max-width: 400px;
`;

const BackButton = styled.button`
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

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRoles = [],
  requiredPermissions = [],
  fallbackPath = '/login'
}) => {
  const { user, isAuthenticated, hasRole, hasPermission } = useAuth();
  const location = useLocation();
  
  // Check if user is authenticated
  if (!isAuthenticated) {
    return <Navigate to={fallbackPath} state={{ from: location }} replace />;
  }
  
  // Check role requirements
  if (requiredRoles.length > 0) {
    const hasRequiredRole = requiredRoles.some(role => hasRole(role));
    if (!hasRequiredRole) {
      return (
        <AccessDeniedContainer>
          <IconWrapper>
            <AlertCircle size={40} />
          </IconWrapper>
          <Title>Access Denied</Title>
          <Message>
            You don't have the required role to access this page. 
            Please contact your administrator if you believe this is an error.
          </Message>
          <BackButton onClick={() => window.history.back()}>
            Go Back
          </BackButton>
        </AccessDeniedContainer>
      );
    }
  }
  
  // Check permission requirements
  if (requiredPermissions.length > 0) {
    const hasRequiredPermissions = requiredPermissions.every(permission => 
      hasPermission(permission)
    );
    if (!hasRequiredPermissions) {
      return (
        <AccessDeniedContainer>
          <IconWrapper>
            <AlertCircle size={40} />
          </IconWrapper>
          <Title>Insufficient Permissions</Title>
          <Message>
            You don't have the necessary permissions to access this feature. 
            Please contact your administrator to request access.
          </Message>
          <BackButton onClick={() => window.history.back()}>
            Go Back
          </BackButton>
        </AccessDeniedContainer>
      );
    }
  }
  
  // All checks passed, render children
  return <>{children}</>;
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

// Helper component for conditional rendering based on permissions
interface CanAccessProps {
  roles?: UserRole[];
  permissions?: string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const CanAccess: React.FC<CanAccessProps> = ({
  roles = [],
  permissions = [],
  children,
  fallback = null
}) => {
  const { hasRole, hasPermission } = useAuth();
  
  const canAccessByRole = roles.length === 0 || roles.some(role => hasRole(role));
  const canAccessByPermission = permissions.length === 0 || 
    permissions.every(permission => hasPermission(permission));
  
  if (canAccessByRole && canAccessByPermission) {
    return <>{children}</>;
  }
  
  return <>{fallback}</>;
};

// Hook for checking access programmatically
export const useCanAccess = (roles: UserRole[] = [], permissions: string[] = []) => {
  const { hasRole, hasPermission } = useAuth();
  
  const canAccessByRole = roles.length === 0 || roles.some(role => hasRole(role));
  const canAccessByPermission = permissions.length === 0 || 
    permissions.every(permission => hasPermission(permission));
  
  return canAccessByRole && canAccessByPermission;
};