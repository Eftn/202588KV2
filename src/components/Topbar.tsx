import { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FiBell, FiUser, FiChevronDown, FiSearch, FiLogOut, FiSettings, FiPlay, FiZap, FiClock, FiShield, FiDownload } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import Logo from './Logo';
import { useToastContext } from '../contexts/ToastContext';
import { useRole, UserRole } from './RoleBasedUIFilter';
import { exportService } from '../services/exportService';
import { useAuth } from '../contexts/AuthContext';
import { mapUIRoleToAuthRole } from '../utils/roleMapping';

interface TopbarProps {
  onOpenDrawer?: (tab: 'settings' | 'ai-demo' | 'quick-launch') => void;
}

const TopbarContainer = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 24px;
  background-color: ${({ theme }) => theme.colors.white};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  box-shadow: ${({ theme }) => theme.shadows.sm};
  position: sticky;
  top: 0;
  z-index: 100;
  height: 64px;
`;

const LeftSection = styled.div`
  display: flex;
  align-items: center;
  gap: 32px;
`;

const SearchBar = styled.div`
  display: flex;
  align-items: center;
  background-color: ${({ theme }) => theme.colors.backgroundDark};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  padding: 10px 16px;
  width: 400px;
  transition: all ${({ theme }) => theme.transitions.fast};
  
  &:focus-within {
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.primary}20;
  }
  
  svg {
    color: ${({ theme }) => theme.colors.textSecondary};
    margin-right: 12px;
    font-size: 18px;
  }
  
  input {
    border: none;
    background: transparent;
    outline: none;
    width: 100%;
    font-size: 14px;
    color: ${({ theme }) => theme.colors.text};
    font-family: ${({ theme }) => theme.typography.fontFamily};
    
    &::placeholder {
      color: ${({ theme }) => theme.colors.textSecondary};
    }
  }
`;

const RightSection = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const DateTimeDisplay = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-right: 8px;
  
  svg {
    font-size: 16px;
  }
  
  .date {
    font-weight: 500;
    color: ${({ theme }) => theme.colors.text};
  }
  
  .time {
    font-weight: 400;
  }
`;

const RoleSelector = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  margin-right: 8px;
`;

const RoleButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  color: ${({ theme }) => theme.colors.text};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};
  
  &:hover {
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.white};
    border-color: ${({ theme }) => theme.colors.primary};
  }
  
  svg {
    font-size: 16px;
  }
`;

const RoleDropdown = styled.div<{ $isOpen: boolean }>`
  position: absolute;
  top: 100%;
  right: 0;
  width: 220px;
  background-color: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  margin-top: 8px;
  z-index: 1000;
  display: ${props => props.$isOpen ? 'block' : 'none'};
  overflow: hidden;
  
  .role-item {
    padding: 12px 16px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 14px;
    color: ${({ theme }) => theme.colors.text};
    transition: all ${({ theme }) => theme.transitions.fast};
    
    &:hover {
      background-color: ${({ theme }) => theme.colors.backgroundDark};
    }
    
    &.active {
      background-color: ${({ theme }) => theme.colors.primary}10;
      color: ${({ theme }) => theme.colors.primary};
      font-weight: 500;
    }
    
    .role-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
      
      .role-name {
        text-transform: capitalize;
      }
      
      .role-desc {
        font-size: 12px;
        color: ${({ theme }) => theme.colors.textSecondary};
      }
    }
  }
`;

const ExportButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.white};
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};
  margin-right: 8px;
  
  &:hover {
    background: ${({ theme }) => theme.colors.primaryDark};
    transform: translateY(-1px);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const IconButton = styled.button<{ $variant?: 'default' | 'primary' }>`
  background: ${({ theme, $variant }) =>
    $variant === 'primary' ? theme.colors.primary : 'none'};
  border: none;
  width: 40px;
  height: 40px;
  border-radius: ${({ theme }) => theme.borderRadius.circle};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme, $variant }) =>
    $variant === 'primary' ? theme.colors.white : theme.colors.textSecondary};
  position: relative;
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};
  
  &:hover {
    background-color: ${({ theme, $variant }) =>
    $variant === 'primary' ? theme.colors.primaryDark : theme.colors.backgroundDark};
    color: ${({ theme, $variant }) =>
    $variant === 'primary' ? theme.colors.white : theme.colors.text};
  }
  
  .notification-dot {
    position: absolute;
    top: 8px;
    right: 8px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: ${({ theme }) => theme.colors.errorRed};
    box-shadow: 0 0 0 2px ${({ theme }) => theme.colors.white};
  }
`;

const DemoButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  color: ${({ theme }) => theme.colors.text};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};
  
  &:hover {
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.white};
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const Divider = styled.div`
  width: 1px;
  height: 24px;
  background: ${({ theme }) => theme.colors.border};
  margin: 0 8px;
`;

