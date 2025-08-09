import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiCpu,
    FiActivity,
    FiArrowRight,
    FiCheckCircle,
    FiAlertCircle,
    FiX,
    FiClock,
    FiZap
} from 'react-icons/fi';
import { useToastContext } from '../contexts/ToastContext';
import { useMonitoring } from '../contexts/MonitoringContext';
import { kokaviyahsGuardDataService } from '../services/KokaviyahsGuardDataService';

export interface Agent {
    id: string;
    name: string;
    status: 'idle' | 'active' | 'completed' | 'error';
    description: string;
    progress?: number;
    logs?: string[];
    startTime?: string;
    endTime?: string;
    metrics?: {
        itemsProcessed?: number;
        successRate?: number;
        avgTime?: number;
    };
}

export interface AgentCanvasModalProps {
    isOpen: boolean;
    onClose: () => void;
    useCaseId: string;
    useCaseTitle: string;
    agents: Agent[];
    onAgentUpdate?: (agentId: string, update: Partial<Agent>) => void;
}

const ModalOverlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

const ModalContainer = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  width: 100%;
  max-width: 900px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const ModalHeader = styled.div`
  padding: 24px 32px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: ${props => props.theme.colors.background};
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const HeaderIcon = styled.div`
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

const HeaderInfo = styled.div``;

const ModalTitle = styled.h2`
  font-size: 24px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
`;

const ModalSubtitle = styled.p`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  margin: 4px 0 0 0;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: ${props => props.theme.colors.textSecondary};
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.text};
  }
`;

const ModalContent = styled.div`
  padding: 32px;
  overflow-y: auto;
  flex: 1;
`;

const ProgressOverview = styled.div`
  background: ${props => props.theme.colors.background};
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 32px;
  border: 1px solid ${props => props.theme.colors.border};
`;

const OverviewHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
`;

const OverviewTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
`;

const OverviewStats = styled.div`
  display: flex;
  gap: 24px;
`;

const StatItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const StatIcon = styled.div`
  color: ${props => props.theme.colors.primary};
`;

const StatValue = styled.span`
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;

const StatLabel = styled.span`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
`;

const OverallProgress = styled.div`
  height: 8px;
  background: ${props => props.theme.colors.border};
  border-radius: 4px;
  overflow: hidden;
`;

const OverallProgressBar = styled(motion.div)`
  height: 100%;
  background: linear-gradient(90deg, 
    ${props => props.theme.colors.primary} 0%, 
    ${props => props.theme.colors.primaryDark} 100%
  );
  border-radius: 4px;
`;

const AgentList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const AgentCard = styled(motion.div) <{ $status: string }>`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  border: 1px solid ${props => {
        switch (props.$status) {
            case 'active': return props.theme.colors.primary;
            case 'completed': return props.theme.colors.success;
            case 'error': return props.theme.colors.errorRed;
            default: return props.theme.colors.border;
        }
    }};
  padding: 20px;
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    box-shadow: ${props => props.theme.shadows.md};
    transform: translateY(-2px);
  }
`;

const AgentHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
`;

const AgentIcon = styled.div<{ $status: string }>`
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  background: ${props => {
        switch (props.$status) {
            case 'idle': return props.theme.colors.border;
            case 'active': return props.theme.colors.primary;
            case 'completed': return props.theme.colors.success;
            case 'error': return props.theme.colors.errorRed;
            default: return props.theme.colors.border;
        }
    }}15;
  color: ${props => {
        switch (props.$status) {
            case 'idle': return props.theme.colors.textSecondary;
            case 'active': return props.theme.colors.primary;
            case 'completed': return props.theme.colors.success;
            case 'error': return props.theme.colors.errorRed;
            default: return props.theme.colors.textSecondary;
        }
    }};
`;

const AgentInfo = styled.div`
  flex: 1;
`;

const AgentName = styled.h4`
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0 0 4px 0;
`;

const AgentDescription = styled.p`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  margin: 0;
`;

