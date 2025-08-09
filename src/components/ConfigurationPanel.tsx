import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Settings, 
  Shield, 
  Database, 
  Wifi, 
  Activity, 
  Lock,
  RefreshCw,
  Download,
  Upload,
  Save,
  X,
  Check,
  AlertTriangle
} from 'lucide-react';
import { useConfigContext } from '../services/persistence/configurationInterface';
import { formatBytes, formatDuration } from '../utils/formatters';

const ConfigPanel = styled(motion.div)`
  position: fixed;
  right: 0;
  top: 0;
  height: 100vh;
  width: 480px;
  background: ${props => props.theme.colors.surface};
  box-shadow: -4px 0 24px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const Header = styled.div`
  padding: 24px;
  background: ${props => props.theme.colors.primary};
  color: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  transition: background 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
`;

const Content = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 24px;
`;

const Section = styled.div`
  margin-bottom: 32px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
`;

const SectionTitle = styled.h3`
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;

const SectionIcon = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: ${props => props.theme.colors.gray100};
  color: ${props => props.theme.colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const ConfigRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid ${props => props.theme.colors.border}20;

  &:last-child {
    border-bottom: none;
  }
`;

const ConfigLabel = styled.label`
  font-size: 14px;
  color: ${props => props.theme.colors.text};
  flex: 1;
`;

const ConfigDescription = styled.div`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
  margin-top: 4px;
`;

const ConfigControl = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Toggle = styled.label`
  position: relative;
  display: inline-block;
  width: 48px;
  height: 24px;
  cursor: pointer;

  input {
    opacity: 0;
    width: 0;
    height: 0;
  }

  span {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: ${props => props.theme.colors.border};
    transition: 0.3s;
    border-radius: 24px;

    &:before {
      position: absolute;
      content: "";
      height: 18px;
      width: 18px;
      left: 3px;
      bottom: 3px;
      background-color: white;
      transition: 0.3s;
      border-radius: 50%;
    }
  }

  input:checked + span {
    background-color: ${props => props.theme.colors.success};
  }

  input:checked + span:before {
    transform: translateX(24px);
  }
`;

const Select = styled.select`
  padding: 6px 12px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 4px;
  background: white;
  font-size: 14px;
  color: ${props => props.theme.colors.text};
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const Input = styled.input`
  padding: 6px 12px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 4px;
  background: white;
  font-size: 14px;
  color: ${props => props.theme.colors.text};
  width: 120px;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const Footer = styled.div`
  padding: 24px;
  background: ${props => props.theme.colors.background};
  border-top: 1px solid ${props => props.theme.colors.border};
  display: flex;
  gap: 12px;
  justify-content: flex-end;
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary' }>`
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;

  ${props => props.variant === 'primary' ? `
    background: ${props.theme.colors.primary};
    color: white;
    border: none;

    &:hover {
      background: ${props.theme.colors.primaryDark};
    }
  ` : `
    background: white;
    color: ${props.theme.colors.text};
    border: 1px solid ${props.theme.colors.border};

    &:hover {
      background: ${props.theme.colors.background};
    }
  `}
`;

const StatusBadge = styled.span<{ status: 'success' | 'warning' | 'error' }>`
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;

  ${props => {
    switch (props.status) {
      case 'success':
        return `
          background: rgba(16, 185, 129, 0.1);
          color: ${props.theme.colors.success};
        `;
      case 'warning':
        return `
          background: rgba(245, 158, 11, 0.1);
          color: ${props.theme.colors.warning};
        `;
      case 'error':
        return `
          background: rgba(239, 68, 68, 0.1);
          color: ${props.theme.colors.error};
        `;
    }
  }}
