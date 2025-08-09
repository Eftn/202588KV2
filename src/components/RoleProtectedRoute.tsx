import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types/auth';
import { canAccessRoute } from '../utils/roleMapping';
import styled from 'styled-components';
import { FiLock, FiAlertTriangle } from 'react-icons/fi';

interface RoleProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: UserRole[];
  fallbackPath?: string;
}

const AccessDeniedContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 80vh;
  padding: 2rem;
`;

const IconWrapper = styled.div`
  font-size: 64px;
  color: #ef4444;
  margin-bottom: 1rem;
`;

const Title = styled.h1`
  font-size: 2rem;
  color: #111827;
  margin-bottom: 0.5rem;
`;

const Message = styled.p`
  font-size: 1.125rem;
  color: #6b7280;
  text-align: center;
  max-width: 500px;
  margin-bottom: 2rem;
`;

const Details = styled.div`
  background: #fef3c7;
  border: 1px solid #fbbf24;
  border-radius: 8px;
  padding: 1rem 1.5rem;
  max-width: 500px;
`;

const DetailRow = styled.div`
  display: flex;
  justify-content: space-between;
  margin: 0.5rem 0;
  font-size: 0.875rem;
  
  span:first-child {
    color: #92400e;
    font-weight: 500;
  }
  
  span:last-child {
    color: #78350f;
  }
`;

const BackButton = styled.button`
  margin-top: 2rem;
  padding: 0.75rem 1.5rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.2s;
  
  &:hover {
    background: #2563eb;
  }
`;

export const RoleProtectedRoute: React.FC<RoleProtectedRouteProps> = ({
  children,
  requiredRoles,
  fallbackPath = '/'
}) => {
  const { isAuthenticated, user, isLoading } = useAuth();
  const location = useLocation();

  // Show loading state while authentication is being initialized
  if (isLoading) {
    console.log('[RoleProtectedRoute] Authentication loading...');
    return (
      <AccessDeniedContainer>
        <Message>Loading authentication...</Message>
      </AccessDeniedContainer>
    );
  }

  // Check authentication first
  if (!isAuthenticated || !user) {
    console.log('[RoleProtectedRoute] User not authenticated, redirecting to signin');
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  // Check role-based access
  const userRole = user.role;
  const currentPath = location.pathname;
  
  // If specific roles are required, check them
  if (requiredRoles && requiredRoles.length > 0) {
    const hasRequiredRole = requiredRoles.includes(userRole);
    
    if (!hasRequiredRole) {
      console.log('[RoleProtectedRoute] Access denied - missing required role:', {
        userRole,
        requiredRoles,
        path: currentPath
      });
      
      return (
        <AccessDeniedContainer>
          <IconWrapper>
            <FiLock />
          </IconWrapper>
          <Title>Access Denied</Title>
          <Message>
            You don't have the required permissions to access this page.
          </Message>
          <Details>
            <DetailRow>
              <span>Your Role:</span>
              <span>{userRole}</span>
            </DetailRow>
            <DetailRow>
              <span>Required Role:</span>
              <span>{requiredRoles.join(' or ')}</span>
            </DetailRow>
            <DetailRow>
              <span>Requested Path:</span>
              <span>{currentPath}</span>
            </DetailRow>
          </Details>
          <BackButton onClick={() => window.history.back()}>
            Go Back
          </BackButton>
        </AccessDeniedContainer>
      );
    }
  }
  
  // Check route-based access using the configuration
  const hasRouteAccess = canAccessRoute(userRole, currentPath);
  
  if (!hasRouteAccess) {
    console.log('[RoleProtectedRoute] Access denied - route not allowed for role:', {
      userRole,
      path: currentPath
    });
    
    return (
      <AccessDeniedContainer>
        <IconWrapper>
          <FiAlertTriangle />
        </IconWrapper>
        <Title>Unauthorized Access</Title>
        <Message>
          Your current role doesn't have permission to access this section.
        </Message>
        <Details>
          <DetailRow>
            <span>Your Role:</span>
            <span>{userRole}</span>
          </DetailRow>
          <DetailRow>
            <span>Requested Section:</span>
            <span>{currentPath}</span>
          </DetailRow>
        </Details>
        <BackButton onClick={() => window.location.href = fallbackPath}>
          Return to Dashboard
        </BackButton>
      </AccessDeniedContainer>
    );
  }

  // Access granted
  console.log('[RoleProtectedRoute] Access granted:', {
    userRole,
    path: currentPath
  });
  
  return <>{children}</>;
};

// Higher-order component for easier usage
export function withRoleProtection<P extends object>(
  Component: React.ComponentType<P>,
  requiredRoles?: UserRole[]
): React.FC<P> {
  return (props: P) => (
    <RoleProtectedRoute requiredRoles={requiredRoles}>
      <Component {...props} />
    </RoleProtectedRoute>
  );
}