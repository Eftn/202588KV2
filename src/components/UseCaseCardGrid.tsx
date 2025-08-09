import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { diagnosticLogger } from '../utils/diagnosticLogger';
import {
    FiCpu,
    FiFileText,
    FiShield,
    FiTrendingUp,
    FiUsers,
    FiZap,
    FiDatabase,
    FiActivity,
    FiCheckCircle,
    FiAlertCircle,
    FiClock,
    FiRefreshCw
} from 'react-icons/fi';
import UseCaseCard, { UseCaseStatus } from './UseCaseCard';
import useUseCaseStore from '../state/useCaseStore';
import { useToastContext } from '../contexts/ToastContext';
import useCaseService from '../services/useCaseService';
import AgentCanvasModal, { Agent } from './AgentCanvasModal';
import io from 'socket.io-client';
import useDemoStore from '../state/demoStore';
import ReportViewer from './ReportViewer';

interface UseCase {
    id: string;
    title: string;
    description: string;
    category: string;
    icon: React.ReactNode;
    estimatedTime: number; // in seconds
    dependencies?: string[];
}

const GridContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
  padding: 24px 0;
`;

const CategoryHeader = styled.div`
  grid-column: 1 / -1;
  margin: 32px 0 16px;
  
  &:first-child {
    margin-top: 0;
  }
`;

const CategoryTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
`;

const CategorySubtitle = styled.p`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
`;

const LoadingOverlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const LoadingCard = styled(motion.div)`
  background: white;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  text-align: center;
  max-width: 400px;
`;

const ReportButton = styled.button`
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  border-radius: 12px;
  padding: 12px 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.2s ease;
  z-index: 50;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
  }

  .badge {
    background: white;
    color: ${props => props.theme.colors.primary};
    padding: 2px 6px;
    border-radius: 10px;
    font-size: 12px;
    font-weight: 600;
  }
`;

const LoadingIcon = styled(motion.div)`
  font-size: 48px;
  color: ${props => props.theme.colors.primary};
  margin-bottom: 16px;
`;

const LoadingTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
`;

const LoadingMessage = styled.p`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 24px;
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 8px;
  background: ${props => props.theme.colors.border};
  border-radius: 4px;
  overflow: hidden;
`;

const ProgressFill = styled(motion.div)`
  height: 100%;
  background: ${props => props.theme.colors.primary};
  border-radius: 4px;
`;

const StatsRow = styled.div`
  display: flex;
  justify-content: space-around;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid ${props => props.theme.colors.border};
`;

const StatItem = styled.div`
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 24px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;

