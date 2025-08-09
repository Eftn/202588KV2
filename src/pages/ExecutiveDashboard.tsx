import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { diagnosticLogger } from '../utils/diagnosticLogger';
import { modalActionRegistry } from '../services/modalActionRegistry';
import { modalSystem, useModalSystem } from '../services/modalSystem';
import ExecutiveDashboardModal from '../components/ExecutiveDashboardModal';
import {
  FaChartLine,
  FaExclamationTriangle,
  FaCheckCircle,
  FaBrain,
  FaArrowUp,
  FaArrowDown,
  FaClock,
  FaRobot,
  FaDollarSign,
  FaPercentage,
  FaUsers,
  FaSync,
  FaShieldAlt,
  FaChartBar,
  FaStethoscope,
  FaSearchDollar
} from 'react-icons/fa';
import { PageLayout } from '../components/PageTransition';
import { DashboardErrorBoundary } from '../components/ErrorBoundary';
import { cardHoverVariants } from '../utils/animations';
import { AIInsightsPanel } from '../components/AIInsightsPanel';
import { useToastContext } from '../contexts/ToastContext';
import { useNavigate } from 'react-router-dom';
import {
  useEnhancedDashboardMetrics,
  useEnhancedDashboardAlerts,
  useEnhancedDashboardInsights,
  useEnhancedAIUseCases
} from '../hooks/useEnhancedDashboardData';
import { SkeletonCard, SkeletonText, MetricCardSkeleton, ListItemSkeleton } from '../components/LoadingSkeleton';
import UseCaseCardGrid from '../components/UseCaseCardGrid';
import useDemoStore from '../state/demoStore';
import { FiPlay } from 'react-icons/fi';
import { DenialHeatmap } from '../components/dashboards/executive/DenialHeatmap';
import { StatePayerDrilldown } from '../components/dashboards/executive/StatePayerDrilldown';

const DashboardContainer = styled.div`
  max-width: 1600px;
  margin: 0 auto;
  padding: 32px;
  animation: fadeIn 0.5s ease-out;
`;

const Header = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.xl};
  padding: 32px 40px;
  margin-bottom: 40px;
  box-shadow: ${props => props.theme.shadows.lg};
  position: relative;
  overflow: hidden;
  border: 1px solid ${props => props.theme.colors.border};
  
  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(90deg, ${props => props.theme.colors.primary} 0%, ${props => props.theme.colors.accentCyan} 100%);
  }
`;

const HeaderTop = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 24px;
  position: relative;
  z-index: 1;
`;

const HeaderLeft = styled.div``;

const HeaderRight = styled.div`
  display: flex;
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
`;

const Title = styled.h1`
  font-size: 36px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin: 0;
  letter-spacing: -0.5px;
`;

const Subtitle = styled.p`
  font-size: 18px;
  color: ${props => props.theme.colors.textSecondary};
  margin: 8px 0 0 0;
`;

const LogoContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 0;
`;

const LogoPart = styled.div<{ $variant: 'primary' | 'secondary' }>`
  padding: 8px 16px;
  background: ${props => props.$variant === 'primary'
    ? `linear-gradient(135deg, ${props.theme.colors.primary} 0%, ${props.theme.colors.primaryDark} 100%)`
    : props.theme.colors.accentCyan};
  color: white;
  font-weight: 800;
  font-size: 20px;
  letter-spacing: 1.2px;
  border-radius: ${props => props.$variant === 'primary' ? '8px 0 0 8px' : '0 8px 8px 0'};
`;

const MetricCard = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 16px;
  text-align: center;
  border: 1px solid ${props => props.theme.colors.border};
  min-width: 120px;
  transition: all ${props => props.theme.transitions.normal};
  box-shadow: ${props => props.theme.shadows.sm};
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: ${props => props.theme.shadows.lg};
    border-color: ${props => props.theme.colors.primary}40;
  }
`;

const MetricIcon = styled.div`
  width: 36px;
  height: 36px;
  margin: 0 auto 8px;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}20 0%, ${props => props.theme.colors.accentCyan}20 100%);
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: ${props => props.theme.colors.primary};
`;

const MetricValue = styled.div`
  font-size: 28px;
  font-weight: 700;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary} 0%, ${props => props.theme.colors.accentCyan} 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1;
`;

const MetricLabel = styled.div`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-top: 6px;
  font-weight: 600;
`;

