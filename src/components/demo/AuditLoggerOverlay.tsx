import React, { useState, useEffect, useRef } from 'react';
import styled, { keyframes } from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Activity,
  User,
  Clock,
  FileText,
  Lock,
  Unlock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Filter,
  Download,
  Search,
  ChevronDown,
  Eye,
  EyeOff,
  X,
  RefreshCw,
  Wifi,
  WifiOff
} from 'lucide-react';
import { useAuditLogs } from '../../hooks/useAuditLogs';
import { useToastContext } from '../../contexts/ToastContext';

// Animations
const slideIn = keyframes`
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
`;

const pulse = keyframes`
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
  100% {
    opacity: 1;
  }
`;

// Styled components
const OverlayContainer = styled(motion.div) <{ $minimized: boolean }>`
  position: fixed;
  top: 0;
  right: 0;
  width: ${({ $minimized }) => $minimized ? '60px' : '420px'};
  height: 100vh;
  background: ${({ theme }) => theme.colors.surface}f5;
  backdrop-filter: blur(10px);
  border-left: 1px solid ${({ theme }) => theme.colors.border};
  box-shadow: -4px 0 24px rgba(0, 0, 0, 0.1);
  z-index: 900;
  transition: width 0.3s ease;
  overflow: hidden;
`;

const Header = styled.div`
  padding: 20px;
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const HeaderTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const LiveIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.successGreen};
  font-weight: 500;
  
  &::before {
    content: '';
    width: 8px;
    height: 8px;
    background: ${({ theme }) => theme.colors.successGreen};
    border-radius: 50%;
    animation: ${pulse} 2s infinite;
  }
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 8px;
`;

const ActionButton = styled.button`
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  padding: 8px;
  border-radius: 6px;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundLight};
    color: ${({ theme }) => theme.colors.text};
  }
`;

const FilterBar = styled.div`
  padding: 16px 20px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const SearchInput = styled.div`
  position: relative;
  margin-bottom: 12px;
`;

const SearchIcon = styled(Search)`
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: ${({ theme }) => theme.colors.textSecondary};
  pointer-events: none;
`;

const Input = styled.input`
  width: 100%;
  padding: 10px 12px 10px 40px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.text};
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
  
  &::placeholder {
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const FilterTags = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

const FilterTag = styled.button<{ $active: boolean }>`
  background: ${({ theme, $active }) =>
    $active ? theme.colors.primary : theme.colors.surface};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.white : theme.colors.text};
  border: 1px solid ${({ theme, $active }) =>
    $active ? theme.colors.primary : theme.colors.border};
  border-radius: 16px;
  padding: 6px 12px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme, $active }) =>
    $active ? theme.colors.primaryDark : theme.colors.backgroundLight};
  }
`;

const LogContainer = styled.div`
  height: calc(100vh - 200px);
  overflow-y: auto;
  padding: 20px;
`;

const LogEntry = styled(motion.div)`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
`;

const LogHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
`;

const LogType = styled.div<{ $type: 'success' | 'warning' | 'error' | 'info' }>`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: ${({ theme, $type }) =>
    $type === 'success' ? theme.colors.successGreen :
      $type === 'warning' ? theme.colors.warningOrange :
        $type === 'error' ? theme.colors.errorRed :
          theme.colors.primary};
`;

const LogTime = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
  display: flex;
  align-items: center;
  gap: 4px;
`;

const LogDetails = styled.div`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.text};
  line-height: 1.5;
`;

const LogMetadata = styled.div`
  display: flex;
  gap: 16px;
  margin-top: 8px;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const MetadataItem = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

const ExpandedDetails = styled(motion.div)`
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

const DetailRow = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
  font-size: 12px;
`;

const DetailLabel = styled.div`
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const DetailValue = styled.div`
  color: ${({ theme }) => theme.colors.text};
  font-family: monospace;
`;

const MinimizedView = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 0;
  gap: 20px;
`;

const MinimizedButton = styled.button`
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.colors.primary};
  cursor: pointer;
  padding: 12px;
  border-radius: 8px;
  transition: all 0.2s ease;
  position: relative;
  
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundLight};
  }
`;

const NotificationBadge = styled.div`
  position: absolute;
  top: 8px;
  right: 8px;
  width: 8px;
  height: 8px;
  background: ${({ theme }) => theme.colors.errorRed};
  border-radius: 50%;
`;

const ConnectionStatus = styled.div<{ $connected: boolean }>`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: ${({ theme, $connected }) =>
    $connected ? theme.colors.successGreen : theme.colors.errorRed};
  font-weight: 500;
`;

const LoadingSpinner = styled(RefreshCw)`
  animation: spin 1s linear infinite;
  
  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
