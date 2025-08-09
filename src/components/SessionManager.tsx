import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiClock,
    FiActivity,
    FiDownload,
    FiRefreshCw,
    FiUser,
    FiTrendingUp,
    FiFileText,
    FiX
} from 'react-icons/fi';
import useDemoStore from '../state/demoStore';
import { useToastContext } from '../contexts/ToastContext';

interface SessionStats {
    duration: string;
    actionsCount: number;
    viewsCount: number;
    interactionsCount: number;
    reportsGenerated: number;
    useCasesExecuted: number;
}

const SessionContainer = styled(motion.div)`
  position: fixed;
  bottom: 20px;
  left: 20px;
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  padding: 16px;
  z-index: 100;
  min-width: 280px;
`;

const SessionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
`;

const SessionTitle = styled.h4`
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const SessionActions = styled.div`
  display: flex;
  gap: 8px;
`;

const ActionButton = styled.button`
  background: none;
  border: none;
  width: 28px;
  height: 28px;
  border-radius: 6px;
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

  &.danger:hover {
    background: ${props => props.theme.colors.error}20;
    color: ${props => props.theme.colors.error};
  }
`;

const SessionInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
`;

const InfoItem = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};

  svg {
    color: ${props => props.theme.colors.primary};
  }
`;

const SessionStats = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
`;

const StatCard = styled.div`
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 2px;
`;

const StatLabel = styled.div`
  font-size: 10px;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const ActivityTimeline = styled.div`
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid ${props => props.theme.colors.border};
  max-height: 200px;
  overflow-y: auto;
`;

const TimelineTitle = styled.h5`
  font-size: 12px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0 0 8px 0;
`;

const TimelineItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 11px;
  color: ${props => props.theme.colors.textSecondary};

  &:last-child {
    margin-bottom: 0;
  }
`;

const TimelineIcon = styled.div`
  width: 20px;
  height: 20px;
  border-radius: 4px;
  background: ${props => props.theme.colors.primary}15;
  color: ${props => props.theme.colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 10px;
`;

const TimelineContent = styled.div`
  flex: 1;
`;

const TimelineTime = styled.span`
  font-size: 10px;
  color: ${props => props.theme.colors.textSecondary}80;
  margin-left: 4px;
`;

const MinimizedButton = styled(motion.button)`
  position: fixed;
  bottom: 20px;
  left: 20px;
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  border-radius: 12px;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 100;
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
  }
