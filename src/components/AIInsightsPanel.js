import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Info, Sparkles, ChevronRight, RefreshCw, Download, Share2, DollarSign, Clock, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDashboardInsights } from '../hooks/useDashboardData';
import { useToastContext } from '../contexts/ToastContext';
// Animations
const pulse = keyframes `
  0% {
    box-shadow: 0 0 0 0 rgba(139, 92, 246, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(139, 92, 246, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(139, 92, 246, 0);
  }
`;
const shimmer = keyframes `
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
`;
// Styled components
const PanelContainer = styled.div `
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  padding: 24px;
  height: 100%;
  display: flex;
  flex-direction: column;
`;
const PanelHeader = styled.div `
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
`;
const PanelTitle = styled.h2 `
  font-size: 20px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;
const AIBadge = styled.div `
  background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%);
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 4px;
  animation: ${pulse} 2s infinite;
`;
const HeaderActions = styled.div `
  display: flex;
  gap: 8px;
`;
const ActionButton = styled.button `
  background: transparent;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 8px 12px;
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundLight};
    transform: translateY(-1px);
  }
`;
const InsightsGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
  flex: 1;
  overflow-y: auto;
`;
const InsightCard = styled(motion.div) `
  background: ${({ theme }) => theme.colors.backgroundLight};
  border: 1px solid ${({ theme, $priority }) => $priority === 'high' ? theme.colors.errorRed + '40' :
    $priority === 'medium' ? theme.colors.warningOrange + '40' :
        theme.colors.border};
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    border-color: ${({ theme, $priority }) => $priority === 'high' ? theme.colors.errorRed :
    $priority === 'medium' ? theme.colors.warningOrange :
        theme.colors.primary};
  }
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: ${({ theme, $priority }) => $priority === 'high' ? theme.colors.errorRed :
    $priority === 'medium' ? theme.colors.warningOrange :
        theme.colors.primary};
  }
`;
const InsightHeader = styled.div `
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 12px;
`;
const InsightIcon = styled.div `
  width: 40px;
  height: 40px;
  background: ${({ $color }) => $color}20;
  color: ${({ $color }) => $color};
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;
const InsightContent = styled.div `
  flex: 1;
  margin-left: 12px;
`;
const InsightTitle = styled.h3 `
  font-size: 16px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 8px 0;
`;
const InsightDescription = styled.p `
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0 0 16px 0;
  line-height: 1.5;
`;
const InsightMetrics = styled.div `
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
`;
const Metric = styled.div `
  display: flex;
  flex-direction: column;
  gap: 4px;
`;
const MetricLabel = styled.div `
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const MetricValue = styled.div `
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  align-items: center;
  gap: 4px;
`;
const MetricChange = styled.span `
  font-size: 12px;
  color: ${({ $positive }) => $positive ? '#10b981' : '#ef4444'};
  display: flex;
  align-items: center;
`;
const InsightAction = styled(motion.button) `
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  border: none;
  border-radius: 8px;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.primaryDark};
    transform: translateX(2px);
  }
`;
const LoadingOverlay = styled.div `
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: ${({ theme }) => theme.colors.surface}ee;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
`;
const LoadingContent = styled.div `
  text-align: center;
`;
const LoadingSpinner = styled(motion.div) `
  width: 48px;
  height: 48px;
  margin: 0 auto 16px;
`;
const LoadingText = styled.div `
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const EmptyState = styled.div `
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  text-align: center;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const EmptyIcon = styled.div `
  width: 64px;
  height: 64px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
`;
const FilterBar = styled.div `
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;
const FilterChip = styled.button `
  background: ${({ theme, $active }) => $active ? theme.colors.primary : theme.colors.backgroundLight};
  color: ${({ theme, $active }) => $active ? 'white' : theme.colors.text};
  border: 1px solid ${({ theme, $active }) => $active ? theme.colors.primary : theme.colors.border};
  border-radius: 20px;
  padding: 6px 16px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme, $active }) => $active ? theme.colors.primaryDark : theme.colors.border};
  }
