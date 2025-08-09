import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTerminal, FaTimes, FaDownload, FaTrash, FaFilter } from 'react-icons/fa';
import { consoleCapture, ConsoleLog, formatConsoleLog } from '../utils/consoleLogCapture';

const ViewerContainer = styled(motion.div)`
  position: fixed;
  bottom: 80px;
  right: 20px;
  width: 500px;
  max-height: 400px;
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 12px;
  box-shadow: ${props => props.theme.shadows.xl};
  z-index: 9998;
  display: flex;
  flex-direction: column;
  font-family: 'Monaco', 'Consolas', monospace;
`;

const ViewerHeader = styled.div`
  padding: 12px 16px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: ${props => props.theme.colors.backgroundDark};
  border-radius: 12px 12px 0 0;
`;

const ViewerTitle = styled.h4`
  font-size: 14px;
  font-weight: 600;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${props => props.theme.colors.text};
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 8px;
`;

const IconButton = styled.button`
  background: transparent;
  border: 1px solid ${props => props.theme.colors.border};
  color: ${props => props.theme.colors.textSecondary};
  width: 28px;
  height: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 12px;

  &:hover {
    background: ${props => props.theme.colors.backgroundLight};
    color: ${props => props.theme.colors.text};
  }
`;

const FilterBar = styled.div`
  padding: 8px 12px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  gap: 6px;
  background: ${props => props.theme.colors.background};
`;

const FilterButton = styled.button<{ $active: boolean; $type: string }>`
  padding: 4px 10px;
  border-radius: 4px;
  border: 1px solid ${props => props.$active ?
        props.$type === 'error' ? props.theme.colors.errorRed :
            props.$type === 'warn' ? props.theme.colors.warningOrange :
                props.$type === 'info' ? props.theme.colors.primary :
                    props.theme.colors.border : props.theme.colors.border};
  background: ${props => props.$active ?
        props.$type === 'error' ? props.theme.colors.errorRed + '20' :
            props.$type === 'warn' ? props.theme.colors.warningOrange + '20' :
                props.$type === 'info' ? props.theme.colors.primary + '20' :
                    'transparent' : 'transparent'};
  color: ${props => props.$active ?
        props.$type === 'error' ? props.theme.colors.errorRed :
            props.$type === 'warn' ? props.theme.colors.warningOrange :
                props.$type === 'info' ? props.theme.colors.primary :
                    props.theme.colors.text : props.theme.colors.textSecondary};
  font-size: 11px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;

  &:hover {
    opacity: 0.8;
  }
`;

const LogsContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 8px;
  background: #1a1a1a;
`;

const LogItem = styled.div<{ $type: string }>`
  padding: 4px 8px;
  margin-bottom: 2px;
  font-size: 11px;
  line-height: 1.4;
  color: ${props =>
        props.$type === 'error' ? '#ff6b6b' :
            props.$type === 'warn' ? '#ffd93d' :
                props.$type === 'info' ? '#4dabf7' :
                    props.$type === 'debug' ? '#868e96' :
                        '#e9ecef'
    };
  white-space: pre-wrap;
  word-break: break-word;

  &:hover {
    background: rgba(255, 255, 255, 0.05);
  }
`;

const LogTime = styled.span`
  color: #868e96;
  margin-right: 8px;
`;

const LogType = styled.span<{ $type: string }>`
  color: ${props =>
        props.$type === 'error' ? '#ff6b6b' :
            props.$type === 'warn' ? '#ffd93d' :
                props.$type === 'info' ? '#4dabf7' :
                    props.$type === 'debug' ? '#868e96' :
                        '#e9ecef'
    };
  font-weight: 600;
  margin-right: 8px;
`;

const StatsBar = styled.div`
  padding: 8px 12px;
  border-top: 1px solid ${props => props.theme.colors.border};
  display: flex;
  justify-content: space-between;
  background: ${props => props.theme.colors.backgroundDark};
  border-radius: 0 0 12px 12px;
  font-size: 11px;
  color: ${props => props.theme.colors.textSecondary};
