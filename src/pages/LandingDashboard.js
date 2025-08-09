import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import React from 'react';
import styled, { useTheme } from 'styled-components';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FaChartLine, FaStethoscope, FaShieldAlt, FaCog, FaArrowRight, FaBrain } from 'react-icons/fa';
import { cardHoverVariants } from '../utils/animations';
import { navigationPerformanceMonitor } from '../hooks/useNavigationPerformance';
const DashboardContainer = styled.div `
  max-width: 1400px;
  margin: 0 auto;
  padding: 32px 24px;
  background-color: ${props => props.theme.colors.background};
  /* Ensure content is not cut off */
  display: flex;
  flex-direction: column;
  gap: 24px;
  /* Remove height restrictions to allow natural flow */
  width: 100%;
  /* Ensure container expands to show all content */
  min-height: auto;
  height: auto;
`;
const WelcomeSection = styled(motion.div) `
  text-align: center;
  margin-bottom: 48px;
`;
const WelcomeTitle = styled.h1 `
  font-size: 36px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 12px;
  letter-spacing: -0.5px;
`;
const WelcomeSubtitle = styled.p `
  font-size: 18px;
  color: ${props => props.theme.colors.textSecondary};
  max-width: 600px;
  margin: 0 auto;
  line-height: 1.6;
`;
const RoleGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
  gap: 20px;
  margin-bottom: 48px;
  width: 100%;
  /* Ensure grid has minimum height and is visible */
  min-height: 400px;
  position: relative;
  z-index: 1;
  /* Ensure grid items are visible */
  visibility: visible;
  opacity: 1;
`;
const RoleCard = styled(motion.div) `
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 28px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  border: 1px solid ${props => props.theme.colors.border};
  transition: all ${props => props.theme.transitions.normal};
  box-shadow: ${props => props.theme.shadows.sm};
  /* Ensure minimum height for visibility */
  min-height: 320px;
  height: auto;
  display: flex;
  flex-direction: column;
  /* Ensure card is visible */
  visibility: visible;
  opacity: 1;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: ${props => props.$color || props.theme.colors.primary};
    transform: scaleX(0);
    transform-origin: left;
    transition: transform ${props => props.theme.transitions.normal};
  }

  &:hover {
    border-color: ${props => props.$color || props.theme.colors.primary}40;
    box-shadow: ${props => props.theme.shadows.md};
    transform: translateY(-2px);
    
    &::before {
      transform: scaleX(1);
    }
  }
`;
const RoleIcon = styled.div `
  width: 56px;
  height: 56px;
  border-radius: ${props => props.theme.borderRadius.lg};
  background: ${props => props.$color}15;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  font-size: 24px;
  color: ${props => props.$color};
`;
const RoleTitle = styled.h3 `
  font-size: 20px;
  font-weight: ${props => props.theme.typography.fontWeights.semiBold};
  color: ${props => props.theme.colors.text};
  margin-bottom: 10px;
`;
const RoleDescription = styled.p `
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  line-height: 1.6;
  margin-bottom: 20px;
`;
const RoleFeatures = styled.ul `
  list-style: none;
  padding: 0;
  margin: 0 0 24px 0;
`;
const RoleFeature = styled.li `
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  padding-left: 20px;
  position: relative;
  margin-bottom: 8px;
  line-height: 1.5;

  &::before {
    content: '•';
    position: absolute;
    left: 0;
    color: ${props => props.theme.colors.primary};
  }
`;
const RoleAction = styled.div `
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${props => props.theme.colors.primary};
  font-weight: ${props => props.theme.typography.fontWeights.medium};
  font-size: 14px;
  
  svg {
    transition: transform ${props => props.theme.transitions.fast};
  }
  
  &:hover svg {
    transform: translateX(4px);
  }
