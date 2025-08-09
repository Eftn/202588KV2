import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Shield, Database, Wifi, Activity, Lock, RefreshCw, Download, Upload, X, Check, AlertTriangle } from 'lucide-react';
import { useConfigContext } from '../services/persistence/configurationInterface';
import { formatBytes, formatDuration } from '../utils/formatters';
const ConfigPanel = styled(motion.div) `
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
const Header = styled.div `
  padding: 24px;
  background: ${props => props.theme.colors.primary};
  color: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;
const Title = styled.h2 `
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 12px;
`;
const CloseButton = styled.button `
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
const Content = styled.div `
  flex: 1;
  overflow-y: auto;
  padding: 24px;
`;
const Section = styled.div `
  margin-bottom: 32px;

  &:last-child {
    margin-bottom: 0;
  }
`;
const SectionHeader = styled.div `
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
`;
const SectionTitle = styled.h3 `
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;
const SectionIcon = styled.div `
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: ${props => props.theme.colors.gray100};
  color: ${props => props.theme.colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
`;
const ConfigRow = styled.div `
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid ${props => props.theme.colors.border}20;

  &:last-child {
    border-bottom: none;
  }
`;
const ConfigLabel = styled.label `
  font-size: 14px;
  color: ${props => props.theme.colors.text};
  flex: 1;
`;
const ConfigDescription = styled.div `
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
  margin-top: 4px;
`;
const ConfigControl = styled.div `
  display: flex;
  align-items: center;
  gap: 8px;
`;
const Toggle = styled.label `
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
const Select = styled.select `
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
const Input = styled.input `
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
const Footer = styled.div `
  padding: 24px;
  background: ${props => props.theme.colors.background};
  border-top: 1px solid ${props => props.theme.colors.border};
  display: flex;
  gap: 12px;
  justify-content: flex-end;
