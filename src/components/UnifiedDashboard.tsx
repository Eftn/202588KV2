import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutGrid, 
  TrendingUp, 
  Users, 
  FileText, 
  Shield,
  Brain,
  Activity,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  PieChart,
  Map,
  Settings,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { DenialHotspotMap } from './demo/DenialHotspotMap';
import { useNavigate } from 'react-router-dom';
import { DASHBOARD_ROUTES } from '../constants/dashboardConfig';

// Styled components
const DashboardContainer = styled.div`
  width: 100%;
  height: 100%;
  padding: 24px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  overflow-y: auto;
`;

const DashboardHeader = styled.div`
  margin-bottom: 24px;
`;

const Title = styled.h1`
  font-size: 28px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Subtitle = styled.p`
  font-size: 16px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0;
`;

const WidgetGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
`;

const Widget = styled(motion.div)<{ $span?: number; $height?: string }>`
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

const WidgetHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const WidgetTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const WidgetActions = styled.div`
  display: flex;
  gap: 8px;
`;

const ActionButton = styled.button`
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

const MetricCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const MetricValue = styled.div`
  font-size: 32px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  align-items: baseline;
  gap: 8px;
`;

const MetricChange = styled.span<{ $positive: boolean }>`
  font-size: 14px;
  font-weight: 500;
  color: ${({ $positive }) => $positive ? '#10b981' : '#ef4444'};
  display: flex;
  align-items: center;
  gap: 4px;
`;

const MetricLabel = styled.div`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const QuickActions = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
`;

const QuickAction = styled(motion.button)`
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

const ActionIcon = styled.div<{ $color: string }>`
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

const ActionText = styled.div`
  flex: 1;
`;

const ActionTitle = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 2px;
`;

const ActionDescription = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const AlertsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Alert = styled.div<{ $type: 'warning' | 'error' | 'info' }>`
  background: ${({ $type }) => 
    $type === 'warning' ? '#fef3c7' :
    $type === 'error' ? '#fee2e2' :
    '#dbeafe'};
  border: 1px solid ${({ $type }) => 
    $type === 'warning' ? '#fbbf24' :
    $type === 'error' ? '#f87171' :
    '#60a5fa'};
  border-radius: 8px;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: ${({ $type }) => 
    $type === 'warning' ? '#92400e' :
    $type === 'error' ? '#991b1b' :
    '#1e40af'};
`;

const ChartContainer = styled.div`
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 14px;
`;

const FullscreenOverlay = styled(motion.div)`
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

