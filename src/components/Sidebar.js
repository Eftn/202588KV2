import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { NavLink } from 'react-router-dom';
import styled from 'styled-components';
import { FiUpload, FiFileText, FiList, FiSettings, FiActivity, FiBarChart2, FiCpu, FiEdit3, FiShield, FiTrendingUp, FiZap } from 'react-icons/fi';
import { DASHBOARDS } from '../constants/dashboardConfig';
import { PersonaSwitcher } from './PersonaSwitcher';
import Logo from './Logo';
const SidebarContainer = styled.aside `
  width: 280px;
  background-color: ${props => props.theme.colors.white};
  color: ${props => props.theme.colors.text};
  height: 100vh;
  display: flex;
  flex-direction: column;
  border-right: 1px solid ${props => props.theme.colors.border};
  box-shadow: 2px 0 4px rgba(0, 0, 0, 0.02);
`;
const LogoWrapper = styled.div `
  padding: 1.5rem;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  background-color: ${props => props.theme.colors.white};
  display: flex;
  align-items: center;
  justify-content: center;
`;
const NavSection = styled.div `
  flex: 1;
  overflow-y: auto;
  padding: 1rem 0;
`;
const NavGroup = styled.div `
  margin-bottom: 1.5rem;
`;
const NavGroupTitle = styled.div `
  padding: 0.5rem 1.5rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.05em;
  opacity: 0.7;
`;
const NavMenu = styled.nav `
  display: flex;
  flex-direction: column;
`;
const NavItem = styled(NavLink) `
  display: flex;
  align-items: center;
  padding: 0.875rem 1.5rem;
  color: ${props => props.theme.colors.textSecondary};
  transition: all 0.2s ease;
  position: relative;
  font-size: 0.875rem;
  font-weight: 500;
  
  &:hover {
    background-color: ${props => props.theme.colors.backgroundDark};
    color: ${props => props.theme.colors.text};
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
const Footer = styled.div `
  padding: 1.5rem;
  font-size: 0.75rem;
  color: ${props => props.theme.colors.textSecondary};
  border-top: 1px solid ${props => props.theme.colors.border};
  text-align: center;
  background-color: ${props => props.theme.colors.backgroundDark};
  opacity: 0.8;
`;
// Icon mapping for dashboards
const iconMap = {
    'revenue-intelligence': _jsx(FiTrendingUp, {}),
    'claims-trend-engine': _jsx(FiBarChart2, {}),
    'ai-control-center': _jsx(FiCpu, {}),
    'clinical-appeals-studio': _jsx(FiEdit3, {}),
    'claimops-command': _jsx(FiActivity, {}),
    'audit-risk-monitor': _jsx(FiShield, {}),
    'data-ingestion-portal': _jsx(FiUpload, {}),
    'insights-exports-lab': _jsx(FiFileText, {}),
    'realtime-data-flow': _jsx(FiZap, {}),
    'system-logs': _jsx(FiList, {}),
    'admin-settings': _jsx(FiSettings, {})
};
const Sidebar = () => {
    // Group dashboards by category
    const operationalDashboards = DASHBOARDS.filter(d => ['claimops-command', 'clinical-appeals-studio', 'data-ingestion-portal'].includes(d.id));
    const intelligenceDashboards = DASHBOARDS.filter(d => ['revenue-intelligence', 'claims-trend-engine', 'ai-control-center', 'realtime-data-flow'].includes(d.id));
    const complianceDashboards = DASHBOARDS.filter(d => ['audit-risk-monitor', 'insights-exports-lab'].includes(d.id));
    return (_jsxs(SidebarContainer, { children: [_jsx(LogoWrapper, { children: _jsx(Logo, { size: "medium", showText: false }) }), _jsx(PersonaSwitcher, {}), _jsxs(NavSection, { children: [_jsxs(NavGroup, { children: [_jsx(NavGroupTitle, { children: "Intelligence Hub" }), _jsx(NavMenu, { children: intelligenceDashboards.map(dashboard => (_jsxs(NavItem, { to: dashboard.path, children: [iconMap[dashboard.id], " ", dashboard.name] }, dashboard.id))) })] }), _jsxs(NavGroup, { children: [_jsx(NavGroupTitle, { children: "Operations" }), _jsx(NavMenu, { children: operationalDashboards.map(dashboard => (_jsxs(NavItem, { to: dashboard.path, children: [iconMap[dashboard.id], " ", dashboard.name] }, dashboard.id))) })] }), _jsxs(NavGroup, { children: [_jsx(NavGroupTitle, { children: "Compliance & Reporting" }), _jsx(NavMenu, { children: complianceDashboards.map(dashboard => (_jsxs(NavItem, { to: dashboard.path, children: [iconMap[dashboard.id], " ", dashboard.name] }, dashboard.id))) })] }), _jsxs(NavGroup, { children: [_jsx(NavGroupTitle, { children: "System" }), _jsxs(NavMenu, { children: [_jsxs(NavItem, { to: "/logs", children: [_jsx(FiList, {}), " System Logs"] }), _jsxs(NavItem, { to: "/admin", children: [_jsx(FiSettings, {}), " Admin Settings"] })] })] })] }), _jsx(Footer, { children: "ClaimIQ Enterprise v2025.1.0" })] }));
};
export default Sidebar;
