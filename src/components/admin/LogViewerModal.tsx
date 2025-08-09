import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiX,
  FiList,
  FiFilter,
  FiDownload,
  FiRefreshCw,
  FiPause,
  FiPlay,
  FiSearch,
  FiAlertCircle,
  FiInfo,
  FiAlertTriangle,
  FiCheckCircle,
  FiClock,
  FiMaximize2,
  FiMinimize2
} from 'react-icons/fi';
import { useToastContext } from '../../contexts/ToastContext';

interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'error' | 'success' | 'debug';
  source: string;
  message: string;
  details?: any;
}

interface LogViewerModalProps {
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

const ModalContainer = styled(motion.div)<{ $fullscreen: boolean }>`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.$fullscreen ? '0' : props.theme.borderRadius.xl};
  box-shadow: ${props => props.theme.shadows.xl};
  width: ${props => props.$fullscreen ? '100%' : '100%'};
  max-width: ${props => props.$fullscreen ? '100%' : '1400px'};
  height: ${props => props.$fullscreen ? '100vh' : '85vh'};
  overflow: hidden;
  display: flex;
  flex-direction: column;
  position: ${props => props.$fullscreen ? 'fixed' : 'relative'};
  top: ${props => props.$fullscreen ? '0' : 'auto'};
  left: ${props => props.$fullscreen ? '0' : 'auto'};
  right: ${props => props.$fullscreen ? '0' : 'auto'};
  bottom: ${props => props.$fullscreen ? '0' : 'auto'};
`;

const ModalHeader = styled.div`
  padding: 20px 24px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: ${props => props.theme.colors.surface};
`;

const ModalTitle = styled.h2`
  font-size: 20px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const IconButton = styled.button`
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

const ControlBar = styled.div`
  padding: 16px 24px;
  background: ${props => props.theme.colors.background};
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
`;

const SearchContainer = styled.div`
  position: relative;
  flex: 1;
  max-width: 400px;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 8px 16px 8px 36px;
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

const SearchIcon = styled(FiSearch)`
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: ${props => props.theme.colors.textSecondary};
  font-size: 16px;
`;

const FilterGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const FilterButton = styled.button<{ $active?: boolean }>`
  padding: 6px 12px;
  border: 1px solid ${props => props.$active ? props.theme.colors.primary : props.theme.colors.border};
  background: ${props => props.$active ? props.theme.colors.primary + '20' : props.theme.colors.surface};
  color: ${props => props.$active ? props.theme.colors.primary : props.theme.colors.text};
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;

  &:hover {
    background: ${props => props.$active ? props.theme.colors.primary + '30' : props.theme.colors.background};
  }
`;

const Select = styled.select`
  padding: 6px 12px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  background: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  font-size: 13px;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const LogContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  background: ${props => props.theme.colors.background};
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.6;
`;

const LogTable = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const LogRow = styled.tr<{ $level: string }>`
  border-bottom: 1px solid ${props => props.theme.colors.border}10;
  transition: background 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.surface}50;
  }

  ${props => props.$level === 'error' && `
    background: ${props.theme.colors.errorRed}05;
  `}

  ${props => props.$level === 'warning' && `
    background: ${props.theme.colors.warning}05;
  `}
`;

const LogCell = styled.td`
  padding: 8px 12px;
  vertical-align: top;
`;

const TimestampCell = styled(LogCell)`
  color: ${props => props.theme.colors.textSecondary};
  white-space: nowrap;
  width: 150px;
`;

const LevelCell = styled(LogCell)<{ $level: string }>`
  width: 80px;
  font-weight: 600;
  text-transform: uppercase;
  font-size: 11px;
  
  ${props => {
    switch (props.$level) {
      case 'error':
        return `color: ${props.theme.colors.errorRed};`;
      case 'warning':
        return `color: ${props.theme.colors.warning};`;
      case 'success':
        return `color: ${props.theme.colors.success};`;
      case 'info':
        return `color: ${props.theme.colors.primary};`;
      default:
        return `color: ${props.theme.colors.textSecondary};`;
    }
  }}
`;

const SourceCell = styled(LogCell)`
  color: ${props => props.theme.colors.primary};
  font-weight: 500;
  width: 150px;
