import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FaBug, FaTimes, FaDownload, FaTrash, FaFilter } from 'react-icons/fa';
import { diagnosticLogger, LogEntry } from '../utils/diagnosticLogger';

const PanelContainer = styled(motion.div)`
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 400px;
  max-height: 600px;
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 12px;
  box-shadow: ${props => props.theme.shadows.xl};
  z-index: 9999;
  display: flex;
  flex-direction: column;
`;

const PanelHeader = styled.div`
  padding: 16px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: ${props => props.theme.colors.primary};
  color: white;
  border-radius: 12px 12px 0 0;
`;

const PanelTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 8px;
`;

const IconButton = styled.button`
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
  }
`;

const FilterBar = styled.div`
  padding: 12px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

const FilterButton = styled.button<{ $active: boolean }>`
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid ${props => props.$active ? props.theme.colors.primary : props.theme.colors.border};
  background: ${props => props.$active ? props.theme.colors.primary + '20' : 'transparent'};
  color: ${props => props.$active ? props.theme.colors.primary : props.theme.colors.textSecondary};
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: ${props => props.theme.colors.primary};
  }
`;

const LogsContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 12px;
  max-height: 400px;
`;

const LogItem = styled.div<{ $level: string }>`
  padding: 8px 12px;
  margin-bottom: 8px;
  border-radius: 6px;
  font-size: 12px;
  font-family: 'Monaco', 'Consolas', monospace;
  background: ${props => {
        switch (props.$level) {
            case 'error': return props.theme.colors.errorRed + '10';
            case 'warn': return props.theme.colors.warningOrange + '10';
            case 'info': return props.theme.colors.primary + '10';
            default: return props.theme.colors.backgroundDark;
        }
    }};
  border-left: 3px solid ${props => {
        switch (props.$level) {
            case 'error': return props.theme.colors.errorRed;
            case 'warn': return props.theme.colors.warningOrange;
            case 'info': return props.theme.colors.primary;
            default: return props.theme.colors.border;
        }
    }};
`;

const LogTime = styled.span`
  color: ${props => props.theme.colors.textSecondary};
  margin-right: 8px;
`;

const LogCategory = styled.span`
  color: ${props => props.theme.colors.primary};
  font-weight: 600;
  margin-right: 8px;
`;

const LogAction = styled.span`
  color: ${props => props.theme.colors.text};
  font-weight: 500;
`;

const LogDetails = styled.div`
  margin-top: 4px;
  color: ${props => props.theme.colors.textSecondary};
  font-size: 11px;
  white-space: pre-wrap;
  word-break: break-word;
`;

const StatsBar = styled.div`
  padding: 12px;
  border-top: 1px solid ${props => props.theme.colors.border};
  display: flex;
  justify-content: space-around;
  background: ${props => props.theme.colors.backgroundDark};
  border-radius: 0 0 12px 12px;
`;

const StatItem = styled.div`
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 18px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
`;

const StatLabel = styled.div`
  font-size: 11px;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
`;

const ToggleButton = styled(motion.button)`
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  cursor: pointer;
  box-shadow: ${props => props.theme.shadows.lg};
  z-index: 9998;

  &:hover {
    transform: scale(1.1);
  }
