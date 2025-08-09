import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, User, Settings, Eye, EyeOff, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Role types
export type UserRole = 'admin' | 'manager' | 'analyst' | 'agent' | 'viewer';

// Permission types
export interface Permissions {
  viewDashboard: boolean;
  viewAnalytics: boolean;
  viewAIAgents: boolean;
  viewAppeals: boolean;
  viewClaims: boolean;
  viewCompliance: boolean;
  viewReports: boolean;
  viewUpload: boolean;
  editClaims: boolean;
  editAppeals: boolean;
  manageUsers: boolean;
  manageAI: boolean;
  exportData: boolean;
  viewSensitiveData: boolean;
  accessAdminPanel: boolean;
}

// Role permissions mapping
const rolePermissions: Record<UserRole, Permissions> = {
  admin: {
    viewDashboard: true,
    viewAnalytics: true,
    viewAIAgents: true,
    viewAppeals: true,
    viewClaims: true,
    viewCompliance: true,
    viewReports: true,
    viewUpload: true,
    editClaims: true,
    editAppeals: true,
    manageUsers: true,
    manageAI: true,
    exportData: true,
    viewSensitiveData: true,
    accessAdminPanel: true
  },
  manager: {
    viewDashboard: true,
    viewAnalytics: true,
    viewAIAgents: true,
    viewAppeals: true,
    viewClaims: true,
    viewCompliance: true,
    viewReports: true,
    viewUpload: true,
    editClaims: true,
    editAppeals: true,
    manageUsers: false,
    manageAI: true,
    exportData: true,
    viewSensitiveData: true,
    accessAdminPanel: false
  },
  analyst: {
    viewDashboard: true,
    viewAnalytics: true,
    viewAIAgents: true,
    viewAppeals: true,
    viewClaims: true,
    viewCompliance: true,
    viewReports: true,
    viewUpload: false,
    editClaims: false,
    editAppeals: false,
    manageUsers: false,
    manageAI: false,
    exportData: true,
    viewSensitiveData: false,
    accessAdminPanel: false
  },
  agent: {
    viewDashboard: true,
    viewAnalytics: false,
    viewAIAgents: false,
    viewAppeals: true,
    viewClaims: true,
    viewCompliance: false,
    viewReports: false,
    viewUpload: false,
    editClaims: true,
    editAppeals: true,
    manageUsers: false,
    manageAI: false,
    exportData: false,
    viewSensitiveData: false,
    accessAdminPanel: false
  },
  viewer: {
    viewDashboard: true,
    viewAnalytics: true,
    viewAIAgents: false,
    viewAppeals: false,
    viewClaims: true,
    viewCompliance: false,
    viewReports: true,
    viewUpload: false,
    editClaims: false,
    editAppeals: false,
    manageUsers: false,
    manageAI: false,
    exportData: false,
    viewSensitiveData: false,
    accessAdminPanel: false
  }
};