const AIBriefingCard = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.xl};
  padding: 24px 28px;
  border: 1px solid ${props => props.theme.colors.border};
  margin-bottom: 32px;
  box-shadow: ${props => props.theme.shadows.lg};
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, ${props => props.theme.colors.primary} 0%, ${props => props.theme.colors.accentCyan} 100%);
  }
`;

const BriefingHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
`;

const BriefingIcon = styled.div`
  width: 44px;
  height: 44px;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary} 0%, ${props => props.theme.colors.accentCyan} 100%);
  border-radius: ${props => props.theme.borderRadius.lg};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.white};
  font-size: 22px;
  box-shadow: 0 4px 12px rgba(30, 58, 95, 0.3);
`;

const BriefingTitle = styled.h2`
  font-size: 22px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin: 0;
`;

const BriefingDate = styled.span`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  margin-left: auto;
  font-weight: 500;
`;

const KPIGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
`;

const KPICard = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 16px 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  border: 1px solid ${props => props.theme.colors.border};
  transition: all 0.3s ease;
  cursor: pointer;
  box-shadow: ${props => props.theme.shadows.sm};
  position: relative;
  overflow: hidden;
  min-height: 80px;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 3px;
    height: 100%;
    background: linear-gradient(180deg, ${props => props.theme.colors.primary} 0%, ${props => props.theme.colors.accentCyan} 100%);
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  &:hover {
    border-color: ${props => props.theme.colors.primary}40;
    box-shadow: ${props => props.theme.shadows.lg};
    transform: translateY(-2px);
    
    &::before {
      opacity: 1;
    }
  }
`;

const KPIIcon = styled.div<{ $trend?: 'up' | 'down' }>`
  width: 48px;
  height: 48px;
  background: ${props =>
    props.$trend === 'up' ? `linear-gradient(135deg, ${props.theme.colors.success}20 0%, ${props.theme.colors.success}10 100%)` :
      props.$trend === 'down' ? `linear-gradient(135deg, ${props.theme.colors.errorRed}20 0%, ${props.theme.colors.errorRed}10 100%)` :
        `linear-gradient(135deg, ${props.theme.colors.primary}20 0%, ${props.theme.colors.accentCyan}10 100%)`
  };
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: ${props => props.$trend === 'up' ? props.theme.colors.success :
    props.$trend === 'down' ? props.theme.colors.errorRed :
      props.theme.colors.primary};
  flex-shrink: 0;
`;

const KPIContent = styled.div`
  flex: 1;
`;

const KPIValue = styled.div`
  font-size: 22px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 2px;
  line-height: 1.2;
`;

const KPILabel = styled.div`
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  font-weight: 500;
  line-height: 1.3;
`;

const KPISubtext = styled.div`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
  margin-top: 2px;
  opacity: 0.8;
`;

const AlertsSection = styled.div`
  margin-bottom: 40px;
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const SectionTitle = styled.h3`
  font-size: 24px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
`;

const SectionMeta = styled.div`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
`;

const AlertCard = styled(motion.div) <{ $severity: 'critical' | 'warning' | 'info' }>`
  background: ${props => props.theme.colors.surface};
  border-radius: 10px;
  padding: 14px 18px;
  border: 1px solid ${props =>
    props.$severity === 'critical' ? props.theme.colors.errorRed + '30' :
      props.$severity === 'warning' ? props.theme.colors.warning + '30' :
        props.theme.colors.primary + '30'
  };
  border-left: 3px solid ${props =>
    props.$severity === 'critical' ? props.theme.colors.errorRed :
      props.$severity === 'warning' ? props.theme.colors.warning :
        props.theme.colors.primary
  };
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    box-shadow: ${props => props.theme.shadows.md};
    transform: translateX(2px);
  }
`;

const AlertIcon = styled.div<{ $severity: 'critical' | 'warning' | 'info' }>`
  font-size: 20px;
  color: ${props =>
    props.$severity === 'critical' ? props.theme.colors.errorRed :
      props.$severity === 'warning' ? props.theme.colors.warning :
        props.theme.colors.primary
  };
  flex-shrink: 0;
`;

const AlertContent = styled.div`
  flex: 1;
`;

const AlertTitle = styled.div`
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 2px;
  font-size: 14px;
`;

const AlertDescription = styled.div`
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  line-height: 1.4;
`;

const AlertAction = styled.button`
  background: none;
  border: 1px solid ${props => props.theme.colors.primary};
  color: ${props => props.theme.colors.primary};
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;

  &:hover {
    background: ${props => props.theme.colors.primary};
    color: white;
  }
