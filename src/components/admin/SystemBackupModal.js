import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiDatabase, FiDownload, FiUpload, FiClock, FiCalendar, FiCheckCircle, FiAlertCircle, FiRefreshCw, FiPlay, FiSettings } from 'react-icons/fi';
import { useToastContext } from '../../contexts/ToastContext';
const ModalOverlay = styled(motion.div) `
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
const ModalContainer = styled(motion.div) `
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.xl};
  box-shadow: ${props => props.theme.shadows.xl};
  max-width: 1200px;
  width: 100%;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;
const ModalHeader = styled.div `
  padding: 24px 32px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}05 0%, ${props => props.theme.colors.accentCyan}05 100%);
`;
const ModalTitle = styled.h2 `
  font-size: 24px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;
const CloseButton = styled.button `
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
const ModalBody = styled.div `
  padding: 32px;
  overflow-y: auto;
  flex: 1;
`;
const TabContainer = styled.div `
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
`;
const Tab = styled.button `
  background: none;
  border: none;
  padding: 12px 24px;
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.$active ? props.theme.colors.primary : props.theme.colors.textSecondary};
  cursor: pointer;
  position: relative;
  transition: all 0.2s ease;

  &:hover {
    color: ${props => props.theme.colors.primary};
  }

  ${props => props.$active && `
    &::after {
      content: '';
      position: absolute;
      bottom: -1px;
      left: 0;
      right: 0;
      height: 2px;
      background: ${props.theme.colors.primary};
    }
  `}
`;
const ActionBar = styled.div `
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
`;
const Button = styled.button `
  padding: 10px 20px;
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
  border: none;

  ${props => {
    switch (props.$variant) {
        case 'primary':
            return `
          background: ${props.theme.colors.primary};
          color: white;
          &:hover {
            background: ${props.theme.colors.primaryDark};
            transform: translateY(-1px);
          }
        `;
        case 'danger':
            return `
          background: ${props.theme.colors.errorRed};
          color: white;
          &:hover {
            background: ${props.theme.colors.errorRed}dd;
          }
        `;
        default:
            return `
          background: ${props.theme.colors.surface};
          color: ${props.theme.colors.text};
          border: 1px solid ${props.theme.colors.border};
          &:hover {
            background: ${props.theme.colors.background};
          }
        `;
    }
}}

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;
const BackupGrid = styled.div `
  display: grid;
  gap: 16px;
`;
const BackupCard = styled.div `
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 20px;
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${props => props.theme.shadows.md};
  }
`;
const BackupIcon = styled.div `
  width: 48px;
  height: 48px;
  background: ${props => props.$status === 'completed' ? props.theme.colors.success + '20' :
    props.$status === 'failed' ? props.theme.colors.errorRed + '20' :
        props.$status === 'in-progress' ? props.theme.colors.primary + '20' :
            props.theme.colors.textSecondary + '20'};
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.$status === 'completed' ? props.theme.colors.success :
    props.$status === 'failed' ? props.theme.colors.errorRed :
        props.$status === 'in-progress' ? props.theme.colors.primary :
            props.theme.colors.textSecondary};
  font-size: 24px;
`;
const BackupInfo = styled.div `
  flex: 1;
`;
const BackupName = styled.h4 `
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0 0 4px 0;
`;
const BackupMeta = styled.div `
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
`;
const BackupActions = styled.div `
  display: flex;
  gap: 8px;
`;
const IconButton = styled.button `
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  padding: 8px;
  border-radius: ${props => props.theme.borderRadius.md};
  cursor: pointer;
  color: ${props => props.theme.colors.textSecondary};
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.primary};
    border-color: ${props => props.theme.colors.primary};
  }
`;
const ScheduleForm = styled.form `
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 24px;
  margin-bottom: 24px;
`;
const FormGrid = styled.div `
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
`;
const FormGroup = styled.div `
  display: flex;
  flex-direction: column;
  gap: 8px;
`;
const FormLabel = styled.label `
  font-size: 13px;
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;
const FormInput = styled.input `
  padding: 10px 16px;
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
const FormSelect = styled.select `
  padding: 10px 16px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  background: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  font-size: 14px;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;
const StatusCard = styled.div `
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 20px;
  margin-bottom: 24px;
`;
const StatusGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
`;
const StatusItem = styled.div `
  text-align: center;
`;
const StatusValue = styled.div `
  font-size: 32px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;
const StatusLabel = styled.div `
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;
const ProgressBar = styled.div `
  width: 100%;
  height: 8px;
  background: ${props => props.theme.colors.border};
  border-radius: 4px;
  overflow: hidden;
  margin-top: 12px;