// Context
interface RoleContextType {
  currentRole: UserRole;
  permissions: Permissions;
  setRole: (role: UserRole) => void;
  hasPermission: (permission: keyof Permissions) => boolean;
  canAccessRoute: (route: string) => boolean;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

// Provider component
export const RoleProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    // First check if there's a user in localStorage (from AuthContext)
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        // Map AuthContext roles to RoleBasedUIFilter roles
        const roleMap: Record<string, UserRole> = {
          'ADMIN': 'admin',
          'SUPERVISOR': 'manager',
          'AGENT': 'agent',
          'ANALYST': 'analyst',
          'AUDITOR': 'analyst',
          'VIEWER': 'viewer'
        };
        const mappedRole = roleMap[user.role] || 'viewer';
        return mappedRole;
      } catch (e) {
        console.error('Failed to parse user from localStorage:', e);
      }
    }
    // Fallback to saved role or viewer
    const savedRole = localStorage.getItem('userRole');
    return (savedRole as UserRole) || 'viewer';
  });

  const permissions = rolePermissions[currentRole];

  useEffect(() => {
    localStorage.setItem('userRole', currentRole);
  }, [currentRole]);

  // Sync with AuthContext user changes
  useEffect(() => {
    const syncRole = () => {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          const roleMap: Record<string, UserRole> = {
            'ADMIN': 'admin',
            'SUPERVISOR': 'manager',
            'AGENT': 'agent',
            'ANALYST': 'analyst',
            'AUDITOR': 'analyst',
            'VIEWER': 'viewer'
          };
          const mappedRole = roleMap[user.role] || 'viewer';
          if (mappedRole !== currentRole) {
            setCurrentRole(mappedRole);
          }
        } catch (e) {
          console.error('Failed to sync role from user data:', e);
        }
      }
    };

    // Initial sync
    syncRole();

    // Listen for storage changes
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'user') {
        syncRole();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Also check periodically in case localStorage changes within the same tab
    const interval = setInterval(syncRole, 1000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [currentRole]);

  const hasPermission = (permission: keyof Permissions): boolean => {
    if (!permissions) {
      return false;
    }

    return permissions[permission] ?? false;
  };

  const canAccessRoute = (route: string): boolean => {
    const routePermissions: Record<string, keyof Permissions> = {
      '/revenue-intelligence-hub': 'viewDashboard',
      '/claims-trend-engine': 'viewAnalytics',
      '/ai-control-center': 'viewAIAgents',
      '/clinical-appeals-studio': 'viewAppeals',
      '/claimops-command-center': 'viewClaims',
      '/audit-risk-monitor': 'viewCompliance',
      '/insights-exports-lab': 'viewReports',
      '/data-ingestion-portal': 'viewUpload',
      '/admin': 'accessAdminPanel',
      '/claim-review-queue': 'viewClaims',
      '/claim-review-test': 'viewClaims'
    };

    const requiredPermission = routePermissions[route];
    return requiredPermission ? hasPermission(requiredPermission) : true;
  };

  const value: RoleContextType = {
    currentRole,
    permissions,
    setRole: setCurrentRole,
    hasPermission,
    canAccessRoute
  };

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
};

// Hook to use role context
export const useRole = () => {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return context;
};

// Protected component wrapper
interface ProtectedComponentProps {
  permission?: keyof Permissions;
  fallback?: ReactNode;
  children: ReactNode;
}