`;
const QuickStats = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
  margin-bottom: 48px;
`;
const StatCard = styled(motion.div) `
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.md};
  padding: 20px;
  border: 1px solid ${props => props.theme.colors.border};
  box-shadow: ${props => props.theme.shadows.sm};
`;
const StatValue = styled.div `
  font-size: 32px;
  font-weight: ${props => props.theme.typography.fontWeights.bold};
  color: ${props => props.theme.colors.primary};
  margin-bottom: 4px;
`;
const StatLabel = styled.div `
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: ${props => props.theme.typography.fontWeights.medium};
`;
const StatChange = styled.div `
  font-size: 13px;
  color: ${props => props.$positive ? props.theme.colors.successGreen : props.theme.colors.errorRed};
  margin-top: 8px;
  font-weight: ${props => props.theme.typography.fontWeights.medium};
`;
const roles = [
    {
        id: 'executive',
        title: 'Executive Dashboard',
        icon: FaChartLine,
        color: '#0066CC',
        description: 'High-level insights and strategic decision-making tools',
        features: [
            'Real-time KPI monitoring',
            'AI-powered daily briefings',
            'Priority alerts & actions',
            'Revenue impact analysis'
        ],
        path: '/dashboard/executive'
    },
    {
        id: 'rcm-analyst',
        title: 'RCM Analyst Dashboard',
        icon: FaBrain,
        color: '#7B68EE',
        description: 'Deep dive into revenue cycle analytics and optimization',
        features: [
            'Claims processing queue',
            'Denial pattern analysis',
            'Revenue forecasting',
            'Performance metrics'
        ],
        path: '/dashboard/rcm'
    },
    {
        id: 'appeals-nurse',
        title: 'Appeals Nurse Studio',
        icon: FaStethoscope,
        color: '#00B4D8',
        description: 'Streamlined appeals management and clinical documentation',
        features: [
            'AI-powered letter generation',
            'Clinical documentation tools',
            'Appeal success tracking',
            'Template management'
        ],
        path: '/dashboard/appeals'
    },
    {
        id: 'compliance',
        title: 'Compliance Monitor',
        icon: FaShieldAlt,
        color: '#00A86B',
        description: 'Ensure regulatory compliance and audit readiness',
        features: [
            'Real-time audit trail',
            'Compliance dashboards',
            'Risk assessment tools',
            'Policy violation alerts'
        ],
        path: '/dashboard/compliance'
    },
    {
        id: 'admin',
        title: 'Admin Control Panel',
        icon: FaCog,
        color: '#FFB000',
        description: 'System configuration and user management',
        features: [
            'User role management',
            'Business rules engine',
            'System configuration',
            'Integration monitoring'
        ],
        path: '/dashboard/admin'
    }
];
const stats = [
    { label: 'Claims Processed', value: '12,847', change: '+12.5%', positive: true },
    { label: 'Appeals Success Rate', value: '87.3%', change: '+3.2%', positive: true },
    { label: 'Avg Processing Time', value: '2.4 days', change: '-18%', positive: true },
    { label: 'Revenue Recovered', value: '$4.2M', change: '+24.7%', positive: true }
];
export const LandingDashboard = () => {
    const navigate = useNavigate();
    const theme = useTheme();
    const userEmail = localStorage.getItem('userEmail') || 'User';
    const userName = userEmail.split('@')[0].charAt(0).toUpperCase() + userEmail.split('@')[0].slice(1);
    // Debug logging
    console.log('[LandingDashboard] Component mounted');
    console.log('[LandingDashboard] Available routes:', roles.map(r => ({ id: r.id, path: r.path })));
    const handleRoleSelect = (path) => {
        console.log('[NavigationPerformance] Role card navigation clicked:', path);
        navigationPerformanceMonitor.startNavigation('role-card');
        console.log('[LandingDashboard] ========== CARD CLICK DEBUG ==========');
        console.log('[LandingDashboard] Card clicked, path:', path);
        console.log('[LandingDashboard] Path type:', typeof path);
        console.log('[LandingDashboard] Path value:', JSON.stringify(path));
        console.log('[LandingDashboard] Current location:', window.location.pathname);
        console.log('[LandingDashboard] Navigate function exists?', typeof navigate === 'function');
        // Log React Router state
        console.log('[LandingDashboard] React Router state:', {
            pathname: window.location.pathname,
            search: window.location.search,
            hash: window.location.hash,
            state: window.history.state
        });
        // Check if path is a string and starts with /
        if (typeof path !== 'string') {
            console.error('[LandingDashboard] ERROR: Path is not a string!', path);
            return;
        }
        if (!path.startsWith('/')) {
            console.error('[LandingDashboard] ERROR: Path does not start with /!', path);
            return;
        }
        try {
            console.log('[LandingDashboard] Calling navigate() with path:', path);
            // Force navigation with replace option
            navigate(path, { replace: false });
            console.log('[LandingDashboard] Navigate called successfully');
            // Check if navigation happened
            setTimeout(() => {
                console.log('[LandingDashboard] After navigation - current location:', window.location.pathname);
                // If navigation didn't work, try direct window navigation
                if (window.location.pathname !== path) {
                    console.warn('[LandingDashboard] React Router navigation failed, trying window.location');
                    window.location.href = path;
                }
            }, 100);
        }
        catch (error) {
            console.error('[LandingDashboard] Navigation error:', error);
            console.error('[LandingDashboard] Error stack:', error.stack);
        }
        console.log('[LandingDashboard] =====================================');
    };
    console.log('[LandingDashboard] Rendering with roles:', roles.length);
    // Add diagnostic effect to check visibility
    React.useEffect(() => {
        console.log('[LandingDashboard] useEffect - Checking component visibility');
        // Check container
        const container = document.querySelector('[class*="DashboardContainer"]');
        if (container) {
            const rect = container.getBoundingClientRect();
            console.log('[LandingDashboard] DashboardContainer:', {
                exists: true,
                dimensions: { width: rect.width, height: rect.height },
                position: { top: rect.top, left: rect.left },
                styles: {
                    overflow: window.getComputedStyle(container).overflow,
                    height: window.getComputedStyle(container).height,
                    minHeight: window.getComputedStyle(container).minHeight,
                    display: window.getComputedStyle(container).display
                }
            });
        }
        // Check role cards
        setTimeout(() => {
            const cards = document.querySelectorAll('[class*="RoleCard"]');
            console.log('[LandingDashboard] Found role cards:', cards.length);
            cards.forEach((card, index) => {
                const rect = card.getBoundingClientRect();
                const styles = window.getComputedStyle(card);
                console.log(`[LandingDashboard] Card ${index}:`, {
                    visible: rect.width > 0 && rect.height > 0 && rect.top < window.innerHeight,
                    dimensions: { width: rect.width, height: rect.height },
                    position: { top: rect.top, left: rect.left },
                    styles: {
                        display: styles.display,
                        visibility: styles.visibility,
                        opacity: styles.opacity,
                        position: styles.position
                    }
                });
            });
            // Check parent containers
            const appShell = document.querySelector('[class*="ContentArea"]');
            if (appShell) {
                const rect = appShell.getBoundingClientRect();
                console.log('[LandingDashboard] AppShell ContentArea:', {
                    dimensions: { width: rect.width, height: rect.height },
                    styles: {
                        overflow: window.getComputedStyle(appShell).overflow,
                        height: window.getComputedStyle(appShell).height
                    }
                });
            }
        }, 500); // Wait for animations
    }, []);
    return (_jsxs(DashboardContainer, { children: [_jsxs(WelcomeSection, { initial: { opacity: 0, y: -20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5 }, children: [_jsxs(WelcomeTitle, { children: ["Welcome back, ", userName, "!"] }), _jsx(WelcomeSubtitle, { children: "Select your role to access specialized tools and insights tailored to your workflow" })] }), _jsx(QuickStats, { children: stats.map((stat, index) => (_jsxs(StatCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: index * 0.1 }, whileHover: { y: -4 }, children: [_jsx(StatValue, { children: stat.value }), _jsx(StatLabel, { children: stat.label }), _jsx(StatChange, { "$positive": stat.positive, children: stat.change })] }, stat.label))) }), _jsxs(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.4 }, style: { marginBottom: '32px' }, children: [_jsx("h2", { style: {
                            fontSize: '24px',
                            fontWeight: '600',
                            color: theme.colors.text,
                            marginBottom: '32px',
                            textAlign: 'center'
                        }, children: "Select Your Dashboard" }), _jsx(RoleGrid, { children: roles.map((role) => {
                            console.log('[LandingDashboard] Rendering role card:', role.id);
                            return (_jsxs(RoleCard, { "$color": role.color, onClick: () => {
                                    console.log('[LandingDashboard] RoleCard onClick triggered');
                                    console.log('[LandingDashboard] Role ID:', role.id);
                                    console.log('[LandingDashboard] Role path:', role.path);
                                    console.log('[LandingDashboard] Role path type:', typeof role.path);
                                    console.log('[LandingDashboard] Role object:', JSON.stringify(role));
                                    handleRoleSelect(role.path);
                                }, onMouseDown: () => console.log('[LandingDashboard] Mouse down on card:', role.id), onMouseUp: () => console.log('[LandingDashboard] Mouse up on card:', role.id), variants: cardHoverVariants, initial: "rest", whileHover: "hover", whileTap: "tap", style: { cursor: 'pointer' }, children: [_jsx(RoleIcon, { "$color": role.color, children: _jsx(role.icon, {}) }), _jsx(RoleTitle, { children: role.title }), _jsx(RoleDescription, { children: role.description }), _jsx(RoleFeatures, { children: role.features.map((feature, index) => (_jsx(RoleFeature, { children: feature }, index))) }), _jsxs(RoleAction, { children: [_jsx("span", { children: "Enter Dashboard" }), _jsx(FaArrowRight, {})] })] }, role.id));
                        }) })] }), _jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { delay: 0.8 }, style: { textAlign: 'center', marginTop: '48px' }, children: _jsxs("p", { style: { color: theme.colors.textSecondary, fontSize: '14px' }, children: ["Need help? Check out our", ' ', _jsx("a", { href: "#", style: { color: theme.colors.primary, textDecoration: 'none' }, children: "documentation" }), ' ', "or", ' ', _jsx("a", { href: "#", style: { color: theme.colors.primary, textDecoration: 'none' }, children: "contact support" })] }) })] }));
};
export default LandingDashboard;
