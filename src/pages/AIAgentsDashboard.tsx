import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import {
  FiCpu,
  FiActivity,
  FiZap,
  FiTrendingUp,
  FiAlertCircle,
  FiCheckCircle,
  FiClock,
  FiRefreshCw,
  FiPlay,
  FiPause,
  FiSettings
} from 'react-icons/fi';
import { PageTransition } from '../components/PageTransition';
import AnalyticsHeatmap from '../components/AnalyticsHeatmap';
import { kokaviyahsGuardDataService } from '../services/KokaviyahsGuardDataService';
import { useToastContext } from '../contexts/ToastContext';
import { useNavigate } from 'react-router-dom';
import { SkeletonCard } from '../components/LoadingSkeleton';
import { useMonitoring } from '../contexts/MonitoringContext';
import api from '../services/api';

interface Agent {
  id: string;
  name: string;
  type: string;
  status: 'IDLE' | 'RUNNING' | 'ERROR' | 'MAINTENANCE';
  performance: number;
  accuracy: number;
  tasksCompleted: number;
  avgResponseTime: number;
  lastActive: string;
  specialization: string;
  description?: string;
  isActive: boolean;
  totalRuns: number;
  successRate: number;
  avgRunTime: number;
  lastRunAt?: string;
}

const DashboardContainer = styled.div`
  padding: 32px;
  background: ${props => props.theme.colors.background};
  min-height: 100vh;
`;

const Header = styled.div`
  margin-bottom: 40px;
`;

const Title = styled.h1`
  font-size: 36px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
  letter-spacing: -0.5px;
`;

const Subtitle = styled.p`
  color: ${props => props.theme.colors.textSecondary};
  font-size: 18px;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
`;

const StatCard = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  box-shadow: ${props => props.theme.shadows.sm};
  border: 1px solid ${props => props.theme.colors.border};
`;

const StatHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const StatTitle = styled.h3`
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const StatIcon = styled.div<{ $color: string }>`
  width: 40px;
  height: 40px;
  background: ${props => props.$color}15;
  color: ${props => props.$color};
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
`;

const StatValue = styled.div`
  font-size: 32px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
`;

const StatChange = styled.div<{ $positive: boolean }>`
  font-size: 14px;
  color: ${props => props.$positive ? props.theme.colors.success : props.theme.colors.errorRed};
  display: flex;
  align-items: center;
  gap: 4px;
  font-weight: 500;
`;

const AgentsSection = styled.div`
  margin-bottom: 40px;
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
`;

const SectionTitle = styled.h2`
  font-size: 24px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;

const ViewToggle = styled.div`
  display: flex;
  gap: 8px;
`;

const ToggleButton = styled(motion.button) <{ $active: boolean }>`
  background: ${props => props.$active ? props.theme.colors.primary : props.theme.colors.surface};
  color: ${props => props.$active ? 'white' : props.theme.colors.text};
  border: 1px solid ${props => props.$active ? props.theme.colors.primary : props.theme.colors.border};
  padding: 8px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.$active ? props.theme.colors.primaryDark : props.theme.colors.background};
    border-color: ${props => props.theme.colors.primary};
  }
`;

const AgentsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
`;

const AgentCard = styled(motion.div) <{ $status: string }>`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  box-shadow: ${props => props.theme.shadows.sm};
  border: 1px solid ${props => props.theme.colors.border};
  border-left: 4px solid ${props =>
    props.$status === 'active' ? props.theme.colors.success :
      props.$status === 'error' ? props.theme.colors.errorRed :
        props.$status === 'maintenance' ? props.theme.colors.warning :
          props.theme.colors.border
  };
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${props => props.theme.shadows.md};
  }
`;

const AgentHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
`;

const AgentInfo = styled.div`
  flex: 1;
`;

const AgentName = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;

const AgentType = styled.p`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
`;

const StatusBadge = styled.div<{ $status: string }>`
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  background: ${props =>
    props.$status === 'active' ? props.theme.colors.success + '20' :
      props.$status === 'error' ? props.theme.colors.errorRed + '20' :
        props.$status === 'maintenance' ? props.theme.colors.warning + '20' :
          props.theme.colors.border + '40'
  };
  color: ${props =>
    props.$status === 'active' ? props.theme.colors.success :
      props.$status === 'error' ? props.theme.colors.errorRed :
        props.$status === 'maintenance' ? props.theme.colors.warning :
          props.theme.colors.textSecondary
  };
  display: flex;
  align-items: center;
  gap: 6px;