`;

export const DiagnosticPanel: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [filter, setFilter] = useState<string>('all');
    const [updateCounter, setUpdateCounter] = useState(0);

    useEffect(() => {
        // Check if diagnostic mode is enabled
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('debug') === 'true') {
            setIsOpen(true);
        }

        // Update logs every second
        const interval = setInterval(() => {
            if (diagnosticLogger.isEnabled()) {
                setLogs(diagnosticLogger.getLogs());
                setUpdateCounter(prev => prev + 1);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    const filteredLogs = filter === 'all'
        ? logs
        : filter === 'errors'
            ? logs.filter(log => log.level === 'error' || log.level === 'warn')
            : logs.filter(log => log.category === filter);

    const handleExport = () => {
        const report = diagnosticLogger.generateReport();
        const blob = new Blob([report], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `diagnostic-report-${new Date().toISOString()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleClear = () => {
        diagnosticLogger.clearLogs();
        setLogs([]);
    };

    const formatTime = (timestamp: string) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('en-US', {
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    const formatDetails = (details: any) => {
        if (!details) return '';
        if (typeof details === 'string') return details;
        return JSON.stringify(details, null, 2);
    };

    const stats = {
        total: logs.length,
        errors: logs.filter(l => l.level === 'error').length,
        warnings: logs.filter(l => l.level === 'warn').length,
        api: logs.filter(l => l.category === 'API').length
    };

    if (!diagnosticLogger.isEnabled()) {
        return null;
    }

    return (
        <>
            <AnimatePresence>
                {isOpen ? (
                    <PanelContainer
                        initial={{ opacity: 0, y: 100, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 100, scale: 0.9 }}
                        transition={{ type: 'spring', damping: 25 }}
                    >
                        <PanelHeader>
                            <PanelTitle>
                                <FaBug />
                                Diagnostic Panel
                            </PanelTitle>
                            <HeaderActions>
                                <IconButton onClick={handleExport} title="Export logs">
                                    <FaDownload />
                                </IconButton>
                                <IconButton onClick={handleClear} title="Clear logs">
                                    <FaTrash />
                                </IconButton>
                                <IconButton onClick={() => setIsOpen(false)} title="Close">
                                    <FaTimes />
                                </IconButton>
                            </HeaderActions>
                        </PanelHeader>

                        <FilterBar>
                            <FilterButton
                                $active={filter === 'all'}
                                onClick={() => setFilter('all')}
                            >
                                All ({logs.length})
                            </FilterButton>
                            <FilterButton
                                $active={filter === 'errors'}
                                onClick={() => setFilter('errors')}
                            >
                                Errors ({stats.errors + stats.warnings})
                            </FilterButton>
                            <FilterButton
                                $active={filter === 'API'}
                                onClick={() => setFilter('API')}
                            >
                                API ({stats.api})
                            </FilterButton>
                            <FilterButton
                                $active={filter === 'UI'}
                                onClick={() => setFilter('UI')}
                            >
                                UI ({logs.filter(l => l.category === 'UI').length})
                            </FilterButton>
                        </FilterBar>

                        <LogsContainer>
                            {filteredLogs.length === 0 ? (
                                <LogItem $level="info">
                                    <LogAction>No logs to display</LogAction>
                                </LogItem>
                            ) : (
                                filteredLogs.slice().reverse().map((log, index) => (
                                    <LogItem key={`${log.timestamp}-${index}`} $level={log.level}>
                                        <div>
                                            <LogTime>{formatTime(log.timestamp)}</LogTime>
                                            <LogCategory>[{log.category}]</LogCategory>
                                            <LogAction>{log.action}</LogAction>
                                        </div>
                                        {log.details && (
                                            <LogDetails>{formatDetails(log.details)}</LogDetails>
                                        )}
                                    </LogItem>
                                ))
                            )}
                        </LogsContainer>

                        <StatsBar>
                            <StatItem>
                                <StatValue>{stats.total}</StatValue>
                                <StatLabel>Total</StatLabel>
                            </StatItem>
                            <StatItem>
                                <StatValue>{stats.errors}</StatValue>
                                <StatLabel>Errors</StatLabel>
                            </StatItem>
                            <StatItem>
                                <StatValue>{stats.warnings}</StatValue>
                                <StatLabel>Warnings</StatLabel>
                            </StatItem>
                            <StatItem>
                                <StatValue>{stats.api}</StatValue>
                                <StatLabel>API Calls</StatLabel>
                            </StatItem>
                        </StatsBar>
                    </PanelContainer>
                ) : (
                    <ToggleButton
                        onClick={() => setIsOpen(true)}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <FaBug />
                    </ToggleButton>
                )}
            </AnimatePresence>
        </>
    );
};

export default DiagnosticPanel;