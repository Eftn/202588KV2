import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { useAuth } from '../contexts/AuthContext';
import { useRole } from './RoleBasedUIFilter';
import { useNavigate } from 'react-router-dom';
import { FiShield, FiAlertCircle, FiCheckCircle, FiXCircle } from 'react-icons/fi';

const DiagnosticsContainer = styled.div`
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

const Header = styled.div`
  background: #1f2937;
  color: white;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
`;

const Content = styled.div`
  padding: 16px;
  max-height: 500px;
  overflow-y: auto;
`;

const Section = styled.div`
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e5e7eb;
  
  &:last-child {
    border-bottom: none;
    margin-bottom: 0;
    padding-bottom: 0;
  }
`;

const SectionTitle = styled.h3`
  font-size: 14px;
  font-weight: 600;
  margin: 0 0 12px 0;
  color: #374151;
`;

const InfoRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  font-size: 13px;
`;

const Label = styled.span`
  color: #6b7280;
`;

const Value = styled.span<{ $type?: 'success' | 'error' | 'warning' }>`
  font-weight: 500;
  color: ${props => 
    props.$type === 'success' ? '#10b981' :
    props.$type === 'error' ? '#ef4444' :
    props.$type === 'warning' ? '#f59e0b' :
    '#111827'
  };
`;

const TestButton = styled.button`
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

const TestResult = styled.div<{ $success: boolean }>`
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

const WarningBox = styled.div`
  background: #fef3c7;
  border: 1px solid #fbbf24;
  color: #92400e;
  padding: 12px;
  border-radius: 4px;
  margin-top: 12px;
  font-size: 12px;
  line-height: 1.5;
`;

const PermissionList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 8px 0;
  max-height: 150px;
  overflow-y: auto;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
`;

const PermissionItem = styled.li`
  padding: 6px 8px;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  
  &:nth-child(even) {
    background: #f9fafb;
  }
`;

export const RBACDiagnostics: React.FC = () => {
  const auth = useAuth();
  const roleUI = useRole();
  const navigate = useNavigate();
  const [testResults, setTestResults] = useState<Record<string, boolean>>({});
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

  const testRouteAccess = async (route: string) => {
    try {
      // Test navigation
      navigate(route);
      setTestResults(prev => ({ ...prev, [route]: true }));
      
      // Log the test
      console.log(`[RBAC Test] Route ${route} - ACCESS GRANTED`);
    } catch (error) {
      setTestResults(prev => ({ ...prev, [route]: false }));
      console.log(`[RBAC Test] Route ${route} - ACCESS DENIED`, error);
    }
  };

  const testPermission = (permission: string) => {
    const authHasPermission = auth.hasPermission(permission);
    const uiHasPermission = roleUI.hasPermission(permission as any);
    
    console.log(`[RBAC Test] Permission ${permission}:`, {
      authContext: authHasPermission,
      roleUIFilter: uiHasPermission,
      mismatch: authHasPermission !== uiHasPermission
    });
    
    return { authHasPermission, uiHasPermission };
  };

  if (!isVisible) return null;

  const roleMismatch = auth.user?.role?.toLowerCase() !== roleUI.currentRole;

  return (
    <DiagnosticsContainer>
      <Header>
        <FiShield />
        RBAC Diagnostics
        <button 
          style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}
          onClick={() => setIsVisible(false)}
        >
          ✕
        </button>
      </Header>
      
      <Content>
        <Section>
          <SectionTitle>Authentication Context</SectionTitle>
          <InfoRow>
            <Label>Authenticated:</Label>
            <Value $type={auth.isAuthenticated ? 'success' : 'error'}>
              {auth.isAuthenticated ? 'Yes' : 'No'}
            </Value>
          </InfoRow>
          <InfoRow>
            <Label>User Email:</Label>
            <Value>{auth.user?.email || 'N/A'}</Value>
          </InfoRow>
          <InfoRow>
            <Label>Auth Role:</Label>
            <Value>{auth.user?.role || 'N/A'}</Value>
          </InfoRow>
          <InfoRow>
            <Label>Permissions Count:</Label>
            <Value>{auth.user?.permissions?.length || 0}</Value>
          </InfoRow>
        </Section>

        <Section>
          <SectionTitle>Role-Based UI Filter</SectionTitle>
          <InfoRow>
            <Label>UI Role:</Label>
            <Value>{roleUI.currentRole}</Value>
          </InfoRow>
          <InfoRow>
            <Label>Role Mismatch:</Label>
            <Value $type={roleMismatch ? 'error' : 'success'}>
              {roleMismatch ? 'YES - SYSTEMS OUT OF SYNC' : 'No'}
            </Value>
          </InfoRow>
        </Section>

        {roleMismatch && (
          <WarningBox>
            <strong>⚠️ Role System Mismatch Detected!</strong><br />
            AuthContext role: {auth.user?.role}<br />
            RoleBasedUIFilter role: {roleUI.currentRole}<br />
            This will cause inconsistent behavior!
          </WarningBox>
        )}

        <Section>
          <SectionTitle>Route Protection Test</SectionTitle>
          <div>
            <TestButton onClick={() => testRouteAccess('/admin')}>
              Test Admin Route
            </TestButton>
            <TestButton onClick={() => testRouteAccess('/dashboard/rcm')}>
              Test RCM Route
            </TestButton>
            <TestButton onClick={() => testRouteAccess('/revenue-intelligence-hub')}>
              Test Executive Route
            </TestButton>
          </div>
          {Object.entries(testResults).map(([route, success]) => (
            <TestResult key={route} $success={success}>
              {success ? <FiCheckCircle /> : <FiXCircle />}
              {route}: {success ? 'Accessible' : 'Blocked'}
            </TestResult>
          ))}
        </Section>

        <Section>
          <SectionTitle>Permission Comparison</SectionTitle>
          <PermissionList>
            {['view_dashboard', 'view_claims', 'manage_users', 'system_admin'].map(perm => {
              const { authHasPermission, uiHasPermission } = testPermission(perm);
              return (
                <PermissionItem key={perm}>
                  {authHasPermission ? <FiCheckCircle color="#10b981" /> : <FiXCircle color="#ef4444" />}
                  {perm}
                  {authHasPermission !== uiHasPermission && (
                    <FiAlertCircle color="#f59e0b" title="Mismatch between systems" />
                  )}
                </PermissionItem>
              );
            })}
          </PermissionList>
        </Section>

        <Section>
          <SectionTitle>Recommendations</SectionTitle>
          <WarningBox>
            <strong>Issues Found:</strong><br />
            1. Two separate role systems (AuthContext vs RoleBasedUIFilter)<br />
            2. Routes use simple authentication check only<br />
            3. No role-based route protection implemented<br />
            4. Role switcher doesn't update AuthContext<br />
            <br />
            <strong>Fix Required:</strong> Unify role systems and implement proper route guards.
          </WarningBox>
        </Section>
      </Content>
    </DiagnosticsContainer>
  );
};

export default RBACDiagnostics;