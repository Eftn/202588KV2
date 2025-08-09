import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  Cpu,
  MemoryStick,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  TrendingUp,
  TrendingDown,
  Zap,
  BarChart3,
  Settings,
  Play,
  Pause,
  RefreshCw,
  Filter,
  Download,
  Maximize2,
  Minimize2,
  Terminal,
  Database,
  Network,
  Shield,
  Eye,
  EyeOff,
  ChevronRight,
  ChevronDown
} from 'lucide-react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title as ChartTitle,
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
  ChartTitle,
  Tooltip,
  Legend,
  Filler
);

// Types
interface AgentMetrics {
  cpu: number;
  memory: number;
  throughput: number;
  latency: number;
  errorRate: number;
  successRate: number;
}

interface AgentTask {
  id: string;
  name: string;
  startTime: Date;
  endTime?: Date;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  result?: any;
  error?: string;
}

interface Agent {
  id: string;
  name: string;
  type: 'claim-processor' | 'appeal-analyzer' | 'fraud-detector' | 'rule-engine' | 'ml-predictor';
  status: 'idle' | 'active' | 'paused' | 'error' | 'offline';
  description: string;
  version: string;
  uptime: number;
  metrics: AgentMetrics;
  tasks: AgentTask[];
  logs: Array<{
    timestamp: Date;
    level: 'info' | 'warning' | 'error' | 'debug';
    message: string;
  }>;
  config: Record<string, any>;
}

// Styled components
const Container = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const Title = styled.h2`
  font-size: 24px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Controls = styled.div`
  display: flex;
  gap: 12px;
`;

const Button = styled.button<{ $variant?: 'primary' | 'secondary' | 'danger' }>`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  ${({ theme, $variant = 'secondary' }) => {
    switch ($variant) {
      case 'primary':
        return `
          background: ${theme.colors.primary};
          color: white;
          border: none;
          
          &:hover {
            background: ${theme.colors.primaryDark};
            transform: translateY(-1px);
          }
        `;
      case 'danger':
        return `
          background: ${theme.colors.error};
          color: white;
          border: none;
          
          &:hover {
            background: ${theme.colors.error}dd;
            transform: translateY(-1px);
          }
        `;
      default:
        return `
          background: ${theme.colors.backgroundLight};
          color: ${theme.colors.text};
          border: 1px solid ${theme.colors.border};
          
          &:hover {
            background: ${theme.colors.border};
          }
        `;
    }
  }}
`;

const AgentGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 20px;
`;

const AgentCard = styled(motion.div)<{ $status: string }>`
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 12px;
  padding: 20px;
  border: 2px solid ${({ theme, $status }) => {
    switch ($status) {
      case 'active': return theme.colors.success;
      case 'error': return theme.colors.error;
      case 'paused': return theme.colors.warning;
      case 'offline': return theme.colors.textSecondary;
      default: return theme.colors.border;
    }
  }};
  position: relative;
  overflow: hidden;
`;

const AgentHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
`;

const AgentInfo = styled.div`
  flex: 1;
`;

const AgentName = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const AgentType = styled.span`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
  background: ${({ theme }) => theme.colors.surface};
  padding: 2px 8px;
  border-radius: 4px;
`;

const AgentDescription = styled.p`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0;
`;

const StatusBadge = styled.div<{ $status: string }>`
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 6px;
  
  ${({ theme, $status }) => {
    switch ($status) {
      case 'active':
        return `
          background: ${theme.colors.success}20;
          color: ${theme.colors.success};
        `;
      case 'error':
        return `
          background: ${theme.colors.error}20;
          color: ${theme.colors.error};
        `;
      case 'paused':
        return `
          background: ${theme.colors.warning}20;
          color: ${theme.colors.warning};
        `;
      case 'offline':
        return `
          background: ${theme.colors.textSecondary}20;
          color: ${theme.colors.textSecondary};
        `;
      default:
        return `
          background: ${theme.colors.backgroundLight};
          color: ${theme.colors.text};
        `;
    }
  }}
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 16px;
`;

const MetricCard = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  padding: 12px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const MetricLabel = styled.div`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  gap: 4px;
`;

const MetricValue = styled.div`
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  align-items: baseline;
  gap: 4px;
