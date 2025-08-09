import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiX,
  FiCpu,
  FiToggleLeft,
  FiToggleRight,
  FiSettings,
  FiActivity,
  FiZap,
  FiAlertCircle,
  FiCheckCircle,
  FiTrendingUp,
  FiTrendingDown,
  FiRefreshCw,
  FiSliders,
  FiDatabase,
  FiShield
} from 'react-icons/fi';
import { useToastContext } from '../../contexts/ToastContext';
import { Line } from 'react-chartjs-2';

interface Agent {
  id: string;
  name: string;
  type: 'ML_PREDICTOR' | 'APPEAL_ANALYZER' | 'FRAUD_DETECTOR' | 'RULE_ENGINE' | 'CLINICAL_VALIDATOR';
  status: 'active' | 'inactive' | 'error' | 'maintenance';
  enabled: boolean;
  performance: {
    accuracy: number;
    processingSpeed: number;
    errorRate: number;
    uptime: number;
  };
  config: {
    threshold: number;
    maxConcurrent: number;
    timeout: number;
    retryAttempts: number;
  };
  metrics: {
    processed: number;
    successful: number;
    failed: number;
    avgResponseTime: number;
  };
  lastUpdated: string;
}

interface AIAgentConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ModalOverlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

const ModalContainer = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.xl};
  box-shadow: ${props => props.theme.shadows.xl};
  max-width: 1400px;
  width: 100%;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const ModalHeader = styled.div`
  padding: 24px 32px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}05 0%, ${props => props.theme.colors.accentCyan}05 100%);
`;

const ModalTitle = styled.h2`
  font-size: 24px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: ${props => props.theme.colors.textSecondary};
  cursor: pointer;
  padding: 8px;
  border-radius: ${props => props.theme.borderRadius.md};
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.text};
  }
`;

const ModalBody = styled.div`
  padding: 32px;
  overflow-y: auto;
  flex: 1;
`;

const AgentGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
`;

const AgentCard = styled.div<{ $status: string }>`
  background: ${props => props.theme.colors.background};
  border: 2px solid ${props => 
    props.$status === 'active' ? props.theme.colors.success + '40' :
    props.$status === 'error' ? props.theme.colors.errorRed + '40' :
    props.$status === 'maintenance' ? props.theme.colors.warning + '40' :
    props.theme.colors.border
  };
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 20px;
  transition: all 0.2s ease;
  cursor: pointer;

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${props => props.theme.shadows.lg};
  }
`;

const AgentHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const AgentInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const AgentIcon = styled.div<{ $status: string }>`
  width: 40px;
  height: 40px;
  background: ${props => 
    props.$status === 'active' ? props.theme.colors.success + '20' :
    props.$status === 'error' ? props.theme.colors.errorRed + '20' :
    props.$status === 'maintenance' ? props.theme.colors.warning + '20' :
    props.theme.colors.textSecondary + '20'
  };
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => 
    props.$status === 'active' ? props.theme.colors.success :
    props.$status === 'error' ? props.theme.colors.errorRed :
    props.$status === 'maintenance' ? props.theme.colors.warning :
    props.theme.colors.textSecondary
  };
  font-size: 20px;
`;

const AgentName = styled.h4`
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
`;

const AgentType = styled.div`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const Toggle = styled.button<{ $active: boolean }>`
  background: none;
  border: none;
  cursor: pointer;
  color: ${props => props.$active ? props.theme.colors.success : props.theme.colors.textSecondary};
  font-size: 28px;
  transition: all 0.2s ease;

  &:hover {
    transform: scale(1.1);
  }
`;

const MetricsRow = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 16px;
`;

const MetricItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const MetricLabel = styled.div`
  font-size: 11px;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const MetricValue = styled.div`
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;

const ActionBar = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 16px;
`;

