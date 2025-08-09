import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { kokaviyahsGuardAuth } from '../services/auth/KokaviyahsGuardAuthService';
import { IUserIdentity } from '../agents/KokaviyahsGuard/agents/authentication/types';
import styled from 'styled-components';

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  gap: 16px;
`;

const GuardIcon = styled.div`
  font-size: 48px;
  animation: pulse 2s infinite;
  
  @keyframes pulse {
    0% { opacity: 0.6; }
    50% { opacity: 1; }
    100% { opacity: 0.6; }
  }
`;

const LoadingText = styled.p`
  font-size: 18px;
  color: #666;
`;

const AccessDeniedContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  gap: 16px;
  text-align: center;
`;

const DeniedIcon = styled.div`
  font-size: 64px;
  color: #ef4444;
`;

const DeniedTitle = styled.h2`
  font-size: 24px;
  color: #111827;
  margin: 0;
`;

const DeniedMessage = styled.p`
  font-size: 16px;
  color: #6b7280;
  max-width: 400px;
`;

interface KokaviyahsGuardProtectedRouteProps {
  children: React.ReactNode;
  requiredPermissions?: string[];
  requiredRoles?: string[];
  fallbackPath?: string;
}

export const KokaviyahsGuardProtectedRoute: React.FC<KokaviyahsGuardProtectedRouteProps> = ({
  children,
  requiredPermissions = [],
  requiredRoles = [],
  fallbackPath = '/signin'
}) => {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  const [isChecking, setIsChecking] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  const [denialReason, setDenialReason] = useState<string>('');

  useEffect(() => {
    const checkAccess = async () => {
      console.log('[KokaviyahsGuardProtectedRoute] Checking access for:', location.pathname);
      console.log('[KokaviyahsGuardProtectedRoute] User authenticated:', isAuthenticated);
      console.log('[KokaviyahsGuardProtectedRoute] User:', user?.email);

      if (!isAuthenticated || !user) {
        console.log('[KokaviyahsGuardProtectedRoute] Not authenticated, redirecting to signin');
        setIsChecking(false);
        setHasAccess(false);
        return;
      }

      try {
        // Convert user to KokaviYAH'sGuard identity
        const guardIdentity: IUserIdentity = {
          userId: user.id,
          username: user.name,
          email: user.email,
          roles: [user.role],
          permissions: user.permissions,
          metadata: {
            department: user.department
          }
        };

        // Check route access with RequestRouterAgent
        console.log('[KokaviyahsGuardProtectedRoute] Checking route decision with RequestRouterAgent...');
        const routeDecision = await kokaviyahsGuardAuth.getRouteDecision(
          location.pathname,
          guardIdentity
        );

        console.log('[KokaviyahsGuardProtectedRoute] Route decision:', routeDecision);

        if (!routeDecision.allowed) {
          setHasAccess(false);
          setDenialReason(routeDecision.reason || 'Access denied');
          setIsChecking(false);
          return;
        }

        // Check specific permissions if required
        if (requiredPermissions.length > 0) {
          console.log('[KokaviyahsGuardProtectedRoute] Checking permissions:', requiredPermissions);
          
          for (const permission of requiredPermissions) {
            const accessResult = await kokaviyahsGuardAuth.checkAccess(
              guardIdentity,
              location.pathname,
              permission
            );

            console.log(`[KokaviyahsGuardProtectedRoute] Permission ${permission}:`, accessResult);

            if (!accessResult.allowed) {
              setHasAccess(false);
              setDenialReason(accessResult.reason || `Missing permission: ${permission}`);
              setIsChecking(false);
              return;
            }
          }
        }

        // Check roles if required
        if (requiredRoles.length > 0) {
          console.log('[KokaviyahsGuardProtectedRoute] Checking roles:', requiredRoles);
          
          const hasRequiredRole = requiredRoles.some(role => 
            guardIdentity.roles.includes(role)
          );

          if (!hasRequiredRole) {
            setHasAccess(false);
            setDenialReason(`Required role not found. Need one of: ${requiredRoles.join(', ')}`);
            setIsChecking(false);
            return;
          }
        }

        // All checks passed
        console.log('[KokaviyahsGuardProtectedRoute] ✅ Access granted');
        setHasAccess(true);
        setIsChecking(false);

        // Log successful navigation for audit
        console.log('[KokaviyahsGuardProtectedRoute] Navigation allowed:', {
          user: user.email,
          path: location.pathname,
          timestamp: new Date().toISOString()
        });

      } catch (error) {
        console.error('[KokaviyahsGuardProtectedRoute] Error checking access:', error);
        
        // Fallback to basic authentication check
        setHasAccess(true);
        setIsChecking(false);
      }
    };

    checkAccess();
  }, [isAuthenticated, user, location.pathname, requiredPermissions, requiredRoles]);

  // Show loading while checking
  if (isChecking) {
    return (
      <LoadingContainer>
        <GuardIcon>🛡️</GuardIcon>
        <LoadingText>KokaviYAH's Guard is verifying access...</LoadingText>
      </LoadingContainer>
    );
  }

  // Not authenticated - redirect to signin
  if (!isAuthenticated) {
    console.log('[KokaviyahsGuardProtectedRoute] Redirecting to signin, saving location:', location.pathname);
    return <Navigate to={fallbackPath} state={{ from: location }} replace />;
  }

  // Access denied - show denial message
  if (!hasAccess) {
    console.log('[KokaviyahsGuardProtectedRoute] Access denied:', denialReason);
    
    return (
      <AccessDeniedContainer>
        <DeniedIcon>🚫</DeniedIcon>
        <DeniedTitle>Access Denied</DeniedTitle>
        <DeniedMessage>
          {denialReason || 'You do not have permission to access this page.'}
        </DeniedMessage>
        <DeniedMessage>
          KokaviYAH's Guard has blocked this request for your security.
        </DeniedMessage>
      </AccessDeniedContainer>
    );
  }

  // Access granted - render children
  return <>{children}</>;
};

// Higher-order component for easier usage
export function withKokaviyahsGuardProtection<P extends object>(
  Component: React.ComponentType<P>,
  options?: {
    requiredPermissions?: string[];
    requiredRoles?: string[];
    fallbackPath?: string;
  }
): React.FC<P> {
  return (props: P) => (
    <KokaviyahsGuardProtectedRoute {...options}>
      <Component {...props} />
    </KokaviyahsGuardProtectedRoute>
  );
}