`;

const MetricUnit = styled.span`
  font-size: 12px;
  font-weight: 400;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const MetricTrend = styled.span<{ $trend: 'up' | 'down' | 'stable' }>`
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: auto;
  
  ${({ theme, $trend }) => {
    switch ($trend) {
      case 'up':
        return `color: ${theme.colors.success};`;
      case 'down':
        return `color: ${theme.colors.error};`;
      default:
        return `color: ${theme.colors.textSecondary};`;
    }
  }}
`;

const ChartContainer = styled.div`
  height: 150px;
  margin-bottom: 16px;
`;

const TaskList = styled.div`
  max-height: 200px;
  overflow-y: auto;
  margin-bottom: 16px;
`;

const TaskItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 6px;
  margin-bottom: 8px;
  font-size: 13px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const TaskStatus = styled.div<{ $status: string }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
  
  ${({ theme, $status }) => {
    switch ($status) {
      case 'completed':
        return `background: ${theme.colors.success};`;
      case 'running':
        return `background: ${theme.colors.info};`;
      case 'failed':
        return `background: ${theme.colors.error};`;
      default:
        return `background: ${theme.colors.textSecondary};`;
    }
  }}
`;

const TaskName = styled.div`
  flex: 1;
  color: ${({ theme }) => theme.colors.text};
`;

const TaskTime = styled.div`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const LogViewer = styled.div`
  background: #1e1e1e;
  border-radius: 8px;
  padding: 12px;
  font-family: 'Monaco', 'Consolas', monospace;
  font-size: 11px;
  max-height: 150px;
  overflow-y: auto;
  margin-bottom: 16px;
`;

const LogEntry = styled.div<{ $level: string }>`
  margin-bottom: 4px;
  color: ${({ $level }) => {
    switch ($level) {
      case 'error': return '#ff6b6b';
      case 'warning': return '#ffd93d';
      case 'info': return '#4ecdc4';
      default: return '#95a5a6';
    }
  }};
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const AgentActions = styled.div`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
`;

const IconButton = styled.button`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  padding: 6px;
  cursor: pointer;
  color: ${({ theme }) => theme.colors.text};
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.border};
    transform: translateY(-1px);
  }