export const ProtectedComponent: React.FC<ProtectedComponentProps> = ({
  permission,
  fallback = null,
  children
}) => {
  const { hasPermission } = useRole();

  if (permission && !hasPermission(permission)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

// Role selector component
const RoleSelectorContainer = styled.div`
  position: fixed;
  top: 80px;
  right: 24px;
  z-index: 100;
`;

const RoleSelectorButton = styled.button`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 10px 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundLight};
    transform: translateY(-1px);
  }
`;

const RoleMenu = styled(motion.div)`
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  min-width: 200px;
  overflow: hidden;
`;

const RoleOption = styled.button<{ $active: boolean }>`
  width: 100%;
  padding: 12px 16px;
  background: ${({ theme, $active }) =>
    $active ? theme.colors.primary + '10' : 'transparent'};
  border: none;
  text-align: left;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundLight};
  }
`;

const RoleInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const RoleName = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
  text-transform: capitalize;
`;

const RoleDescription = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const roleDescriptions: Record<UserRole, string> = {
  admin: 'Full system access',
  manager: 'Team management & analytics',
  analyst: 'View analytics & reports',
  agent: 'Process claims & appeals',
  viewer: 'Read-only access'
};

export const RoleSelector: React.FC = () => {
  const { currentRole, setRole } = useRole();
  const [showMenu, setShowMenu] = useState(false);
  const navigate = useNavigate();

  const roles: UserRole[] = ['admin', 'manager', 'analyst', 'agent', 'viewer'];

  const handleRoleSelect = (role: UserRole) => {
    setRole(role);
    setShowMenu(false);
    
    // Navigate to the appropriate dashboard based on the role
    const roleDashboardMap: Record<UserRole, string> = {
      admin: '/dashboard/admin',
      manager: '/dashboard/executive',
      analyst: '/dashboard/rcm',
      agent: '/dashboard/appeals',
      viewer: '/dashboard/executive'
    };
    
    const targetDashboard = roleDashboardMap[role];
    if (targetDashboard) {
      navigate(targetDashboard);
    }
  };

  return (
    <RoleSelectorContainer>
      <RoleSelectorButton onClick={() => setShowMenu(!showMenu)}>
        <User size={18} />
        Role: {currentRole}
        <Shield size={16} />
      </RoleSelectorButton>

      <AnimatePresence>
        {showMenu && (
          <RoleMenu
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {roles.map(role => (
              <RoleOption
                key={role}
                $active={role === currentRole}
                onClick={() => handleRoleSelect(role)}
              >
                <RoleInfo>
                  <RoleName>{role}</RoleName>
                  <RoleDescription>{roleDescriptions[role]}</RoleDescription>
                </RoleInfo>
                {role === currentRole && <Shield size={16} />}
              </RoleOption>
            ))}
          </RoleMenu>
        )}
      </AnimatePresence>
    </RoleSelectorContainer>
  );
};

// Permission indicator component
const PermissionIndicator = styled.div<{ $hasPermission: boolean }>`
  position: absolute;
  top: 8px;
  right: 8px;
  width: 24px;
  height: 24px;
  background: ${({ theme, $hasPermission }) =>
    $hasPermission ? theme.colors.successGreen + '20' : theme.colors.errorRed + '20'};
  color: ${({ theme, $hasPermission }) =>
    $hasPermission ? theme.colors.successGreen : theme.colors.errorRed};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const PermissionBadge: React.FC<{ permission: keyof Permissions }> = ({ permission }) => {
  const { hasPermission } = useRole();
  const allowed = hasPermission(permission);

  return (
    <PermissionIndicator $hasPermission={allowed} title={allowed ? 'Access allowed' : 'Access restricted'}>
      {allowed ? <Eye size={14} /> : <Lock size={14} />}
    </PermissionIndicator>
  );
};

// Filtered navigation component
interface FilteredNavItem {
  label: string;
  route: string;
  icon: ReactNode;
  permission: keyof Permissions;
}

const NavContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const NavItem = styled(motion.button) <{ $disabled: boolean }>`
  width: 100%;
  padding: 12px 16px;
  background: ${({ theme, $disabled }) =>
    $disabled ? theme.colors.backgroundLight : theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: ${({ $disabled }) => $disabled ? 'not-allowed' : 'pointer'};
  opacity: ${({ $disabled }) => $disabled ? 0.5 : 1};
  transition: all 0.2s ease;
  text-align: left;
  position: relative;
  
  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.backgroundLight};
    transform: translateX(4px);
  }
`;

const NavIcon = styled.div`
  width: 32px;
  height: 32px;
  background: ${({ theme }) => theme.colors.primary + '10'};
  color: ${({ theme }) => theme.colors.primary};
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const NavText = styled.div`
  flex: 1;
`;

const NavLabel = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
`;

const NavDescription = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const FilteredNavigation: React.FC<{ items: FilteredNavItem[]; onNavigate: (route: string) => void }> = ({
  items,
  onNavigate
}) => {
  const { hasPermission } = useRole();

  return (
    <NavContainer>
      {items.map((item, index) => {
        const allowed = hasPermission(item.permission);
        return (
          <NavItem
            key={index}
            $disabled={!allowed}
            onClick={() => allowed && onNavigate(item.route)}
            whileHover={allowed ? { scale: 1.02 } : {}}
            whileTap={allowed ? { scale: 0.98 } : {}}
          >
            <NavIcon>{item.icon}</NavIcon>
            <NavText>
              <NavLabel>{item.label}</NavLabel>
              <NavDescription>
                {allowed ? 'Click to access' : 'Restricted access'}
              </NavDescription>
            </NavText>
            <PermissionBadge permission={item.permission} />
          </NavItem>
        );
      })}
    </NavContainer>
  );
};