`;

const SessionManager: React.FC = () => {
    const toast = useToastContext();
    const {
        sessionId,
        sessionStartTime,
        recordedActions,
        currentPersona,
        startSession,
        endSession,
        clearRecordedActions
    } = useDemoStore();

    const [isMinimized, setIsMinimized] = useState(false);
    const [sessionStats, setSessionStats] = useState<SessionStats>({
        duration: '0m',
        actionsCount: 0,
        viewsCount: 0,
        interactionsCount: 0,
        reportsGenerated: 0,
        useCasesExecuted: 0
    });

    // Start session on mount if not already started
    useEffect(() => {
        if (!sessionStartTime) {
            startSession();
        }
    }, [sessionStartTime, startSession]);

    // Update session stats
    useEffect(() => {
        if (!sessionStartTime) return;

        const updateStats = () => {
            const start = new Date(sessionStartTime).getTime();
            const now = Date.now();
            const duration = Math.floor((now - start) / 60000);

            const stats: SessionStats = {
                duration: duration < 60 ? `${duration}m` : `${Math.floor(duration / 60)}h ${duration % 60}m`,
                actionsCount: recordedActions.length,
                viewsCount: recordedActions.filter(a => a.action === 'view').length,
                interactionsCount: recordedActions.filter(a =>
                    ['click', 'edit', 'submit'].includes(a.action)
                ).length,
                reportsGenerated: recordedActions.filter(a => a.action === 'report_generated').length,
                useCasesExecuted: recordedActions.filter(a => a.action === 'usecase_executed').length
            };

            setSessionStats(stats);
        };

        updateStats();
        const interval = setInterval(updateStats, 60000); // Update every minute

        return () => clearInterval(interval);
    }, [sessionStartTime, recordedActions]);

    const handleExportSession = () => {
        const sessionData = {
            sessionId,
            startTime: sessionStartTime,
            endTime: new Date().toISOString(),
            persona: currentPersona,
            stats: sessionStats,
            actions: recordedActions
        };

        const blob = new Blob([JSON.stringify(sessionData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `session-${sessionId}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        toast.success('Session exported', 'Session data saved successfully');
    };

    const handleResetSession = () => {
        endSession();
        clearRecordedActions();
        setTimeout(() => {
            startSession();
        }, 100);

        toast.info('Session reset', 'New session started');
    };

    const getActionIcon = (action: string) => {
        switch (action) {
            case 'view':
            case 'navigate':
                return <FiActivity size={10} />;
            case 'click':
            case 'edit':
            case 'submit':
                return <FiTrendingUp size={10} />;
            case 'report_generated':
                return <FiFileText size={10} />;
            case 'usecase_executed':
                return <FiRefreshCw size={10} />;
            case 'persona_switch':
                return <FiUser size={10} />;
            default:
                return <FiActivity size={10} />;
        }
    };

    const formatTime = (timestamp: string) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const getRecentActions = () => {
        return recordedActions.slice(-5).reverse();
    };

    if (isMinimized) {
        return (
            <MinimizedButton
                onClick={() => setIsMinimized(false)}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
            >
                <FiClock size={14} />
                Session: {sessionStats.duration}
            </MinimizedButton>
        );
    }

    return (
        <AnimatePresence>
            <SessionContainer
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 100, opacity: 0 }}
                transition={{ duration: 0.3 }}
            >
                <SessionHeader>
                    <SessionTitle>
                        <FiActivity />
                        Session Manager
                    </SessionTitle>
                    <SessionActions>
                        <ActionButton onClick={handleExportSession} title="Export session">
                            <FiDownload size={14} />
                        </ActionButton>
                        <ActionButton onClick={handleResetSession} className="danger" title="Reset session">
                            <FiRefreshCw size={14} />
                        </ActionButton>
                        <ActionButton onClick={() => setIsMinimized(true)} title="Minimize">
                            <FiX size={14} />
                        </ActionButton>
                    </SessionActions>
                </SessionHeader>

                <SessionInfo>
                    <InfoItem>
                        <FiClock size={12} />
                        {sessionStats.duration}
                    </InfoItem>
                    <InfoItem>
                        <FiUser size={12} />
                        {currentPersona}
                    </InfoItem>
                    <InfoItem>
                        <FiActivity size={12} />
                        {sessionStats.actionsCount} actions
                    </InfoItem>
                </SessionInfo>

                <SessionStats>
                    <StatCard>
                        <StatValue>{sessionStats.viewsCount}</StatValue>
                        <StatLabel>Views</StatLabel>
                    </StatCard>
                    <StatCard>
                        <StatValue>{sessionStats.interactionsCount}</StatValue>
                        <StatLabel>Interactions</StatLabel>
                    </StatCard>
                    <StatCard>
                        <StatValue>{sessionStats.reportsGenerated}</StatValue>
                        <StatLabel>Reports</StatLabel>
                    </StatCard>
                </SessionStats>

                {recordedActions.length > 0 && (
                    <ActivityTimeline>
                        <TimelineTitle>Recent Activity</TimelineTitle>
                        {getRecentActions().map((action, index) => (
                            <TimelineItem key={index}>
                                <TimelineIcon>
                                    {getActionIcon(action.action)}
                                </TimelineIcon>
                                <TimelineContent>
                                    {action.action.replace(/_/g, ' ')} - {action.component}
                                    <TimelineTime>{formatTime(action.timestamp)}</TimelineTime>
                                </TimelineContent>
                            </TimelineItem>
                        ))}
                    </ActivityTimeline>
                )}
            </SessionContainer>
        </AnimatePresence>
    );
};

export default SessionManager;