`;
// Map API insights to UI format
const mapInsightToUI = (insight) => {
    const iconMap = {
        'chart-line': _jsx(TrendingUp, { size: 20 }),
        'clock': _jsx(Clock, { size: 20 }),
        'robot': _jsx(Brain, { size: 20 }),
        'activity': _jsx(Zap, { size: 20 }),
        'dollar-sign': _jsx(DollarSign, { size: 20 }),
        'alert-triangle': _jsx(AlertTriangle, { size: 20 }),
        'check-circle': _jsx(CheckCircle, { size: 20 })
    };
    const routeMap = {
        'View Analysis': '/analytics?view=revenue',
        'Optimize Workflow': '/appeals-management',
        'View Dashboard': '/ai-agents',
        'Monitor Load': '/realtime-dashboard'
    };
    // Determine priority based on metric value
    let priority = 'low';
    if (insight.title.includes('Revenue') || insight.title.includes('Peak')) {
        priority = 'medium';
    }
    if (insight.metric.includes('K') || insight.metric.includes('M')) {
        priority = 'high';
    }
    return {
        id: insight.id,
        type: insight.title.toLowerCase().replace(/\s+/g, '-'),
        priority,
        title: insight.title,
        description: insight.description,
        icon: iconMap[insight.icon] || _jsx(Info, { size: 20 }),
        color: insight.color,
        metrics: [
            {
                label: insight.title,
                value: insight.metric,
                change: parseInt(insight.description.match(/\d+%/)?.[0] || '0'),
                positive: !insight.description.includes('dropped')
            }
        ],
        action: insight.action,
        actionRoute: routeMap[insight.action] || '/analytics'
    };
};
// Generate additional mock insights for demo
const generateAdditionalInsights = () => {
    return [
        {
            id: 'mock-1',
            type: 'denial-risk',
            priority: 'high',
            title: 'High Denial Risk Alert',
            description: 'AI detected 47 claims with >80% denial probability in the next 24 hours',
            icon: _jsx(AlertTriangle, { size: 20 }),
            color: '#ef4444',
            metrics: [
                { label: 'At Risk', value: '$2.3M', change: 15, positive: false },
                { label: 'Claims', value: '47', change: 8, positive: false }
            ],
            action: 'Review Claims',
            actionRoute: '/claims-processing'
        },
        {
            id: 'mock-2',
            type: 'opportunity',
            priority: 'medium',
            title: 'Revenue Recovery Opportunity',
            description: 'AI identified 23 denied claims with high appeal success probability',
            icon: _jsx(DollarSign, { size: 20 }),
            color: '#10b981',
            metrics: [
                { label: 'Recoverable', value: '$850K', change: 0, positive: true },
                { label: 'Success Rate', value: '87%', change: 5, positive: true }
            ],
            action: 'Generate Appeals',
            actionRoute: '/appeals-management'
        }
    ];
};
export const AIInsightsPanel = () => {
    const navigate = useNavigate();
    const toast = useToastContext();
    const { data: apiInsights, isLoading, error, refetch } = useDashboardInsights();
    const [filter, setFilter] = useState('all');
    const [refreshing, setRefreshing] = useState(false);
    // Combine API insights with additional mock insights
    const insights = React.useMemo(() => {
        const mappedInsights = apiInsights ? apiInsights.map(mapInsightToUI) : [];
        return [...mappedInsights, ...generateAdditionalInsights()];
    }, [apiInsights]);
    // Filter insights based on priority
    const filteredInsights = insights.filter(insight => filter === 'all' || insight.priority === filter);
    const handleRefresh = async () => {
        setRefreshing(true);
        toast.info('Refreshing AI insights...', 'Analyzing latest data patterns');
        await refetch();
        setRefreshing(false);
        toast.success('Insights updated', 'AI analysis complete');
    };
    const handleAction = (actionRoute) => {
        toast.info('Navigating...', 'Loading detailed view');
        setTimeout(() => {
            navigate(actionRoute);
        }, 500);
    };
    const handleShare = () => {
        toast.success('Share link copied', 'AI insights link copied to clipboard');
        // In real app, implement actual sharing
    };
    const handleExport = () => {
        toast.info('Exporting insights...', 'Preparing PDF report');
        setTimeout(() => {
            toast.success('Export complete', 'AI insights report downloaded');
        }, 2000);
    };
    // Simulate real-time updates
    useEffect(() => {
        const interval = setInterval(() => {
            // In real app, this would be WebSocket updates
            refetch();
        }, 30000); // Refresh every 30 seconds
        return () => clearInterval(interval);
    }, [refetch]);
    return (_jsxs(PanelContainer, { children: [_jsxs(PanelHeader, { children: [_jsxs(PanelTitle, { children: [_jsx(Brain, { size: 24 }), "AI Insights", _jsxs(AIBadge, { children: [_jsx(Sparkles, { size: 12 }), "LIVE"] })] }), _jsxs(HeaderActions, { children: [_jsxs(ActionButton, { onClick: handleRefresh, disabled: refreshing, children: [_jsx(RefreshCw, { size: 16, className: refreshing ? 'spinning' : '' }), "Refresh"] }), _jsxs(ActionButton, { onClick: handleShare, children: [_jsx(Share2, { size: 16 }), "Share"] }), _jsxs(ActionButton, { onClick: handleExport, children: [_jsx(Download, { size: 16 }), "Export"] })] })] }), _jsxs(FilterBar, { children: [_jsx(FilterChip, { "$active": filter === 'all', onClick: () => setFilter('all'), children: "All Insights" }), _jsx(FilterChip, { "$active": filter === 'high', onClick: () => setFilter('high'), children: "High Priority" }), _jsx(FilterChip, { "$active": filter === 'medium', onClick: () => setFilter('medium'), children: "Medium Priority" }), _jsx(FilterChip, { "$active": filter === 'low', onClick: () => setFilter('low'), children: "Low Priority" })] }), isLoading ? (_jsx(LoadingOverlay, { children: _jsxs(LoadingContent, { children: [_jsx(LoadingSpinner, { animate: { rotate: 360 }, transition: { duration: 1, repeat: Infinity, ease: 'linear' }, children: _jsx(Brain, { size: 48, color: "#8b5cf6" }) }), _jsx(LoadingText, { children: "AI is analyzing your data..." })] }) })) : error ? (_jsxs(EmptyState, { children: [_jsx(EmptyIcon, { children: _jsx(AlertTriangle, { size: 32 }) }), _jsx("h3", { children: "Unable to load insights" }), _jsx("p", { children: "Please check your connection and try again" })] })) : filteredInsights.length === 0 ? (_jsxs(EmptyState, { children: [_jsx(EmptyIcon, { children: _jsx(Info, { size: 32 }) }), _jsx("h3", { children: "No insights available" }), _jsx("p", { children: "AI is continuously monitoring your data for actionable insights" })] })) : (_jsx(InsightsGrid, { children: _jsx(AnimatePresence, { children: filteredInsights.map((insight, index) => (_jsx(InsightCard, { "$priority": insight.priority, initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, scale: 0.9 }, transition: { delay: index * 0.1 }, whileHover: { scale: 1.02 }, children: _jsxs(InsightHeader, { children: [_jsx(InsightIcon, { "$color": insight.color, children: insight.icon }), _jsxs(InsightContent, { children: [_jsx(InsightTitle, { children: insight.title }), _jsx(InsightDescription, { children: insight.description }), _jsx(InsightMetrics, { children: insight.metrics.map((metric, idx) => (_jsxs(Metric, { children: [_jsx(MetricLabel, { children: metric.label }), _jsxs(MetricValue, { children: [metric.value, metric.change !== 0 && (_jsxs(MetricChange, { "$positive": metric.positive, children: [metric.positive ? _jsx(TrendingUp, { size: 14 }) : _jsx(TrendingDown, { size: 14 }), Math.abs(metric.change), "%"] }))] })] }, idx))) }), _jsxs(InsightAction, { onClick: () => handleAction(insight.actionRoute), whileHover: { x: 4 }, whileTap: { scale: 0.95 }, children: [insight.action, _jsx(ChevronRight, { size: 16 })] })] })] }) }, insight.id))) }) }))] }));
};
// Standalone AI Insights Dashboard
export const AIInsightsDashboard = () => {
    return (_jsx("div", { style: { height: '100vh', padding: '24px' }, children: _jsx(AIInsightsPanel, {}) }));
};
// CSS for spinning animation
const globalStyles = `
  .spinning {
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
`;
// Add styles to document
if (typeof document !== 'undefined') {
    const styleSheet = document.createElement('style');
    styleSheet.textContent = globalStyles;
    document.head.appendChild(styleSheet);
}