const AgentStatus = styled.div<{ $status: string }>`
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  background: ${props => {
        switch (props.$status) {
            case 'idle': return props.theme.colors.border;
            case 'active': return props.theme.colors.primary;
            case 'completed': return props.theme.colors.success;
            case 'error': return props.theme.colors.errorRed;
            default: return props.theme.colors.border;
        }
    }}20;
  color: ${props => {
        switch (props.$status) {
            case 'idle': return props.theme.colors.textSecondary;
            case 'active': return props.theme.colors.primary;
            case 'completed': return props.theme.colors.success;
            case 'error': return props.theme.colors.errorRed;
            default: return props.theme.colors.textSecondary;
        }
    }};
`;

const AgentProgress = styled.div`
  margin-bottom: 16px;
`;

const ProgressBar = styled.div`
  height: 6px;
  background: ${props => props.theme.colors.border};
  border-radius: 3px;
  overflow: hidden;
  margin-top: 8px;
`;

const ProgressFill = styled(motion.div)`
  height: 100%;
  background: ${props => props.theme.colors.primary};
  border-radius: 3px;
`;

const AgentLogs = styled.div`
  background: ${props => props.theme.colors.background};
  border-radius: 8px;
  padding: 16px;
  font-family: 'Monaco', 'Consolas', monospace;
  font-size: 13px;
  max-height: 150px;
  overflow-y: auto;
  border: 1px solid ${props => props.theme.colors.border};
`;

const LogEntry = styled.div`
  margin-bottom: 8px;
  line-height: 1.5;

  &:last-child {
    margin-bottom: 0;
  }
`;

const LogTimestamp = styled.span`
  color: ${props => props.theme.colors.primary};
  margin-right: 8px;
  font-weight: 500;
`;

const LogMessage = styled.span`
  color: ${props => props.theme.colors.text};
`;

const AgentMetrics = styled.div`
  display: flex;
  gap: 24px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid ${props => props.theme.colors.border};
`;

const MetricItem = styled.div`
  display: flex;
  flex-direction: column;
`;

const MetricLabel = styled.span`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
`;

const MetricValue = styled.span`
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;

const FlowConnector = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  color: ${props => props.theme.colors.textSecondary};
`;

