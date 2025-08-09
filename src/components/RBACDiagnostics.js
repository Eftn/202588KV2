import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { useAuth } from '../contexts/AuthContext';
import { useRole } from './RoleBasedUIFilter';
import { useNavigate } from 'react-router-dom';
import { FiShield, FiAlertCircle, FiCheckCircle, FiXCircle } from 'react-icons/fi';
const DiagnosticsContainer = styled.div `
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 400px;
  max-height: 600px;
  background: white;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  z-index: 9999;
`;
const Header = styled.div `
  background: #1f2937;
  color: white;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
`;
const Content = styled.div `
  padding: 16px;
  max-height: 500px;
  overflow-y: auto;
`;
const Section = styled.div `
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e5e7eb;
  
  &:last-child {
    border-bottom: none;
    margin-bottom: 0;
    padding-bottom: 0;
  }
`;
const SectionTitle = styled.h3 `
  font-size: 14px;
  font-weight: 600;
  margin: 0 0 12px 0;
  color: #374151;
`;
const InfoRow = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  font-size: 13px;
`;
const Label = styled.span `
  color: #6b7280;
`;
const Value = styled.span `
  font-weight: 500;
  color: ${props => props.$type === 'success' ? '#10b981' :
    props.$type === 'error' ? '#ef4444' :
        props.$type === 'warning' ? '#f59e0b' :
            '#111827'};
`;
const TestButton = styled.button `
  background: #3b82f6;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  margin: 4px;
  
  &:hover {
    background: #2563eb;
  }
  
  &:disabled {
    background: #9ca3af;
    cursor: not-allowed;
  }
`;
const TestResult = styled.div `
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  padding: 8px;
  background: ${props => props.$success ? '#d1fae5' : '#fee2e2'};
  color: ${props => props.$success ? '#065f46' : '#991b1b'};
  border-radius: 4px;
  font-size: 12px;
`;
const WarningBox = styled.div `
  background: #fef3c7;
  border: 1px solid #fbbf24;
  color: #92400e;
  padding: 12px;
  border-radius: 4px;
  margin-top: 12px;
  font-size: 12px;
  line-height: 1.5;
`;
const PermissionList = styled.ul `
  list-style: none;
  padding: 0;
  margin: 8px 0;
  max-height: 150px;
  overflow-y: auto;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
`;
const PermissionItem = styled.li `
  padding: 6px 8px;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  
  &:nth-child(even) {
    background: #f9fafb;
  }
