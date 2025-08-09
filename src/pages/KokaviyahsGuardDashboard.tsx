import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import {
  FiShield,
  FiActivity,
  FiCpu,
  FiDatabase,
  FiZap,
  FiAlertCircle,
  FiCheckCircle,
  FiTrendingUp,
  FiTrendingDown,
  FiRefreshCw,
  FiSettings,
  FiEye,
  FiAlertTriangle,
  FiInfo,
  FiClock,
  FiBarChart2
} from 'react-icons/fi';
import { PageLayout } from '../components/PageTransition';
import { useToastContext } from '../contexts/ToastContext';
import { useNavigate } from 'react-router-dom';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title as ChartJSTitle,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  ChartJSTitle,
  Tooltip,
  Legend,
  Filler
);

interface Agent {
  id: string;
  name: string;
  category: string;
  status: 'active' | 'inactive' | 'error' | 'maintenance';
  health: number;
  performance: {
    cpu: number;
    memory: number;
    responseTime: number;
    throughput: number;
  };
  metrics: {
    processed: number;
    successful: number;
    failed: number;
    pending: number;
  };
  lastUpdate: string;
}

const Container = styled.div`
  max-width: 1600px;
  margin: 0 auto;
  padding: 32px;
`;

const Header = styled.div`
  margin-bottom: 32px;
`;

const Title = styled.h1`
  font-size: 32px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Subtitle = styled.p`
  font-size: 16px;
  color: ${props => props.theme.colors.textSecondary};
`;

const ControlBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  gap: 16px;
`;

const FilterGroup = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const Select = styled.select`
  padding: 8px 16px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  background: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  font-size: 14px;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const Button = styled.button<{ $variant?: 'primary' | 'secondary' }>`
  padding: 10px 20px;
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
  border: none;

  ${props => props.$variant === 'primary' ? `
    background: ${props.theme.colors.primary};
    color: white;
    &:hover {
      background: ${props.theme.colors.primaryDark};
      transform: translateY(-1px);
    }
  ` : `
    background: ${props.theme.colors.surface};
    color: ${props.theme.colors.text};
    border: 1px solid ${props.theme.colors.border};
    &:hover {
      background: ${props.theme.colors.background};
    }
  `}
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
`;

const StatCard = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 20px;
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${props => props.theme.shadows.md};
  }
`;

const StatHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
`;

const StatTitle = styled.h3`
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const StatIcon = styled.div<{ $color?: string }>`
  width: 36px;
  height: 36px;
  background: ${props => props.$color ? props.$color + '20' : props.theme.colors.primary + '20'};
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.$color || props.theme.colors.primary};
  font-size: 18px;
`;

const StatValue = styled.div`
  font-size: 28px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;

const StatChange = styled.div<{ $positive?: boolean }>`
  font-size: 13px;
  color: ${props => props.$positive ? props.theme.colors.success : props.theme.colors.errorRed};
  display: flex;
  align-items: center;
  gap: 4px;
`;

const MainGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
  margin-bottom: 32px;

  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
  }
`;

const AgentGrid = styled.div`
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 24px;
`;

const AgentGridHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
`;

const AgentGridTitle = styled.h2`
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;

const AgentTable = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const TableHeader = styled.thead`
  border-bottom: 2px solid ${props => props.theme.colors.border};
`;

const TableRow = styled.tr`
  border-bottom: 1px solid ${props => props.theme.colors.border}20;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.background}50;
  }
`;

const TableHead = styled.th`
  padding: 12px;
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const TableCell = styled.td`
  padding: 12px;
  font-size: 14px;
  color: ${props => props.theme.colors.text};
`;

const AgentName = styled.div`
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 2px;
`;

const AgentCategory = styled.div`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
`;

const StatusBadge = styled.span<{ $status: string }>`
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  ${props => {
    switch (props.$status) {
      case 'active':
        return `
          background: ${props.theme.colors.success}20;
          color: ${props.theme.colors.success};
        `;
      case 'error':
        return `
          background: ${props.theme.colors.errorRed}20;
          color: ${props.theme.colors.errorRed};
        `;
      case 'maintenance':
        return `
          background: ${props.theme.colors.warning}20;
          color: ${props.theme.colors.warning};
        `;
      default:
        return `
          background: ${props.theme.colors.textSecondary}20;
          color: ${props.theme.colors.textSecondary};
        `;
    }
  }}
