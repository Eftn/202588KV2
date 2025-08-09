import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCheckCircle, FiXCircle, FiAlertTriangle, FiInfo, FiRefreshCw, FiFileText } from 'react-icons/fi';
import { ModalMonitor, ModalTestResult } from '../../agents/KokaviyahsGuard/agents/monitoring/ModalMonitor';
import { useToastContext } from '../../contexts/ToastContext';

const Container = styled.div`
    padding: 24px;
    background: ${props => props.theme.colors.background};
    min-height: 100vh;
`;

const Header = styled.div`
    margin-bottom: 32px;
`;

const Title = styled.h1`
    font-size: 32px;
    font-weight: 700;
    color: ${props => props.theme.colors.text};
    margin-bottom: 8px;
`;

const Subtitle = styled.p`
    font-size: 16px;
    color: ${props => props.theme.colors.textSecondary};
`;

const ControlBar = styled.div`
    display: flex;
    gap: 16px;
    margin-bottom: 24px;
    align-items: center;
`;

const Button = styled(motion.button)`
    padding: 10px 20px;
    border-radius: 8px;
    border: none;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    transition: all 0.2s;
    
    &.primary {
        background: ${props => props.theme.colors.primary};
        color: white;
        
        &:hover {
            background: ${props => props.theme.colors.primaryDark};
        }
    }
    
    &.secondary {
        background: ${props => props.theme.colors.surface};
        color: ${props => props.theme.colors.text};
        border: 1px solid ${props => props.theme.colors.border};
        
        &:hover {
            background: ${props => props.theme.colors.gray100};
        }
    }
    
    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
`;

const SummaryCards = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
    margin-bottom: 32px;
`;

const SummaryCard = styled(motion.div)<{ $status: 'pass' | 'fail' | 'warning' | 'info' }>`
    background: ${props => props.theme.colors.surface};
    border-radius: 12px;
    padding: 20px;
    border: 1px solid ${props => {
        switch (props.$status) {
            case 'pass': return '#10b981';
            case 'fail': return '#ef4444';
            case 'warning': return '#f59e0b';
            default: return props.theme.colors.border;
        }
    }};
`;

const CardTitle = styled.div`
    font-size: 14px;
    color: ${props => props.theme.colors.textSecondary};
    margin-bottom: 8px;
`;

const CardValue = styled.div`
    font-size: 28px;
    font-weight: 700;
    color: ${props => props.theme.colors.text};
`;

const CardSubtext = styled.div`
    font-size: 12px;
    color: ${props => props.theme.colors.textSecondary};
    margin-top: 4px;
`;

const ResultsSection = styled.div`
    background: ${props => props.theme.colors.surface};
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 24px;
`;

const SectionTitle = styled.h2`
    font-size: 20px;
    font-weight: 600;
    color: ${props => props.theme.colors.text};
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    gap: 8px;
`;

const CategorySection = styled.div`
    margin-bottom: 24px;
`;

const CategoryTitle = styled.h3`
    font-size: 16px;
    font-weight: 600;
    color: ${props => props.theme.colors.text};
    margin-bottom: 12px;
    padding: 8px 12px;
    background: ${props => props.theme.colors.gray100};
    border-radius: 8px;
    display: flex;
    justify-content: space-between;
    align-items: center;
`;

const ModalList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
`;

const ModalItem = styled(motion.div)<{ $status: 'pass' | 'fail' | 'warning' }>`
    padding: 12px 16px;
    background: ${props => props.theme.colors.background};
    border-radius: 8px;
    border: 1px solid ${props => {
        switch (props.$status) {
            case 'pass': return '#10b981';
            case 'fail': return '#ef4444';
            case 'warning': return '#f59e0b';
        }
    }};
    display: flex;
    justify-content: space-between;
    align-items: center;
`;

const ModalName = styled.div`
    font-weight: 500;
    color: ${props => props.theme.colors.text};
    display: flex;
    align-items: center;
    gap: 8px;
`;

const StatusIcon = styled.div<{ $status: 'pass' | 'fail' | 'warning' }>`
    color: ${props => {
        switch (props.$status) {
            case 'pass': return '#10b981';
            case 'fail': return '#ef4444';
            case 'warning': return '#f59e0b';
        }
    }};
`;

const IssuesList = styled.ul`
    margin-top: 8px;
    margin-left: 24px;
    font-size: 14px;
    color: ${props => props.theme.colors.textSecondary};
`;

const RecommendationsList = styled.div`
    margin-top: 16px;
    padding: 16px;
    background: ${props => props.theme.colors.gray100};
    border-radius: 8px;
`;