const UserProfile = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  margin-left: 8px;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  transition: all ${({ theme }) => theme.transitions.fast};
  
  &:hover {
    background-color: ${({ theme }) => theme.colors.backgroundDark};
  }
  
  .avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: linear-gradient(135deg, ${({ theme }) => theme.colors.primary}, ${({ theme }) => theme.colors.accentBlue});
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: ${({ theme }) => theme.typography.fontWeights.semiBold};
    margin-right: 10px;
    font-size: 14px;
  }
  
  .user-info {
    margin-right: 8px;
    
    .name {
      font-weight: ${({ theme }) => theme.typography.fontWeights.medium};
      font-size: 14px;
      color: ${({ theme }) => theme.colors.text};
    }
    
    .role {
      font-size: 12px;
      color: ${({ theme }) => theme.colors.textSecondary};
    }
  }
`;

const UserDropdown = styled.div<{ $isOpen: boolean }>`
  position: absolute;
  top: 100%;
  right: 0;
  width: 200px;
  background-color: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  margin-top: 8px;
  z-index: 1000;
  display: ${props => props.$isOpen ? 'block' : 'none'};
  overflow: hidden;
  
  .dropdown-item {
    padding: 12px 16px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 14px;
    color: ${({ theme }) => theme.colors.text};
    transition: all ${({ theme }) => theme.transitions.fast};
    
    &:hover {
      background-color: ${({ theme }) => theme.colors.backgroundDark};
    }
    
    &.divider {
      border-top: 1px solid ${({ theme }) => theme.colors.border};
    }
    
    svg {
      font-size: 16px;
      color: ${({ theme }) => theme.colors.textSecondary};
    }
  }