const FullscreenHeader = styled.div`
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

export const UnifiedDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [fullscreenWidget, setFullscreenWidget] = useState<string | null>(null);

  const handleQuickAction = (route: string) => {
    navigate(route);
  };

  const toggleFullscreen = (widgetId: string) => {
    setFullscreenWidget(fullscreenWidget === widgetId ? null : widgetId);
  };

  const renderFullscreenContent = () => {
    switch (fullscreenWidget) {
      case 'denial-map':
        return <DenialHotspotMap />;
      case 'metrics':
        return <div>Full metrics dashboard view</div>;
      case 'alerts':
        return <div>Full alerts and notifications view</div>;
      default:
        return null;
    }
  };

  return (
    <>
      <DashboardContainer>
        <DashboardHeader>
          <Title>
            <LayoutGrid size={28} />
            Unified Command Center
          </Title>
          <Subtitle>
            Real-time overview of your entire claims operation • All systems operational
          </Subtitle>
        </DashboardHeader>

        <WidgetGrid>
          {/* Key Metrics Widget */}
          <Widget $span={2}>
            <WidgetHeader>
              <WidgetTitle>
                <BarChart3 size={20} />
                Key Performance Metrics
              </WidgetTitle>
              <WidgetActions>
                <ActionButton onClick={() => toggleFullscreen('metrics')}>
                  <Maximize2 size={16} />
                </ActionButton>
              </WidgetActions>
            </WidgetHeader>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
              <MetricCard>
                <MetricLabel>Total Claims</MetricLabel>
                <MetricValue>
                  {mockMetrics.totalClaims.value.toLocaleString()}
                  <MetricChange $positive={mockMetrics.totalClaims.positive}>
                    <TrendingUp size={16} />
                    {mockMetrics.totalClaims.change}%
                  </MetricChange>
                </MetricValue>
              </MetricCard>
              <MetricCard>
                <MetricLabel>Denial Rate</MetricLabel>
                <MetricValue>
                  {mockMetrics.denialRate.value}%
                  <MetricChange $positive={mockMetrics.denialRate.positive}>
                    <TrendingUp size={16} />
                    {Math.abs(mockMetrics.denialRate.change)}%
                  </MetricChange>
                </MetricValue>
              </MetricCard>
              <MetricCard>
                <MetricLabel>Revenue Recovered</MetricLabel>
                <MetricValue>
                  ${mockMetrics.revenueRecovered.value}M
                  <MetricChange $positive={mockMetrics.revenueRecovered.positive}>
                    <TrendingUp size={16} />
                    {mockMetrics.revenueRecovered.change}%
                  </MetricChange>
                </MetricValue>
              </MetricCard>
              <MetricCard>
                <MetricLabel>Avg Processing Time</MetricLabel>
                <MetricValue>
                  {mockMetrics.avgProcessingTime.value} days
                  <MetricChange $positive={mockMetrics.avgProcessingTime.positive}>
                    <TrendingUp size={16} />
                    {Math.abs(mockMetrics.avgProcessingTime.change)}d
                  </MetricChange>
                </MetricValue>
              </MetricCard>
            </div>
          </Widget>

          {/* Alerts Widget */}
          <Widget>
            <WidgetHeader>
              <WidgetTitle>
                <AlertTriangle size={20} />
                Active Alerts
              </WidgetTitle>
              <WidgetActions>
                <ActionButton onClick={() => toggleFullscreen('alerts')}>
                  <Maximize2 size={16} />
                </ActionButton>
              </WidgetActions>
            </WidgetHeader>
            <AlertsContainer>
              {mockAlerts.map((alert, index) => (
                <Alert key={index} $type={alert.type as any}>
                  {alert.type === 'warning' && <AlertTriangle size={16} />}
                  {alert.type === 'error' && <AlertTriangle size={16} />}
                  {alert.type === 'info' && <Activity size={16} />}
                  {alert.message}
                </Alert>
              ))}
            </AlertsContainer>
          </Widget>

          {/* Quick Actions Widget */}
          <Widget $span={3}>
            <WidgetHeader>
              <WidgetTitle>
                <Activity size={20} />
                Quick Actions
              </WidgetTitle>
            </WidgetHeader>
            <QuickActions>
              <QuickAction
                onClick={() => handleQuickAction(DASHBOARD_ROUTES.claims)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <ActionIcon $color="#3b82f6">
                  <FileText size={20} />
                </ActionIcon>
                <ActionText>
                  <ActionTitle>Process Claims</ActionTitle>
                  <ActionDescription>247 claims in queue</ActionDescription>
                </ActionText>
              </QuickAction>
              <QuickAction
                onClick={() => handleQuickAction(DASHBOARD_ROUTES.appeals)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <ActionIcon $color="#8b5cf6">
                  <FileText size={20} />
                </ActionIcon>
                <ActionText>
                  <ActionTitle>Generate Appeal</ActionTitle>
                  <ActionDescription>AI-powered letters</ActionDescription>
                </ActionText>
              </QuickAction>
              <QuickAction
                onClick={() => handleQuickAction(DASHBOARD_ROUTES.analytics)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <ActionIcon $color="#10b981">
                  <BarChart3 size={20} />
                </ActionIcon>
                <ActionText>
                  <ActionTitle>View Analytics</ActionTitle>
                  <ActionDescription>Real-time insights</ActionDescription>
                </ActionText>
              </QuickAction>
              <QuickAction
                onClick={() => handleQuickAction(DASHBOARD_ROUTES.aiAgents)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <ActionIcon $color="#f59e0b">
                  <Brain size={20} />
                </ActionIcon>
                <ActionText>
                  <ActionTitle>AI Control</ActionTitle>
                  <ActionDescription>Manage AI agents</ActionDescription>
                </ActionText>
              </QuickAction>
              <QuickAction
                onClick={() => handleQuickAction(DASHBOARD_ROUTES.compliance)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <ActionIcon $color="#ef4444">
                  <Shield size={20} />
                </ActionIcon>
                <ActionText>
                  <ActionTitle>Compliance</ActionTitle>
                  <ActionDescription>98% compliant</ActionDescription>
                </ActionText>
              </QuickAction>
              <QuickAction
                onClick={() => handleQuickAction(DASHBOARD_ROUTES.reports)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <ActionIcon $color="#06b6d4">
                  <PieChart size={20} />
                </ActionIcon>
                <ActionText>
                  <ActionTitle>Reports</ActionTitle>
                  <ActionDescription>Export data</ActionDescription>
                </ActionText>
              </QuickAction>
            </QuickActions>
          </Widget>

          {/* Denial Hotspot Map Widget */}
          <Widget $span={3} $height="400px">
            <WidgetHeader>
              <WidgetTitle>
                <Map size={20} />
                Denial Hotspot Map
              </WidgetTitle>
              <WidgetActions>
                <ActionButton onClick={() => toggleFullscreen('denial-map')}>
                  <Maximize2 size={16} />
                </ActionButton>
              </WidgetActions>
            </WidgetHeader>
            <div style={{ height: 'calc(100% - 60px)', position: 'relative' }}>
              <DenialHotspotMap />
            </div>
          </Widget>

          {/* AI Insights Widget */}
          <Widget $span={2}>
            <WidgetHeader>
              <WidgetTitle>
                <Brain size={20} />
                AI Insights & Recommendations
              </WidgetTitle>
            </WidgetHeader>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Alert $type="info">
                <CheckCircle size={16} />
                AI prevented 342 denials this week, saving $1.2M
              </Alert>
              <Alert $type="warning">
                <AlertTriangle size={16} />
                Implement prior auth checks to reduce denials by 15%
              </Alert>
              <Alert $type="info">
                <Activity size={16} />
                3 high-risk claim patterns detected - review recommended
              </Alert>
            </div>
          </Widget>

          {/* Processing Status Widget */}
          <Widget>
            <WidgetHeader>
              <WidgetTitle>
                <Clock size={20} />
                Processing Status
              </WidgetTitle>
            </WidgetHeader>
            <ChartContainer>
              <div>
                <PieChart size={100} color="#e5e7eb" />
                <p>Real-time processing chart</p>
              </div>
            </ChartContainer>
          </Widget>
        </WidgetGrid>
      </DashboardContainer>

      {/* Fullscreen Overlay */}
      <AnimatePresence>
        {fullscreenWidget && (
          <FullscreenOverlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <FullscreenHeader>
              <Title>
                {fullscreenWidget === 'denial-map' && 'Denial Hotspot Map'}
                {fullscreenWidget === 'metrics' && 'Key Performance Metrics'}
                {fullscreenWidget === 'alerts' && 'Alerts & Notifications'}
              </Title>
              <ActionButton onClick={() => setFullscreenWidget(null)}>
                <Minimize2 size={24} />
              </ActionButton>
            </FullscreenHeader>
            {renderFullscreenContent()}
          </FullscreenOverlay>
        )}
      </AnimatePresence>
    </>
  );
};