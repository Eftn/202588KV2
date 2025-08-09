import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { persistenceManager } from '../services/persistence/persistenceWrapper';
import { webSocketSyncManager } from '../services/sync/webSocketSyncManager';
import { errorRecoveryService } from '../services/persistence/errorRecovery';
// Removed import - using local implementations instead

const MonitorContainer = styled(motion.div)`
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 400px;
  max-height: 600px;
  background: rgba(26, 26, 26, 0.95);
  border: 1px solid #333;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
  z-index: 1000;
`;

const Header = styled.div`
  padding: 16px 20px;
  background: rgba(0, 212, 255, 0.1);
  border-bottom: 1px solid #333;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Title = styled.h3`
  color: #00d4ff;
  font-size: 16px;
  font-weight: 600;
  margin: 0;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: #888;
  font-size: 20px;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    color: #fff;
  }
`;

const Content = styled.div`
  padding: 20px;
  overflow-y: auto;
  max-height: 500px;
`;

const Section = styled.div`
  margin-bottom: 24px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionTitle = styled.h4`
  color: #e0e0e0;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const StatusIndicator = styled.div<{ status: 'active' | 'warning' | 'error' | 'idle' }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${props => {
    switch (props.status) {
      case 'active': return '#4CAF50';
      case 'warning': return '#FFC107';
      case 'error': return '#F44336';
      default: return '#888';
    }
  }};
  animation: ${props => props.status === 'active' ? 'pulse 2s infinite' : 'none'};

  @keyframes pulse {
    0% { opacity: 1; }
    50% { opacity: 0.5; }
    100% { opacity: 1; }
  }
`;

const MetricGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
`;

const MetricCard = styled.div`
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 12px;
`;

const MetricLabel = styled.div`
  color: #888;
  font-size: 12px;
  margin-bottom: 4px;
`;

const MetricValue = styled.div`
  color: #e0e0e0;
  font-size: 18px;
  font-weight: 600;
`;

const StoreList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const StoreItem = styled.div`
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const StoreName = styled.div`
  color: #e0e0e0;
  font-size: 14px;
  font-weight: 500;
`;

const StoreInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  color: #888;
  font-size: 12px;
`;

const ActionButton = styled.button`
  background: rgba(0, 212, 255, 0.1);
  border: 1px solid rgba(0, 212, 255, 0.3);
  color: #00d4ff;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: rgba(0, 212, 255, 0.2);
    border-color: rgba(0, 212, 255, 0.5);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const ErrorList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 200px;
  overflow-y: auto;
`;

const ErrorItem = styled.div`
  background: rgba(244, 67, 54, 0.1);
  border: 1px solid rgba(244, 67, 54, 0.3);
  border-radius: 8px;
  padding: 12px;
  font-size: 12px;
`;

const ErrorMessage = styled.div`
  color: #ff6666;
  margin-bottom: 4px;
`;

const ErrorTime = styled.div`
  color: #888;
  font-size: 11px;
