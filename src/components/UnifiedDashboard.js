import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutGrid, TrendingUp, FileText, Shield, Brain, Activity, AlertTriangle, CheckCircle, Clock, BarChart3, PieChart, Map, Maximize2, Minimize2 } from 'lucide-react';
import { DenialHotspotMap } from './demo/DenialHotspotMap';
import { useNavigate } from 'react-router-dom';
import { DASHBOARD_ROUTES } from '../constants/dashboardConfig';
// Styled components
const DashboardContainer = styled.div `
  width: 100%;
  height: 100%;
  padding: 24px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  overflow-y: auto;
`;
const DashboardHeader = styled.div `
  margin-bottom: 24px;
`;
const Title = styled.h1 `
  font-size: 28px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;
const Subtitle = styled.p `
  font-size: 16px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0;
`;
const WidgetGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
`;
const Widget = styled(motion.div) `
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  padding: 20px;
  grid-column: span ${({ $span }) => $span || 1};
  height: ${({ $height }) => $height || 'auto'};
  position: relative;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
  }
`;
const WidgetHeader = styled.div `
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;
const WidgetTitle = styled.h3 `
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;
const WidgetActions = styled.div `
  display: flex;
  gap: 8px;
`;
const ActionButton = styled.button `
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundLight};
    color: ${({ theme }) => theme.colors.text};
  }
`;
const MetricCard = styled.div `
  display: flex;
  flex-direction: column;
  gap: 8px;
`;
const MetricValue = styled.div `
  font-size: 32px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  align-items: baseline;
  gap: 8px;
`;
const MetricChange = styled.span `
  font-size: 14px;
  font-weight: 500;
  color: ${({ $positive }) => $positive ? '#10b981' : '#ef4444'};
  display: flex;
  align-items: center;
  gap: 4px;
`;
const MetricLabel = styled.div `
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const QuickActions = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
`;
const QuickAction = styled(motion.button) `
  background: ${({ theme }) => theme.colors.backgroundLight};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;
  
  &:hover {
    background: ${({ theme }) => theme.colors.primary}10;
    border-color: ${({ theme }) => theme.colors.primary};
    transform: translateX(4px);
  }
`;
const ActionIcon = styled.div `
  width: 40px;
  height: 40px;
  background: ${({ $color }) => $color}20;
  color: ${({ $color }) => $color};
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;
const ActionText = styled.div `
  flex: 1;
`;
const ActionTitle = styled.div `
  font-size: 14px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 2px;
