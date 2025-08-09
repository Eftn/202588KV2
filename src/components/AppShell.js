import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { useLocation, useNavigate } from 'react-router-dom';
import RoleBasedSidebar from './RoleBasedSidebar';
import Topbar from './Topbar';
import RightDrawerPanel from './RightDrawerPanel';
import { BreadcrumbNavigation } from './BreadcrumbNavigation';
import { navigationPerformanceMonitor } from '../hooks/useNavigationPerformance';
const ShellContainer = styled.div `
  display: flex;
  min-height: 100vh;
  background-color: ${({ theme }) => theme.colors.background};
  position: relative;
`;
const MainArea = styled.div `
  flex: 1;
  display: flex;
  flex-direction: column;
  position: relative;
  min-height: 100vh;
`;
const TopbarWrapper = styled.div `
  position: sticky;
  top: 0;
  z-index: 100;
  background-color: ${({ theme }) => theme.colors.background};
`;
const ContentWrapper = styled.div `
  flex: 1;
  display: flex;
  flex-direction: column;
`;
const ContentArea = styled.div `
  flex: 1;
  padding: ${({ theme }) => theme.spacing.lg};
  background-color: ${({ theme }) => theme.colors.background};
  
  /* Ensure scrolling works properly */
  &::-webkit-scrollbar {
    width: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: ${({ theme }) => theme.colors.backgroundLight};
  }
  
  &::-webkit-scrollbar-thumb {
    background: ${({ theme }) => theme.colors.border};
    border-radius: 4px;
  }
`;
const UseCaseToggleBar = styled.div `
  display: flex;
  align-items: center;
  padding: 12px 24px;
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  gap: 16px;
`;
const UseCaseButton = styled.button `
  padding: 8px 16px;
  background: ${({ theme, $active }) => $active ? theme.colors.primary : 'transparent'};
  color: ${({ theme, $active }) => $active ? theme.colors.white : theme.colors.textSecondary};
  border: 1px solid ${({ theme, $active }) => $active ? theme.colors.primary : theme.colors.border};
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme, $active }) => $active ? theme.colors.primaryDark : theme.colors.backgroundLight};
    color: ${({ theme, $active }) => $active ? theme.colors.white : theme.colors.text};
  }
`;
export const AppShell = ({ children }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const [rightDrawerOpen, setRightDrawerOpen] = useState(false);
    const [activeDrawerTab, setActiveDrawerTab] = useState('settings');
    // Use cases for the toggle bar
    const useCases = [
        { id: 'executive', label: 'Executive', route: '/revenue-intelligence-hub' },
        { id: 'rcm-analyst', label: 'RCM Analyst', route: '/claims-trend-engine' },
        { id: 'appeals-nurse', label: 'Appeals Nurse', route: '/clinical-appeals-studio' },
        { id: 'compliance', label: 'Compliance', route: '/audit-risk-monitor' },
        { id: 'admin', label: 'Admin', route: '/admin' }
    ];
    const handleOpenDrawer = (tab) => {
        setActiveDrawerTab(tab);
        setRightDrawerOpen(true);
    };
    const handleCloseDrawer = () => {
        setRightDrawerOpen(false);
    };
    // Don't show use case bar on landing page
    const showUseCaseBar = location.pathname !== '/' && location.pathname !== '/dashboard';
    return (_jsxs(ShellContainer, { children: [_jsx(RoleBasedSidebar, {}), _jsxs(MainArea, { children: [_jsx(TopbarWrapper, { children: _jsx(Topbar, { onOpenDrawer: handleOpenDrawer }) }), _jsxs(ContentWrapper, { children: [_jsx(BreadcrumbNavigation, {}), showUseCaseBar && (_jsx(UseCaseToggleBar, { children: useCases.map(useCase => (_jsx(UseCaseButton, { "$active": location.pathname === useCase.route, onClick: () => {
                                        console.log(`[NavigationPerformance] Use case tab navigation: ${useCase.route}`);
                                        navigationPerformanceMonitor.startNavigation('tab');
                                        navigate(useCase.route);
                                    }, children: useCase.label }, useCase.id))) })), _jsx(ContentArea, { children: children })] })] }), _jsx(RightDrawerPanel, { isOpen: rightDrawerOpen, onClose: handleCloseDrawer, activeTab: activeDrawerTab })] }));
};
export default AppShell;