`;

const HealthBar = styled.div`
  width: 100px;
  height: 8px;
  background: ${props => props.theme.colors.border};
  border-radius: 4px;
  overflow: hidden;
`;

const HealthFill = styled.div<{ $percentage: number }>`
  height: 100%;
  width: ${props => props.$percentage}%;
  background: ${props => 
    props.$percentage >= 80 ? props.theme.colors.success :
    props.$percentage >= 50 ? props.theme.colors.warning :
    props.theme.colors.errorRed
  };
  transition: width 0.3s ease;
`;

const MetricValue = styled.div`
  font-size: 14px;
  font-weight: 500;
`;

const SidePanel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const ChartCard = styled.div`
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 20px;
`;

const ChartTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 16px;
`;

const AlertsCard = styled.div`
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 20px;
`;

const AlertItem = styled.div<{ $severity: 'critical' | 'warning' | 'info' }>`
  display: flex;
  align-items: start;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid ${props => props.theme.colors.border}20;

  &:last-child {
    border-bottom: none;
  }
`;

const AlertIcon = styled.div<{ $severity: 'critical' | 'warning' | 'info' }>`
  width: 32px;
  height: 32px;
  background: ${props => 
    props.$severity === 'critical' ? props.theme.colors.errorRed + '20' :
    props.$severity === 'warning' ? props.theme.colors.warning + '20' :
    props.theme.colors.primary + '20'
  };
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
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
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.theme.colors.text};
  margin-bottom: 2px;
`;

const AlertTime = styled.div`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
`;

const ActionButton = styled.button`
  background: none;
  border: none;
  padding: 6px;
  cursor: pointer;
  color: ${props => props.theme.colors.textSecondary};
  border-radius: ${props => props.theme.borderRadius.sm};
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.primary};
  }
`;

