import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FiHome, FiUpload, FiFileText, FiList, FiSettings, FiActivity, FiBarChart2, FiCpu, FiEdit3, FiShield, FiTrendingUp, FiDatabase, FiZap, FiCheckSquare } from 'react-icons/fi';
import { DASHBOARDS } from '../constants/dashboardConfig';
import { PersonaSwitcher } from './PersonaSwitcher';
import Logo from './Logo';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types/auth';
import { canAccessRoute } from '../utils/roleMapping';
import { navigationPerformanceMonitor } from '../hooks/useNavigationPerformance';

const SidebarContainer = styled.aside`
  width: 280px;
  background-color: ${props => props.theme.colors.white};
  color: ${props => props.theme.colors.text};
  height: 100vh;
  display: flex;
  flex-direction: column;
  border-right: 1px solid ${props => props.theme.colors.border};
  box-shadow: 2px 0 4px rgba(0, 0, 0, 0.02);
`;

const LogoWrapper = styled.div`
  padding: 1.5rem;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  background-color: ${props => props.theme.colors.white};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const NavSection = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1rem 0;
`;

const NavGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const NavGroupTitle = styled.div`
  padding: 0.5rem 1.5rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.05em;
  opacity: 0.7;
`;

const NavMenu = styled.nav`
  display: flex;
  flex-direction: column;
`;

const NavItemWrapper = styled.div<{ $disabled?: boolean }>`
  display: flex;
  align-items: center;
  padding: 0.875rem 1.5rem;
  color: ${props => props.$disabled ? props.theme.colors.textSecondary : props.theme.colors.textSecondary};
  transition: all 0.2s ease;
  position: relative;
  font-size: 0.875rem;
  font-weight: 500;
  opacity: ${props => props.$disabled ? 0.5 : 1};
  cursor: ${props => props.$disabled ? 'not-allowed' : 'pointer'};
  pointer-events: ${props => props.$disabled ? 'none' : 'auto'};
  
  &:hover {
    background-color: ${props => props.$disabled ? 'transparent' : props.theme.colors.backgroundDark};
    color: ${props => props.$disabled ? props.theme.colors.textSecondary : props.theme.colors.text};
  }
  
  &.active {
    background-color: ${props => props.theme.colors.primary}08;
    color: ${props => props.theme.colors.primary};
    
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 3px;
      background-color: ${props => props.theme.colors.primary};
    }
  }
  
  svg {
    margin-right: 0.875rem;
    font-size: 1.125rem;
    opacity: 0.8;
  }
`;

const RestrictedBadge = styled.span`
  margin-left: auto;
  font-size: 0.625rem;
  padding: 0.125rem 0.375rem;
  background: ${props => props.theme.colors.errorRed}20;
  color: ${props => props.theme.colors.errorRed};
  border-radius: 3px;
  font-weight: 600;
`;

const Footer = styled.div`
  padding: 1.5rem;
  font-size: 0.75rem;
  color: ${props => props.theme.colors.textSecondary};
  border-top: 1px solid ${props => props.theme.colors.border};
  text-align: center;
  background-color: ${props => props.theme.colors.backgroundDark};
  opacity: 0.8;
`;

// Icon mapping for dashboards
const iconMap: Record<string, React.ReactNode> = {
  'revenue-intelligence': <FiTrendingUp />,
  'claims-trend-engine': <FiBarChart2 />,
  'ai-control-center': <FiCpu />,
  'clinical-appeals-studio': <FiEdit3 />,
  'claimops-command': <FiActivity />,
  'audit-risk-monitor': <FiShield />,
  'data-ingestion-portal': <FiUpload />,
  'insights-exports-lab': <FiFileText />,
  'realtime-data-flow': <FiZap />,
  'system-logs': <FiList />,
  'admin-settings': <FiSettings />
};