`;

const AlertMeta = styled.div`
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  white-space: nowrap;
`;

const InsightsSection = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 32px;
  margin-top: 40px;

  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
  }
`;

const InsightsSummaryCard = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: 16px;
  padding: 32px;
  border: 1px solid ${props => props.theme.colors.border};
  box-shadow: ${props => props.theme.shadows.sm};
`;

const InsightsSummaryHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 28px;
`;

const InsightsSummaryTitle = styled.h3`
  font-size: 24px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
`;

const InsightsSummaryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
`;

const InsightMetricCard = styled.div`
  background: ${props => props.theme.colors.background};
  border-radius: 12px;
  padding: 20px;
  border: 1px solid ${props => props.theme.colors.border};
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    border-color: ${props => props.theme.colors.primary}40;
    transform: translateY(-2px);
  }
`;

const RefreshButton = styled.button`
  background: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.primary};
  border: 1px solid ${props => props.theme.colors.primary};
  border-radius: ${props => props.theme.borderRadius.md};
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.primary};
    color: white;
    transform: translateY(-2px);
    box-shadow: ${props => props.theme.shadows.md};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  
  .fa-spin {
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;

const TimeframeSelector = styled.div`
  display: flex;
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  padding: 4px;
`;

const TimeframeButton = styled.button<{ $active: boolean }>`
  background: ${props => props.$active ? props.theme.colors.primary : 'transparent'};
  color: ${props => props.$active ? 'white' : props.theme.colors.textSecondary};
  border: none;
  padding: 6px 12px;
  border-radius: ${props => props.theme.borderRadius.sm};
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.$active ? props.theme.colors.primaryDark : props.theme.colors.background};
  }
`;

const StatusIndicator = styled.div<{ $status: 'operational' | 'warning' | 'error' }>`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: ${props =>
    props.$status === 'operational' ? props.theme.colors.success + '20' :
      props.$status === 'warning' ? props.theme.colors.warning + '20' :
        props.theme.colors.errorRed + '20'
  };
  border-radius: 20px;
  border: 1px solid ${props =>
    props.$status === 'operational' ? props.theme.colors.success + '40' :
      props.$status === 'warning' ? props.theme.colors.warning + '40' :
        props.theme.colors.errorRed + '40'
  };
`;

const StatusDot = styled.div<{ $status: 'operational' | 'warning' | 'error' }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${props =>
    props.$status === 'operational' ? props.theme.colors.success :
      props.$status === 'warning' ? props.theme.colors.warning :
        props.theme.colors.errorRed
  };
`;

const StatusText = styled.span<{ $status: 'operational' | 'warning' | 'error' }>`
  font-size: 13px;
  font-weight: 600;
  color: ${props =>
    props.$status === 'operational' ? props.theme.colors.success :
      props.$status === 'warning' ? props.theme.colors.warning :
        props.theme.colors.errorRed
  };
`;

const ErrorMessage = styled.div`
  background: ${props => props.theme.colors.errorRed}10;
  border: 1px solid ${props => props.theme.colors.errorRed}30;
  color: ${props => props.theme.colors.errorRed};
  padding: 16px;
  border-radius: 8px;
  margin: 16px 0;
  text-align: center;
`;

const InsightMetricLabel = styled.div`
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 12px;
  font-weight: 500;
`;

const InsightMetricValue = styled.div`
  font-size: 28px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
`;

const InsightMetricChange = styled.div<{ $positive?: boolean }>`
  font-size: 14px;
  color: ${props => props.$positive ? props.theme.colors.success : props.theme.colors.errorRed};
  display: flex;
  align-items: center;
  gap: 4px;
  font-weight: 500;
`;

const UseCasesSection = styled.div`
  margin-top: 48px;
`;

const UseCasesSectionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 32px;
`;

const UseCasesSectionIcon = styled.div`
  width: 48px;
  height: 48px;
  background: ${props => props.theme.colors.primary}15;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.primary};
  font-size: 24px;
`;

const UseCasesSectionTitle = styled.h2`
  font-size: 28px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
`;

const UseCasesSectionSubtitle = styled.p`
  font-size: 16px;
  color: ${props => props.theme.colors.textSecondary};
  margin: 4px 0 0 0;
`;

const DemoButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: linear-gradient(135deg, ${props => props.theme.colors.accentCyan} 0%, ${props => props.theme.colors.clinicalTeal} 100%);
  color: white;
  border: none;
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px rgba(0, 188, 212, 0.3);

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(0, 188, 212, 0.4);
  }

  &:active {
    transform: translateY(0);
  }
