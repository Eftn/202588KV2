import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { canAccessRoute } from '../utils/roleMapping';
import styled from 'styled-components';
import { FiLock, FiAlertTriangle } from 'react-icons/fi';
const AccessDeniedContainer = styled.div `
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 80vh;
  padding: 2rem;
`;
const IconWrapper = styled.div `
  font-size: 64px;
  color: #ef4444;
  margin-bottom: 1rem;
`;
const Title = styled.h1 `
  font-size: 2rem;
  color: #111827;
  margin-bottom: 0.5rem;
`;
const Message = styled.p `
  font-size: 1.125rem;
  color: #6b7280;
  text-align: center;
  max-width: 500px;
  margin-bottom: 2rem;
`;
const Details = styled.div `
  background: #fef3c7;
  border: 1px solid #fbbf24;
  border-radius: 8px;
  padding: 1rem 1.5rem;
  max-width: 500px;
`;
const DetailRow = styled.div `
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
const BackButton = styled.button `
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
export const RoleProtectedRoute = ({ children, requiredRoles, fallbackPath = '/' }) => {
    const { isAuthenticated, user, isLoading } = useAuth();
    const location = useLocation();
    // Show loading state while authentication is being initialized
    if (isLoading) {
        console.log('[RoleProtectedRoute] Authentication loading...');
        return (_jsx(AccessDeniedContainer, { children: _jsx(Message, { children: "Loading authentication..." }) }));
    }
    // Check authentication first
    if (!isAuthenticated || !user) {
        console.log('[RoleProtectedRoute] User not authenticated, redirecting to signin');
        return _jsx(Navigate, { to: "/signin", state: { from: location }, replace: true });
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
            return (_jsxs(AccessDeniedContainer, { children: [_jsx(IconWrapper, { children: _jsx(FiLock, {}) }), _jsx(Title, { children: "Access Denied" }), _jsx(Message, { children: "You don't have the required permissions to access this page." }), _jsxs(Details, { children: [_jsxs(DetailRow, { children: [_jsx("span", { children: "Your Role:" }), _jsx("span", { children: userRole })] }), _jsxs(DetailRow, { children: [_jsx("span", { children: "Required Role:" }), _jsx("span", { children: requiredRoles.join(' or ') })] }), _jsxs(DetailRow, { children: [_jsx("span", { children: "Requested Path:" }), _jsx("span", { children: currentPath })] })] }), _jsx(BackButton, { onClick: () => window.history.back(), children: "Go Back" })] }));
        }
    }
    // Check route-based access using the configuration
    const hasRouteAccess = canAccessRoute(userRole, currentPath);
    if (!hasRouteAccess) {
        console.log('[RoleProtectedRoute] Access denied - route not allowed for role:', {
            userRole,
            path: currentPath
        });
        return (_jsxs(AccessDeniedContainer, { children: [_jsx(IconWrapper, { children: _jsx(FiAlertTriangle, {}) }), _jsx(Title, { children: "Unauthorized Access" }), _jsx(Message, { children: "Your current role doesn't have permission to access this section." }), _jsxs(Details, { children: [_jsxs(DetailRow, { children: [_jsx("span", { children: "Your Role:" }), _jsx("span", { children: userRole })] }), _jsxs(DetailRow, { children: [_jsx("span", { children: "Requested Section:" }), _jsx("span", { children: currentPath })] })] }), _jsx(BackButton, { onClick: () => window.location.href = fallbackPath, children: "Return to Dashboard" })] }));
    }
    // Access granted
    console.log('[RoleProtectedRoute] Access granted:', {
        userRole,
        path: currentPath
    });
    return _jsx(_Fragment, { children: children });
};
// Higher-order component for easier usage
export function withRoleProtection(Component, requiredRoles) {
    return (props) => (_jsx(RoleProtectedRoute, { requiredRoles: requiredRoles, children: _jsx(Component, { ...props }) }));
}