`;
const ProgressFill = styled.div `
  height: 100%;
  width: ${props => props.$percentage}%;
  background: ${props => props.theme.colors.primary};
  transition: width 0.3s ease;
`;
export const SystemBackupModal = ({ isOpen, onClose }) => {
    const toast = useToastContext();
    const [activeTab, setActiveTab] = useState('overview');
    const [isBackupRunning, setIsBackupRunning] = useState(false);
    const [backupProgress, setBackupProgress] = useState(0);
    // Mock data - in real app, this would come from API
    const [backups, setBackups] = useState([
        {
            id: '1',
            name: 'Daily Full Backup',
            type: 'full',
            status: 'completed',
            size: '2.4 GB',
            duration: '45 min',
            createdAt: '2024-01-15 02:00:00',
            retentionDays: 30
        },
        {
            id: '2',
            name: 'Incremental Backup',
            type: 'incremental',
            status: 'completed',
            size: '156 MB',
            duration: '5 min',
            createdAt: '2024-01-15 08:00:00',
            retentionDays: 7
        },
        {
            id: '3',
            name: 'Weekly Full Backup',
            type: 'full',
            status: 'scheduled',
            size: '-',
            duration: '-',
            createdAt: '-',
            scheduledFor: '2024-01-21 02:00:00',
            retentionDays: 90
        }
    ]);
    const [scheduleForm, setScheduleForm] = useState({
        name: '',
        type: 'full',
        frequency: 'daily',
        time: '02:00',
        retentionDays: 30
    });
    const handleManualBackup = () => {
        setIsBackupRunning(true);
        setBackupProgress(0);
        // Simulate backup progress
        const interval = setInterval(() => {
            setBackupProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setIsBackupRunning(false);
                    toast.success('Backup Complete', 'Manual backup completed successfully');
                    // Add new backup to list
                    const newBackup = {
                        id: Date.now().toString(),
                        name: 'Manual Backup',
                        type: 'full',
                        status: 'completed',
                        size: '2.1 GB',
                        duration: '42 min',
                        createdAt: new Date().toISOString(),
                        retentionDays: 30
                    };
                    setBackups([newBackup, ...backups]);
                    return 100;
                }
                return prev + 10;
            });
        }, 1000);
    };
    const handleScheduleBackup = (e) => {
        e.preventDefault();
        const newBackup = {
            id: Date.now().toString(),
            name: scheduleForm.name,
            type: scheduleForm.type,
            status: 'scheduled',
            size: '-',
            duration: '-',
            createdAt: '-',
            scheduledFor: `${new Date().toISOString().split('T')[0]} ${scheduleForm.time}:00`,
            retentionDays: scheduleForm.retentionDays
        };
        setBackups([...backups, newBackup]);
        setScheduleForm({
            name: '',
            type: 'full',
            frequency: 'daily',
            time: '02:00',
            retentionDays: 30
        });
        toast.success('Backup Scheduled', `${scheduleForm.name} has been scheduled successfully`);
    };
    const handleRestoreBackup = (backup) => {
        if (window.confirm(`Are you sure you want to restore from "${backup.name}"? This will overwrite current data.`)) {
            toast.info('Restore Started', `Restoring from ${backup.name}...`);
            // In real app, this would trigger actual restore process
        }
    };
    const handleDeleteBackup = (backupId) => {
        const backup = backups.find(b => b.id === backupId);
        if (window.confirm(`Are you sure you want to delete "${backup?.name}"?`)) {
            setBackups(backups.filter(b => b.id !== backupId));
            toast.success('Backup Deleted', `${backup?.name} has been deleted`);
        }
    };
    const getBackupIcon = (status) => {
        switch (status) {
            case 'completed':
                return _jsx(FiCheckCircle, {});
            case 'failed':
                return _jsx(FiAlertCircle, {});
            case 'in-progress':
                return _jsx(FiRefreshCw, { className: "spin" });
            case 'scheduled':
                return _jsx(FiClock, {});
            default:
                return _jsx(FiDatabase, {});
        }
    };
    return (_jsx(AnimatePresence, { children: isOpen && (_jsx(ModalOverlay, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: onClose, children: _jsxs(ModalContainer, { initial: { scale: 0.9, opacity: 0 }, animate: { scale: 1, opacity: 1 }, exit: { scale: 0.9, opacity: 0 }, transition: { type: 'spring', damping: 25, stiffness: 300 }, onClick: (e) => e.stopPropagation(), children: [_jsxs(ModalHeader, { children: [_jsxs(ModalTitle, { children: [_jsx(FiDatabase, {}), "System Backup & Restore"] }), _jsx(CloseButton, { onClick: onClose, children: _jsx(FiX, { size: 20 }) })] }), _jsxs(ModalBody, { children: [_jsxs(TabContainer, { children: [_jsx(Tab, { "$active": activeTab === 'overview', onClick: () => setActiveTab('overview'), children: "Overview" }), _jsx(Tab, { "$active": activeTab === 'schedule', onClick: () => setActiveTab('schedule'), children: "Schedule" }), _jsx(Tab, { "$active": activeTab === 'history', onClick: () => setActiveTab('history'), children: "History" }), _jsx(Tab, { "$active": activeTab === 'settings', onClick: () => setActiveTab('settings'), children: "Settings" })] }), activeTab === 'overview' && (_jsxs(_Fragment, { children: [_jsx(StatusCard, { children: _jsxs(StatusGrid, { children: [_jsxs(StatusItem, { children: [_jsx(StatusValue, { children: "24" }), _jsx(StatusLabel, { children: "Total Backups" })] }), _jsxs(StatusItem, { children: [_jsx(StatusValue, { children: "156.8 GB" }), _jsx(StatusLabel, { children: "Total Storage Used" })] }), _jsxs(StatusItem, { children: [_jsx(StatusValue, { children: "98.5%" }), _jsx(StatusLabel, { children: "Success Rate" })] }), _jsxs(StatusItem, { children: [_jsx(StatusValue, { children: "2h 15m" }), _jsx(StatusLabel, { children: "Last Backup" })] })] }) }), _jsxs(ActionBar, { children: [_jsx(Button, { "$variant": "primary", onClick: handleManualBackup, disabled: isBackupRunning, children: isBackupRunning ? (_jsxs(_Fragment, { children: [_jsx(FiRefreshCw, { className: "spin" }), "Backup in Progress..."] })) : (_jsxs(_Fragment, { children: [_jsx(FiPlay, {}), "Start Manual Backup"] })) }), _jsxs(Button, { children: [_jsx(FiSettings, {}), "Configure"] })] }), isBackupRunning && (_jsxs("div", { style: { marginBottom: '24px' }, children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }, children: [_jsx("span", { children: "Backup Progress" }), _jsxs("span", { children: [backupProgress, "%"] })] }), _jsx(ProgressBar, { children: _jsx(ProgressFill, { "$percentage": backupProgress }) })] })), _jsx("h4", { style: { marginBottom: '16px' }, children: "Recent Backups" }), _jsx(BackupGrid, { children: backups.slice(0, 3).map(backup => (_jsxs(BackupCard, { children: [_jsx(BackupIcon, { "$status": backup.status, children: getBackupIcon(backup.status) }), _jsxs(BackupInfo, { children: [_jsx(BackupName, { children: backup.name }), _jsxs(BackupMeta, { children: [_jsx("span", { children: backup.type }), _jsx("span", { children: backup.size }), _jsx("span", { children: backup.createdAt })] })] }), _jsx(BackupActions, { children: backup.status === 'completed' && (_jsxs(_Fragment, { children: [_jsx(IconButton, { onClick: () => handleRestoreBackup(backup), children: _jsx(FiUpload, {}) }), _jsx(IconButton, { children: _jsx(FiDownload, {}) })] })) })] }, backup.id))) })] })), activeTab === 'schedule' && (_jsxs(_Fragment, { children: [_jsxs(ScheduleForm, { onSubmit: handleScheduleBackup, children: [_jsx("h4", { style: { marginBottom: '20px' }, children: "Create Backup Schedule" }), _jsxs(FormGrid, { children: [_jsxs(FormGroup, { children: [_jsx(FormLabel, { children: "Backup Name" }), _jsx(FormInput, { type: "text", value: scheduleForm.name, onChange: (e) => setScheduleForm({ ...scheduleForm, name: e.target.value }), placeholder: "e.g., Daily Database Backup", required: true })] }), _jsxs(FormGroup, { children: [_jsx(FormLabel, { children: "Backup Type" }), _jsxs(FormSelect, { value: scheduleForm.type, onChange: (e) => setScheduleForm({ ...scheduleForm, type: e.target.value }), children: [_jsx("option", { value: "full", children: "Full Backup" }), _jsx("option", { value: "incremental", children: "Incremental" }), _jsx("option", { value: "differential", children: "Differential" })] })] }), _jsxs(FormGroup, { children: [_jsx(FormLabel, { children: "Frequency" }), _jsxs(FormSelect, { value: scheduleForm.frequency, onChange: (e) => setScheduleForm({ ...scheduleForm, frequency: e.target.value }), children: [_jsx("option", { value: "daily", children: "Daily" }), _jsx("option", { value: "weekly", children: "Weekly" }), _jsx("option", { value: "monthly", children: "Monthly" })] })] }), _jsxs(FormGroup, { children: [_jsx(FormLabel, { children: "Time" }), _jsx(FormInput, { type: "time", value: scheduleForm.time, onChange: (e) => setScheduleForm({ ...scheduleForm, time: e.target.value }) })] }), _jsxs(FormGroup, { children: [_jsx(FormLabel, { children: "Retention Days" }), _jsx(FormInput, { type: "number", value: scheduleForm.retentionDays, onChange: (e) => setScheduleForm({ ...scheduleForm, retentionDays: parseInt(e.target.value) }), min: "1", max: "365" })] })] }), _jsxs(Button, { type: "submit", "$variant": "primary", children: [_jsx(FiCalendar, {}), "Schedule Backup"] })] }), _jsx("h4", { style: { marginBottom: '16px' }, children: "Scheduled Backups" }), _jsx(BackupGrid, { children: backups.filter(b => b.status === 'scheduled').map(backup => (_jsxs(BackupCard, { children: [_jsx(BackupIcon, { "$status": backup.status, children: _jsx(FiClock, {}) }), _jsxs(BackupInfo, { children: [_jsx(BackupName, { children: backup.name }), _jsxs(BackupMeta, { children: [_jsx("span", { children: backup.type }), _jsxs("span", { children: ["Scheduled for: ", backup.scheduledFor] }), _jsxs("span", { children: ["Retention: ", backup.retentionDays, " days"] })] })] }), _jsx(BackupActions, { children: _jsx(IconButton, { onClick: () => handleDeleteBackup(backup.id), children: _jsx(FiX, {}) }) })] }, backup.id))) })] })), activeTab === 'history' && (_jsxs(_Fragment, { children: [_jsx("h4", { style: { marginBottom: '16px' }, children: "Backup History" }), _jsx(BackupGrid, { children: backups.map(backup => (_jsxs(BackupCard, { children: [_jsx(BackupIcon, { "$status": backup.status, children: getBackupIcon(backup.status) }), _jsxs(BackupInfo, { children: [_jsx(BackupName, { children: backup.name }), _jsxs(BackupMeta, { children: [_jsx("span", { children: backup.type }), _jsx("span", { children: backup.size }), _jsx("span", { children: backup.status === 'scheduled' ? `Scheduled: ${backup.scheduledFor}` : backup.createdAt }), _jsxs("span", { children: ["Duration: ", backup.duration] })] })] }), _jsxs(BackupActions, { children: [backup.status === 'completed' && (_jsxs(_Fragment, { children: [_jsx(IconButton, { onClick: () => handleRestoreBackup(backup), children: _jsx(FiUpload, {}) }), _jsx(IconButton, { children: _jsx(FiDownload, {}) })] })), _jsx(IconButton, { onClick: () => handleDeleteBackup(backup.id), children: _jsx("span", { children: "\uD83D\uDDD1\uFE0F" }) })] })] }, backup.id))) })] })), activeTab === 'settings' && (_jsxs(_Fragment, { children: [_jsx("h4", { style: { marginBottom: '20px' }, children: "Backup Settings" }), _jsxs(ScheduleForm, { children: [_jsxs(FormGrid, { children: [_jsxs(FormGroup, { children: [_jsx(FormLabel, { children: "Backup Location" }), _jsx(FormInput, { type: "text", defaultValue: "/var/backups/claimiq", placeholder: "Backup directory path" })] }), _jsxs(FormGroup, { children: [_jsx(FormLabel, { children: "Compression Level" }), _jsxs(FormSelect, { defaultValue: "medium", children: [_jsx("option", { value: "none", children: "None" }), _jsx("option", { value: "low", children: "Low" }), _jsx("option", { value: "medium", children: "Medium" }), _jsx("option", { value: "high", children: "High" })] })] }), _jsxs(FormGroup, { children: [_jsx(FormLabel, { children: "Encryption" }), _jsxs(FormSelect, { defaultValue: "aes256", children: [_jsx("option", { value: "none", children: "None" }), _jsx("option", { value: "aes128", children: "AES-128" }), _jsx("option", { value: "aes256", children: "AES-256" })] })] }), _jsxs(FormGroup, { children: [_jsx(FormLabel, { children: "Max Storage Size (GB)" }), _jsx(FormInput, { type: "number", defaultValue: "500", min: "100", max: "5000" })] }), _jsxs(FormGroup, { style: { gridColumn: 'span 2' }, children: [_jsx(FormLabel, { children: "Email Notifications" }), _jsx(FormInput, { type: "email", placeholder: "admin@claimiq.com", defaultValue: "admin@claimiq.com" })] })] }), _jsxs(Button, { type: "submit", "$variant": "primary", children: [_jsx(FiSettings, {}), "Save Settings"] })] })] }))] })] }) })) }));
};
export default SystemBackupModal;