const RecommendationItem = styled.div`
    padding: 8px 0;
    font-size: 14px;
    color: ${props => props.theme.colors.text};
    display: flex;
    align-items: start;
    gap: 8px;
    
    svg {
        flex-shrink: 0;
        margin-top: 2px;
    }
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

const LoadingContent = styled(motion.div)`
    background: ${props => props.theme.colors.surface};
    padding: 32px;
    border-radius: 12px;
    text-align: center;
`;

const LoadingText = styled.div`
    margin-top: 16px;
    font-size: 18px;
    color: ${props => props.theme.colors.text};
`;

export const ModalTestingDashboard: React.FC = () => {
    const [isRunning, setIsRunning] = useState(false);
    const [testResults, setTestResults] = useState<Map<string, ModalTestResult>>(new Map());
    const [summary, setSummary] = useState<any>(null);
    const [modalMonitor] = useState(() => new ModalMonitor());
    const toast = useToastContext();

    useEffect(() => {
        // Set up event listeners
        modalMonitor.on('modalTested', (result: ModalTestResult) => {
            setTestResults(prev => {
                const newMap = new Map(prev);
                newMap.set(result.modalName, result);
                return newMap;
            });
        });

        modalMonitor.on('testComplete', (testSummary: any) => {
            setSummary(testSummary);
            setIsRunning(false);
            toast.success('Modal Testing Complete', `Tested ${testSummary.totalModals} modals`);
        });

        return () => {
            modalMonitor.removeAllListeners();
        };
    }, [modalMonitor, toast]);

    const runTests = async () => {
        setIsRunning(true);
        setTestResults(new Map());
        setSummary(null);
        
        toast.info('Starting Modal Tests', 'Testing all modals for issues...');
        
        try {
            await modalMonitor.initialize();
            await modalMonitor.start();
        } catch (error) {
            console.error('Error running modal tests:', error);
            toast.error('Test Failed', 'Failed to run modal tests');
            setIsRunning(false);
        }
    };

    const exportReport = () => {
        if (!summary) return;

        const report = {
            timestamp: new Date().toISOString(),
            summary: {
                total: summary.totalModals,
                passed: summary.passedModals,
                failed: summary.failedModals,
                warnings: summary.warningModals,
                successRate: summary.successRate
            },
            categorySummary: summary.categorySummary,
            detailedResults: summary.detailedResults
        };

        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `modal-test-report-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        toast.success('Report Exported', 'Modal test report has been downloaded');
    };

    const getStatusIcon = (status: 'pass' | 'fail' | 'warning') => {
        switch (status) {
            case 'pass': return <FiCheckCircle />;
            case 'fail': return <FiXCircle />;
            case 'warning': return <FiAlertTriangle />;
        }
    };

    const groupResultsByCategory = () => {
        const grouped: Record<string, ModalTestResult[]> = {};
        
        const modals = [
            { name: 'SystemHealthModal', category: 'Admin' },
            { name: 'UserManagementModal', category: 'Admin' },
            { name: 'SystemBackupModal', category: 'Admin' },
            { name: 'AIAgentConfigModal', category: 'Admin' },
            { name: 'LogViewerModal', category: 'Admin' },
            { name: 'ExecutiveDashboardModal', category: 'Executive' },
            { name: 'ShareModal', category: 'Executive' },
            { name: 'MetricDetailModal', category: 'Executive' },
            { name: 'DenialReasonClaimsModal', category: 'Executive' },
            { name: 'ClaimDetailsModalEnhanced', category: 'Claims' },
            { name: 'ClaimDetailsModal', category: 'Claims' },
            { name: 'ClaimDetailModal', category: 'Claims' },
            { name: 'NPIModal', category: 'Appeals' },
            { name: 'AppealEditorModal', category: 'Appeals' },
            { name: 'AppealDetailModal', category: 'Appeals' },
            { name: 'AppealListModal', category: 'Appeals' },
            { name: 'ComplianceDetailModal', category: 'Compliance' },
            { name: 'CategoryDetailModal', category: 'Compliance' },
            { name: 'ActivityDetailModal', category: 'Compliance' },
            { name: 'AuditTrailModal', category: 'RCM' },
            { name: 'DenialDetailsModal', category: 'Other' },
            { name: 'ShareModal (Generic)', category: 'Other' },
            { name: 'ResetManager', category: 'Other' },
            { name: 'WebhookConfig', category: 'Other' },
            { name: 'AgentCanvasModal', category: 'Other' },
            { name: 'FeedbackModal', category: 'ClaimReview' },
            { name: 'BulkConfirmModal', category: 'ClaimReview' },
            { name: 'DetailModal', category: 'ClaimReview' },
            { name: 'AgentModal', category: 'Denial' }
        ];

        modals.forEach(modal => {
            const result = testResults.get(modal.name);
            if (result) {
                if (!grouped[modal.category]) {
                    grouped[modal.category] = [];
                }
                grouped[modal.category].push(result);
            }
        });

        return grouped;
    };

    return (
        <Container>
            <Header>
                <Title>Modal Testing Dashboard</Title>
                <Subtitle>Test all modals for static data, loading errors, and dynamic integration</Subtitle>
            </Header>

            <ControlBar>
                <Button
                    className="primary"
                    onClick={runTests}
                    disabled={isRunning}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    <FiRefreshCw className={isRunning ? 'spinning' : ''} />
                    {isRunning ? 'Running Tests...' : 'Run Modal Tests'}
                </Button>
                
                {summary && (
                    <Button
                        className="secondary"
                        onClick={exportReport}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <FiFileText />
                        Export Report
                    </Button>
                )}
            </ControlBar>

            {summary && (
                <>
                    <SummaryCards>
                        <SummaryCard
                            $status="info"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <CardTitle>Total Modals</CardTitle>
                            <CardValue>{summary.totalModals}</CardValue>
                            <CardSubtext>Modals tested</CardSubtext>
                        </SummaryCard>

                        <SummaryCard
                            $status="pass"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                        >
                            <CardTitle>Passed</CardTitle>
                            <CardValue>{summary.passedModals}</CardValue>
                            <CardSubtext>No issues found</CardSubtext>
                        </SummaryCard>

                        <SummaryCard
                            $status="warning"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            <CardTitle>Warnings</CardTitle>
                            <CardValue>{summary.warningModals}</CardValue>
                            <CardSubtext>Minor issues</CardSubtext>
                        </SummaryCard>

                        <SummaryCard
                            $status="fail"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <CardTitle>Failed</CardTitle>
                            <CardValue>{summary.failedModals}</CardValue>
                            <CardSubtext>Critical issues</CardSubtext>
                        </SummaryCard>
                    </SummaryCards>

                    <ResultsSection>
                        <SectionTitle>
                            <FiFileText />
                            Detailed Results by Category
                        </SectionTitle>

                        {Object.entries(groupResultsByCategory()).map(([category, results]) => (
                            <CategorySection key={category}>
                                <CategoryTitle>
                                    {category}
                                    <span>
                                        {results.filter(r => r.status === 'pass').length}/{results.length} passed
                                    </span>
                                </CategoryTitle>
                                
                                <ModalList>
                                    {results.map(result => (
                                        <ModalItem
                                            key={result.modalName}
                                            $status={result.status}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            whileHover={{ x: 4 }}
                                        >
                                            <div>
                                                <ModalName>
                                                    <StatusIcon $status={result.status}>
                                                        {getStatusIcon(result.status)}
                                                    </StatusIcon>
                                                    {result.modalName}
                                                </ModalName>
                                                
                                                {result.issues.length > 0 && (
                                                    <IssuesList>
                                                        {result.issues.map((issue, idx) => (
                                                            <li key={idx}>{issue}</li>
                                                        ))}
                                                    </IssuesList>
                                                )}
                                            </div>
                                        </ModalItem>
                                    ))}
                                </ModalList>
                            </CategorySection>
                        ))}

                        {summary.detailedResults.some((r: ModalTestResult) => r.recommendations.length > 0) && (
                            <RecommendationsList>
                                <SectionTitle>
                                    <FiInfo />
                                    Recommendations
                                </SectionTitle>
                                {summary.detailedResults
                                    .filter((r: ModalTestResult) => r.recommendations.length > 0)
                                    .map((result: ModalTestResult) => (
                                        <div key={result.modalName}>
                                            <strong>{result.modalName}:</strong>
                                            {result.recommendations.map((rec, idx) => (
                                                <RecommendationItem key={idx}>
                                                    <FiInfo size={16} />
                                                    {rec}
                                                </RecommendationItem>
                                            ))}
                                        </div>
                                    ))}
                            </RecommendationsList>
                        )}
                    </ResultsSection>
                </>
            )}

            <AnimatePresence>
                {isRunning && (
                    <LoadingOverlay
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <LoadingContent
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.9 }}
                        >
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            >
                                <FiRefreshCw size={48} />
                            </motion.div>
                            <LoadingText>Testing Modals...</LoadingText>
                            <div style={{ marginTop: 8, fontSize: 14, color: '#666' }}>
                                {testResults.size} of {29} modals tested
                            </div>
                        </LoadingContent>
                    </LoadingOverlay>
                )}
            </AnimatePresence>

            <style>{`
                .spinning {
                    animation: spin 1s linear infinite;
                }
                
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </Container>
    );
};

export default ModalTestingDashboard;