const ActionButton = styled.button`
  flex: 1;
  padding: 8px 12px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  background: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.background};
    border-color: ${props => props.theme.colors.primary};
    color: ${props => props.theme.colors.primary};
  }
`;

const DetailPanel = styled.div`
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 24px;
`;

const DetailHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
`;

const DetailTitle = styled.h3`
  font-size: 20px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
`;

const TabContainer = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
`;

const Tab = styled.button<{ $active: boolean }>`
  background: none;
  border: none;
  padding: 12px 24px;
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.$active ? props.theme.colors.primary : props.theme.colors.textSecondary};
  cursor: pointer;
  position: relative;
  transition: all 0.2s ease;

  &:hover {
    color: ${props => props.theme.colors.primary};
  }

  ${props => props.$active && `
    &::after {
      content: '';
      position: absolute;
      bottom: -1px;
      left: 0;
      right: 0;
      height: 2px;
      background: ${props.theme.colors.primary};
    }
  `}
`;

const ConfigGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
`;

const ConfigItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const ConfigLabel = styled.label`
  font-size: 13px;
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const ConfigInput = styled.input`
  padding: 10px 16px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  background: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  font-size: 14px;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const ChartContainer = styled.div`
  height: 300px;
  margin-bottom: 24px;
`;

const LogContainer = styled.div`
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  padding: 16px;
  max-height: 300px;
  overflow-y: auto;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 12px;
`;

const LogEntry = styled.div<{ $level: 'info' | 'warning' | 'error' }>`
  padding: 4px 0;
  color: ${props => 
    props.$level === 'error' ? props.theme.colors.errorRed :
    props.$level === 'warning' ? props.theme.colors.warning :
    props.theme.colors.text
  };
`;

const Button = styled.button<{ $variant?: 'primary' | 'secondary' | 'danger' }>`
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

  ${props => {
    switch (props.$variant) {
      case 'primary':
        return `
          background: ${props.theme.colors.primary};
          color: white;
          &:hover {
            background: ${props.theme.colors.primaryDark};
            transform: translateY(-1px);
          }
        `;
      case 'danger':
        return `
          background: ${props.theme.colors.errorRed};
          color: white;
          &:hover {
            background: ${props.theme.colors.errorRed}dd;
          }
        `;
      default:
        return `
          background: ${props.theme.colors.surface};
          color: ${props.theme.colors.text};
          border: 1px solid ${props.theme.colors.border};
          &:hover {
            background: ${props.theme.colors.background};
          }
        `;
    }
  }}