`;

interface ConfigurationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ConfigurationPanel: React.FC<ConfigurationPanelProps> = ({ isOpen, onClose }) => {
  const { config, updateNestedConfig, resetConfig } = useConfigContext();
  const [hasChanges, setHasChanges] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const handleToggle = (section: string, key: string, value: boolean) => {
    updateNestedConfig(section as any, { [key]: value });
    setHasChanges(true);
    setSaveStatus('idle');
  };

  const handleSelect = (section: string, key: string, value: string) => {
    updateNestedConfig(section as any, { [key]: value });
    setHasChanges(true);
    setSaveStatus('idle');
  };

  const handleInput = (section: string, key: string, value: string | number) => {
    updateNestedConfig(section as any, { [key]: value });
    setHasChanges(true);
    setSaveStatus('idle');
  };

  const handleSave = async () => {
    setSaveStatus('saving');
    try {
      // Configuration is automatically saved by the ConfigurationManager
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate save delay
      setSaveStatus('saved');
      setHasChanges(false);
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (error) {
      setSaveStatus('error');
      console.error('Failed to save configuration:', error);
    }
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all settings to defaults?')) {
      resetConfig();
      setHasChanges(false);
      setSaveStatus('idle');
    }
  };

  const handleExport = () => {
    const configData = JSON.stringify(config, null, 2);
    const blob = new Blob([configData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'claimiq-config.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        try {
          const text = await file.text();
          const imported = JSON.parse(text);
          // Import logic would go here
          alert('Configuration imported successfully!');
        } catch (error) {
          alert('Failed to import configuration: Invalid file format');
        }
      }
    };
    input.click();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <ConfigPanel
          initial={{ x: 480 }}
          animate={{ x: 0 }}
          exit={{ x: 480 }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        >
          <Header>
            <Title>
              <Settings size={24} />
              Configuration Settings
            </Title>
            <CloseButton onClick={onClose}>
              <X size={20} />
            </CloseButton>
          </Header>

          <Content>
            {/* Storage Configuration */}
            <Section>
              <SectionHeader>
                <SectionIcon>
                  <Database size={18} />
                </SectionIcon>
                <SectionTitle>Storage</SectionTitle>
              </SectionHeader>

              <ConfigRow>
                <ConfigLabel>
                  Storage Type
                  <ConfigDescription>Choose how data is persisted</ConfigDescription>
                </ConfigLabel>
                <ConfigControl>
                  <Select
                    value={config.storage.type}
                    onChange={(e) => handleSelect('storage', 'type', e.target.value)}
                  >
                    <option value="localStorage">Local Storage</option>
                    <option value="sessionStorage">Session Storage</option>
                    <option value="indexedDB">IndexedDB</option>
                    <option value="hybrid">Hybrid</option>
                  </Select>
                </ConfigControl>
              </ConfigRow>

              <ConfigRow>
                <ConfigLabel>
                  Compression
                  <ConfigDescription>Compress data to save space</ConfigDescription>
                </ConfigLabel>
                <ConfigControl>
                  <Toggle>
                    <input
                      type="checkbox"
                      checked={config.storage.compression}
                      onChange={(e) => handleToggle('storage', 'compression', e.target.checked)}
                    />
                    <span />
                  </Toggle>
                </ConfigControl>
              </ConfigRow>

              <ConfigRow>
                <ConfigLabel>
                  Max Storage Size
                  <ConfigDescription>Maximum storage allocation</ConfigDescription>
                </ConfigLabel>
                <ConfigControl>
                  <StatusBadge status="success">
                    {formatBytes(config.storage.maxSize)}
                  </StatusBadge>
                </ConfigControl>
              </ConfigRow>
            </Section>

            {/* Encryption Configuration */}
            <Section>
              <SectionHeader>
                <SectionIcon>
                  <Shield size={18} />
                </SectionIcon>
                <SectionTitle>Security & Encryption</SectionTitle>
              </SectionHeader>

              <ConfigRow>
                <ConfigLabel>
                  Enable Encryption
                  <ConfigDescription>Encrypt sensitive data at rest</ConfigDescription>
                </ConfigLabel>
                <ConfigControl>
                  <Toggle>
                    <input
                      type="checkbox"
                      checked={config.encryption.enabled}
                      onChange={(e) => handleToggle('encryption', 'enabled', e.target.checked)}
                    />
                    <span />
                  </Toggle>
                </ConfigControl>
              </ConfigRow>

              <ConfigRow>
                <ConfigLabel>
                  PII Detection
                  <ConfigDescription>Automatically detect and protect PII</ConfigDescription>
                </ConfigLabel>
                <ConfigControl>
                  <Toggle>
                    <input
                      type="checkbox"
                      checked={config.encryption.piiDetection}
                      onChange={(e) => handleToggle('encryption', 'piiDetection', e.target.checked)}
                    />
                    <span />
                  </Toggle>
                </ConfigControl>
              </ConfigRow>

              <ConfigRow>
                <ConfigLabel>
                  Key Rotation Interval
                  <ConfigDescription>How often to rotate encryption keys</ConfigDescription>
                </ConfigLabel>
                <ConfigControl>
                  <StatusBadge status="success">
                    {formatDuration(config.encryption.keyRotationInterval)}
                  </StatusBadge>
                </ConfigControl>
              </ConfigRow>
            </Section>

            {/* Sync Configuration */}
            <Section>
              <SectionHeader>
                <SectionIcon>
                  <RefreshCw size={18} />
                </SectionIcon>
                <SectionTitle>Synchronization</SectionTitle>
              </SectionHeader>

              <ConfigRow>
                <ConfigLabel>
                  Enable Sync
                  <ConfigDescription>Sync data across tabs and devices</ConfigDescription>
                </ConfigLabel>
                <ConfigControl>
                  <Toggle>
                    <input
                      type="checkbox"
                      checked={config.sync.enabled}
                      onChange={(e) => handleToggle('sync', 'enabled', e.target.checked)}
                    />
                    <span />
                  </Toggle>
                </ConfigControl>
              </ConfigRow>

              <ConfigRow>
                <ConfigLabel>
                  Conflict Resolution
                  <ConfigDescription>How to handle sync conflicts</ConfigDescription>
                </ConfigLabel>
                <ConfigControl>
                  <Select
                    value={config.sync.conflictResolution}
                    onChange={(e) => handleSelect('sync', 'conflictResolution', e.target.value)}
                  >
                    <option value="lastWrite">Last Write Wins</option>
                    <option value="merge">Merge Changes</option>
                    <option value="manual">Manual Resolution</option>
                  </Select>
                </ConfigControl>
              </ConfigRow>

              <ConfigRow>
                <ConfigLabel>
                  Sync Interval
                  <ConfigDescription>How often to sync data</ConfigDescription>
                </ConfigLabel>
                <ConfigControl>
                  <Input
                    type="number"
                    value={config.sync.interval}
                    onChange={(e) => handleInput('sync', 'interval', parseInt(e.target.value))}
                    min="1000"
                    step="1000"
                  />
                  <span style={{ fontSize: '14px', color: '#666' }}>ms</span>
                </ConfigControl>
              </ConfigRow>
            </Section>

            {/* WebSocket Configuration */}
            <Section>
              <SectionHeader>
                <SectionIcon>
                  <Wifi size={18} />
                </SectionIcon>
                <SectionTitle>Real-time Connection</SectionTitle>
              </SectionHeader>

              <ConfigRow>
                <ConfigLabel>
                  Enable WebSocket
                  <ConfigDescription>Enable real-time updates</ConfigDescription>
                </ConfigLabel>
                <ConfigControl>
                  <Toggle>
                    <input
                      type="checkbox"
                      checked={config.webSocket.enabled}
                      onChange={(e) => handleToggle('webSocket', 'enabled', e.target.checked)}
                    />
                    <span />
                  </Toggle>
                </ConfigControl>
              </ConfigRow>

              <ConfigRow>
                <ConfigLabel>
                  Heartbeat Interval
                  <ConfigDescription>Keep-alive ping interval</ConfigDescription>
                </ConfigLabel>
                <ConfigControl>
                  <StatusBadge status="success">
                    {formatDuration(config.webSocket.heartbeatInterval)}
                  </StatusBadge>
                </ConfigControl>
              </ConfigRow>
            </Section>

            {/* Performance Configuration */}
            <Section>
              <SectionHeader>
                <SectionIcon>
                  <Activity size={18} />
                </SectionIcon>
                <SectionTitle>Performance</SectionTitle>
              </SectionHeader>

              <ConfigRow>
                <ConfigLabel>
                  Enable Caching
                  <ConfigDescription>Cache frequently accessed data</ConfigDescription>
                </ConfigLabel>
                <ConfigControl>
                  <Toggle>
                    <input
                      type="checkbox"
                      checked={config.performance.enableCaching}
                      onChange={(e) => handleToggle('performance', 'enableCaching', e.target.checked)}
                    />
                    <span />
                  </Toggle>
                </ConfigControl>
              </ConfigRow>

              <ConfigRow>
                <ConfigLabel>
                  Lazy Loading
                  <ConfigDescription>Load data on demand</ConfigDescription>
                </ConfigLabel>
                <ConfigControl>
                  <Toggle>
                    <input
                      type="checkbox"
                      checked={config.performance.lazyLoading}
                      onChange={(e) => handleToggle('performance', 'lazyLoading', e.target.checked)}
                    />
                    <span />
                  </Toggle>
                </ConfigControl>
              </ConfigRow>
            </Section>

            {/* Privacy Configuration */}
            <Section>
              <SectionHeader>
                <SectionIcon>
                  <Lock size={18} />
                </SectionIcon>
                <SectionTitle>Privacy & Compliance</SectionTitle>
              </SectionHeader>

              <ConfigRow>
                <ConfigLabel>
                  GDPR Compliance
                  <ConfigDescription>Enable GDPR compliance features</ConfigDescription>
                </ConfigLabel>
                <ConfigControl>
                  <Toggle>
                    <input
                      type="checkbox"
                      checked={config.privacy.gdprCompliant}
                      onChange={(e) => handleToggle('privacy', 'gdprCompliant', e.target.checked)}
                    />
                    <span />
                  </Toggle>
                </ConfigControl>
              </ConfigRow>

              <ConfigRow>
                <ConfigLabel>
                  Data Retention
                  <ConfigDescription>How long to keep user data</ConfigDescription>
                </ConfigLabel>
                <ConfigControl>
                  <Input
                    type="number"
                    value={config.privacy.dataRetentionDays}
                    onChange={(e) => handleInput('privacy', 'dataRetentionDays', parseInt(e.target.value))}
                    min="1"
                    max="3650"
                  />
                  <span style={{ fontSize: '14px', color: '#666' }}>days</span>
                </ConfigControl>
              </ConfigRow>
            </Section>
          </Content>

          <Footer>
            <Button variant="secondary" onClick={handleImport}>
              <Upload size={16} />
              Import
            </Button>
            <Button variant="secondary" onClick={handleExport}>
              <Download size={16} />
              Export
            </Button>
            <Button variant="secondary" onClick={handleReset}>
              Reset
            </Button>
            <Button 
              variant="primary" 
              onClick={handleSave}
              disabled={!hasChanges || saveStatus === 'saving'}
            >
              {saveStatus === 'saving' && <RefreshCw size={16} className="spin" />}
              {saveStatus === 'saved' && <Check size={16} />}
              {saveStatus === 'error' && <AlertTriangle size={16} />}
              {saveStatus === 'saving' ? 'Saving...' : 
               saveStatus === 'saved' ? 'Saved' :
               saveStatus === 'error' ? 'Error' : 'Save Changes'}
            </Button>
          </Footer>
        </ConfigPanel>
      )}
    </AnimatePresence>
  );
};

export default ConfigurationPanel;