export const KokaviyahsGuardDashboard: React.FC = () => {
  const toast = useToastContext();
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Mock data - in real app, this would come from API
  const [agents, setAgents] = useState<Agent[]>([
    {
      id: '1',
      name: 'Clinical Validation Engine',
      category: 'clinical',
      status: 'active',
      health: 95,
      performance: { cpu: 45, memory: 62, responseTime: 125, throughput: 1250 },
      metrics: { processed: 15234, successful: 14876, failed: 358, pending: 124 },
      lastUpdate: '2 min ago'
    },
    {
      id: '2',
      name: 'Fraud Detection Unit',
      category: 'compliance',
      status: 'active',
      health: 88,
      performance: { cpu: 72, memory: 85, responseTime: 245, throughput: 980 },
      metrics: { processed: 8923, successful: 8654, failed: 269, pending: 45 },
      lastUpdate: '1 min ago'
    },
    {
      id: '3',
      name: 'Appeal Optimization System',
      category: 'appeals',
      status: 'maintenance',
      health: 65,
      performance: { cpu: 30, memory: 45, responseTime: 0, throughput: 0 },
      metrics: { processed: 3456, successful: 3298, failed: 158, pending: 0 },
      lastUpdate: '15 min ago'
    },
    {
      id: '4',
      name: 'Data Integrity Monitor',
      category: 'dataintegrity',
      status: 'active',
      health: 92,
      performance: { cpu: 55, memory: 68, responseTime: 180, throughput: 2100 },
      metrics: { processed: 28456, successful: 28234, failed: 222, pending: 89 },
      lastUpdate: '30 sec ago'
    },
    {
      id: '5',
      name: 'Authentication Guardian',
      category: 'authentication',
      status: 'error',
      health: 25,
      performance: { cpu: 95, memory: 92, responseTime: 850, throughput: 120 },
      metrics: { processed: 1234, successful: 1089, failed: 145, pending: 234 },
      lastUpdate: '5 min ago'
    }
  ]);

  const [alerts] = useState([
    {
      id: '1',
      severity: 'critical' as const,
      title: 'Authentication Guardian - High Error Rate',
      time: '5 minutes ago'
    },
    {
      id: '2',
      severity: 'warning' as const,
      title: 'Fraud Detection Unit - Memory Usage Above 80%',
      time: '12 minutes ago'
    },
    {
      id: '3',
      severity: 'info' as const,
      title: 'Appeal Optimization System - Scheduled Maintenance',
      time: '1 hour ago'
    }
  ]);

  const stats = {
    totalAgents: agents.length,
    activeAgents: agents.filter(a => a.status === 'active').length,
    systemHealth: Math.round(agents.reduce((acc, a) => acc + a.health, 0) / agents.length),
    totalProcessed: agents.reduce((acc, a) => acc + a.metrics.processed, 0)
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success('Dashboard Refreshed', 'All agent data has been updated');
    }, 1500);
  };

  const handleAgentClick = (agent: Agent) => {
    navigate('/admin', { state: { openTab: 'agents', selectedAgent: agent.id } });
  };

  // Chart data
  const performanceChartData = {
    labels: ['10:00', '10:10', '10:20', '10:30', '10:40', '10:50'],
    datasets: [
      {
        label: 'System Health %',
        data: [92, 94, 91, 93, 95, stats.systemHealth],
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  };

  const categoryDistributionData = {
    labels: ['Clinical', 'Compliance', 'Appeals', 'Data Integrity', 'Authentication'],
    datasets: [
      {
        data: [3, 2, 2, 3, 2],
        backgroundColor: [
          '#0066CC',
          '#10B981',
          '#F59E0B',
          '#8B5CF6',
          '#EF4444'
        ]
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    }
  };

  const filteredAgents = selectedCategory === 'all' 
    ? agents 
    : agents.filter(agent => agent.category === selectedCategory);

  return (
    <PageLayout
      title="KokaviYAH's Guard Monitoring"
      description="Real-time monitoring and management of all AI agents"
    >
      <Container>
        <Header>
          <Title>
            <FiShield />
            KokaviYAH's Guard Command Center
          </Title>
          <Subtitle>Monitor and manage all AI agents across the ClaimIQ platform</Subtitle>
        </Header>

        <ControlBar>
          <FilterGroup>
            <Select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              <option value="clinical">Clinical</option>
              <option value="compliance">Compliance</option>
              <option value="appeals">Appeals</option>
              <option value="dataintegrity">Data Integrity</option>
              <option value="authentication">Authentication</option>
            </Select>
          </FilterGroup>
          <FilterGroup>
            <Button onClick={handleRefresh} disabled={isRefreshing}>
              <FiRefreshCw className={isRefreshing ? 'spin' : ''} />
              Refresh
            </Button>
            <Button $variant="primary" onClick={() => navigate('/admin')}>
              <FiSettings />
              Configure Agents
            </Button>
          </FilterGroup>
        </ControlBar>

        <StatsGrid>
          <StatCard
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <StatHeader>
              <StatTitle>Total Agents</StatTitle>
              <StatIcon>
                <FiCpu />
              </StatIcon>
            </StatHeader>
            <StatValue>{stats.totalAgents}</StatValue>
            <StatChange $positive={true}>
              <FiCheckCircle />
              {stats.activeAgents} Active
            </StatChange>
          </StatCard>

          <StatCard
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <StatHeader>
              <StatTitle>System Health</StatTitle>
              <StatIcon $color="#10B981">
                <FiActivity />
              </StatIcon>
            </StatHeader>
            <StatValue>{stats.systemHealth}%</StatValue>
            <StatChange $positive={stats.systemHealth >= 80}>
              {stats.systemHealth >= 80 ? <FiTrendingUp /> : <FiTrendingDown />}
              {stats.systemHealth >= 80 ? 'Healthy' : 'Needs Attention'}
            </StatChange>
          </StatCard>

          <StatCard
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <StatHeader>
              <StatTitle>Total Processed</StatTitle>
              <StatIcon $color="#8B5CF6">
                <FiDatabase />
              </StatIcon>
            </StatHeader>
            <StatValue>{(stats.totalProcessed / 1000).toFixed(1)}K</StatValue>
            <StatChange $positive={true}>
              <FiTrendingUp />
              +12% from yesterday
            </StatChange>
          </StatCard>

          <StatCard
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <StatHeader>
              <StatTitle>Active Alerts</StatTitle>
              <StatIcon $color="#EF4444">
                <FiAlertCircle />
              </StatIcon>
            </StatHeader>
            <StatValue>{alerts.length}</StatValue>
            <StatChange $positive={false}>
              <FiAlertTriangle />
              1 Critical
            </StatChange>
          </StatCard>
        </StatsGrid>

        <MainGrid>
          <AgentGrid>
            <AgentGridHeader>
              <AgentGridTitle>Agent Performance Matrix</AgentGridTitle>
              <Button onClick={() => navigate('/admin')}>
                View All
              </Button>
            </AgentGridHeader>
            <AgentTable>
              <TableHeader>
                <tr>
                  <TableHead>Agent</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Health</TableHead>
                  <TableHead>CPU</TableHead>
                  <TableHead>Memory</TableHead>
                  <TableHead>Processed</TableHead>
                  <TableHead>Actions</TableHead>
                </tr>
              </TableHeader>
              <tbody>
                {filteredAgents.map(agent => (
                  <TableRow key={agent.id} onClick={() => handleAgentClick(agent)}>
                    <TableCell>
                      <AgentName>{agent.name}</AgentName>
                      <AgentCategory>{agent.category}</AgentCategory>
                    </TableCell>
                    <TableCell>
                      <StatusBadge $status={agent.status}>
                        {agent.status}
                      </StatusBadge>
                    </TableCell>
                    <TableCell>
                      <HealthBar>
                        <HealthFill $percentage={agent.health} />
                      </HealthBar>
                    </TableCell>
                    <TableCell>
                      <MetricValue>{agent.performance.cpu}%</MetricValue>
                    </TableCell>
                    <TableCell>
                      <MetricValue>{agent.performance.memory}%</MetricValue>
                    </TableCell>
                    <TableCell>
                      <MetricValue>{agent.metrics.processed.toLocaleString()}</MetricValue>
                    </TableCell>
                    <TableCell>
                      <ActionButton onClick={(e) => {
                        e.stopPropagation();
                        navigate('/admin');
                      }}>
                        <FiSettings />
                      </ActionButton>
                    </TableCell>
                  </TableRow>
                ))}
              </tbody>
            </AgentTable>
          </AgentGrid>

          <SidePanel>
            <ChartCard>
              <ChartTitle>System Health Trend</ChartTitle>
              <div style={{ height: '200px' }}>
                <Line data={performanceChartData} options={chartOptions} />
              </div>
            </ChartCard>

            <ChartCard>
              <ChartTitle>Agent Distribution</ChartTitle>
              <div style={{ height: '200px' }}>
                <Doughnut data={categoryDistributionData} options={chartOptions} />
              </div>
            </ChartCard>

            <AlertsCard>
              <ChartTitle>Recent Alerts</ChartTitle>
              {alerts.map(alert => (
                <AlertItem key={alert.id} $severity={alert.severity}>
                  <AlertIcon $severity={alert.severity}>
                    {alert.severity === 'critical' ? <FiAlertCircle /> :
                     alert.severity === 'warning' ? <FiAlertTriangle /> :
                     <FiInfo />}
                  </AlertIcon>
                  <AlertContent>
                    <AlertTitle>{alert.title}</AlertTitle>
                    <AlertTime>
                      <FiClock style={{ marginRight: '4px', fontSize: '12px' }} />
                      {alert.time}
                    </AlertTime>
                  </AlertContent>
                </AlertItem>
              ))}
            </AlertsCard>
          </SidePanel>
        </MainGrid>
      </Container>
    </PageLayout>
  );
};

export default KokaviyahsGuardDashboard;