`;

export const AuditLoggerOverlay: React.FC = () => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [expandedLog, setExpandedLog] = useState<string | null>(null);
  const [showSensitive, setShowSensitive] = useState(false);

  const toast = useToastContext();

  // Use the real-time audit logs hook
  const {
    logs,
    isLoading,
    error,
    refetch,
    exportLogs,
    isConnected
  } = useAuditLogs({
    type: activeFilters.length > 0 ? activeFilters : undefined,
    search: searchTerm || undefined,
  });

  // Filter logs locally for immediate UI response
  const filteredLogs = logs.filter(log => {
    if (searchTerm && !(
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase())
    )) {
      return false;
    }

    if (activeFilters.length > 0 && !activeFilters.includes(log.type)) {
      return false;
    }

    return true;
  });

  const toggleFilter = (filter: string) => {
    setActiveFilters(prev =>
      prev.includes(filter)
        ? prev.filter(f => f !== filter)
        : [...prev, filter]
    );
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle size={16} />;
      case 'warning': return <AlertTriangle size={16} />;
      case 'error': return <XCircle size={16} />;
      default: return <Activity size={16} />;
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  const handleExport = async () => {
    try {
      await exportLogs();
      toast.success('Audit logs exported successfully');
    } catch (error) {
      toast.error('Failed to export audit logs');
    }
  };

  if (isMinimized) {
    return (
      <OverlayContainer $minimized={true}>
        <MinimizedView>
          <MinimizedButton onClick={() => setIsMinimized(false)}>
            <Shield size={24} />
            {logs.some(log => log.type === 'error' || log.type === 'warning') && (
              <NotificationBadge />
            )}
          </MinimizedButton>
        </MinimizedView>
      </OverlayContainer>
    );
  }

  return (
    <OverlayContainer
      $minimized={false}
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 20 }}
    >
      <Header>
        <HeaderTitle>
          <Shield size={20} />
          Audit Logger
          {isConnected ? (
            <ConnectionStatus $connected={true}>
              <Wifi size={12} />
              LIVE
            </ConnectionStatus>
          ) : (
            <ConnectionStatus $connected={false}>
              <WifiOff size={12} />
              OFFLINE
            </ConnectionStatus>
          )}
        </HeaderTitle>
        <HeaderActions>
          <ActionButton onClick={handleExport}>
            <Download size={18} />
          </ActionButton>
          <ActionButton onClick={() => setShowSensitive(!showSensitive)}>
            {showSensitive ? <EyeOff size={18} /> : <Eye size={18} />}
          </ActionButton>
          <ActionButton onClick={() => setIsMinimized(true)}>
            <X size={18} />
          </ActionButton>
        </HeaderActions>
      </Header>

      <FilterBar>
        <SearchInput>
          <SearchIcon size={18} />
          <Input
            type="text"
            placeholder="Search audit logs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </SearchInput>
        <FilterTags>
          <FilterTag
            $active={activeFilters.includes('success')}
            onClick={() => toggleFilter('success')}
          >
            Success
          </FilterTag>
          <FilterTag
            $active={activeFilters.includes('warning')}
            onClick={() => toggleFilter('warning')}
          >
            Warning
          </FilterTag>
          <FilterTag
            $active={activeFilters.includes('error')}
            onClick={() => toggleFilter('error')}
          >
            Error
          </FilterTag>
          <FilterTag
            $active={activeFilters.includes('info')}
            onClick={() => toggleFilter('info')}
          >
            Info
          </FilterTag>
        </FilterTags>
      </FilterBar>

      <LogContainer>
        {isLoading && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '20px' }}>
            <LoadingSpinner size={24} />
          </div>
        )}

        {error && (
          <div style={{ textAlign: 'center', padding: '20px', color: '#ef4444' }}>
            <AlertTriangle size={24} style={{ marginBottom: '8px' }} />
            <p>Failed to load audit logs</p>
            <button onClick={() => refetch()} style={{ marginTop: '8px' }}>
              Retry
            </button>
          </div>
        )}

        <AnimatePresence>
          {!isLoading && !error && filteredLogs.map((log) => (
            <LogEntry
              key={log.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}
            >
              <LogHeader>
                <LogType $type={log.type}>
                  {getIcon(log.type)}
                  {log.action}
                </LogType>
                <LogTime>
                  <Clock size={12} />
                  {formatTime(log.timestamp)}
                </LogTime>
              </LogHeader>

              <LogDetails>{log.details}</LogDetails>

              <LogMetadata>
                <MetadataItem>
                  <User size={12} />
                  {log.userName}
                </MetadataItem>
                <MetadataItem>
                  <FileText size={12} />
                  {log.metadata.sessionId}
                </MetadataItem>
              </LogMetadata>

              <AnimatePresence>
                {expandedLog === log.id && (
                  <ExpandedDetails
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <DetailRow>
                      <DetailLabel>IP Address:</DetailLabel>
                      <DetailValue>
                        {showSensitive ? log.metadata.ip : '•••.•••.•••.•••'}
                      </DetailValue>
                    </DetailRow>
                    <DetailRow>
                      <DetailLabel>Location:</DetailLabel>
                      <DetailValue>{log.metadata.location}</DetailValue>
                    </DetailRow>
                    <DetailRow>
                      <DetailLabel>Device:</DetailLabel>
                      <DetailValue>{log.metadata.device}</DetailValue>
                    </DetailRow>
                    <DetailRow>
                      <DetailLabel>Timestamp:</DetailLabel>
                      <DetailValue>{log.timestamp}</DetailValue>
                    </DetailRow>
                  </ExpandedDetails>
                )}
              </AnimatePresence>
            </LogEntry>
          ))}
        </AnimatePresence>
      </LogContainer>
    </OverlayContainer>
  );
};

// Toggle button for audit logger
const ToggleButton = styled(motion.button)`
  position: fixed;
  top: 80px;
  right: 24px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 10px 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 899;
  
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundLight};
    transform: translateY(-1px);
  }
`;

export const AuditLoggerToggle: React.FC = () => {
  const [showLogger, setShowLogger] = useState(false);

  return (
    <>
      <ToggleButton
        onClick={() => setShowLogger(!showLogger)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <Shield size={18} />
        Audit Logger
      </ToggleButton>

      <AnimatePresence>
        {showLogger && <AuditLoggerOverlay />}
      </AnimatePresence>
    </>
  );
};