`;
const ActionDescription = styled.div `
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const AlertsContainer = styled.div `
  display: flex;
  flex-direction: column;
  gap: 12px;
`;
const Alert = styled.div `
  background: ${({ $type }) => $type === 'warning' ? '#fef3c7' :
    $type === 'error' ? '#fee2e2' :
        '#dbeafe'};
  border: 1px solid ${({ $type }) => $type === 'warning' ? '#fbbf24' :
    $type === 'error' ? '#f87171' :
        '#60a5fa'};
  border-radius: 8px;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: ${({ $type }) => $type === 'warning' ? '#92400e' :
    $type === 'error' ? '#991b1b' :
        '#1e40af'};
`;
const ChartContainer = styled.div `
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 14px;
`;
const FullscreenOverlay = styled(motion.div) `
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: ${({ theme }) => theme.colors.surface};
  z-index: 1000;
  padding: 24px;
  overflow-y: auto;
`;
const FullscreenHeader = styled.div `
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
`;
// Mock data
const mockMetrics = {
    totalClaims: { value: 12847, change: 5.2, positive: true },
    denialRate: { value: 18.3, change: -2.1, positive: true },
    revenueRecovered: { value: 5.2, change: 12.8, positive: true },
    avgProcessingTime: { value: 2.3, change: -0.5, positive: true }
};
const mockAlerts = [
    { type: 'warning', message: 'High denial rate detected in California region' },
    { type: 'error', message: '3 claims pending urgent review (SLA breach risk)' },
    { type: 'info', message: 'New compliance update available for review' }
];
export const UnifiedDashboard = () => {
    const navigate = useNavigate();
    const [fullscreenWidget, setFullscreenWidget] = useState(null);
    const handleQuickAction = (route) => {
        navigate(route);
    };
    const toggleFullscreen = (widgetId) => {
        setFullscreenWidget(fullscreenWidget === widgetId ? null : widgetId);
    };
    const renderFullscreenContent = () => {
        switch (fullscreenWidget) {
            case 'denial-map':
                return _jsx(DenialHotspotMap, {});
            case 'metrics':
                return _jsx("div", { children: "Full metrics dashboard view" });
            case 'alerts':
                return _jsx("div", { children: "Full alerts and notifications view" });
            default:
                return null;
        }
    };
    return (_jsxs(_Fragment, { children: [_jsxs(DashboardContainer, { children: [_jsxs(DashboardHeader, { children: [_jsxs(Title, { children: [_jsx(LayoutGrid, { size: 28 }), "Unified Command Center"] }), _jsx(Subtitle, { children: "Real-time overview of your entire claims operation \u2022 All systems operational" })] }), _jsxs(WidgetGrid, { children: [_jsxs(Widget, { "$span": 2, children: [_jsxs(WidgetHeader, { children: [_jsxs(WidgetTitle, { children: [_jsx(BarChart3, { size: 20 }), "Key Performance Metrics"] }), _jsx(WidgetActions, { children: _jsx(ActionButton, { onClick: () => toggleFullscreen('metrics'), children: _jsx(Maximize2, { size: 16 }) }) })] }), _jsxs("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }, children: [_jsxs(MetricCard, { children: [_jsx(MetricLabel, { children: "Total Claims" }), _jsxs(MetricValue, { children: [mockMetrics.totalClaims.value.toLocaleString(), _jsxs(MetricChange, { "$positive": mockMetrics.totalClaims.positive, children: [_jsx(TrendingUp, { size: 16 }), mockMetrics.totalClaims.change, "%"] })] })] }), _jsxs(MetricCard, { children: [_jsx(MetricLabel, { children: "Denial Rate" }), _jsxs(MetricValue, { children: [mockMetrics.denialRate.value, "%", _jsxs(MetricChange, { "$positive": mockMetrics.denialRate.positive, children: [_jsx(TrendingUp, { size: 16 }), Math.abs(mockMetrics.denialRate.change), "%"] })] })] }), _jsxs(MetricCard, { children: [_jsx(MetricLabel, { children: "Revenue Recovered" }), _jsxs(MetricValue, { children: ["$", mockMetrics.revenueRecovered.value, "M", _jsxs(MetricChange, { "$positive": mockMetrics.revenueRecovered.positive, children: [_jsx(TrendingUp, { size: 16 }), mockMetrics.revenueRecovered.change, "%"] })] })] }), _jsxs(MetricCard, { children: [_jsx(MetricLabel, { children: "Avg Processing Time" }), _jsxs(MetricValue, { children: [mockMetrics.avgProcessingTime.value, " days", _jsxs(MetricChange, { "$positive": mockMetrics.avgProcessingTime.positive, children: [_jsx(TrendingUp, { size: 16 }), Math.abs(mockMetrics.avgProcessingTime.change), "d"] })] })] })] })] }), _jsxs(Widget, { children: [_jsxs(WidgetHeader, { children: [_jsxs(WidgetTitle, { children: [_jsx(AlertTriangle, { size: 20 }), "Active Alerts"] }), _jsx(WidgetActions, { children: _jsx(ActionButton, { onClick: () => toggleFullscreen('alerts'), children: _jsx(Maximize2, { size: 16 }) }) })] }), _jsx(AlertsContainer, { children: mockAlerts.map((alert, index) => (_jsxs(Alert, { "$type": alert.type, children: [alert.type === 'warning' && _jsx(AlertTriangle, { size: 16 }), alert.type === 'error' && _jsx(AlertTriangle, { size: 16 }), alert.type === 'info' && _jsx(Activity, { size: 16 }), alert.message] }, index))) })] }), _jsxs(Widget, { "$span": 3, children: [_jsx(WidgetHeader, { children: _jsxs(WidgetTitle, { children: [_jsx(Activity, { size: 20 }), "Quick Actions"] }) }), _jsxs(QuickActions, { children: [_jsxs(QuickAction, { onClick: () => handleQuickAction(DASHBOARD_ROUTES.claims), whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: [_jsx(ActionIcon, { "$color": "#3b82f6", children: _jsx(FileText, { size: 20 }) }), _jsxs(ActionText, { children: [_jsx(ActionTitle, { children: "Process Claims" }), _jsx(ActionDescription, { children: "247 claims in queue" })] })] }), _jsxs(QuickAction, { onClick: () => handleQuickAction(DASHBOARD_ROUTES.appeals), whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: [_jsx(ActionIcon, { "$color": "#8b5cf6", children: _jsx(FileText, { size: 20 }) }), _jsxs(ActionText, { children: [_jsx(ActionTitle, { children: "Generate Appeal" }), _jsx(ActionDescription, { children: "AI-powered letters" })] })] }), _jsxs(QuickAction, { onClick: () => handleQuickAction(DASHBOARD_ROUTES.analytics), whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: [_jsx(ActionIcon, { "$color": "#10b981", children: _jsx(BarChart3, { size: 20 }) }), _jsxs(ActionText, { children: [_jsx(ActionTitle, { children: "View Analytics" }), _jsx(ActionDescription, { children: "Real-time insights" })] })] }), _jsxs(QuickAction, { onClick: () => handleQuickAction(DASHBOARD_ROUTES.aiAgents), whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: [_jsx(ActionIcon, { "$color": "#f59e0b", children: _jsx(Brain, { size: 20 }) }), _jsxs(ActionText, { children: [_jsx(ActionTitle, { children: "AI Control" }), _jsx(ActionDescription, { children: "Manage AI agents" })] })] }), _jsxs(QuickAction, { onClick: () => handleQuickAction(DASHBOARD_ROUTES.compliance), whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: [_jsx(ActionIcon, { "$color": "#ef4444", children: _jsx(Shield, { size: 20 }) }), _jsxs(ActionText, { children: [_jsx(ActionTitle, { children: "Compliance" }), _jsx(ActionDescription, { children: "98% compliant" })] })] }), _jsxs(QuickAction, { onClick: () => handleQuickAction(DASHBOARD_ROUTES.reports), whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: [_jsx(ActionIcon, { "$color": "#06b6d4", children: _jsx(PieChart, { size: 20 }) }), _jsxs(ActionText, { children: [_jsx(ActionTitle, { children: "Reports" }), _jsx(ActionDescription, { children: "Export data" })] })] })] })] }), _jsxs(Widget, { "$span": 3, "$height": "400px", children: [_jsxs(WidgetHeader, { children: [_jsxs(WidgetTitle, { children: [_jsx(Map, { size: 20 }), "Denial Hotspot Map"] }), _jsx(WidgetActions, { children: _jsx(ActionButton, { onClick: () => toggleFullscreen('denial-map'), children: _jsx(Maximize2, { size: 16 }) }) })] }), _jsx("div", { style: { height: 'calc(100% - 60px)', position: 'relative' }, children: _jsx(DenialHotspotMap, {}) })] }), _jsxs(Widget, { "$span": 2, children: [_jsx(WidgetHeader, { children: _jsxs(WidgetTitle, { children: [_jsx(Brain, { size: 20 }), "AI Insights & Recommendations"] }) }), _jsxs("div", { style: { display: 'flex', flexDirection: 'column', gap: '12px' }, children: [_jsxs(Alert, { "$type": "info", children: [_jsx(CheckCircle, { size: 16 }), "AI prevented 342 denials this week, saving $1.2M"] }), _jsxs(Alert, { "$type": "warning", children: [_jsx(AlertTriangle, { size: 16 }), "Implement prior auth checks to reduce denials by 15%"] }), _jsxs(Alert, { "$type": "info", children: [_jsx(Activity, { size: 16 }), "3 high-risk claim patterns detected - review recommended"] })] })] }), _jsxs(Widget, { children: [_jsx(WidgetHeader, { children: _jsxs(WidgetTitle, { children: [_jsx(Clock, { size: 20 }), "Processing Status"] }) }), _jsx(ChartContainer, { children: _jsxs("div", { children: [_jsx(PieChart, { size: 100, color: "#e5e7eb" }), _jsx("p", { children: "Real-time processing chart" })] }) })] })] })] }), _jsx(AnimatePresence, { children: fullscreenWidget && (_jsxs(FullscreenOverlay, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, children: [_jsxs(FullscreenHeader, { children: [_jsxs(Title, { children: [fullscreenWidget === 'denial-map' && 'Denial Hotspot Map', fullscreenWidget === 'metrics' && 'Key Performance Metrics', fullscreenWidget === 'alerts' && 'Alerts & Notifications'] }), _jsx(ActionButton, { onClick: () => setFullscreenWidget(null), children: _jsx(Minimize2, { size: 24 }) })] }), renderFullscreenContent()] })) })] }));
};