const RoleBasedSidebar = () => {
  const { user } = useAuth();
  const userRole = user?.role || UserRole.VIEWER;
  const navigate = useNavigate();

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    console.log(`[NavigationPerformance] Sidebar navigation clicked: ${path}`);
    navigationPerformanceMonitor.startNavigation('sidebar');
    navigate(path);
  };

  // Filter dashboards based on role access
  const filterDashboardsByRole = (dashboards: typeof DASHBOARDS) => {
    return dashboards.map(dashboard => ({
      ...dashboard,
      hasAccess: canAccessRoute(userRole, dashboard.path)
    }));
  };

  // Group dashboards by category with role filtering
  const operationalDashboards = filterDashboardsByRole(
    DASHBOARDS.filter(d => 
      ['claimops-command', 'clinical-appeals-studio', 'data-ingestion-portal'].includes(d.id)
    )
  );
  
  const intelligenceDashboards = filterDashboardsByRole(
    DASHBOARDS.filter(d =>
      ['revenue-intelligence', 'claims-trend-engine', 'ai-control-center', 'realtime-data-flow'].includes(d.id)
    )
  );
  
  const complianceDashboards = filterDashboardsByRole(
    DASHBOARDS.filter(d => 
      ['audit-risk-monitor', 'insights-exports-lab'].includes(d.id)
    )
  );

  // Check system access
  const canAccessLogs = true; // System logs are available to all authenticated users
  const canAccessAdmin = canAccessRoute(userRole, '/admin');

  return (
    <SidebarContainer>
      <LogoWrapper>
        <Logo size="medium" showText={false} />
      </LogoWrapper>
      
      <PersonaSwitcher />
      
      <NavSection>
        <NavGroup>
          <NavGroupTitle>Intelligence Hub</NavGroupTitle>
          <NavMenu>
            {intelligenceDashboards.map(dashboard => (
              <NavItemWrapper
                key={dashboard.id}
                $disabled={!dashboard.hasAccess}
              >
                <NavLink
                  to={dashboard.path}
                  onClick={(e) => dashboard.hasAccess && handleNavClick(e, dashboard.path)}
                  style={{
                    pointerEvents: dashboard.hasAccess ? 'auto' : 'none',
                    textDecoration: 'none',
                    color: 'inherit',
                    display: 'flex',
                    alignItems: 'center',
                    width: '100%'
                  }}
                >
                  {iconMap[dashboard.id]} {dashboard.name}
                  {!dashboard.hasAccess && <RestrictedBadge>RESTRICTED</RestrictedBadge>}
                </NavLink>
              </NavItemWrapper>
            ))}
          </NavMenu>
        </NavGroup>

        <NavGroup>
          <NavGroupTitle>Operations</NavGroupTitle>
          <NavMenu>
            {operationalDashboards.map(dashboard => (
              <NavItemWrapper
                key={dashboard.id}
                $disabled={!dashboard.hasAccess}
              >
                <NavLink
                  to={dashboard.path}
                  onClick={(e) => dashboard.hasAccess && handleNavClick(e, dashboard.path)}
                  style={{
                    pointerEvents: dashboard.hasAccess ? 'auto' : 'none',
                    textDecoration: 'none',
                    color: 'inherit',
                    display: 'flex',
                    alignItems: 'center',
                    width: '100%'
                  }}
                >
                  {iconMap[dashboard.id]} {dashboard.name}
                  {!dashboard.hasAccess && <RestrictedBadge>RESTRICTED</RestrictedBadge>}
                </NavLink>
              </NavItemWrapper>
            ))}
            {/* Claim Review Queue */}
            <NavItemWrapper>
              <NavLink
                to="/claim-review-queue"
                onClick={(e) => handleNavClick(e, '/claim-review-queue')}
                style={{
                  textDecoration: 'none',
                  color: 'inherit',
                  display: 'flex',
                  alignItems: 'center',
                  width: '100%'
                }}
              >
                <FiCheckSquare /> Claim Review Queue
              </NavLink>
            </NavItemWrapper>
          </NavMenu>
        </NavGroup>

        <NavGroup>
          <NavGroupTitle>Compliance & Reporting</NavGroupTitle>
          <NavMenu>
            {complianceDashboards.map(dashboard => (
              <NavItemWrapper
                key={dashboard.id}
                $disabled={!dashboard.hasAccess}
              >
                <NavLink
                  to={dashboard.path}
                  onClick={(e) => dashboard.hasAccess && handleNavClick(e, dashboard.path)}
                  style={{
                    pointerEvents: dashboard.hasAccess ? 'auto' : 'none',
                    textDecoration: 'none',
                    color: 'inherit',
                    display: 'flex',
                    alignItems: 'center',
                    width: '100%'
                  }}
                >
                  {iconMap[dashboard.id]} {dashboard.name}
                  {!dashboard.hasAccess && <RestrictedBadge>RESTRICTED</RestrictedBadge>}
                </NavLink>
              </NavItemWrapper>
            ))}
          </NavMenu>
        </NavGroup>

        <NavGroup>
          <NavGroupTitle>System</NavGroupTitle>
          <NavMenu>
            <NavItemWrapper $disabled={!canAccessLogs}>
              <NavLink
                to="/logs"
                onClick={(e) => canAccessLogs && handleNavClick(e, '/logs')}
                style={{
                  pointerEvents: canAccessLogs ? 'auto' : 'none',
                  textDecoration: 'none',
                  color: 'inherit',
                  display: 'flex',
                  alignItems: 'center',
                  width: '100%'
                }}
              >
                <FiList /> System Logs
              </NavLink>
            </NavItemWrapper>
            <NavItemWrapper $disabled={!canAccessAdmin}>
              <NavLink
                to="/admin"
                onClick={(e) => canAccessAdmin && handleNavClick(e, '/admin')}
                style={{
                  pointerEvents: canAccessAdmin ? 'auto' : 'none',
                  textDecoration: 'none',
                  color: 'inherit',
                  display: 'flex',
                  alignItems: 'center',
                  width: '100%'
                }}
              >
                <FiSettings /> Admin Settings
                {!canAccessAdmin && <RestrictedBadge>ADMIN ONLY</RestrictedBadge>}
              </NavLink>
            </NavItemWrapper>
            <NavItemWrapper $disabled={!canAccessAdmin}>
              <NavLink
                to="/kokaviyahs-guard"
                onClick={(e) => canAccessAdmin && handleNavClick(e, '/kokaviyahs-guard')}
                style={{
                  pointerEvents: canAccessAdmin ? 'auto' : 'none',
                  textDecoration: 'none',
                  color: 'inherit',
                  display: 'flex',
                  alignItems: 'center',
                  width: '100%'
                }}
              >
                <FiShield /> KokaviYAH's Guard
                {!canAccessAdmin && <RestrictedBadge>ADMIN ONLY</RestrictedBadge>}
              </NavLink>
            </NavItemWrapper>
          </NavMenu>
        </NavGroup>
      </NavSection>
      
      <Footer>
        ClaimIQ Enterprise v2025.1.0
        <br />
        <small>Role: {userRole}</small>
      </Footer>
    </SidebarContainer>
  );
};

export default RoleBasedSidebar;