`;

export const AIAgentConfigModal: React.FC<AIAgentConfigModalProps> = ({ isOpen, onClose }) => {
  const toast = useToastContext();
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [activeTab, setActiveTab] = useState('performance');

  // Mock data - in real app, this would come from API
  const [agents, setAgents] = useState<Agent[]>([
    {
      id: '1',
      name: 'ClaimIQ Analyzer',
      type: 'ML_PREDICTOR',
      status: 'active',
      enabled: true,
      performance: {
        accuracy: 96.8,
        processingSpeed: 1250,
        errorRate: 0.3,
        uptime: 99.9
      },
      config: {
        threshold: 0.85,
        maxConcurrent: 100,
        timeout: 30000,
        retryAttempts: 3
      },
      metrics: {
        processed: 15234,
        successful: 14876,
        failed: 358,
        avgResponseTime: 245
      },
      lastUpdated: '2024-01-15 10:30:00'
    },
    {
      id: '2',
      name: 'Denial Predictor',
      type: 'ML_PREDICTOR',
      status: 'active',
      enabled: true,
      performance: {
        accuracy: 94.2,
        processingSpeed: 980,
        errorRate: 0.8,
        uptime: 99.5
      },
      config: {
        threshold: 0.80,
        maxConcurrent: 50,
        timeout: 25000,
        retryAttempts: 2
      },
      metrics: {
        processed: 8923,
        successful: 8654,
        failed: 269,
        avgResponseTime: 312
      },
      lastUpdated: '2024-01-15 10:25:00'
    },
    {
      id: '3',
      name: 'Appeal Optimizer',
      type: 'APPEAL_ANALYZER',
      status: 'maintenance',
      enabled: false,
      performance: {
        accuracy: 91.5,
        processingSpeed: 650,
        errorRate: 1.2,
        uptime: 98.2
      },
      config: {
        threshold: 0.75,
        maxConcurrent: 25,
        timeout: 45000,
        retryAttempts: 3
      },
      metrics: {
        processed: 3456,
        successful: 3298,
        failed: 158,
        avgResponseTime: 523
      },
      lastUpdated: '2024-01-15 09:15:00'
    },
    {
      id: '4',
      name: 'Fraud Detector',
      type: 'FRAUD_DETECTOR',
      status: 'active',
      enabled: true,
      performance: {
        accuracy: 98.7,
        processingSpeed: 2100,
        errorRate: 0.1,
        uptime: 99.99
      },
      config: {
        threshold: 0.95,
        maxConcurrent: 200,
        timeout: 20000,
        retryAttempts: 5
      },
      metrics: {
        processed: 28456,
        successful: 28234,
        failed: 222,
        avgResponseTime: 156
      },
      lastUpdated: '2024-01-15 10:32:00'
    },
    {
      id: '5',
      name: 'Clinical Validator',
      type: 'CLINICAL_VALIDATOR',
      status: 'error',
      enabled: false,
      performance: {
        accuracy: 89.3,
        processingSpeed: 450,
        errorRate: 5.2,
        uptime: 92.1
      },
      config: {
        threshold: 0.70,
        maxConcurrent: 20,
        timeout: 60000,
        retryAttempts: 2
      },
      metrics: {
        processed: 1234,
        successful: 1089,
        failed: 145,
        avgResponseTime: 892
      },
      lastUpdated: '2024-01-15 08:45:00'
    }
  ]);

  const handleToggleAgent = (agentId: string) => {
    setAgents(agents.map(agent => {
      if (agent.id === agentId) {
        const newEnabled = !agent.enabled;
        const newStatus = newEnabled ? 'active' : 'inactive';
        toast.success(
          `Agent ${newEnabled ? 'Enabled' : 'Disabled'}`,
          `${agent.name} has been ${newEnabled ? 'enabled' : 'disabled'}`
        );
        return { ...agent, enabled: newEnabled, status: newStatus };
      }
      return agent;
    }));
  };

  const handleUpdateConfig = (agentId: string, config: Agent['config']) => {
    setAgents(agents.map(agent => {
      if (agent.id === agentId) {
        toast.success('Configuration Updated', `${agent.name} configuration has been updated`);
        return { ...agent, config };
      }
      return agent;
    }));
  };

  const getStatusIcon = (status: Agent['status']) => {
    switch (status) {
      case 'active':
        return <FiCheckCircle />;
      case 'error':
        return <FiAlertCircle />;
      case 'maintenance':
        return <FiSettings />;
      default:
        return <FiCpu />;
    }
  };

  // Chart data for selected agent
  const getPerformanceChartData = () => {
    if (!selectedAgent) return null;

    return {
      labels: ['10:00', '10:10', '10:20', '10:30', '10:40', '10:50'],
      datasets: [
        {
          label: 'Accuracy %',
          data: [95.2, 96.1, 95.8, 96.5, 96.8, selectedAgent.performance.accuracy],
          borderColor: '#10B981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          tension: 0.4
        },
        {
          label: 'Error Rate %',
          data: [0.5, 0.4, 0.6, 0.3, 0.4, selectedAgent.performance.errorRate],
          borderColor: '#EF4444',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          tension: 0.4,
          yAxisID: 'y1'
        }
      ]
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false
    },
    plugins: {
      legend: {
        position: 'top' as const
      }
    },
    scales: {
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        max: 100
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        max: 10,
        grid: {
          drawOnChartArea: false
        }
      }
    }
  };

  const getLogs = (agent: Agent) => [
    { level: 'info' as const, message: `[${new Date().toISOString()}] Agent started successfully` },
    { level: 'info' as const, message: `[${new Date().toISOString()}] Processing batch #1234` },
    { level: 'warning' as const, message: `[${new Date().toISOString()}] High memory usage detected (85%)` },
    { level: 'error' as const, message: `[${new Date().toISOString()}] Failed to connect to database` },
    { level: 'info' as const, message: `[${new Date().toISOString()}] Retry attempt 1 of 3` },
    { level: 'info' as const, message: `[${new Date().toISOString()}] Connection restored` }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <ModalOverlay
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <ModalContainer
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            <ModalHeader>
              <ModalTitle>
                <FiCpu />
                AI Agent Configuration
              </ModalTitle>
              <CloseButton onClick={onClose}>
                <FiX size={20} />
              </CloseButton>
            </ModalHeader>

            <ModalBody>
              <AgentGrid>
                {agents.map(agent => (
                  <AgentCard
                    key={agent.id}
                    $status={agent.status}
                    onClick={() => setSelectedAgent(agent)}
                  >
                    <AgentHeader>
                      <AgentInfo>
                        <AgentIcon $status={agent.status}>
                          {getStatusIcon(agent.status)}
                        </AgentIcon>
                        <div>
                          <AgentName>{agent.name}</AgentName>
                          <AgentType>{agent.type.replace(/_/g, ' ')}</AgentType>
                        </div>
                      </AgentInfo>
                      <Toggle
                        $active={agent.enabled}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleAgent(agent.id);
                        }}
                      >
                        {agent.enabled ? <FiToggleRight /> : <FiToggleLeft />}
                      </Toggle>
                    </AgentHeader>

                    <MetricsRow>
                      <MetricItem>
                        <MetricLabel>Accuracy</MetricLabel>
                        <MetricValue>{agent.performance.accuracy}%</MetricValue>
                      </MetricItem>
                      <MetricItem>
                        <MetricLabel>Processed</MetricLabel>
                        <MetricValue>{agent.metrics.processed.toLocaleString()}</MetricValue>
                      </MetricItem>
                      <MetricItem>
                        <MetricLabel>Avg Response</MetricLabel>
                        <MetricValue>{agent.metrics.avgResponseTime}ms</MetricValue>
                      </MetricItem>
                      <MetricItem>
                        <MetricLabel>Error Rate</MetricLabel>
                        <MetricValue>{agent.performance.errorRate}%</MetricValue>
                      </MetricItem>
                    </MetricsRow>

                    <ActionBar>
                      <ActionButton onClick={(e) => {
                        e.stopPropagation();
                        setSelectedAgent(agent);
                        setActiveTab('performance');
                      }}>
                        <FiActivity />
                        Performance
                      </ActionButton>
                      <ActionButton onClick={(e) => {
                        e.stopPropagation();
                        setSelectedAgent(agent);
                        setActiveTab('config');
                      }}>
                        <FiSliders />
                        Configure
                      </ActionButton>
                      <ActionButton onClick={(e) => {
                        e.stopPropagation();
                        setSelectedAgent(agent);
                        setActiveTab('logs');
                      }}>
                        <FiDatabase />
                        Logs
                      </ActionButton>
                    </ActionBar>
                  </AgentCard>
                ))}
              </AgentGrid>

              {selectedAgent && (
                <DetailPanel>
                  <DetailHeader>
                    <DetailTitle>{selectedAgent.name} Details</DetailTitle>
                    <Button onClick={() => setSelectedAgent(null)}>
                      Close Details
                    </Button>
                  </DetailHeader>

                  <TabContainer>
                    <Tab $active={activeTab === 'performance'} onClick={() => setActiveTab('performance')}>
                      Performance
                    </Tab>
                    <Tab $active={activeTab === 'config'} onClick={() => setActiveTab('config')}>
                      Configuration
                    </Tab>
                    <Tab $active={activeTab === 'logs'} onClick={() => setActiveTab('logs')}>
                      Logs & Diagnostics
                    </Tab>
                  </TabContainer>

                  {activeTab === 'performance' && (
                    <>
                      <ChartContainer>
                        <Line data={getPerformanceChartData()!} options={chartOptions} />
                      </ChartContainer>
                      <ConfigGrid>
                        <ConfigItem>
                          <ConfigLabel>Processing Speed</ConfigLabel>
                          <MetricValue>{selectedAgent.performance.processingSpeed} req/min</MetricValue>
                        </ConfigItem>
                        <ConfigItem>
                          <ConfigLabel>Uptime</ConfigLabel>
                          <MetricValue>{selectedAgent.performance.uptime}%</MetricValue>
                        </ConfigItem>
                        <ConfigItem>
                          <ConfigLabel>Success Rate</ConfigLabel>
                          <MetricValue>
                            {((selectedAgent.metrics.successful / selectedAgent.metrics.processed) * 100).toFixed(1)}%
                          </MetricValue>
                        </ConfigItem>
                        <ConfigItem>
                          <ConfigLabel>Last Updated</ConfigLabel>
                          <MetricValue style={{ fontSize: '14px' }}>{selectedAgent.lastUpdated}</MetricValue>
                        </ConfigItem>
                      </ConfigGrid>
                    </>
                  )}

                  {activeTab === 'config' && (
                    <ConfigGrid>
                      <ConfigItem>
                        <ConfigLabel>Confidence Threshold</ConfigLabel>
                        <ConfigInput
                          type="number"
                          value={selectedAgent.config.threshold}
                          onChange={(e) => handleUpdateConfig(selectedAgent.id, {
                            ...selectedAgent.config,
                            threshold: parseFloat(e.target.value)
                          })}
                          min="0"
                          max="1"
                          step="0.05"
                        />
                      </ConfigItem>
                      <ConfigItem>
                        <ConfigLabel>Max Concurrent Requests</ConfigLabel>
                        <ConfigInput
                          type="number"
                          value={selectedAgent.config.maxConcurrent}
                          onChange={(e) => handleUpdateConfig(selectedAgent.id, {
                            ...selectedAgent.config,
                            maxConcurrent: parseInt(e.target.value)
                          })}
                          min="1"
                          max="500"
                        />
                      </ConfigItem>
                      <ConfigItem>
                        <ConfigLabel>Timeout (ms)</ConfigLabel>
                        <ConfigInput
                          type="number"
                          value={selectedAgent.config.timeout}
                          onChange={(e) => handleUpdateConfig(selectedAgent.id, {
                            ...selectedAgent.config,
                            timeout: parseInt(e.target.value)
                          })}
                          min="1000"
                          max="120000"
                          step="1000"
                        />
                      </ConfigItem>
                      <ConfigItem>
                        <ConfigLabel>Retry Attempts</ConfigLabel>
                        <ConfigInput
                          type="number"
                          value={selectedAgent.config.retryAttempts}
                          onChange={(e) => handleUpdateConfig(selectedAgent.id, {
                            ...selectedAgent.config,
                            retryAttempts: parseInt(e.target.value)
                          })}
                          min="0"
                          max="10"
                        />
                      </ConfigItem>
                    </ConfigGrid>
                  )}

                  {activeTab === 'logs' && (
                    <LogContainer>
                      {getLogs(selectedAgent).map((log, index) => (
                        <LogEntry key={index} $level={log.level}>
                          {log.message}
                        </LogEntry>
                      ))}
                    </LogContainer>
                  )}
                </DetailPanel>
              )}
            </ModalBody>
          </ModalContainer>
        </ModalOverlay>
      )}
    </AnimatePresence>
  );
};

export default AIAgentConfigModal;