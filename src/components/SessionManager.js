import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FiClock, FiActivity, FiDownload, FiRefreshCw, FiUser, FiTrendingUp, FiFileText, FiX } from 'react-icons/fi';
import useDemoStore from '../state/demoStore';
import { useToastContext } from '../contexts/ToastContext';
const SessionContainer = styled(motion.div) `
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
const SessionHeader = styled.div `
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
`;
const SessionTitle = styled.h4 `
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;
const SessionActions = styled.div `
  display: flex;
  gap: 8px;
`;
const ActionButton = styled.button `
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
const SessionInfo = styled.div `
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
`;
const InfoItem = styled.div `
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};

  svg {
    color: ${props => props.theme.colors.primary};
  }
`;
const SessionStats = styled.div `
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
`;
const StatCard = styled.div `
  text-align: center;
`;
const StatValue = styled.div `
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 2px;
`;
const StatLabel = styled.div `
  font-size: 10px;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;
const ActivityTimeline = styled.div `
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid ${props => props.theme.colors.border};
  max-height: 200px;
  overflow-y: auto;
`;
const TimelineTitle = styled.h5 `
  font-size: 12px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0 0 8px 0;
`;
const TimelineItem = styled.div `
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
const TimelineIcon = styled.div `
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
const TimelineContent = styled.div `
  flex: 1;
`;
const TimelineTime = styled.span `
  font-size: 10px;
  color: ${props => props.theme.colors.textSecondary}80;
  margin-left: 4px;
`;
const MinimizedButton = styled(motion.button) `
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
const SessionManager = () => {
    const toast = useToastContext();
    const { sessionId, sessionStartTime, recordedActions, currentPersona, startSession, endSession, clearRecordedActions } = useDemoStore();
    const [isMinimized, setIsMinimized] = useState(false);
    const [sessionStats, setSessionStats] = useState({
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
        if (!sessionStartTime)
            return;
        const updateStats = () => {
            const start = new Date(sessionStartTime).getTime();
            const now = Date.now();
            const duration = Math.floor((now - start) / 60000);
            const stats = {
                duration: duration < 60 ? `${duration}m` : `${Math.floor(duration / 60)}h ${duration % 60}m`,
                actionsCount: recordedActions.length,
                viewsCount: recordedActions.filter(a => a.action === 'view').length,
                interactionsCount: recordedActions.filter(a => ['click', 'edit', 'submit'].includes(a.action)).length,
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
    const getActionIcon = (action) => {
        switch (action) {
            case 'view':
            case 'navigate':
                return _jsx(FiActivity, { size: 10 });
            case 'click':
            case 'edit':
            case 'submit':
                return _jsx(FiTrendingUp, { size: 10 });
            case 'report_generated':
                return _jsx(FiFileText, { size: 10 });
            case 'usecase_executed':
                return _jsx(FiRefreshCw, { size: 10 });
            case 'persona_switch':
                return _jsx(FiUser, { size: 10 });
            default:
                return _jsx(FiActivity, { size: 10 });
        }
    };
    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };
    const getRecentActions = () => {
        return recordedActions.slice(-5).reverse();
    };
    if (isMinimized) {
        return (_jsxs(MinimizedButton, { onClick: () => setIsMinimized(false), initial: { scale: 0.9, opacity: 0 }, animate: { scale: 1, opacity: 1 }, exit: { scale: 0.9, opacity: 0 }, children: [_jsx(FiClock, { size: 14 }), "Session: ", sessionStats.duration] }));
    }
    return (_jsx(AnimatePresence, { children: _jsxs(SessionContainer, { initial: { y: 100, opacity: 0 }, animate: { y: 0, opacity: 1 }, exit: { y: 100, opacity: 0 }, transition: { duration: 0.3 }, children: [_jsxs(SessionHeader, { children: [_jsxs(SessionTitle, { children: [_jsx(FiActivity, {}), "Session Manager"] }), _jsxs(SessionActions, { children: [_jsx(ActionButton, { onClick: handleExportSession, title: "Export session", children: _jsx(FiDownload, { size: 14 }) }), _jsx(ActionButton, { onClick: handleResetSession, className: "danger", title: "Reset session", children: _jsx(FiRefreshCw, { size: 14 }) }), _jsx(ActionButton, { onClick: () => setIsMinimized(true), title: "Minimize", children: _jsx(FiX, { size: 14 }) })] })] }), _jsxs(SessionInfo, { children: [_jsxs(InfoItem, { children: [_jsx(FiClock, { size: 12 }), sessionStats.duration] }), _jsxs(InfoItem, { children: [_jsx(FiUser, { size: 12 }), currentPersona] }), _jsxs(InfoItem, { children: [_jsx(FiActivity, { size: 12 }), sessionStats.actionsCount, " actions"] })] }), _jsxs(SessionStats, { children: [_jsxs(StatCard, { children: [_jsx(StatValue, { children: sessionStats.viewsCount }), _jsx(StatLabel, { children: "Views" })] }), _jsxs(StatCard, { children: [_jsx(StatValue, { children: sessionStats.interactionsCount }), _jsx(StatLabel, { children: "Interactions" })] }), _jsxs(StatCard, { children: [_jsx(StatValue, { children: sessionStats.reportsGenerated }), _jsx(StatLabel, { children: "Reports" })] })] }), recordedActions.length > 0 && (_jsxs(ActivityTimeline, { children: [_jsx(TimelineTitle, { children: "Recent Activity" }), getRecentActions().map((action, index) => (_jsxs(TimelineItem, { children: [_jsx(TimelineIcon, { children: getActionIcon(action.action) }), _jsxs(TimelineContent, { children: [action.action.replace(/_/g, ' '), " - ", action.component, _jsx(TimelineTime, { children: formatTime(action.timestamp) })] })] }, index)))] }))] }) }));
};
export default SessionManager;