const StatLabel = styled.div`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

// Define use cases with categories
const USE_CASES: UseCase[] = [
    // Claims Processing
    {
        id: 'auto-denial-review',
        title: 'Automated Denial Review',
        description: 'AI analyzes denial patterns and suggests optimal appeal strategies',
        category: 'Claims Processing',
        icon: <FiFileText />,
        estimatedTime: 45
    },
    {
        id: 'claim-validation',
        title: 'Real-time Claim Validation',
        description: 'Validate claims against payer rules before submission',
        category: 'Claims Processing',
        icon: <FiShield />,
        estimatedTime: 30
    },
    {
        id: 'bulk-processing',
        title: 'Bulk Claims Processing',
        description: 'Process multiple claims simultaneously with AI optimization',
        category: 'Claims Processing',
        icon: <FiDatabase />,
        estimatedTime: 60,
        dependencies: ['claim-validation']
    },

    // AI Agents
    {
        id: 'denial-predictor',
        title: 'Denial Risk Predictor',
        description: 'ML model predicts denial probability and suggests preventive actions',
        category: 'AI Agents',
        icon: <FiCpu />,
        estimatedTime: 40
    },
    {
        id: 'appeal-generator',
        title: 'Appeal Letter Generator',
        description: 'Generate compelling appeal letters using historical success data',
        category: 'AI Agents',
        icon: <FiZap />,
        estimatedTime: 35,
        dependencies: ['auto-denial-review']
    },
    {
        id: 'fraud-detector',
        title: 'Fraud Detection Agent',
        description: 'Identify potentially fraudulent claims using pattern recognition',
        category: 'AI Agents',
        icon: <FiAlertCircle />,
        estimatedTime: 50
    },

    // Analytics & Insights
    {
        id: 'revenue-optimizer',
        title: 'Revenue Cycle Optimizer',
        description: 'Identify revenue leakage points and optimization opportunities',
        category: 'Analytics & Insights',
        icon: <FiTrendingUp />,
        estimatedTime: 55
    },
    {
        id: 'performance-analytics',
        title: 'Agent Performance Analytics',
        description: 'Track and analyze AI agent effectiveness and ROI',
        category: 'Analytics & Insights',
        icon: <FiActivity />,
        estimatedTime: 30,
        dependencies: ['denial-predictor', 'appeal-generator']
    },
    {
        id: 'payer-insights',
        title: 'Payer Behavior Insights',
        description: 'Analyze payer-specific patterns for strategic decision making',
        category: 'Analytics & Insights',
        icon: <FiUsers />,
        estimatedTime: 45
    }
];

const UseCaseCardGrid: React.FC = () => {
    const toast = useToastContext();
    const store = useUseCaseStore();
    const [useCaseStatuses, setUseCaseStatuses] = useState<Record<string, UseCaseStatus>>({});
    const [results, setResults] = useState<Record<string, any>>({});

    // Demo store for progress tracking
    const {
        startDemo,
        setActiveUseCase: setDemoActiveUseCase,
        updateActiveAgents,
        updateUseCaseProgress,
        updateUseCaseStatus
    } = useDemoStore();

    const [isExecuting, setIsExecuting] = useState(false);
    const [executionProgress, setExecutionProgress] = useState(0);
    const [currentStep, setCurrentStep] = useState('');

    // Agent Canvas Modal state
    const [showAgentCanvas, setShowAgentCanvas] = useState(false);
    const [activeUseCase, setActiveUseCase] = useState<UseCase | null>(null);
    const [agents, setAgents] = useState<Agent[]>([]);
    const [socket, setSocket] = useState<any>(null);
    const [reports, setReports] = useState<any[]>([]);
    const [showReportViewer, setShowReportViewer] = useState(false);

    // Initialize use cases and WebSocket connection
    useEffect(() => {
        const initialStatuses: Record<string, UseCaseStatus> = {};
        USE_CASES.forEach(useCase => {
            initialStatuses[useCase.id] = 'idle';
        });
        setUseCaseStatuses(initialStatuses);

        // Connect to WebSocket
        const socketInstance = io('http://localhost:3001', {
            transports: ['websocket'],
            reconnection: true
        });

        socketInstance.on('connect', () => {
            console.log('Connected to WebSocket server');
        });

        // Listen for use case status updates
        socketInstance.on('usecase:status', (data: any) => {
            console.log('Use case status update:', data);
            const { useCaseId, status, progress, message } = data;

            if (status === 'running') {
                setUseCaseStatuses(prev => ({ ...prev, [useCaseId]: 'running' }));
                setCurrentStep(message || 'Processing...');
                updateUseCaseStatus('running');
            } else if (status === 'completed') {
                setUseCaseStatuses(prev => ({ ...prev, [useCaseId]: 'completed' }));
                setCurrentStep(message || 'Complete!');
                updateUseCaseStatus('completed');
            } else if (status === 'error') {
                setUseCaseStatuses(prev => ({ ...prev, [useCaseId]: 'error' }));
                setCurrentStep(message || 'Error occurred');
                updateUseCaseStatus('error');
            }

            if (progress !== undefined) {
                setExecutionProgress(progress);
                updateUseCaseProgress(progress);
            }
        });

        // Listen for use case progress updates
        socketInstance.on('usecase:progress', (data: any) => {
            console.log('Use case progress:', data);
            const { useCaseId, progress } = data;
            setExecutionProgress(progress);
            updateUseCaseProgress(progress);
        });

        // Listen for agent status updates
        socketInstance.on('agent:status', (data: any) => {
            console.log('Agent status update:', data);
            const { agentId, status, progress } = data;

            setAgents(prev => {
                const updated = prev.map(agent =>
                    agent.id === agentId
                        ? {
                            ...agent,
                            status: status === 'running' ? 'active' : status,
                            progress: progress || agent.progress
                        }
                        : agent
                );

                // Update demo bar agents
                updateActiveAgents(updated.map(agent => ({
                    id: agent.id,
                    name: agent.name,
                    status: agent.status,
                    progress: agent.progress || 0
                })));

                return updated;
            });
        });

        // Listen for agent progress updates
        socketInstance.on('agent:progress', (data: any) => {
            console.log('Agent progress:', data);
            const { agentId, progress } = data;

            setAgents(prev => prev.map(agent =>
                agent.id === agentId
                    ? { ...agent, progress }
                    : agent
            ));
        });

        // Listen for agent logs
        socketInstance.on('agent:log', (data: any) => {
            console.log('Agent log:', data);
            const { agentId, log } = data;

            setAgents(prev => prev.map(agent =>
                agent.id === agentId
                    ? {
                        ...agent,
                        logs: [...(agent.logs || []), log]
                    }
                    : agent
            ));
        });

        // Listen for use case reports
        socketInstance.on('usecase:report', (data: any) => {
            console.log('Use case report:', data);
            diagnosticLogger.wsEvent('usecase:report', data);
            const { useCaseId, report } = data;
            setResults(prev => ({ ...prev, [useCaseId]: report }));

            // Add report to the reports list
            setReports(prev => [...prev, report]);
            setShowReportViewer(true);

            diagnosticLogger.info('UseCaseCardGrid', 'Report generated', {
                useCaseId,
                reportId: report?.id,
                showReportViewer: true
            });
        });

        setSocket(socketInstance);

        return () => {
            socketInstance.disconnect();
        };
    }, []);

    // Handle use case execution
    const handleLaunchUseCase = async (id: string) => {
        const useCase = USE_CASES.find(uc => uc.id === id);
        if (!useCase) {
            diagnosticLogger.error('UseCaseCardGrid', 'Use case not found', { useCaseId: id });
            return;
        }

        diagnosticLogger.uiAction('UseCaseCardGrid', 'Launch use case', {
            useCaseId: id,
            title: useCase.title,
            category: useCase.category
        });

        // Check dependencies
        if (useCase.dependencies) {
            const unmetDependencies = useCase.dependencies.filter(
                depId => useCaseStatuses[depId] !== 'completed'
            );

            if (unmetDependencies.length > 0) {
                toast.warning(
                    'Dependencies not met',
                    `Please complete: ${unmetDependencies.join(', ')}`
                );
                return;
            }
        }

        setIsExecuting(true);
        setUseCaseStatuses(prev => ({ ...prev, [id]: 'running' }));
        setExecutionProgress(0);
        setCurrentStep('Initializing...');
        setActiveUseCase(useCase);

        // Initialize agents for this use case
        const useCaseAgents: Agent[] = getAgentsForUseCase(id);
        setAgents(useCaseAgents);
        setShowAgentCanvas(true);

        // Start demo bar tracking
        startDemo(useCase.title);
        setDemoActiveUseCase(id);
        updateActiveAgents(useCaseAgents.map(agent => ({
            id: agent.id,
            name: agent.name,
            status: agent.status,
            progress: 0
        })));

        try {
            // Execute the use case via API
            diagnosticLogger.info('UseCaseCardGrid', 'Starting use case execution', { useCaseId: id });
            await useCaseService.runUseCase(id);

            // The WebSocket events will handle all UI updates
            // Just wait for completion
            const checkCompletion = setInterval(() => {
                if (useCaseStatuses[id] === 'completed' || useCaseStatuses[id] === 'error') {
                    clearInterval(checkCompletion);

                    if (useCaseStatuses[id] === 'completed') {
                        diagnosticLogger.info('UseCaseCardGrid', 'Use case completed', {
                            useCaseId: id,
                            hasResult: !!results[id],
                            hasReports: reports.length > 0
                        });
                        toast.success(
                            'Use case completed',
                            `${useCase.title} executed successfully`
                        );

                        // Close modal after a delay
                        setTimeout(() => {
                            setShowAgentCanvas(false);
                            setActiveUseCase(null);
                            setAgents([]);
                            setIsExecuting(false);
                            // Clear demo bar after delay
                            setTimeout(() => {
                                setDemoActiveUseCase(null);
                            }, 3000);
                        }, 2000);
                    }
                }
            }, 100);

            // Set a timeout to prevent infinite waiting
            setTimeout(() => {
                clearInterval(checkCompletion);
                if (useCaseStatuses[id] === 'running') {
                    setUseCaseStatuses(prev => ({ ...prev, [id]: 'error' }));
                    toast.error('Execution timeout', 'Use case took too long to complete');
                    setIsExecuting(false);
                }
            }, 120000); // 2 minute timeout

        } catch (error) {
            diagnosticLogger.error('UseCaseCardGrid', 'Use case execution failed', {
                useCaseId: id,
                error
            });
            setUseCaseStatuses(prev => ({ ...prev, [id]: 'error' }));

            // Mark current agent as error
            setAgents(prev => prev.map(a =>
                a.status === 'active' ? { ...a, status: 'error' as const } : a
            ));

            toast.error(
                'Execution failed',
                error instanceof Error ? error.message : 'Unknown error occurred'
            );
        } finally {
            setIsExecuting(false);
            setExecutionProgress(0);
            setCurrentStep('');
        }
    };

    const handleViewLogs = (id: string) => {
        const result = results[id];
        if (result) {
            toast.info('Opening logs...', 'Loading execution details');
            // In a real app, this would open a modal or navigate to logs
            console.log('Use case logs:', result);
        }
    };

    const handleExportResults = async (id: string) => {
        const result = results[id];
        diagnosticLogger.uiAction('UseCaseCardGrid', 'Export results clicked', { useCaseId: id, hasResult: !!result });

        if (result) {
            toast.info('Exporting results...', 'Preparing download');

            // Simulate export
            setTimeout(() => {
                try {
                    const dataStr = JSON.stringify(result, null, 2);
                    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

                    const exportFileDefaultName = `${id}-results-${Date.now()}.json`;

                    const linkElement = document.createElement('a');
                    linkElement.setAttribute('href', dataUri);
                    linkElement.setAttribute('download', exportFileDefaultName);
                    linkElement.click();

                    diagnosticLogger.info('UseCaseCardGrid', 'Export successful', {
                        useCaseId: id,
                        fileName: exportFileDefaultName
                    });
                    toast.success('Export complete', 'Results downloaded successfully');
                } catch (error) {
                    diagnosticLogger.error('UseCaseCardGrid', 'Export failed', { useCaseId: id, error });
                    toast.error('Export failed', 'Could not download results');
                }
            }, 1000);
        } else {
            diagnosticLogger.warn('UseCaseCardGrid', 'No results to export', { useCaseId: id });
            toast.warning('No results', 'No results available to export');
        }
    };

    const handleResetUseCase = (id: string) => {
        setUseCaseStatuses(prev => ({ ...prev, [id]: 'idle' }));
        setResults(prev => {
            const newResults = { ...prev };
            delete newResults[id];
            return newResults;
        });
        toast.info('Use case reset', 'Ready to run again');
    };

    // Group use cases by category
    const categorizedUseCases = USE_CASES.reduce((acc, useCase) => {
        if (!acc[useCase.category]) {
            acc[useCase.category] = [];
        }
        acc[useCase.category].push(useCase);
        return acc;
    }, {} as Record<string, UseCase[]>);

    // Get agents for a use case
    const getAgentsForUseCase = (useCaseId: string): Agent[] => {
        // Map the UI use case IDs to our mock API agent IDs
        const useCaseToAgentMap: Record<string, string> = {
            'auto-denial-review': 'pattern-analysis',
            'claim-validation': 'data-collection',
            'bulk-processing': 'data-collection',
            'denial-predictor': 'denial-predictor',
            'appeal-generator': 'appeal-generator',
            'fraud-detector': 'fraud-detector',
            'revenue-optimizer': 'strategy-generator',
            'performance-analytics': 'pattern-analysis',
            'payer-insights': 'pattern-analysis'
        };

        const mappedAgentId = useCaseToAgentMap[useCaseId] || 'data-collection';

        // Return a simple agent configuration that will be populated by the service
        return [
            {
                id: mappedAgentId,
                name: 'Processing Agent',
                description: 'Executing use case logic',
                status: 'idle',
                logs: []
            }
        ];
    };

    // Calculate stats
    const stats = {
        total: USE_CASES.length,
        completed: Object.values(useCaseStatuses).filter(status => status === 'completed').length,
        running: Object.values(useCaseStatuses).filter(status => status === 'running').length,
        error: Object.values(useCaseStatuses).filter(status => status === 'error').length
    };

    return (
        <>
            <GridContainer>
                {Object.entries(categorizedUseCases).map(([category, cases]) => (
                    <React.Fragment key={category}>
                        <CategoryHeader>
                            <CategoryTitle>{category}</CategoryTitle>
                            <CategorySubtitle>
                                {cases.length} use {cases.length === 1 ? 'case' : 'cases'} available
                            </CategorySubtitle>
                        </CategoryHeader>

                        {cases.map((useCase, index) => (
                            <motion.div
                                key={useCase.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <UseCaseCard
                                    id={useCase.id}
                                    title={useCase.title}
                                    description={useCase.description}
                                    status={useCaseStatuses[useCase.id] || 'idle'}
                                    icon={useCase.icon}
                                    onLaunch={handleLaunchUseCase}
                                    onViewLogs={handleViewLogs}
                                    onExport={handleExportResults}
                                    onReset={handleResetUseCase}
                                />
                            </motion.div>
                        ))}
                    </React.Fragment>
                ))}
            </GridContainer>

            <AnimatePresence>
                {isExecuting && (
                    <LoadingOverlay
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <LoadingCard
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                        >
                            <LoadingIcon
                                animate={{ rotate: 360 }}
                                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                            >
                                <FiRefreshCw />
                            </LoadingIcon>

                            <LoadingTitle>
                                {USE_CASES.find(uc => useCaseStatuses[uc.id] === 'running')?.title}
                            </LoadingTitle>

                            <LoadingMessage>{currentStep}</LoadingMessage>

                            <ProgressBar>
                                <ProgressFill
                                    initial={{ width: 0 }}
                                    animate={{ width: `${executionProgress}%` }}
                                    transition={{ duration: 0.5 }}
                                />
                            </ProgressBar>

                            <StatsRow>
                                <StatItem>
                                    <StatValue>{stats.completed}</StatValue>
                                    <StatLabel>Completed</StatLabel>
                                </StatItem>
                                <StatItem>
                                    <StatValue>{stats.running}</StatValue>
                                    <StatLabel>Running</StatLabel>
                                </StatItem>
                                <StatItem>
                                    <StatValue>{stats.total}</StatValue>
                                    <StatLabel>Total</StatLabel>
                                </StatItem>
                            </StatsRow>
                        </LoadingCard>
                    </LoadingOverlay>
                )}
            </AnimatePresence>

            {/* Agent Canvas Modal */}
            <AgentCanvasModal
                isOpen={showAgentCanvas}
                onClose={() => {
                    setShowAgentCanvas(false);
                    setActiveUseCase(null);
                    setAgents([]);
                }}
                useCaseId={activeUseCase?.id || ''}
                useCaseTitle={activeUseCase?.title || 'Executing Use Case'}
                agents={agents}
            />

            {/* Report Viewer */}
            {reports.length > 0 && (
                <>
                    <ReportViewer
                        reports={reports}
                        onClose={() => setShowReportViewer(false)}
                    />

                    {!showReportViewer && (
                        <ReportButton onClick={() => setShowReportViewer(true)}>
                            <FiFileText />
                            View Reports
                            <span className="badge">{reports.length}</span>
                        </ReportButton>
                    )}
                </>
            )}
        </>
    );
};

export default UseCaseCardGrid;