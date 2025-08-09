import React, { useMemo } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import {
  ChevronRight,
  Home,
  FileText,
  BarChart3,
  Brain,
  Shield,
  Users,
  Upload,
  Download,
  Settings,
  LayoutGrid
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { DASHBOARD_ROUTES } from '../constants/dashboardConfig';
import { navigationPerformanceMonitor } from '../hooks/useNavigationPerformance';

// Styled components
const BreadcrumbContainer = styled.nav`
  display: flex;
  align-items: center;
  padding: 12px 24px;
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  overflow-x: auto;
  white-space: nowrap;
  
  &::-webkit-scrollbar {
    height: 4px;
  }
  
  &::-webkit-scrollbar-track {
    background: ${({ theme }) => theme.colors.backgroundLight};
  }
  
  &::-webkit-scrollbar-thumb {
    background: ${({ theme }) => theme.colors.border};
    border-radius: 2px;
  }
`;

const BreadcrumbList = styled.ol`
  display: flex;
  align-items: center;
  list-style: none;
  margin: 0;
  padding: 0;
`;

const BreadcrumbItem = styled.li`
  display: flex;
  align-items: center;
`;

const BreadcrumbLink = styled(motion.a)<{ $active?: boolean }>`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 14px;
  color: ${({ theme, $active }) => 
    $active ? theme.colors.primary : theme.colors.textSecondary};
  font-weight: ${({ $active }) => $active ? 500 : 400};
  text-decoration: none;
  cursor: ${({ $active }) => $active ? 'default' : 'pointer'};
  transition: all 0.2s ease;
  
  &:hover:not([disabled]) {
    background: ${({ theme, $active }) => 
      $active ? 'transparent' : theme.colors.backgroundLight};
    color: ${({ theme, $active }) => 
      $active ? theme.colors.primary : theme.colors.text};
  }
`;

const Separator = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0 4px;
  display: flex;
  align-items: center;
`;

const BreadcrumbIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
`;

const QuickActions = styled.div`
  margin-left: auto;
  display: flex;
  gap: 8px;
  padding-left: 16px;
`;

const ActionButton = styled.button`
  background: ${({ theme }) => theme.colors.backgroundLight};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  padding: 6px 10px;
  color: ${({ theme }) => theme.colors.text};
  font-size: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.border};
    transform: translateY(-1px);
  }
`;

const MobileBreadcrumb = styled.div`
  display: none;
  
  @media (max-width: 768px) {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
  }
`;

const DesktopBreadcrumb = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  
  @media (max-width: 768px) {
    display: none;
  }
`;

const CurrentPage = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  align-items: center;
  gap: 6px;
`;

const BackButton = styled.button`
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  
  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;

// Route configuration
interface RouteConfig {
  path: string;
  label: string;
  icon: React.ReactNode;
  parent?: string;
}

const routeConfig: RouteConfig[] = [
  { path: '/', label: 'Landing Dashboard', icon: <Home size={16} /> },
  { path: '/dashboard', label: 'Landing Dashboard', icon: <LayoutGrid size={16} /> },
  { path: '/unified', label: 'Unified Dashboard', icon: <LayoutGrid size={16} />, parent: '/' },
  
  // Main dashboards
  { path: DASHBOARD_ROUTES.executive, label: 'Revenue Intelligence Hub', icon: <BarChart3 size={16} />, parent: '/' },
  { path: DASHBOARD_ROUTES.analytics, label: 'Claims Trend Engine', icon: <BarChart3 size={16} />, parent: '/' },
  { path: DASHBOARD_ROUTES.aiAgents, label: 'AI Control Center', icon: <Brain size={16} />, parent: '/' },
  { path: DASHBOARD_ROUTES.appeals, label: 'Clinical Appeals Studio', icon: <FileText size={16} />, parent: '/' },
  { path: DASHBOARD_ROUTES.claims, label: 'ClaimOps Command Center', icon: <FileText size={16} />, parent: '/' },
  { path: DASHBOARD_ROUTES.compliance, label: 'Audit & Risk Monitor', icon: <Shield size={16} />, parent: '/' },
  { path: DASHBOARD_ROUTES.upload, label: 'Data Ingestion Portal', icon: <Upload size={16} />, parent: '/' },
  { path: DASHBOARD_ROUTES.reports, label: 'Insights & Exports Lab', icon: <Download size={16} />, parent: '/' },
  
  // Sub-pages
  { path: '/claims/queue', label: 'Claim Queue', icon: <FileText size={16} />, parent: DASHBOARD_ROUTES.claims },
  { path: '/claims/details', label: 'Claim Details', icon: <FileText size={16} />, parent: DASHBOARD_ROUTES.claims },
  { path: '/appeals/editor', label: 'Appeal Editor', icon: <FileText size={16} />, parent: DASHBOARD_ROUTES.appeals },
  { path: '/analytics/denial-map', label: 'Denial Hotspot Map', icon: <BarChart3 size={16} />, parent: DASHBOARD_ROUTES.analytics },
  { path: '/ai-agents/insights', label: 'AI Insights', icon: <Brain size={16} />, parent: DASHBOARD_ROUTES.aiAgents },
  
  // System pages
  { path: '/settings', label: 'Settings', icon: <Settings size={16} />, parent: '/' },
  { path: '/admin', label: 'Admin', icon: <Users size={16} />, parent: '/' },
];

// Helper function to build breadcrumb trail
const buildBreadcrumbTrail = (pathname: string): RouteConfig[] => {
  const trail: RouteConfig[] = [];
  let currentPath = pathname;
  
  // Always start with home
  const home = routeConfig.find(route => route.path === '/');
  if (home) trail.push(home);
  
  // Find the current route
  const currentRoute = routeConfig.find(route => route.path === currentPath);
  if (!currentRoute || currentRoute.path === '/') return trail;
  
  // Build the trail by following parent links
  const buildTrail = (route: RouteConfig) => {
    if (route.parent && route.parent !== '/') {
      const parentRoute = routeConfig.find(r => r.path === route.parent);
      if (parentRoute) {
        buildTrail(parentRoute);
      }
    }
    trail.push(route);
  };
  
  buildTrail(currentRoute);
  return trail;
};

export const BreadcrumbNavigation: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const breadcrumbTrail = useMemo(() => 
    buildBreadcrumbTrail(location.pathname),
    [location.pathname]
  );
  
  const handleNavigate = (path: string) => {
    if (path !== location.pathname) {
      console.log(`[NavigationPerformance] Breadcrumb navigation clicked: ${path}`);
      navigationPerformanceMonitor.startNavigation('breadcrumb');
      navigate(path);
    }
  };
  
  const handleBack = () => {
    if (breadcrumbTrail.length > 1) {
      const previousItem = breadcrumbTrail[breadcrumbTrail.length - 2];
      console.log(`[NavigationPerformance] Breadcrumb back navigation: ${previousItem.path}`);
      navigationPerformanceMonitor.startNavigation('breadcrumb');
      navigate(previousItem.path);
    }
  };
  
  const currentPage = breadcrumbTrail[breadcrumbTrail.length - 1];
  
  return (
    <BreadcrumbContainer>
      {/* Mobile view - simplified */}
      <MobileBreadcrumb>
        {breadcrumbTrail.length > 1 && (
          <BackButton onClick={handleBack}>
            <ChevronRight size={20} style={{ transform: 'rotate(180deg)' }} />
          </BackButton>
        )}
        <CurrentPage>
          {currentPage?.icon}
          {currentPage?.label}
        </CurrentPage>
      </MobileBreadcrumb>
      
      {/* Desktop view - full breadcrumb */}
      <DesktopBreadcrumb>
        <BreadcrumbList>
          {breadcrumbTrail.map((item, index) => (
            <BreadcrumbItem key={item.path}>
              {index > 0 && (
                <Separator>
                  <ChevronRight size={16} />
                </Separator>
              )}
              <BreadcrumbLink
                $active={index === breadcrumbTrail.length - 1}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate(item.path);
                }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                style={{ cursor: index === breadcrumbTrail.length - 1 ? 'default' : 'pointer' }}
              >
                <BreadcrumbIcon>{item.icon}</BreadcrumbIcon>
                {item.label}
              </BreadcrumbLink>
            </BreadcrumbItem>
          ))}
        </BreadcrumbList>
        
        {/* Quick actions based on current page */}
        <QuickActions>
          {location.pathname.includes('claims') && (
            <>
              <ActionButton onClick={() => {
                console.log('[NavigationPerformance] Quick action: Create Appeal');
                navigationPerformanceMonitor.startNavigation('breadcrumb');
                navigate('/appeals/editor');
              }}>
                Create Appeal
              </ActionButton>
              <ActionButton onClick={() => {
                console.log('[NavigationPerformance] Quick action: View Denial Map');
                navigationPerformanceMonitor.startNavigation('breadcrumb');
                navigate('/analytics/denial-map');
              }}>
                View Denial Map
              </ActionButton>
            </>
          )}
          {location.pathname.includes('analytics') && (
            <ActionButton onClick={() => {
              console.log('[NavigationPerformance] Quick action: Export Report');
              navigationPerformanceMonitor.startNavigation('breadcrumb');
              navigate('/reports');
            }}>
              Export Report
            </ActionButton>
          )}
          {location.pathname.includes('appeals') && (
            <ActionButton onClick={() => {
              console.log('[NavigationPerformance] Quick action: View Claims');
              navigationPerformanceMonitor.startNavigation('breadcrumb');
              navigate('/claims/queue');
            }}>
              View Claims
            </ActionButton>
          )}
        </QuickActions>
      </DesktopBreadcrumb>
    </BreadcrumbContainer>
  );
};

// Breadcrumb with custom items
interface CustomBreadcrumbProps {
  items: Array<{
    label: string;
    path?: string;
    icon?: React.ReactNode;
    onClick?: () => void;
  }>;
}

export const CustomBreadcrumb: React.FC<CustomBreadcrumbProps> = ({ items }) => {
  const navigate = useNavigate();
  
  const handleClick = (item: CustomBreadcrumbProps['items'][0]) => {
    if (item.onClick) {
      item.onClick();
    } else if (item.path) {
      navigate(item.path);
    }
  };
  
  return (
    <BreadcrumbContainer>
      <BreadcrumbList>
        {items.map((item, index) => (
          <BreadcrumbItem key={index}>
            {index > 0 && (
              <Separator>
                <ChevronRight size={16} />
              </Separator>
            )}
            <BreadcrumbLink
              $active={index === items.length - 1}
              onClick={() => handleClick(item)}
              style={{ cursor: item.path || item.onClick ? 'pointer' : 'default' }}
            >
              {item.icon && <BreadcrumbIcon>{item.icon}</BreadcrumbIcon>}
              {item.label}
            </BreadcrumbLink>
          </BreadcrumbItem>
        ))}
      </BreadcrumbList>
    </BreadcrumbContainer>
  );
};

// Breadcrumb context for dynamic updates
interface BreadcrumbContextType {
  setCustomBreadcrumb: (items: CustomBreadcrumbProps['items']) => void;
  clearCustomBreadcrumb: () => void;
}

const BreadcrumbContext = React.createContext<BreadcrumbContextType | undefined>(undefined);

export const useBreadcrumb = () => {
  const context = React.useContext(BreadcrumbContext);
  if (!context) {
    throw new Error('useBreadcrumb must be used within a BreadcrumbProvider');
  }
  return context;
};

export const BreadcrumbProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [customItems, setCustomItems] = React.useState<CustomBreadcrumbProps['items'] | null>(null);
  
  const setCustomBreadcrumb = (items: CustomBreadcrumbProps['items']) => {
    setCustomItems(items);
  };
  
  const clearCustomBreadcrumb = () => {
    setCustomItems(null);
  };
  
  return (
    <BreadcrumbContext.Provider value={{ setCustomBreadcrumb, clearCustomBreadcrumb }}>
      {customItems ? <CustomBreadcrumb items={customItems} /> : <BreadcrumbNavigation />}
      {children}
    </BreadcrumbContext.Provider>
  );
};