`;

const AgentMetrics = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
`;

const MetricItem = styled.div`
  display: flex;
  flex-direction: column;
`;

const MetricLabel = styled.span`
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const MetricValue = styled.span`
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;

const PerformanceBar = styled.div`
  width: 100%;
  height: 8px;
  background: ${props => props.theme.colors.border};
  border-radius: 4px;
  margin-top: 16px;
  overflow: hidden;
`;

const PerformanceFill = styled(motion.div) <{ $value: number; $color: string }>`
  height: 100%;
  background: ${props => props.$color};
  border-radius: 4px;
`;

const HeatmapSection = styled.div`
  margin-bottom: 40px;
`;

const AIAgentsDashboard: React.FC = () => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const navigate = useNavigate();
  const toast = useToastContext();
  const { aggregatedResults } = useMonitoring();

  // Helper function to get specialization
  const getSpecialization = (type: string): string => {
    const specializations: Record<string, string> = {
      'ML_PREDICTOR': 'Risk Assessment',
      'CLAIM_PROCESSOR': 'Claims Processing',
      'APPEAL_ANALYZER': 'Appeal Analysis',
      'FRAUD_DETECTOR': 'Fraud Detection',
      'RULE_ENGINE': 'Business Rules',
      'COMPLIANCE': 'Compliance Monitoring',
      'FINANCIAL': 'Financial Analysis',
      'AUTH_ENGINE': 'Authorization Processing',
      'CODING_VALIDATOR': 'Coding Validation',
      'PAYER_RULES': 'Payer Rules Management',
      'CLINICAL_DOC': 'Clinical Documentation'
    };
    return specializations[type] || 'General Processing';
  };

  // Subscribe to AI agents data
  useEffect(() => {
    setIsLoading(true);
    
    // Get initial data
    const initialData = kokaviyahsGuardDataService.getAIAgentsData();
    if (initialData.length > 0) {
      const transformedAgents = initialData.map((agent: any) => ({
        id: agent.id,
        name: agent.name,
        type: agent.type,
        status: agent.status,
        performance: Math.floor(agent.successRate), // Use success rate as performance
        accuracy: agent.successRate,
        tasksCompleted: agent.totalRuns,
        avgResponseTime: agent.avgRunTime,
        lastActive: agent.lastRunAt,
        specialization: getSpecialization(agent.type),
        description: agent.description || '',
        isActive: agent.status !== 'MAINTENANCE',
        totalRuns: agent.totalRuns,
        successRate: agent.successRate,
        avgRunTime: agent.avgRunTime,
        lastRunAt: agent.lastRunAt
      }));
      setAgents(transformedAgents);
      setIsLoading(false);
    }

    // Subscribe to updates
    const unsubscribe = kokaviyahsGuardDataService.subscribeToAIAgentsData((data) => {
      const transformedAgents = data.map((agent: any) => ({
        id: agent.id,
        name: agent.name,
        type: agent.type,
        status: agent.status,
        performance: Math.floor(agent.successRate),
        accuracy: agent.successRate,
        tasksCompleted: agent.totalRuns,
        avgResponseTime: agent.avgRunTime,
        lastActive: agent.lastRunAt,
        specialization: getSpecialization(agent.type),
        description: agent.description || '',
        isActive: agent.status !== 'MAINTENANCE',
        totalRuns: agent.totalRuns,
        successRate: agent.successRate,
        avgRunTime: agent.avgRunTime,
        lastRunAt: agent.lastRunAt
      }));
      setAgents(transformedAgents);
      setIsLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const handleRefresh = async () => {
    toast.info('Refreshing agents...', 'Fetching latest status');
    // Data will auto-refresh via subscription
    toast.success('Agents refreshed', 'All agent statuses updated');
  };

  const handleExecuteAgent = async (agent: Agent) => {
    if (agent.status === 'RUNNING') {
      toast.warning('Agent busy', `${agent.name} is already running`);
      return;
    }

    if (agent.status === 'MAINTENANCE') {
      toast.error('Agent unavailable', `${agent.name} is under maintenance`);
      return;
    }

    toast.info(`Starting ${agent.name}...`, 'Initializing agent execution');

    try {
      // In real implementation, this would call the execute endpoint
      await api.post(`/agents/${agent.id}/execute`, {
        input: { source: 'dashboard' },
        priority: 'normal'
      });

      toast.success('Agent started', `${agent.name} is now processing`);
      // Data will auto-refresh via subscription
    } catch (error) {
      toast.error('Execution failed', 'Unable to start agent');
    }
  };

  const handleAgentClick = (agent: Agent) => {
    setSelectedAgent(agent);
    toast.info(`Opening ${agent.name}`, 'Loading agent details...');
    navigate(`/ai-agents/${agent.id}`);
  };

  const handleHeatmapClick = (data: any) => {
    toast.info('Analyzing activity', `Agent activity at ${data.hour}:00`);
    navigate(`/analytics?view=agents&time=${data.hour}`);
  };

  const stats = React.useMemo(() => {
    const activeAgents = agents.filter(a => a.status === 'RUNNING').length;
    const avgPerformance = agents.length > 0
      ? Math.round(agents.reduce((acc, a) => acc + a.performance, 0) / agents.length)
      : 0;
    const totalTasks = agents.reduce((acc, a) => acc + a.tasksCompleted, 0);
    const avgResponseTime = agents.length > 0
      ? (agents.reduce((acc, a) => acc + a.avgResponseTime, 0) / agents.length).toFixed(1)
      : '0.0';

    return [
      {
        title: 'Active Agents',
        value: activeAgents,
        total: agents.length,
        icon: <FiCpu />,
        color: '#0066CC',
        change: '+2 from last hour',
        positive: true,
        onClick: () => {
          toast.info('Filtering active agents', 'Showing running agents only');
          // In real app, apply filter
        }
      },
      {
        title: 'Avg Performance',
        value: avgPerformance + '%',
        icon: <FiActivity />,
        color: '#10B981',
        change: '+3.2% improvement',
        positive: true,
        onClick: () => navigate('/analytics?view=agent-performance')
      },
      {
        title: 'Tasks Completed',
        value: totalTasks.toLocaleString(),
        icon: <FiCheckCircle />,
        color: '#8B5CF6',
        change: '+127 this hour',
        positive: true,
        onClick: () => navigate('/analytics?view=agent-tasks')
      },
      {
        title: 'Avg Response Time',
        value: avgResponseTime + 's',
        icon: <FiClock />,
        color: '#F59E0B',
        change: '-0.3s faster',
        positive: true,
        onClick: () => navigate('/analytics?view=response-times')
      }
    ];
  }, [agents, navigate, toast]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'RUNNING':
        return <FiCheckCircle size={12} />;
      case 'ERROR':
        return <FiAlertCircle size={12} />;
      case 'MAINTENANCE':
        return <FiRefreshCw size={12} />;
      default:
        return <FiClock size={12} />;
    }
  };

  const getPerformanceColor = (value: number) => {
    if (value >= 90) return '#10B981';
    if (value >= 70) return '#F59E0B';
    return '#EF4444';
  };

  return (
    <PageTransition>
      <DashboardContainer>
        <Header>
          <Title>Autonomous Agent Command Center</Title>
          <Subtitle>Real-Time AI Agent Performance & Orchestration Hub</Subtitle>
        </Header>

        <StatsGrid>
          {stats.map((stat, index) => (
            <StatCard
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -4, cursor: 'pointer' }}
              onClick={stat.onClick}
            >
              <StatHeader>
                <StatTitle>{stat.title}</StatTitle>
                <StatIcon $color={stat.color}>
                  {stat.icon}
                </StatIcon>
              </StatHeader>
              <StatValue>
                {isLoading ? '...' : stat.value}
                {stat.total && !isLoading && (
                  <span style={{ fontSize: '18px', color: '#6B7280', fontWeight: 400 }}>
                    {' '}/ {stat.total}
                  </span>
                )}
              </StatValue>
              <StatChange $positive={stat.positive}>
                <FiTrendingUp style={{ transform: stat.positive ? 'none' : 'rotate(180deg)' }} />
                {stat.change}
              </StatChange>
            </StatCard>
          ))}
        </StatsGrid>

        <HeatmapSection>
          <SectionHeader>
            <SectionTitle>Agent Activity Heatmap</SectionTitle>
          </SectionHeader>
          <AnalyticsHeatmap
            title="Agent Performance by Hour"
            metric="volume"
            onCellClick={handleHeatmapClick}
          />
        </HeatmapSection>

        <AgentsSection>
          <SectionHeader>
            <SectionTitle>AI Agents Status</SectionTitle>
            <ViewToggle>
              <motion.button
                onClick={handleRefresh}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  marginRight: '8px',
                  background: '#f3f4f6',
                  color: '#374151',
                  border: '1px solid #e5e7eb',
                  padding: '8px 20px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <FiRefreshCw />
                Refresh
              </motion.button>
              <ToggleButton
                $active={viewMode === 'grid'}
                onClick={() => setViewMode('grid')}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Grid View
              </ToggleButton>
              <ToggleButton
                $active={viewMode === 'list'}
                onClick={() => setViewMode('list')}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                List View
              </ToggleButton>
            </ViewToggle>
          </SectionHeader>

          <AgentsGrid>
            {isLoading ? (
              <>
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </>
            ) : agents.length === 0 ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: '#666' }}>
                No agents configured yet.
              </div>
            ) : (
              agents.map((agent, index) => (
                <AgentCard
                  key={agent.id}
                  $status={agent.status.toLowerCase()}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleAgentClick(agent)}
                >
                  <AgentHeader>
                    <AgentInfo>
                      <AgentName>{agent.name}</AgentName>
                      <AgentType>{agent.type} • {agent.specialization}</AgentType>
                    </AgentInfo>
                    <StatusBadge $status={agent.status.toLowerCase()}>
                      {getStatusIcon(agent.status)}
                      {agent.status.toLowerCase()}
                    </StatusBadge>
                  </AgentHeader>

                  <AgentMetrics>
                    <MetricItem>
                      <MetricLabel>Performance</MetricLabel>
                      <MetricValue>{agent.performance}%</MetricValue>
                    </MetricItem>
                    <MetricItem>
                      <MetricLabel>Accuracy</MetricLabel>
                      <MetricValue>{agent.accuracy}%</MetricValue>
                    </MetricItem>
                    <MetricItem>
                      <MetricLabel>Tasks</MetricLabel>
                      <MetricValue>{agent.tasksCompleted}</MetricValue>
                    </MetricItem>
                    <MetricItem>
                      <MetricLabel>Avg Time</MetricLabel>
                      <MetricValue>{agent.avgResponseTime.toFixed(1)}s</MetricValue>
                    </MetricItem>
                  </AgentMetrics>

                  <PerformanceBar>
                    <PerformanceFill
                      $value={agent.performance}
                      $color={getPerformanceColor(agent.performance)}
                      initial={{ width: 0 }}
                      animate={{ width: `${agent.performance}%` }}
                      transition={{ duration: 0.5, delay: index * 0.05 + 0.3 }}
                    />
                  </PerformanceBar>

                  <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
                    <motion.button
                      style={{
                        flex: 1,
                        padding: '8px',
                        borderRadius: '6px',
                        border: '1px solid #e5e7eb',
                        background: agent.status === 'RUNNING' ? '#fbbf24' : '#10b981',
                        color: 'white',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                        fontSize: '14px',
                        fontWeight: '500'
                      }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleExecuteAgent(agent);
                      }}
                    >
                      {agent.status === 'RUNNING' ? <FiPause /> : <FiPlay />}
                      {agent.status === 'RUNNING' ? 'Running' : 'Execute'}
                    </motion.button>
                    <motion.button
                      style={{
                        padding: '8px',
                        borderRadius: '6px',
                        border: '1px solid #e5e7eb',
                        background: 'white',
                        color: '#6b7280',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        toast.info('Opening settings', `Configuring ${agent.name}`);
                      }}
                    >
                      <FiSettings />
                    </motion.button>
                  </div>
                </AgentCard>
              ))
            )}
          </AgentsGrid>
        </AgentsSection>
      </DashboardContainer>
    </PageTransition>
  );
};

export default AIAgentsDashboard;