`;

const MessageCell = styled(LogCell)`
  color: ${props => props.theme.colors.text};
  word-break: break-word;
`;

const LevelIcon = styled.span<{ $level: string }>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  
  svg {
    font-size: 14px;
  }
`;

const StatusBar = styled.div`
  padding: 12px 24px;
  background: ${props => props.theme.colors.surface};
  border-top: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
`;

const StatusItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const StatusIndicator = styled.div<{ $active: boolean }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${props => props.$active ? props.theme.colors.success : props.theme.colors.textSecondary};
  animation: ${props => props.$active ? 'pulse 2s infinite' : 'none'};

  @keyframes pulse {
    0% {
      opacity: 1;
    }
    50% {
      opacity: 0.5;
    }
    100% {
      opacity: 1;
    }
  }
`;

const Button = styled.button<{ $variant?: 'primary' | 'secondary' }>`
  padding: 8px 16px;
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 13px;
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

export const LogViewerModal: React.FC<LogViewerModalProps> = ({ isOpen, onClose }) => {
  const toast = useToastContext();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<LogEntry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [selectedSource, setSelectedSource] = useState<string>('all');
  const [isStreaming, setIsStreaming] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const logContainerRef = useRef<HTMLDivElement>(null);
  const shouldAutoScroll = useRef(true);

  // Mock log generation - in real app, this would be WebSocket connection
  useEffect(() => {
    if (!isStreaming) return;

    const sources = ['API', 'Database', 'Auth', 'Agent', 'System', 'Cache', 'Queue'];
    const levels: LogEntry['level'][] = ['info', 'warning', 'error', 'success', 'debug'];
    const messages = {
      info: [
        'Request processed successfully',
        'Cache hit for key: user_123',
        'Database connection established',
        'Agent started processing batch #',
        'System health check completed'
      ],
      warning: [
        'High memory usage detected: 85%',
        'Slow query detected: 2.3s',
        'Rate limit approaching for user_456',
        'Retry attempt 2 of 3',
        'Cache miss ratio above threshold'
      ],
      error: [
        'Failed to connect to external API',
        'Database transaction rolled back',
        'Authentication token expired',
        'Agent processing failed',
        'Unhandled exception in worker thread'
      ],
      success: [
        'Backup completed successfully',
        'User registration completed',
        'Payment processed',
        'Data migration finished',
        'System update applied'
      ],
      debug: [
        'Entering function: processClaimData',
        'SQL Query: SELECT * FROM claims WHERE...',
        'Cache key generated: claim_789',
        'Request headers: {"Authorization": "Bearer..."}',
        'Response time: 145ms'
      ]
    };

    const interval = setInterval(() => {
      const level = levels[Math.floor(Math.random() * levels.length)];
      const source = sources[Math.floor(Math.random() * sources.length)];
      const messageList = messages[level];
      const baseMessage = messageList[Math.floor(Math.random() * messageList.length)];
      const message = baseMessage +
                     (level === 'info' && baseMessage.includes('#') ? Math.floor(Math.random() * 10000) : '');

      const newLog: LogEntry = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        level,
        source,
        message
      };

      setLogs(prev => [...prev.slice(-999), newLog]); // Keep last 1000 logs
    }, Math.random() * 2000 + 500); // Random interval between 0.5-2.5 seconds

    return () => clearInterval(interval);
  }, [isStreaming]);

  // Filter logs based on search and filters
  useEffect(() => {
    let filtered = logs;

    if (searchTerm) {
      filtered = filtered.filter(log =>
        log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.source.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedLevel !== 'all') {
      filtered = filtered.filter(log => log.level === selectedLevel);
    }

    if (selectedSource !== 'all') {
      filtered = filtered.filter(log => log.source === selectedSource);
    }

    setFilteredLogs(filtered);
  }, [logs, searchTerm, selectedLevel, selectedSource]);

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (shouldAutoScroll.current && logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [filteredLogs]);

  const handleScroll = () => {
    if (logContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = logContainerRef.current;
      shouldAutoScroll.current = scrollTop + clientHeight >= scrollHeight - 50;
    }
  };

  const handleExport = () => {
    const logText = filteredLogs.map(log => 
      `[${log.timestamp}] [${log.level.toUpperCase()}] [${log.source}] ${log.message}`
    ).join('\n');

    const blob = new Blob([logText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `logs_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success('Logs Exported', 'Logs have been downloaded successfully');
  };

  const handleClearLogs = () => {
    setLogs([]);
    toast.info('Logs Cleared', 'All logs have been cleared');
  };

  const getLevelIcon = (level: LogEntry['level']) => {
    switch (level) {
      case 'error':
        return <FiAlertCircle />;
      case 'warning':
        return <FiAlertTriangle />;
      case 'success':
        return <FiCheckCircle />;
      case 'info':
        return <FiInfo />;
      default:
        return <FiList />;
    }
  };

  const uniqueSources = Array.from(new Set(logs.map(log => log.source)));

  return (
    <AnimatePresence>
      {isOpen && (
        <ModalOverlay
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={!isFullscreen ? onClose : undefined}
        >
          <ModalContainer
            $fullscreen={isFullscreen}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            <ModalHeader>
              <ModalTitle>
                <FiList />
                Real-time System Logs
              </ModalTitle>
              <HeaderActions>
                <IconButton onClick={() => setIsFullscreen(!isFullscreen)}>
                  {isFullscreen ? <FiMinimize2 size={18} /> : <FiMaximize2 size={18} />}
                </IconButton>
                <IconButton onClick={onClose}>
                  <FiX size={20} />
                </IconButton>
              </HeaderActions>
            </ModalHeader>

            <ControlBar>
              <SearchContainer>
                <SearchIcon />
                <SearchInput
                  type="text"
                  placeholder="Search logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </SearchContainer>

              <FilterGroup>
                <Select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                >
                  <option value="all">All Levels</option>
                  <option value="error">Error</option>
                  <option value="warning">Warning</option>
                  <option value="info">Info</option>
                  <option value="success">Success</option>
                  <option value="debug">Debug</option>
                </Select>

                <Select
                  value={selectedSource}
                  onChange={(e) => setSelectedSource(e.target.value)}
                >
                  <option value="all">All Sources</option>
                  {uniqueSources.map(source => (
                    <option key={source} value={source}>{source}</option>
                  ))}
                </Select>
              </FilterGroup>

              <FilterGroup>
                <FilterButton
                  $active={isStreaming}
                  onClick={() => setIsStreaming(!isStreaming)}
                >
                  {isStreaming ? <FiPause /> : <FiPlay />}
                  {isStreaming ? 'Pause' : 'Resume'}
                </FilterButton>

                <FilterButton onClick={handleClearLogs}>
                  <FiRefreshCw />
                  Clear
                </FilterButton>

                <FilterButton onClick={handleExport}>
                  <FiDownload />
                  Export
                </FilterButton>
              </FilterGroup>
            </ControlBar>

            <LogContainer ref={logContainerRef} onScroll={handleScroll}>
              <LogTable>
                <tbody>
                  {filteredLogs.map(log => (
                    <LogRow key={log.id} $level={log.level}>
                      <TimestampCell>
                        <FiClock style={{ marginRight: '4px', fontSize: '12px' }} />
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </TimestampCell>
                      <LevelCell $level={log.level}>
                        <LevelIcon $level={log.level}>
                          {getLevelIcon(log.level)}
                          {log.level}
                        </LevelIcon>
                      </LevelCell>
                      <SourceCell>{log.source}</SourceCell>
                      <MessageCell>{log.message}</MessageCell>
                    </LogRow>
                  ))}
                </tbody>
              </LogTable>
            </LogContainer>

            <StatusBar>
              <StatusItem>
                <StatusIndicator $active={isStreaming} />
                {isStreaming ? 'Streaming' : 'Paused'}
              </StatusItem>
              <StatusItem>
                Total: {logs.length} | Filtered: {filteredLogs.length}
              </StatusItem>
              <StatusItem>
                Last update: {logs.length > 0 ? new Date(logs[logs.length - 1].timestamp).toLocaleTimeString() : 'N/A'}
              </StatusItem>
            </StatusBar>
          </ModalContainer>
        </ModalOverlay>
      )}
    </AnimatePresence>
  );
};

export default LogViewerModal;