`;
export const RBACDiagnostics = () => {
    const auth = useAuth();
    const roleUI = useRole();
    const navigate = useNavigate();
    const [testResults, setTestResults] = useState({});
    const [isVisible, setIsVisible] = useState(true);
    useEffect(() => {
        // Log initial state
        console.log('[RBAC Diagnostics] Initial State:', {
            authContext: {
                isAuthenticated: auth.isAuthenticated,
                user: auth.user,
                role: auth.user?.role,
                permissions: auth.user?.permissions
            },
            roleBasedUIFilter: {
                currentRole: roleUI.currentRole,
                permissions: roleUI.permissions
            },
            localStorage: {
                authUser: localStorage.getItem('auth_user'),
                userRole: localStorage.getItem('userRole')
            }
        });
    }, [auth, roleUI]);
    const testRouteAccess = async (route) => {
        try {
            // Test navigation
            navigate(route);
            setTestResults(prev => ({ ...prev, [route]: true }));
            // Log the test
            console.log(`[RBAC Test] Route ${route} - ACCESS GRANTED`);
        }
        catch (error) {
            setTestResults(prev => ({ ...prev, [route]: false }));
            console.log(`[RBAC Test] Route ${route} - ACCESS DENIED`, error);
        }
    };
    const testPermission = (permission) => {
        const authHasPermission = auth.hasPermission(permission);
        const uiHasPermission = roleUI.hasPermission(permission);
        console.log(`[RBAC Test] Permission ${permission}:`, {
            authContext: authHasPermission,
            roleUIFilter: uiHasPermission,
            mismatch: authHasPermission !== uiHasPermission
        });
        return { authHasPermission, uiHasPermission };
    };
    if (!isVisible)
        return null;
    const roleMismatch = auth.user?.role?.toLowerCase() !== roleUI.currentRole;
    return (_jsxs(DiagnosticsContainer, { children: [_jsxs(Header, { children: [_jsx(FiShield, {}), "RBAC Diagnostics", _jsx("button", { style: { marginLeft: 'auto', background: 'none', border: 'none', color: 'white', cursor: 'pointer' }, onClick: () => setIsVisible(false), children: "\u2715" })] }), _jsxs(Content, { children: [_jsxs(Section, { children: [_jsx(SectionTitle, { children: "Authentication Context" }), _jsxs(InfoRow, { children: [_jsx(Label, { children: "Authenticated:" }), _jsx(Value, { "$type": auth.isAuthenticated ? 'success' : 'error', children: auth.isAuthenticated ? 'Yes' : 'No' })] }), _jsxs(InfoRow, { children: [_jsx(Label, { children: "User Email:" }), _jsx(Value, { children: auth.user?.email || 'N/A' })] }), _jsxs(InfoRow, { children: [_jsx(Label, { children: "Auth Role:" }), _jsx(Value, { children: auth.user?.role || 'N/A' })] }), _jsxs(InfoRow, { children: [_jsx(Label, { children: "Permissions Count:" }), _jsx(Value, { children: auth.user?.permissions?.length || 0 })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Role-Based UI Filter" }), _jsxs(InfoRow, { children: [_jsx(Label, { children: "UI Role:" }), _jsx(Value, { children: roleUI.currentRole })] }), _jsxs(InfoRow, { children: [_jsx(Label, { children: "Role Mismatch:" }), _jsx(Value, { "$type": roleMismatch ? 'error' : 'success', children: roleMismatch ? 'YES - SYSTEMS OUT OF SYNC' : 'No' })] })] }), roleMismatch && (_jsxs(WarningBox, { children: [_jsx("strong", { children: "\u26A0\uFE0F Role System Mismatch Detected!" }), _jsx("br", {}), "AuthContext role: ", auth.user?.role, _jsx("br", {}), "RoleBasedUIFilter role: ", roleUI.currentRole, _jsx("br", {}), "This will cause inconsistent behavior!"] })), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Route Protection Test" }), _jsxs("div", { children: [_jsx(TestButton, { onClick: () => testRouteAccess('/admin'), children: "Test Admin Route" }), _jsx(TestButton, { onClick: () => testRouteAccess('/dashboard/rcm'), children: "Test RCM Route" }), _jsx(TestButton, { onClick: () => testRouteAccess('/revenue-intelligence-hub'), children: "Test Executive Route" })] }), Object.entries(testResults).map(([route, success]) => (_jsxs(TestResult, { "$success": success, children: [success ? _jsx(FiCheckCircle, {}) : _jsx(FiXCircle, {}), route, ": ", success ? 'Accessible' : 'Blocked'] }, route)))] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Permission Comparison" }), _jsx(PermissionList, { children: ['view_dashboard', 'view_claims', 'manage_users', 'system_admin'].map(perm => {
                                    const { authHasPermission, uiHasPermission } = testPermission(perm);
                                    return (_jsxs(PermissionItem, { children: [authHasPermission ? _jsx(FiCheckCircle, { color: "#10b981" }) : _jsx(FiXCircle, { color: "#ef4444" }), perm, authHasPermission !== uiHasPermission && (_jsx(FiAlertCircle, { color: "#f59e0b", title: "Mismatch between systems" }))] }, perm));
                                }) })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Recommendations" }), _jsxs(WarningBox, { children: [_jsx("strong", { children: "Issues Found:" }), _jsx("br", {}), "1. Two separate role systems (AuthContext vs RoleBasedUIFilter)", _jsx("br", {}), "2. Routes use simple authentication check only", _jsx("br", {}), "3. No role-based route protection implemented", _jsx("br", {}), "4. Role switcher doesn't update AuthContext", _jsx("br", {}), _jsx("br", {}), _jsx("strong", { children: "Fix Required:" }), " Unify role systems and implement proper route guards."] })] })] })] }));
};
export default RBACDiagnostics;