`;

const ExpandButton = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  
  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;

// Mock data generator
const generateMockAgents = (): Agent[] => {
  const agentTypes: Agent['type'][] = ['claim-processor', 'appeal-analyzer', 'fraud-detector', 'rule-engine', 'ml-predictor'];
  const statuses: Agent['status'][] = ['idle', 'active', 'paused', 'error', 'offline'];
  
  return Array.from({ length: 5 }, (_, i) => ({
    id: `agent_${i + 1}`,
    name: `Agent ${i + 1}`,
    type: agentTypes[i],
    status: statuses[Math.floor(Math.random() * statuses.length)],
    description: `Specialized agent for ${agentTypes[i].replace('-', ' ')} operations`,
    version: `1.${Math.floor(Math.random() * 5)}.${Math.floor(Math.random() * 10)}`,
    uptime: Math.floor(Math.random() * 86400),
    metrics: {
      cpu: Math.random() * 100,
      memory: Math.random() * 100,
      throughput: Math.floor(Math.random() * 1000),
      latency: Math.floor(Math.random() * 100),
      errorRate: Math.random() * 5,
      successRate: 95 + Math.random() * 5
    },
    tasks: Array.from({ length: 5 }, (_, j) => ({
      id: `task_${i}_${j}`,
      name: `Process batch ${j + 1}`,
      startTime: new Date(Date.now() - Math.random() * 3600000),
      endTime: Math.random() > 0.3 ? new Date() : undefined,
      status: ['pending', 'running', 'completed', 'failed'][Math.floor(Math.random() * 4)] as AgentTask['status'],
      progress: Math.random() * 100
    })),
    logs: Array.from({ length: 10 }, (_, k) => ({
      timestamp: new Date(Date.now() - Math.random() * 3600000),
      level: ['info', 'warning', 'error', 'debug'][Math.floor(Math.random() * 4)] as any,
      message: `Sample log message ${k + 1}`
    })),
    config: {
      maxConcurrency: 10,
      timeout: 30000,
      retryAttempts: 3
    }
  }));
};

// Helper functions
const formatUptime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
};

const getStatusIcon = (status: Agent['status']) => {
  switch (status) {
    case 'active': return <Activity size={14} />;
    case 'error': return <AlertCircle size={14} />;
    case 'paused': return <Pause size={14} />;
    case 'offline': return <XCircle size={14} />;
    default: return <Clock size={14} />;
  }
};

const getAgentIcon = (type: Agent['type']) => {
  switch (type) {
    case 'claim-processor': return <Database size={16} />;
    case 'appeal-analyzer': return <BarChart3 size={16} />;
    case 'fraud-detector': return <Shield size={16} />;
    case 'rule-engine': return <Settings size={16} />;
    case 'ml-predictor': return <Cpu size={16} />;
    default: return <Zap size={16} />;
  }
};

export const EnhancedAgentMonitor: React.FC = () => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [expandedAgents, setExpandedAgents] = useState<Set<string>>(new Set());
  const [showLogs, setShowLogs] = useState<Set<string>>(new Set());
  const [autoRefresh, setAutoRefresh] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout>();
  
  // Initialize agents
  useEffect(() => {
    setAgents(generateMockAgents());
  }, []);
  
  // Auto-refresh metrics
  useEffect(() => {
    if (autoRefresh) {
      intervalRef.current = setInterval(() => {
        setAgents(prev => prev.map(agent => ({
          ...agent,
          metrics: {
            cpu: Math.max(0, Math.min(100, agent.metrics.cpu + (Math.random() - 0.5) * 20)),
            memory: Math.max(0, Math.min(100, agent.metrics.memory + (Math.random() - 0.5) * 10)),
            throughput: Math.max(0, agent.metrics.throughput + Math.floor((Math.random() - 0.5) * 100)),
            latency: Math.max(1, agent.metrics.latency + Math.floor((Math.random() - 0.5) * 10)),
            errorRate: Math.max(0, Math.min(10, agent.metrics.errorRate + (Math.random() - 0.5) * 2)),
            successRate: Math.max(90, Math.min(100, agent.metrics.successRate + (Math.random() - 0.5) * 2))
          },
          uptime: agent.uptime + 5
        })));
      }, 5000);
    }
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [autoRefresh]);
  
  const toggleAgentExpanded = (agentId: string) => {
    setExpandedAgents(prev => {
      const newSet = new Set(prev);
      if (newSet.has(agentId)) {
        newSet.delete(agentId);
      } else {
        newSet.add(agentId);
      }
      return newSet;
    });
  };
  
  const toggleLogs = (agentId: string) => {
    setShowLogs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(agentId)) {
        newSet.delete(agentId);
      } else {
        newSet.add(agentId);
      }
      return newSet;
    });
  };
  
  const handleAgentAction = (agentId: string, action: 'start' | 'pause' | 'restart') => {
    setAgents(prev => prev.map(agent => {
      if (agent.id === agentId) {
        switch (action) {
          case 'start':
            return { ...agent, status: 'active' };
          case 'pause':
            return { ...agent, status: 'paused' };
          case 'restart':
            return { ...agent, status: 'active', uptime: 0 };
          default:
            return agent;
        }
      }
      return agent;
    }));
  };
  
  const getMetricTrend = () => Math.random() > 0.5 ? 'up' : Math.random() > 0.5 ? 'down' : 'stable';
  
  const createChartData = (agent: Agent) => ({
    labels: Array.from({ length: 10 }, (_, i) => `${i * 5}s`),
    datasets: [
      {
        label: 'CPU %',
        data: Array.from({ length: 10 }, () => Math.random() * 100),
        borderColor: '#4ecdc4',
        backgroundColor: '#4ecdc420',
        tension: 0.4,
        fill: true
      },
      {
        label: 'Memory %',
        data: Array.from({ length: 10 }, () => Math.random() * 100),
        borderColor: '#ff6b6b',
        backgroundColor: '#ff6b6b20',
        tension: 0.4,
        fill: true
      }
    ]
  });
  
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false
      }
    },
    scales: {
      x: {
        display: false
      },
      y: {
        display: false,
        min: 0,
        max: 100
      }
    }
  };
  
  return (
    <Container>
      <Header>
        <Title>
          <Activity size={24} />
          Agent Monitoring
        </Title>
        <Controls>
          <Button onClick={() => setAutoRefresh(!autoRefresh)}>
            {autoRefresh ? <Pause size={16} /> : <Play size={16} />}
            {autoRefresh ? 'Pause' : 'Resume'}
          </Button>
          <Button onClick={() => setAgents(generateMockAgents())}>
            <RefreshCw size={16} />
            Refresh
          </Button>
          <Button $variant="primary">
            <Download size={16} />
            Export
          </Button>
        </Controls>
      </Header>
      
      <AgentGrid>
        <AnimatePresence>
          {agents.map((agent) => (
            <AgentCard
              key={agent.id}
              $status={agent.status}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <AgentHeader>
                <AgentInfo>
                  <AgentName>
                    {getAgentIcon(agent.type)}
                    {agent.name}
                    <AgentType>{agent.type}</AgentType>
                  </AgentName>
                  <AgentDescription>{agent.description}</AgentDescription>
                </AgentInfo>
                <StatusBadge $status={agent.status}>
                  {getStatusIcon(agent.status)}
                  {agent.status}
                </StatusBadge>
              </AgentHeader>
              
              <MetricsGrid>
                <MetricCard>
                  <MetricLabel>
                    <Cpu size={12} />
                    CPU Usage
                    <MetricTrend $trend={getMetricTrend()}>
                      {getMetricTrend() === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    </MetricTrend>
                  </MetricLabel>
                  <MetricValue>
                    {agent.metrics.cpu.toFixed(1)}
                    <MetricUnit>%</MetricUnit>
                  </MetricValue>
                </MetricCard>
                
                <MetricCard>
                  <MetricLabel>
                    <MemoryStick size={12} />
                    Memory
                    <MetricTrend $trend={getMetricTrend()}>
                      {getMetricTrend() === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    </MetricTrend>
                  </MetricLabel>
                  <MetricValue>
                    {agent.metrics.memory.toFixed(1)}
                    <MetricUnit>%</MetricUnit>
                  </MetricValue>
                </MetricCard>
                
                <MetricCard>
                  <MetricLabel>
                    <Zap size={12} />
                    Throughput
                  </MetricLabel>
                  <MetricValue>
                    {agent.metrics.throughput}
                    <MetricUnit>req/s</MetricUnit>
                  </MetricValue>
                </MetricCard>
                
                <MetricCard>
                  <MetricLabel>
                    <Clock size={12} />
                    Uptime
                  </MetricLabel>
                  <MetricValue>
                    {formatUptime(agent.uptime)}
                  </MetricValue>
                </MetricCard>
              </MetricsGrid>
              
              {expandedAgents.has(agent.id) && (
                <>
                  <ChartContainer>
                    <Line data={createChartData(agent)} options={chartOptions} />
                  </ChartContainer>
                  
                  <TaskList>
                    {agent.tasks.slice(0, 3).map((task) => (
                      <TaskItem key={task.id}>
                        <TaskStatus $status={task.status} />
                        <TaskName>{task.name}</TaskName>
                        <TaskTime>
                          {task.startTime.toLocaleTimeString()}
                        </TaskTime>
                      </TaskItem>
                    ))}
                  </TaskList>
                  
                  {showLogs.has(agent.id) && (
                    <LogViewer>
                      {agent.logs.slice(0, 5).map((log, index) => (
                        <LogEntry key={index} $level={log.level}>
                          [{log.timestamp.toLocaleTimeString()}] [{log.level.toUpperCase()}] {log.message}
                        </LogEntry>
                      ))}
                    </LogViewer>
                  )}
                </>
              )}
              
              <AgentActions>
                <ExpandButton onClick={() => toggleAgentExpanded(agent.id)}>
                  {expandedAgents.has(agent.id) ? (
                    <>
                      <ChevronDown size={14} />
                      Less
                    </>
                  ) : (
                    <>
                      <ChevronRight size={14} />
                      More
                    </>
                  )}
                </ExpandButton>
                
                {expandedAgents.has(agent.id) && (
                  <>
                    <IconButton onClick={() => toggleLogs(agent.id)}>
                      {showLogs.has(agent.id) ? <EyeOff size={14} /> : <Eye size={14} />}
                    </IconButton>
                    <IconButton onClick={() => handleAgentAction(agent.id, 'restart')}>
                      <RefreshCw size={14} />
                    </IconButton>
                    <IconButton onClick={() => handleAgentAction(agent.id, agent.status === 'active' ? 'pause' : 'start')}>
                      {agent.status === 'active' ? <Pause size={14} /> : <Play size={14} />}
                    </IconButton>
                  </>
                )}
              </AgentActions>
            </AgentCard>
          ))}
        </AnimatePresence>
      </AgentGrid>
    </Container>
  );
};