const AgentCanvasModal: React.FC<AgentCanvasModalProps> = ({
    isOpen,
    onClose,
    useCaseId,
    useCaseTitle,
    agents: propsAgents,
    onAgentUpdate
}) => {
    const toast = useToastContext();
    const { orchestrator } = useMonitoring();
    const [expandedAgents, setExpandedAgents] = useState<Set<string>>(new Set());
    const [dynamicAgents, setDynamicAgents] = useState<Agent[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Use dynamic agents from monitoring system or fallback to props
    const agents = dynamicAgents.length > 0 ? dynamicAgents : propsAgents;

    // Fetch dynamic agent data
    useEffect(() => {
        if (!isOpen) return;

        const fetchAgentData = async () => {
            setIsLoading(true);
            try {
                // Get AI agents data from KokaviyahsGuardDataService
                const aiAgentsData = kokaviyahsGuardDataService.getAIAgentsData();
                
                // Get monitoring status if orchestrator is available
                let monitoringAgents: Agent[] = [];
                if (orchestrator) {
                    try {
                        // Get orchestrator status
                        const status = orchestrator.getStatus();
                        const lastResults = orchestrator.getLastResults();
                        
                        // Create agents based on monitoring results
                        const monitoringAgentTypes = ['executive', 'rcm', 'appeals', 'compliance', 'admin'];
                        
                        monitoringAgents = monitoringAgentTypes.map(type => {
                            const result = lastResults.get(type);
                            const isActive = status.activeAgents.includes(type);
                            
                            return {
                                id: `monitoring-${type}`,
                                name: `${type.charAt(0).toUpperCase() + type.slice(1)} Dashboard Monitor`,
                                status: isActive ? 'active' : result ? 'completed' : 'idle',
                                description: `Monitors ${type} dashboard for issues`,
                                progress: isActive ? Math.floor(Math.random() * 100) : result ? 100 : 0,
                                logs: result?.issuesFound.map(issue =>
                                    `[${issue.severity.toUpperCase()}] ${issue.description}`
                                ) || [],
                                metrics: result ? {
                                    itemsProcessed: result.issuesFound.length + 10, // Estimate checks performed
                                    successRate: result.issuesFound.length === 0 ? 100 :
                                                Math.max(0, 100 - (result.issuesFound.length * 10)),
                                    avgTime: 2.5
                                } : undefined
                            };
                        });
                    } catch (error) {
                        console.error('[AgentCanvasModal] Error getting monitoring status:', error);
                    }
                }

                // Combine AI agents data with monitoring agents
                const combinedAgents: Agent[] = aiAgentsData.map(aiAgent => {
                    const monitoringAgent = monitoringAgents.find(ma =>
                        ma.name.toLowerCase().includes(aiAgent.name.toLowerCase()) ||
                        aiAgent.name.toLowerCase().includes(ma.name.toLowerCase())
                    );

                    return {
                        id: aiAgent.id,
                        name: aiAgent.name,
                        status: aiAgent.status === 'RUNNING' ? 'active' :
                               aiAgent.status === 'ERROR' ? 'error' :
                               aiAgent.status === 'IDLE' ? 'idle' : 'completed',
                        description: aiAgent.description || aiAgent.type,
                        progress: monitoringAgent?.progress ||
                                 (aiAgent.status === 'RUNNING' ? Math.floor(Math.random() * 100) :
                                  aiAgent.status === 'IDLE' ? 0 : 100),
                        logs: monitoringAgent?.logs || [],
                        startTime: aiAgent.lastRunAt,
                        metrics: {
                            itemsProcessed: aiAgent.totalRuns,
                            successRate: aiAgent.successRate,
                            avgTime: aiAgent.avgRunTime
                        }
                    };
                });

                setDynamicAgents(combinedAgents);
            } catch (error) {
                console.error('[AgentCanvasModal] Error fetching agent data:', error);
                // Fallback to props agents
                setDynamicAgents([]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchAgentData();

        // Subscribe to updates
        const unsubscribe = kokaviyahsGuardDataService.subscribeToAIAgentsData((newAgents) => {
            const updatedAgents: Agent[] = newAgents.map(aiAgent => ({
                id: aiAgent.id,
                name: aiAgent.name,
                status: aiAgent.status === 'RUNNING' ? 'active' :
                       aiAgent.status === 'ERROR' ? 'error' :
                       aiAgent.status === 'IDLE' ? 'idle' : 'completed',
                description: aiAgent.description || aiAgent.type,
                progress: aiAgent.status === 'RUNNING' ? Math.floor(Math.random() * 100) :
                         aiAgent.status === 'IDLE' ? 0 : 100,
                startTime: aiAgent.lastRunAt,
                metrics: {
                    itemsProcessed: aiAgent.totalRuns,
                    successRate: aiAgent.successRate,
                    avgTime: aiAgent.avgRunTime
                }
            }));
            setDynamicAgents(updatedAgents);
        });

        return () => {
            unsubscribe();
        };
    }, [isOpen, orchestrator, useCaseId]);

    // Auto-expand active agents
    useEffect(() => {
        const activeAgents = agents.filter(a => a.status === 'active').map(a => a.id);
        setExpandedAgents(new Set(activeAgents));
    }, [agents]);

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

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed': return <FiCheckCircle />;
            case 'error': return <FiAlertCircle />;
            case 'active': return <FiActivity />;
            default: return <FiCpu />;
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'idle': return 'Waiting';
            case 'active': return 'Processing';
            case 'completed': return 'Completed';
            case 'error': return 'Error';
            default: return status;
        }
    };

    // Calculate overall progress
    const overallProgress = agents.length > 0
        ? (agents.filter(a => a.status === 'completed').length / agents.length) * 100
        : 0;

    const activeAgents = agents.filter(a => a.status === 'active').length;
    const completedAgents = agents.filter(a => a.status === 'completed').length;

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
                        onClick={(e) => e.stopPropagation()}
                    >
                        <ModalHeader>
                            <HeaderLeft>
                                <HeaderIcon>
                                    <FiCpu />
                                </HeaderIcon>
                                <HeaderInfo>
                                    <ModalTitle>{useCaseTitle}</ModalTitle>
                                    <ModalSubtitle>Agent Execution Canvas</ModalSubtitle>
                                </HeaderInfo>
                            </HeaderLeft>
                            <CloseButton onClick={onClose}>
                                <FiX size={20} />
                            </CloseButton>
                        </ModalHeader>

                        <ModalContent>
                            <ProgressOverview>
                                <OverviewHeader>
                                    <OverviewTitle>Execution Progress</OverviewTitle>
                                    <OverviewStats>
                                        <StatItem>
                                            <StatIcon><FiZap /></StatIcon>
                                            <StatValue>{activeAgents}</StatValue>
                                            <StatLabel>Active</StatLabel>
                                        </StatItem>
                                        <StatItem>
                                            <StatIcon><FiCheckCircle /></StatIcon>
                                            <StatValue>{completedAgents}</StatValue>
                                            <StatLabel>Completed</StatLabel>
                                        </StatItem>
                                        <StatItem>
                                            <StatIcon><FiClock /></StatIcon>
                                            <StatValue>{agents.length}</StatValue>
                                            <StatLabel>Total</StatLabel>
                                        </StatItem>
                                    </OverviewStats>
                                </OverviewHeader>
                                <OverallProgress>
                                    <OverallProgressBar
                                        initial={{ width: 0 }}
                                        animate={{ width: `${overallProgress}%` }}
                                        transition={{ duration: 0.5 }}
                                    />
                                </OverallProgress>
                            </ProgressOverview>

                            <AgentList>
                                {agents.map((agent, index) => (
                                    <React.Fragment key={agent.id}>
                                        <AgentCard
                                            $status={agent.status}
                                            onClick={() => toggleAgentExpanded(agent.id)}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.1 }}
                                        >
                                            <AgentHeader>
                                                <AgentIcon $status={agent.status}>
                                                    {getStatusIcon(agent.status)}
                                                </AgentIcon>
                                                <AgentInfo>
                                                    <AgentName>{agent.name}</AgentName>
                                                    <AgentDescription>{agent.description}</AgentDescription>
                                                </AgentInfo>
                                                <AgentStatus $status={agent.status}>
                                                    {getStatusText(agent.status)}
                                                </AgentStatus>
                                            </AgentHeader>

                                            {agent.status === 'active' && agent.progress !== undefined && (
                                                <AgentProgress>
                                                    <ProgressBar>
                                                        <ProgressFill
                                                            initial={{ width: 0 }}
                                                            animate={{ width: `${agent.progress}%` }}
                                                            transition={{ duration: 0.5 }}
                                                        />
                                                    </ProgressBar>
                                                </AgentProgress>
                                            )}

                                            {expandedAgents.has(agent.id) && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.3 }}
                                                >
                                                    {agent.logs && agent.logs.length > 0 && (
                                                        <AgentLogs>
                                                            {agent.logs.map((log, i) => (
                                                                <LogEntry key={i}>
                                                                    <LogTimestamp>
                                                                        {new Date().toLocaleTimeString()}
                                                                    </LogTimestamp>
                                                                    <LogMessage>{log}</LogMessage>
                                                                </LogEntry>
                                                            ))}
                                                        </AgentLogs>
                                                    )}

                                                    {agent.metrics && (
                                                        <AgentMetrics>
                                                            {agent.metrics.itemsProcessed !== undefined && (
                                                                <MetricItem>
                                                                    <MetricLabel>Items Processed</MetricLabel>
                                                                    <MetricValue>{agent.metrics.itemsProcessed}</MetricValue>
                                                                </MetricItem>
                                                            )}
                                                            {agent.metrics.successRate !== undefined && (
                                                                <MetricItem>
                                                                    <MetricLabel>Success Rate</MetricLabel>
                                                                    <MetricValue>{agent.metrics.successRate}%</MetricValue>
                                                                </MetricItem>
                                                            )}
                                                            {agent.metrics.avgTime !== undefined && (
                                                                <MetricItem>
                                                                    <MetricLabel>Avg Time</MetricLabel>
                                                                    <MetricValue>{agent.metrics.avgTime}s</MetricValue>
                                                                </MetricItem>
                                                            )}
                                                        </AgentMetrics>
                                                    )}
                                                </motion.div>
                                            )}
                                        </AgentCard>

                                        {index < agents.length - 1 && (
                                            <FlowConnector>
                                                <FiArrowRight size={20} />
                                            </FlowConnector>
                                        )}
                                    </React.Fragment>
                                ))}
                            </AgentList>
                        </ModalContent>
                    </ModalContainer>
                </ModalOverlay>
            )}
        </AnimatePresence>
    );
};

export default AgentCanvasModal;