`;

const AIAgentsSection = styled.div`
  margin-bottom: 40px;
`;

const AIAgentsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
`;

const AIAgentCard = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 16px 20px;
  border: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  gap: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: ${props => props.theme.shadows.sm};

  &:hover {
    border-color: ${props => props.theme.colors.primary}40;
    box-shadow: ${props => props.theme.shadows.lg};
    transform: translateY(-2px);
  }
`;

const AIAgentIcon = styled.div`
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}20 0%, ${props => props.theme.colors.accentCyan}20 100%);
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.primary};
  font-size: 20px;
  flex-shrink: 0;
`;

const AIAgentContent = styled.div`
  flex: 1;
`;

const AIAgentName = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 2px;
`;

const AIAgentMetrics = styled.div`
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
`;

const AIAgentMetric = styled.div`
  span {
    font-weight: 500;
  }
`;

const AIAgentStatus = styled.div<{ $status: string }>`
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  background: ${props => props.$status === 'active' ? props.theme.colors.success + '20' : props.theme.colors.textSecondary + '20'};
  color: ${props => props.$status === 'active' ? props.theme.colors.success : props.theme.colors.textSecondary};
  text-transform: capitalize;
`;

export const ExecutiveDashboard: React.FC = () => {
  const currentDate = new Date();
  const formattedDate = currentDate.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const toast = useToastContext();
  const navigate = useNavigate();
  const { startDemo, isActive } = useDemoStore();

  // Modal state management
  const [activeModalId, setActiveModalId] = useState<string | null>(null);
  const [modalData, setModalData] = useState<any>(null);

  // State for timeframe
  const [selectedTimeframe, setSelectedTimeframe] = useState('30d');

  // Log component mount and Modal Action Registry status
  useEffect(() => {
    diagnosticLogger.uiRender('ExecutiveDashboard', { timestamp: new Date().toISOString() });
    console.log('[DIAGNOSTIC] ExecutiveDashboard: Component mounted');
    console.log('[DIAGNOSTIC] ExecutiveDashboard: Modal Action Registry IS NOW INTEGRATED');
    console.log('[DIAGNOSTIC] ExecutiveDashboard: Using modalSystem service for modal handling');

    // Check if Modal Action Registry has the required configurations
    console.log('[DIAGNOSTIC] ExecutiveDashboard: Checking Modal Action Registry configurations...');
    const requiredModals = ['executive-kpi-detail', 'executive-alert-action', 'executive-ai-agent', 'executive-insight-action'];
    requiredModals.forEach(modalId => {
      const config = modalActionRegistry.getConfiguration(modalId);
      console.log(`[DIAGNOSTIC] ExecutiveDashboard: Modal "${modalId}" ${config ? 'EXISTS' : 'MISSING'} in registry`);
      if (config) {
        console.log(`[DIAGNOSTIC] ExecutiveDashboard: Modal "${modalId}" has ${config.actions.length} actions configured`);
      }
    });

    // Log new modal handling approach
    console.log('[DIAGNOSTIC] ExecutiveDashboard: New approach:');
    console.log('[DIAGNOSTIC]   - All cards use EnhancedCard component');
    console.log('[DIAGNOSTIC]   - Modal handling via modalSystem service');
    console.log('[DIAGNOSTIC]   - Actions defined in Modal Action Registry');
  }, []);

  // Fetch data using enhanced dashboard hooks with caching
  const { data: metrics, isLoading: metricsLoading, error: metricsError, refetch: refetchMetrics } = useEnhancedDashboardMetrics();
  const { data: alerts, isLoading: alertsLoading, error: alertsError, refetch: refetchAlerts } = useEnhancedDashboardAlerts();
  const { data: insights, isLoading: insightsLoading, error: insightsError, refetch: refetchInsights } = useEnhancedDashboardInsights();
  const { data: useCases, isLoading: useCasesLoading } = useEnhancedAIUseCases();

  const handleRefresh = async () => {
    diagnosticLogger.uiAction('ExecutiveDashboard', 'Refresh clicked');
    console.log('[DIAGNOSTIC] ExecutiveDashboard: Refresh button clicked');
    toast.info('Refreshing dashboard...', 'Fetching latest data');
    try {
      const results = await Promise.allSettled([
        refetchMetrics(),
        refetchAlerts(),
        refetchInsights()
      ]);

      const hasErrors = results.some(result => result.status === 'rejected');
      if (hasErrors) {
        diagnosticLogger.warn('ExecutiveDashboard', 'Partial refresh - some data failed to load');
        toast.warning('Partial refresh', 'Some data could not be loaded');
      } else {
        diagnosticLogger.info('ExecutiveDashboard', 'Dashboard refreshed successfully');
        toast.success('Dashboard refreshed', 'All data updated successfully');
      }
    } catch (error) {
      diagnosticLogger.error('ExecutiveDashboard', 'Refresh failed', error);
      toast.error('Refresh failed', 'Please try again later');
    }
  };

  const handleKPIClick = (kpi: any) => {
    diagnosticLogger.uiAction('ExecutiveDashboard', 'KPI clicked', { kpiType: kpi.type });
    console.log('[DIAGNOSTIC] ExecutiveDashboard: KPI clicked, opening modal via modalSystem:', kpi);

    const modalPayload = {
      ...kpi,
      kpiType: kpi.type,
      description: `Detailed analytics for ${kpi.label}`,
      target: kpi.type === 'impact' ? '$3M' : kpi.type === 'claims' ? '15,000' : '99%',
      forecast: kpi.type === 'impact' ? '$2.8M' : kpi.type === 'claims' ? '14,500' : '98.5%'
    };

    try {
      modalSystem.openModal('executive-kpi-detail', modalPayload);
      setActiveModalId('executive-kpi-detail');
      setModalData(modalPayload);

      console.log('[DIAGNOSTIC] ExecutiveDashboard: Modal opened successfully');
    } catch (error) {
      console.error('[DIAGNOSTIC] ExecutiveDashboard: Error opening modal:', error);
    }
  };

  const handleAlertAction = (alert: any) => {
    diagnosticLogger.uiAction('ExecutiveDashboard', 'Alert action clicked', {
      alertId: alert.id,
      severity: alert.severity,
      title: alert.title
    });
    console.log('[DIAGNOSTIC] ExecutiveDashboard: Alert clicked, opening modal via modalSystem:', alert);

    const modalPayload = {
      ...alert,
      alertId: alert.id
    };

    modalSystem.openModal('executive-alert-action', modalPayload);
    setActiveModalId('executive-alert-action');
    setModalData(modalPayload);
  };

  const handleAgentClick = (agent: any) => {
    diagnosticLogger.uiAction('ExecutiveDashboard', 'AI Agent clicked', { agentId: agent.id });
    console.log('[DIAGNOSTIC] ExecutiveDashboard: AI Agent clicked, opening modal via modalSystem:', agent);

    const modalPayload = {
      ...agent,
      agentId: agent.id || agent.name.toLowerCase().replace(/\s+/g, '-')
    };

    modalSystem.openModal('executive-ai-agent', modalPayload);
    setActiveModalId('executive-ai-agent');
    setModalData(modalPayload);
  };

  const handleInsightClick = (insight: any) => {
    diagnosticLogger.uiAction('ExecutiveDashboard', 'Insight clicked', { insightId: insight.id });
    console.log('[DIAGNOSTIC] ExecutiveDashboard: Insight clicked, opening modal via modalSystem:', insight);

    const modalPayload = {
      ...insight,
      insightId: insight.id || insight.title.toLowerCase().replace(/\s+/g, '-'),
      impact: 'High',
      recommendation: `Based on the analysis, we recommend focusing on ${insight.title.toLowerCase()} to maximize efficiency.`
    };

    modalSystem.openModal('executive-insight-action', modalPayload);
    setActiveModalId('executive-insight-action');
    setModalData(modalPayload);
  };

  // Sample AI agents data
  const aiAgents = [
    {
      id: 'clinical-validation',
      name: 'Clinical Validation Engine',
      status: 'active',
      accuracy: 96.8,
      processed: 2847,
      savings: '$485K',
      icon: FaStethoscope,
    },
    {
      id: 'revenue-recovery',
      name: 'Revenue Recovery System',
      status: 'active',
      accuracy: 94.2,
      processed: 1923,
      savings: '$672K',
      icon: FaChartLine,
    },
    {
      id: 'compliance-monitor',
      name: 'Compliance Monitor',
      status: 'active',
      accuracy: 99.1,
      processed: 3156,
      savings: '$298K',
      icon: FaShieldAlt,
    },
    {
      id: 'fraud-detection',
      name: 'Fraud Detection Unit',
      status: 'active',
      accuracy: 97.5,
      processed: 1456,
      savings: '$1.2M',
      icon: FaSearchDollar,
    },
  ];

  // Prepare KPI data from API response
  const kpiData = metrics ? [
    {
      label: "Today's Impact",
      value: `$${Math.round(metrics.todaysImpact / 1000)}K`,
      subtext: metrics.savingsGenerated,
      icon: FaChartLine,
      trend: 'up' as const,
      type: 'impact'
    },
    {
      label: "Claims Processed",
      value: metrics.claimsProcessed.toString(),
      subtext: metrics.claimsCount,
      icon: FaCheckCircle,
      type: 'claims'
    },
    {
      label: "AI Accuracy",
      value: `${metrics.aiAccuracy}%`,
      subtext: metrics.performanceStatus,
      icon: FaBrain,
      type: 'accuracy'
    }
  ] : [];

  // Prepare insight metrics from API response
  const insightMetrics = insights ? insights.slice(0, 4).map((insight: any) => ({
    label: insight.title,
    value: insight.metric,
    change: insight.description.includes('+') ? '+' + insight.metric.replace(/[^0-9]/g, '') + '%' : '-2%',
    positive: !insight.description.includes('dropped'),
    insight
  })) : [];

  const isLoading = metricsLoading || alertsLoading || insightsLoading;
  const hasError = metricsError || alertsError || insightsError;

  // Log data loading states
  useEffect(() => {
    if (metricsError) {
      diagnosticLogger.error('ExecutiveDashboard', 'Metrics loading error', metricsError);
    }
    if (alertsError) {
      diagnosticLogger.error('ExecutiveDashboard', 'Alerts loading error', alertsError);
    }
    if (insightsError) {
      diagnosticLogger.error('ExecutiveDashboard', 'Insights loading error', insightsError);
    }
  }, [metricsError, alertsError, insightsError]);

  // Log successful data loads
  useEffect(() => {
    if (metrics) {
      diagnosticLogger.info('ExecutiveDashboard', 'Metrics loaded', {
        totalSavings: metrics.totalSavings,
        activeAgents: metrics.activeAgents
      });
    }
  }, [metrics]);

  useEffect(() => {
    if (alerts) {
      diagnosticLogger.info('ExecutiveDashboard', 'Alerts loaded', {
        count: alerts.length,
        severities: alerts.map((a: any) => a.severity)
      });
    }
  }, [alerts]);

  useEffect(() => {
    if (insights) {
      diagnosticLogger.info('ExecutiveDashboard', 'Insights loaded', {
        count: insights.length
      });
    }
  }, [insights]);

  return (
    <PageLayout
      title="AI Command Center"
      description="Real-time intelligence and strategic insights powered by AI"
    >
      <DashboardErrorBoundary>
        <DashboardContainer>
          <Header>
            <HeaderTop>
              <HeaderLeft>
                <LogoContainer>
                  <LogoPart $variant="primary">CLAIM</LogoPart>
                  <LogoPart $variant="secondary">IQ</LogoPart>
                </LogoContainer>
                <div style={{ marginLeft: '24px' }}>
                  <Title>Executive Command Center</Title>
                  <Subtitle>Healthcare Claims Intelligence Platform</Subtitle>
                </div>
              </HeaderLeft>
              <HeaderRight>
                <StatusIndicator $status="operational">
                  <StatusDot $status="operational" />
                  <StatusText $status="operational">System Operational</StatusText>
                </StatusIndicator>

                <TimeframeSelector>
                  <TimeframeButton
                    $active={selectedTimeframe === '7d'}
                    onClick={() => setSelectedTimeframe('7d')}
                  >
                    7d
                  </TimeframeButton>
                  <TimeframeButton
                    $active={selectedTimeframe === '30d'}
                    onClick={() => setSelectedTimeframe('30d')}
                  >
                    30d
                  </TimeframeButton>
                  <TimeframeButton
                    $active={selectedTimeframe === '90d'}
                    onClick={() => setSelectedTimeframe('90d')}
                  >
                    90d
                  </TimeframeButton>
                </TimeframeSelector>

                <RefreshButton onClick={handleRefresh} disabled={isLoading}>
                  <FaSync className={isLoading ? 'fa-spin' : ''} />
                  Refresh
                </RefreshButton>
                {metricsLoading ? (
                  <>
                    <MetricCardSkeleton />
                    <MetricCardSkeleton />
                    <MetricCardSkeleton />
                  </>
                ) : metricsError ? (
                  <MetricCard style={{ gridColumn: 'span 3' }}>
                    <ErrorMessage style={{ margin: 0 }}>
                      Failed to load metrics. Click refresh to try again.
                    </ErrorMessage>
                  </MetricCard>
                ) : metrics ? (
                  <>
                    <MetricCard>
                      <MetricIcon>
                        <FaDollarSign />
                      </MetricIcon>
                      <MetricValue>${(metrics.totalSavings / 1000000).toFixed(1)}M</MetricValue>
                      <MetricLabel>Total Savings</MetricLabel>
                    </MetricCard>
                    <MetricCard>
                      <MetricIcon>
                        <FaPercentage />
                      </MetricIcon>
                      <MetricValue>{metrics.roi}%</MetricValue>
                      <MetricLabel>ROI</MetricLabel>
                    </MetricCard>
                    <MetricCard>
                      <MetricIcon>
                        <FaUsers />
                      </MetricIcon>
                      <MetricValue>{metrics.activeAgents}</MetricValue>
                      <MetricLabel>Active Agents</MetricLabel>
                    </MetricCard>
                  </>
                ) : null}
              </HeaderRight>
            </HeaderTop>
          </Header>

          {hasError && (
            <ErrorMessage>
              Failed to load dashboard data. Please try refreshing the page.
            </ErrorMessage>
          )}

          <AIBriefingCard
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <BriefingHeader>
              <BriefingIcon>
                <FaBrain />
              </BriefingIcon>
              <BriefingTitle>AI-Powered Daily Briefing</BriefingTitle>
              <BriefingDate>{formattedDate}</BriefingDate>
            </BriefingHeader>

            <KPIGrid>
              {metricsLoading ? (
                <>
                  <MetricCardSkeleton />
                  <MetricCardSkeleton />
                  <MetricCardSkeleton />
                </>
              ) : metricsError ? (
                <KPICard
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{ gridColumn: 'span 3' }}
                >
                  <ErrorMessage style={{ margin: 0 }}>
                    Failed to load KPI data. Please refresh to try again.
                  </ErrorMessage>
                </KPICard>
              ) : (
                kpiData.map((kpi, index) => (
                  <KPICard
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    onClick={() => handleKPIClick(kpi)}
                  >
                    <KPIIcon $trend={kpi.trend}>
                      <kpi.icon />
                    </KPIIcon>
                    <KPIContent>
                      <KPIValue>{kpi.value}</KPIValue>
                      <KPILabel>{kpi.label}</KPILabel>
                      <KPISubtext>{kpi.subtext}</KPISubtext>
                    </KPIContent>
                  </KPICard>
                ))
              )}
            </KPIGrid>
          </AIBriefingCard>

          {/* Dynamic Components - Powered by KokaviYAH'sGuard */}
          <div style={{ marginBottom: '40px' }}>
            <DenialHeatmap />
          </div>
          
          <div style={{ marginBottom: '40px' }}>
            <StatePayerDrilldown />
          </div>

          <AlertsSection>
            <SectionHeader>
              <SectionTitle>Priority Alerts</SectionTitle>
              <SectionMeta>{alerts ? `${alerts.length} Active Alerts` : 'Loading...'}</SectionMeta>
            </SectionHeader>

            {alertsLoading ? (
              <>
                <ListItemSkeleton />
                <ListItemSkeleton />
                <ListItemSkeleton />
              </>
            ) : alertsError ? (
              <ErrorMessage>
                Failed to load alerts. Please refresh to try again.
              </ErrorMessage>
            ) : alerts && alerts.length > 0 ? (
              alerts.map((alert: any, index: number) => (
                <AlertCard
                  key={alert.id}
                  $severity={alert.severity}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ x: 4 }}
                  onClick={() => handleAlertAction(alert)}
                >
                  <AlertIcon $severity={alert.severity}>
                    {alert.severity === 'critical' ? <FaExclamationTriangle /> :
                      alert.severity === 'warning' ? <FaExclamationTriangle /> :
                        <FaCheckCircle />}
                  </AlertIcon>
                  <AlertContent>
                    <AlertTitle>{alert.title}</AlertTitle>
                    <AlertDescription>{alert.description}</AlertDescription>
                  </AlertContent>
                  <AlertAction
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAlertAction(alert);
                    }}
                    data-testid={`alert-action-${alert.id}`}
                  >
                    {alert.action}
                  </AlertAction>
                  <AlertMeta>{alert.claims}</AlertMeta>
                </AlertCard>
              ))
            ) : (
              <AlertCard
                $severity="info"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <AlertIcon $severity="info">
                  <FaCheckCircle />
                </AlertIcon>
                <AlertContent>
                  <AlertTitle>All Systems Operational</AlertTitle>
                  <AlertDescription>No critical alerts at this time</AlertDescription>
                </AlertContent>
              </AlertCard>
            )}
          </AlertsSection>

          <InsightsSection>
            <InsightsSummaryCard
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <InsightsSummaryHeader>
                <BriefingIcon>
                  <FaRobot />
                </BriefingIcon>
                <InsightsSummaryTitle>AI Performance Summary</InsightsSummaryTitle>
              </InsightsSummaryHeader>

              <InsightsSummaryGrid>
                {insightsLoading ? (
                  <>
                    <MetricCardSkeleton />
                    <MetricCardSkeleton />
                    <MetricCardSkeleton />
                    <MetricCardSkeleton />
                  </>
                ) : insightsError ? (
                  <InsightMetricCard style={{ gridColumn: 'span 2' }}>
                    <ErrorMessage style={{ margin: 0 }}>
                      Failed to load insights data.
                    </ErrorMessage>
                  </InsightMetricCard>
                ) : (
                  insightMetrics.map((metric, index) => (
                    <InsightMetricCard
                      key={index}
                      onClick={() => handleInsightClick(metric.insight)}
                    >
                      <InsightMetricLabel>{metric.label}</InsightMetricLabel>
                      <InsightMetricValue>{metric.value}</InsightMetricValue>
                      <InsightMetricChange $positive={metric.positive}>
                        {metric.positive ? <FaArrowUp size={12} /> : <FaArrowDown size={12} />}
                        {metric.change}
                      </InsightMetricChange>
                    </InsightMetricCard>
                  ))
                )}
              </InsightsSummaryGrid>
            </InsightsSummaryCard>

            <AIInsightsPanel />
          </InsightsSection>

          {/* AI Agents Performance Section */}
          <AIAgentsSection>
            <SectionHeader>
              <SectionTitle>AI Agent Performance Analytics</SectionTitle>
              <SectionMeta>{aiAgents.filter(a => a.status === 'active').length} Active Agents</SectionMeta>
            </SectionHeader>

            <AIAgentsGrid>
              {aiAgents.map((agent, index) => (
                <AIAgentCard
                  key={agent.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -4 }}
                  onClick={() => handleAgentClick(agent)}
                >
                  <AIAgentIcon>
                    <agent.icon />
                  </AIAgentIcon>
                  <AIAgentContent>
                    <AIAgentName>{agent.name}</AIAgentName>
                    <AIAgentMetrics>
                      <AIAgentMetric>
                        <span>Accuracy:</span> {agent.accuracy}%
                      </AIAgentMetric>
                      <AIAgentMetric>
                        <span>Savings:</span> {agent.savings}
                      </AIAgentMetric>
                    </AIAgentMetrics>
                  </AIAgentContent>
                  <AIAgentStatus $status={agent.status}>
                    {agent.status}
                  </AIAgentStatus>
                </AIAgentCard>
              ))}
            </AIAgentsGrid>
          </AIAgentsSection>

          <UseCasesSection>
            <UseCasesSectionHeader>
              <UseCasesSectionIcon>
                <FaBrain />
              </UseCasesSectionIcon>
              <div>
                <UseCasesSectionTitle>AI Use Cases</UseCasesSectionTitle>
                <UseCasesSectionSubtitle>Execute intelligent automation workflows and see real-time results</UseCasesSectionSubtitle>
              </div>
            </UseCasesSectionHeader>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <UseCaseCardGrid />
            </motion.div>
          </UseCasesSection>
        </DashboardContainer>

        {/* Executive Dashboard Modal */}
        <ExecutiveDashboardModal
          isOpen={activeModalId !== null}
          onClose={() => {
            if (activeModalId) {
              modalSystem.closeModal(activeModalId);
            }
            setActiveModalId(null);
            setModalData(null);
          }}
          modalType={
            activeModalId === 'executive-kpi-detail' ? 'kpi' :
              activeModalId === 'executive-alert-action' ? 'alert' :
                activeModalId === 'executive-ai-agent' ? 'agent' :
                  activeModalId === 'executive-insight-action' ? 'insight' :
                    'kpi'
          }
          data={modalData || {}}
        />
      </DashboardErrorBoundary>
    </PageLayout>
  );
};

export default ExecutiveDashboard;