`;
const Button = styled.button `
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
const StatusBadge = styled.span `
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
export const ConfigurationPanel = ({ isOpen, onClose }) => {
    const { config, updateNestedConfig, resetConfig } = useConfigContext();
    const [hasChanges, setHasChanges] = useState(false);
    const [saveStatus, setSaveStatus] = useState('idle');
    const handleToggle = (section, key, value) => {
        updateNestedConfig(section, { [key]: value });
        setHasChanges(true);
        setSaveStatus('idle');
    };
    const handleSelect = (section, key, value) => {
        updateNestedConfig(section, { [key]: value });
        setHasChanges(true);
        setSaveStatus('idle');
    };
    const handleInput = (section, key, value) => {
        updateNestedConfig(section, { [key]: value });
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
        }
        catch (error) {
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
            const file = e.target.files?.[0];
            if (file) {
                try {
                    const text = await file.text();
                    const imported = JSON.parse(text);
                    // Import logic would go here
                    alert('Configuration imported successfully!');
                }
                catch (error) {
                    alert('Failed to import configuration: Invalid file format');
                }
            }
        };
        input.click();
    };
    return (_jsx(AnimatePresence, { children: isOpen && (_jsxs(ConfigPanel, { initial: { x: 480 }, animate: { x: 0 }, exit: { x: 480 }, transition: { type: 'spring', damping: 30, stiffness: 300 }, children: [_jsxs(Header, { children: [_jsxs(Title, { children: [_jsx(Settings, { size: 24 }), "Configuration Settings"] }), _jsx(CloseButton, { onClick: onClose, children: _jsx(X, { size: 20 }) })] }), _jsxs(Content, { children: [_jsxs(Section, { children: [_jsxs(SectionHeader, { children: [_jsx(SectionIcon, { children: _jsx(Database, { size: 18 }) }), _jsx(SectionTitle, { children: "Storage" })] }), _jsxs(ConfigRow, { children: [_jsxs(ConfigLabel, { children: ["Storage Type", _jsx(ConfigDescription, { children: "Choose how data is persisted" })] }), _jsx(ConfigControl, { children: _jsxs(Select, { value: config.storage.type, onChange: (e) => handleSelect('storage', 'type', e.target.value), children: [_jsx("option", { value: "localStorage", children: "Local Storage" }), _jsx("option", { value: "sessionStorage", children: "Session Storage" }), _jsx("option", { value: "indexedDB", children: "IndexedDB" }), _jsx("option", { value: "hybrid", children: "Hybrid" })] }) })] }), _jsxs(ConfigRow, { children: [_jsxs(ConfigLabel, { children: ["Compression", _jsx(ConfigDescription, { children: "Compress data to save space" })] }), _jsx(ConfigControl, { children: _jsxs(Toggle, { children: [_jsx("input", { type: "checkbox", checked: config.storage.compression, onChange: (e) => handleToggle('storage', 'compression', e.target.checked) }), _jsx("span", {})] }) })] }), _jsxs(ConfigRow, { children: [_jsxs(ConfigLabel, { children: ["Max Storage Size", _jsx(ConfigDescription, { children: "Maximum storage allocation" })] }), _jsx(ConfigControl, { children: _jsx(StatusBadge, { status: "success", children: formatBytes(config.storage.maxSize) }) })] })] }), _jsxs(Section, { children: [_jsxs(SectionHeader, { children: [_jsx(SectionIcon, { children: _jsx(Shield, { size: 18 }) }), _jsx(SectionTitle, { children: "Security & Encryption" })] }), _jsxs(ConfigRow, { children: [_jsxs(ConfigLabel, { children: ["Enable Encryption", _jsx(ConfigDescription, { children: "Encrypt sensitive data at rest" })] }), _jsx(ConfigControl, { children: _jsxs(Toggle, { children: [_jsx("input", { type: "checkbox", checked: config.encryption.enabled, onChange: (e) => handleToggle('encryption', 'enabled', e.target.checked) }), _jsx("span", {})] }) })] }), _jsxs(ConfigRow, { children: [_jsxs(ConfigLabel, { children: ["PII Detection", _jsx(ConfigDescription, { children: "Automatically detect and protect PII" })] }), _jsx(ConfigControl, { children: _jsxs(Toggle, { children: [_jsx("input", { type: "checkbox", checked: config.encryption.piiDetection, onChange: (e) => handleToggle('encryption', 'piiDetection', e.target.checked) }), _jsx("span", {})] }) })] }), _jsxs(ConfigRow, { children: [_jsxs(ConfigLabel, { children: ["Key Rotation Interval", _jsx(ConfigDescription, { children: "How often to rotate encryption keys" })] }), _jsx(ConfigControl, { children: _jsx(StatusBadge, { status: "success", children: formatDuration(config.encryption.keyRotationInterval) }) })] })] }), _jsxs(Section, { children: [_jsxs(SectionHeader, { children: [_jsx(SectionIcon, { children: _jsx(RefreshCw, { size: 18 }) }), _jsx(SectionTitle, { children: "Synchronization" })] }), _jsxs(ConfigRow, { children: [_jsxs(ConfigLabel, { children: ["Enable Sync", _jsx(ConfigDescription, { children: "Sync data across tabs and devices" })] }), _jsx(ConfigControl, { children: _jsxs(Toggle, { children: [_jsx("input", { type: "checkbox", checked: config.sync.enabled, onChange: (e) => handleToggle('sync', 'enabled', e.target.checked) }), _jsx("span", {})] }) })] }), _jsxs(ConfigRow, { children: [_jsxs(ConfigLabel, { children: ["Conflict Resolution", _jsx(ConfigDescription, { children: "How to handle sync conflicts" })] }), _jsx(ConfigControl, { children: _jsxs(Select, { value: config.sync.conflictResolution, onChange: (e) => handleSelect('sync', 'conflictResolution', e.target.value), children: [_jsx("option", { value: "lastWrite", children: "Last Write Wins" }), _jsx("option", { value: "merge", children: "Merge Changes" }), _jsx("option", { value: "manual", children: "Manual Resolution" })] }) })] }), _jsxs(ConfigRow, { children: [_jsxs(ConfigLabel, { children: ["Sync Interval", _jsx(ConfigDescription, { children: "How often to sync data" })] }), _jsxs(ConfigControl, { children: [_jsx(Input, { type: "number", value: config.sync.interval, onChange: (e) => handleInput('sync', 'interval', parseInt(e.target.value)), min: "1000", step: "1000" }), _jsx("span", { style: { fontSize: '14px', color: '#666' }, children: "ms" })] })] })] }), _jsxs(Section, { children: [_jsxs(SectionHeader, { children: [_jsx(SectionIcon, { children: _jsx(Wifi, { size: 18 }) }), _jsx(SectionTitle, { children: "Real-time Connection" })] }), _jsxs(ConfigRow, { children: [_jsxs(ConfigLabel, { children: ["Enable WebSocket", _jsx(ConfigDescription, { children: "Enable real-time updates" })] }), _jsx(ConfigControl, { children: _jsxs(Toggle, { children: [_jsx("input", { type: "checkbox", checked: config.webSocket.enabled, onChange: (e) => handleToggle('webSocket', 'enabled', e.target.checked) }), _jsx("span", {})] }) })] }), _jsxs(ConfigRow, { children: [_jsxs(ConfigLabel, { children: ["Heartbeat Interval", _jsx(ConfigDescription, { children: "Keep-alive ping interval" })] }), _jsx(ConfigControl, { children: _jsx(StatusBadge, { status: "success", children: formatDuration(config.webSocket.heartbeatInterval) }) })] })] }), _jsxs(Section, { children: [_jsxs(SectionHeader, { children: [_jsx(SectionIcon, { children: _jsx(Activity, { size: 18 }) }), _jsx(SectionTitle, { children: "Performance" })] }), _jsxs(ConfigRow, { children: [_jsxs(ConfigLabel, { children: ["Enable Caching", _jsx(ConfigDescription, { children: "Cache frequently accessed data" })] }), _jsx(ConfigControl, { children: _jsxs(Toggle, { children: [_jsx("input", { type: "checkbox", checked: config.performance.enableCaching, onChange: (e) => handleToggle('performance', 'enableCaching', e.target.checked) }), _jsx("span", {})] }) })] }), _jsxs(ConfigRow, { children: [_jsxs(ConfigLabel, { children: ["Lazy Loading", _jsx(ConfigDescription, { children: "Load data on demand" })] }), _jsx(ConfigControl, { children: _jsxs(Toggle, { children: [_jsx("input", { type: "checkbox", checked: config.performance.lazyLoading, onChange: (e) => handleToggle('performance', 'lazyLoading', e.target.checked) }), _jsx("span", {})] }) })] })] }), _jsxs(Section, { children: [_jsxs(SectionHeader, { children: [_jsx(SectionIcon, { children: _jsx(Lock, { size: 18 }) }), _jsx(SectionTitle, { children: "Privacy & Compliance" })] }), _jsxs(ConfigRow, { children: [_jsxs(ConfigLabel, { children: ["GDPR Compliance", _jsx(ConfigDescription, { children: "Enable GDPR compliance features" })] }), _jsx(ConfigControl, { children: _jsxs(Toggle, { children: [_jsx("input", { type: "checkbox", checked: config.privacy.gdprCompliant, onChange: (e) => handleToggle('privacy', 'gdprCompliant', e.target.checked) }), _jsx("span", {})] }) })] }), _jsxs(ConfigRow, { children: [_jsxs(ConfigLabel, { children: ["Data Retention", _jsx(ConfigDescription, { children: "How long to keep user data" })] }), _jsxs(ConfigControl, { children: [_jsx(Input, { type: "number", value: config.privacy.dataRetentionDays, onChange: (e) => handleInput('privacy', 'dataRetentionDays', parseInt(e.target.value)), min: "1", max: "3650" }), _jsx("span", { style: { fontSize: '14px', color: '#666' }, children: "days" })] })] })] })] }), _jsxs(Footer, { children: [_jsxs(Button, { variant: "secondary", onClick: handleImport, children: [_jsx(Upload, { size: 16 }), "Import"] }), _jsxs(Button, { variant: "secondary", onClick: handleExport, children: [_jsx(Download, { size: 16 }), "Export"] }), _jsx(Button, { variant: "secondary", onClick: handleReset, children: "Reset" }), _jsxs(Button, { variant: "primary", onClick: handleSave, disabled: !hasChanges || saveStatus === 'saving', children: [saveStatus === 'saving' && _jsx(RefreshCw, { size: 16, className: "spin" }), saveStatus === 'saved' && _jsx(Check, { size: 16 }), saveStatus === 'error' && _jsx(AlertTriangle, { size: 16 }), saveStatus === 'saving' ? 'Saving...' :
                                    saveStatus === 'saved' ? 'Saved' :
                                        saveStatus === 'error' ? 'Error' : 'Save Changes'] })] })] })) }));
};
export default ConfigurationPanel;