`;

const ToggleButton = styled(motion.button)`
  position: fixed;
  bottom: 20px;
  right: 80px;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: ${props => props.theme.colors.backgroundDark};
  color: ${props => props.theme.colors.text};
  border: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  cursor: pointer;
  box-shadow: ${props => props.theme.shadows.md};
  z-index: 9997;

  &:hover {
    transform: scale(1.1);
    background: ${props => props.theme.colors.background};
  }
`;

export const ConsoleViewer: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [logs, setLogs] = useState<ConsoleLog[]>([]);
    const [filter, setFilter] = useState<string>('all');
    const [stats, setStats] = useState(consoleCapture.getStats());

    useEffect(() => {
        // Initial load
        setLogs(consoleCapture.getLogs());
        setStats(consoleCapture.getStats());

        // Listen for new logs
        const handleNewLog = () => {
            setLogs(consoleCapture.getLogs());
            setStats(consoleCapture.getStats());
        };

        window.addEventListener('console-log', handleNewLog);

        // Update every second
        const interval = setInterval(() => {
            setLogs(consoleCapture.getLogs());
            setStats(consoleCapture.getStats());
        }, 1000);

        return () => {
            window.removeEventListener('console-log', handleNewLog);
            clearInterval(interval);
        };
    }, []);

    const filteredLogs = filter === 'all'
        ? logs
        : filter === 'errors'
            ? logs.filter(log => log.type === 'error' || log.type === 'warn')
            : logs.filter(log => log.type === filter);

    const handleExport = () => {
        const data = consoleCapture.exportLogs();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `console-logs-${new Date().toISOString()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleClear = () => {
        consoleCapture.clearLogs();
        setLogs([]);
        setStats(consoleCapture.getStats());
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

    return (
        <>
            <AnimatePresence>
                {isOpen && (
                    <ViewerContainer
                        initial={{ opacity: 0, y: 100, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 100, scale: 0.9 }}
                        transition={{ type: 'spring', damping: 25 }}
                    >
                        <ViewerHeader>
                            <ViewerTitle>
                                <FaTerminal />
                                Console Logs
                            </ViewerTitle>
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
                        </ViewerHeader>

                        <FilterBar>
                            <FilterButton
                                $active={filter === 'all'}
                                $type="all"
                                onClick={() => setFilter('all')}
                            >
                                All ({stats.total})
                            </FilterButton>
                            <FilterButton
                                $active={filter === 'errors'}
                                $type="error"
                                onClick={() => setFilter('errors')}
                            >
                                Errors ({stats.error + stats.warn})
                            </FilterButton>
                            <FilterButton
                                $active={filter === 'info'}
                                $type="info"
                                onClick={() => setFilter('info')}
                            >
                                Info ({stats.info})
                            </FilterButton>
                            <FilterButton
                                $active={filter === 'log'}
                                $type="log"
                                onClick={() => setFilter('log')}
                            >
                                Log ({stats.log})
                            </FilterButton>
                        </FilterBar>

                        <LogsContainer>
                            {filteredLogs.length === 0 ? (
                                <LogItem $type="info">
                                    No logs to display
                                </LogItem>
                            ) : (
                                filteredLogs.slice().reverse().map((log, index) => (
                                    <LogItem key={`${log.timestamp}-${index}`} $type={log.type}>
                                        <LogTime>{formatTime(log.timestamp)}</LogTime>
                                        <LogType $type={log.type}>[{log.type.toUpperCase()}]</LogType>
                                        {log.message}
                                    </LogItem>
                                ))
                            )}
                        </LogsContainer>

                        <StatsBar>
                            <span>Total: {stats.total}</span>
                            <span>Errors: {stats.error}</span>
                            <span>Warnings: {stats.warn}</span>
                            <span>Info: {stats.info}</span>
                        </StatsBar>
                    </ViewerContainer>
                )}
            </AnimatePresence>

            <ToggleButton
                onClick={() => setIsOpen(!isOpen)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
            >
                <FaTerminal />
            </ToggleButton>
        </>
    );
};

export default ConsoleViewer;