`;

const Topbar: React.FC<TopbarProps> = ({ onOpenDrawer }) => {
  const navigate = useNavigate();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isExporting, setIsExporting] = useState(false);
  const toast = useToastContext();
  const { currentRole, setRole, hasPermission } = useRole();
  const auth = useAuth();

  const roleDescriptions: Record<UserRole, string> = {
    admin: 'Full system access',
    manager: 'Team management & analytics',
    analyst: 'View analytics & reports',
    agent: 'Process claims & appeals',
    viewer: 'Read-only access'
  };

  const roles: UserRole[] = ['admin', 'manager', 'analyst', 'agent', 'viewer'];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const toggleUserDropdown = () => {
    setUserDropdownOpen(!userDropdownOpen);
    setRoleDropdownOpen(false);
  };

  const toggleRoleDropdown = () => {
    setRoleDropdownOpen(!roleDropdownOpen);
    setUserDropdownOpen(false);
  };

  const handleRoleChange = (role: UserRole) => {
    console.log('[RBAC DEBUG] Role change requested:', {
      newRole: role,
      currentRoleUIFilter: currentRole,
      authContextUser: auth.user
    });
    
    // Update both role systems
    setRole(role); // Update UI role
    
    // Map UI role to Auth role and update AuthContext
    const authRole = mapUIRoleToAuthRole(role);
    auth.switchRole(authRole);
    
    setRoleDropdownOpen(false);
    
    console.log('[RBAC DEBUG] Role systems synchronized:', {
      uiRole: role,
      authRole: authRole,
      synchronized: true
    });
    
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
      console.log('[RBAC DEBUG] Navigating to dashboard:', targetDashboard);
      navigate(targetDashboard);
      
      toast.success(
        'Role Changed',
        `Switched to ${role} role and navigated to the appropriate dashboard`
      );
    }
  };

  const handleExport = async () => {
    if (!hasPermission('exportData')) {
      toast.error('Permission Denied', 'You do not have permission to export data');
      return;
    }

    setIsExporting(true);

    try {
      // Generate current page data for export
      const exportData = exportService.generateSampleData('analytics');
      exportData.title = 'ClaimIQ Dashboard Export';
      exportData.metadata = {
        ...exportData.metadata,
        generatedBy: currentRole,
        generatedAt: new Date()
      };

      const result = await exportService.export(exportData, {
        format: 'xlsx',
        filename: `claimiq_export_${new Date().toISOString().split('T')[0]}`,
        includeMetadata: true
      });

      if (result.success) {
        toast.success('Export Complete', result.message);
      } else {
        toast.error('Export Failed', result.message);
      }
    } catch (error) {
      toast.error('Export Error', 'An unexpected error occurred');
    } finally {
      setIsExporting(false);
    }
  };

  const handleLogout = async () => {
    toast.info('Logging out...', 'Please wait while we sign you out');

    try {
      // Use the AuthContext logout method to properly clear session
      await auth.logout();
      
      // Navigate to sign-in page after successful logout
      navigate('/signin');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Logout Failed', 'An error occurred while signing out');
    }
  };

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      toast.info('Searching...', `Looking for "${searchQuery}"`);

      // In a real app, this would perform actual search
      setTimeout(() => {
        toast.success('Search Complete', `Found 12 results for "${searchQuery}"`);
        // Could navigate to search results page
      }, 1000);
    }
  };

  const handleNotifications = () => {
    toast.info('Notifications', 'You have 3 new notifications');
    // In a real app, this would open a notifications dropdown
  };

  const handleProfile = () => {
    toast.info('Profile', 'Opening your profile settings');
    setUserDropdownOpen(false);
    // In a real app, navigate to profile page
    setTimeout(() => {
      navigate('/profile');
    }, 500);
  };

  const handleSettings = () => {
    toast.info('Settings', 'Opening application settings');
    setUserDropdownOpen(false);
    // In a real app, navigate to settings page
    setTimeout(() => {
      navigate('/settings');
    }, 500);
  };

  return (
    <TopbarContainer>
      <LeftSection>
        <Logo size="small" showText={false} />
        <SearchBar>
          <FiSearch />
          <input
            type="text"
            placeholder="Search claims, patients, or features..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={handleSearch}
            data-testid="global-search-input"
          />
        </SearchBar>
      </LeftSection>

      <RightSection>
        <DateTimeDisplay>
          <FiClock />
          <span className="date">{formatDate(currentTime)}</span>
          <span className="time">{formatTime(currentTime)}</span>
        </DateTimeDisplay>

        <RoleSelector>
          <RoleButton
            onClick={toggleRoleDropdown}
            data-testid="role-selector-button"
          >
            <FiShield />
            Role: {currentRole}
            <FiChevronDown />
          </RoleButton>

          <RoleDropdown $isOpen={roleDropdownOpen}>
            {roles.map(role => (
              <div
                key={role}
                className={`role-item ${role === currentRole ? 'active' : ''}`}
                onClick={() => handleRoleChange(role)}
                data-testid={`role-option-${role}`}
              >
                <div className="role-info">
                  <div className="role-name">{role}</div>
                  <div className="role-desc">{roleDescriptions[role]}</div>
                </div>
                {role === currentRole && <FiShield />}
              </div>
            ))}
          </RoleDropdown>
        </RoleSelector>

        <ExportButton
          onClick={handleExport}
          disabled={isExporting || !hasPermission('exportData')}
          data-testid="export-button"
          title={hasPermission('exportData') ? 'Export data' : 'No export permission'}
        >
          <FiDownload />
          {isExporting ? 'Exporting...' : 'Export'}
        </ExportButton>

        {onOpenDrawer && (
          <>
            <DemoButton onClick={() => onOpenDrawer('quick-launch')}>
              <FiPlay size={16} />
              Quick Launch
            </DemoButton>

            <IconButton
              onClick={() => onOpenDrawer('ai-demo')}
              title="AI Demo Mode"
              $variant="primary"
            >
              <FiZap />
            </IconButton>

            <IconButton
              onClick={() => onOpenDrawer('settings')}
              title="Demo Settings"
            >
              <FiSettings />
            </IconButton>

            <Divider />
          </>
        )}

        <IconButton
          onClick={handleNotifications}
          data-testid="notifications-button"
          title="Notifications"
        >
          <FiBell />
          <div className="notification-dot"></div>
        </IconButton>

        <UserProfile onClick={toggleUserDropdown}>
          <div className="avatar">JD</div>
          <div className="user-info">
            <div className="name">John Doe</div>
            <div className="role">Administrator</div>
          </div>
          <FiChevronDown />

          <UserDropdown $isOpen={userDropdownOpen}>
            <div
              className="dropdown-item"
              onClick={handleProfile}
              data-testid="profile-menu-item"
            >
              <FiUser />
              Profile
            </div>
            <div
              className="dropdown-item"
              onClick={handleSettings}
              data-testid="settings-menu-item"
            >
              <FiSettings />
              Settings
            </div>
            <div
              className="dropdown-item divider"
              onClick={handleLogout}
              data-testid="logout-menu-item"
            >
              <FiLogOut />
              Logout
            </div>
          </UserDropdown>
        </UserProfile>
      </RightSection>
    </TopbarContainer>
  );
};

export default Topbar;