`;

interface PersistenceMonitorProps {
  onClose: () => void;
  persistenceManager?: any;
}

export const PersistenceMonitor: React.FC<PersistenceMonitorProps> = ({ onClose }) => {
  const [syncStatus, setSyncStatus] = useState(webSocketSyncManager.getStatus());
  const [errorStats, setErrorStats] = useState(errorRecoveryService.getErrorStats());
  const [stores, setStores] = useState<Array<{ id: string; snapshots: number; size: number }>>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Update sync status periodically
    const interval = setInterval(() => {
      setSyncStatus(webSocketSyncManager.getStatus());
      setErrorStats(errorRecoveryService.getErrorStats());
    }, 1000);

    // Load store information
    loadStoreInfo();

    return () => clearInterval(interval);
  }, []);

  const loadStoreInfo = async () => {
    setIsLoading(true);
    try {
      // This would need to be implemented to get all stores
      const storeIds = ['useCaseStore', 'authStore', 'demoStore'];
      const storeInfo = await Promise.all(
        storeIds.map(async (id) => {
          const snapshots = await persistenceManager.getSnapshots(id);
          const size = snapshots.reduce((total, snapshot) => {
            return total + JSON.stringify(snapshot).length;
          }, 0);
          return { id, snapshots: snapshots.length, size };
        })
      );
      setStores(storeInfo);
    } catch (error) {
      console.error('Failed to load store info:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearStore = async (storeId: string) => {
    if (confirm(`Are you sure you want to clear all snapshots for ${storeId}?`)) {
      try {
        await persistenceManager.clearSnapshots(storeId);
        await loadStoreInfo();
      } catch (error) {
        console.error('Failed to clear store:', error);
      }
    }
  };

  const handleExportStore = async (storeId: string) => {
    try {
      const data = await persistenceManager.exportSnapshots(storeId);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${storeId}_export_${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export store:', error);
    }
  };

  const getConnectionStatus = () => {
    if (syncStatus.connected) return 'active';
    if (syncStatus.errors > 0) return 'error';
    if (syncStatus.conflicts > 0) return 'warning';
    return 'idle';
  };

  return (
    <MonitorContainer
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ duration: 0.2 }}
    >
      <Header>
        <Title>Persistence Monitor</Title>
        <CloseButton onClick={onClose}>×</CloseButton>
      </Header>

      <Content>
        <Section>
          <SectionTitle>
            <StatusIndicator status={getConnectionStatus()} />
            Sync Status
          </SectionTitle>
          <MetricGrid>
            <MetricCard>
              <MetricLabel>Connection</MetricLabel>
              <MetricValue>{syncStatus.connected ? 'Connected' : 'Disconnected'}</MetricValue>
            </MetricCard>
            <MetricCard>
              <MetricLabel>Pending Changes</MetricLabel>
              <MetricValue>{syncStatus.pendingChanges}</MetricValue>
            </MetricCard>
            <MetricCard>
              <MetricLabel>Conflicts</MetricLabel>
              <MetricValue>{syncStatus.conflicts}</MetricValue>
            </MetricCard>
            <MetricCard>
              <MetricLabel>Last Sync</MetricLabel>
              <MetricValue>
                {syncStatus.lastSync 
                  ? formatDuration(Date.now() - syncStatus.lastSync) + ' ago'
                  : 'Never'}
              </MetricValue>
            </MetricCard>
          </MetricGrid>
        </Section>

        <Section>
          <SectionTitle>Stores</SectionTitle>
          <StoreList>
            {stores.map(store => (
              <StoreItem key={store.id}>
                <div>
                  <StoreName>{store.id}</StoreName>
                  <StoreInfo>
                    <span>{store.snapshots} snapshots</span>
                    <span>{formatBytes(store.size)}</span>
                  </StoreInfo>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <ActionButton onClick={() => handleExportStore(store.id)}>
                    Export
                  </ActionButton>
                  <ActionButton onClick={() => handleClearStore(store.id)}>
                    Clear
                  </ActionButton>
                </div>
              </StoreItem>
            ))}
          </StoreList>
        </Section>

        <Section>
          <SectionTitle>Error Recovery</SectionTitle>
          <MetricGrid>
            <MetricCard>
              <MetricLabel>Total Errors</MetricLabel>
              <MetricValue>{errorStats.totalErrors}</MetricValue>
            </MetricCard>
            <MetricCard>
              <MetricLabel>Recovered</MetricLabel>
              <MetricValue>{errorStats.recoveredErrors}</MetricValue>
            </MetricCard>
          </MetricGrid>
          
          {errorStats.totalErrors > 0 && (
            <div style={{ marginTop: '12px' }}>
              <MetricLabel>Recent Errors</MetricLabel>
              <ErrorList>
                {Object.entries(errorStats.errorsByType).slice(0, 3).map(([type, count]) => (
                  <ErrorItem key={type}>
                    <ErrorMessage>{type}</ErrorMessage>
                    <ErrorTime>{count} occurrences</ErrorTime>
                  </ErrorItem>
                ))}
              </ErrorList>
            </div>
          )}
        </Section>

        <Section>
          <div style={{ display: 'flex', gap: '8px' }}>
            <ActionButton 
              onClick={() => webSocketSyncManager.syncAll()}
              disabled={!syncStatus.connected}
              style={{ flex: 1 }}
            >
              Force Sync All
            </ActionButton>
            <ActionButton 
              onClick={() => errorRecoveryService.clearHistory()}
              style={{ flex: 1 }}
            >
              Clear Error History
            </ActionButton>
          </div>
        </Section>
      </Content>
    </MonitorContainer>
  );
};

// Utility formatters (should be in a separate utils file)
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${Math.floor(ms / 1000)}s`;
  if (ms < 3600000) return `${Math.floor(ms / 60000)}m`;
  return `${Math.floor(ms / 3600000)}h`;
}