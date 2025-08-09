import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiX,
  FiDatabase,
  FiDownload,
  FiUpload,
  FiClock,
  FiCalendar,
  FiCheckCircle,
  FiAlertCircle,
  FiRefreshCw,
  FiPlay,
  FiPause,
  FiSettings,
  FiHardDrive,
  FiShield,
  FiArchive
} from 'react-icons/fi';
import { useToastContext } from '../../contexts/ToastContext';

interface Backup {
  id: string;
  name: string;
  type: 'full' | 'incremental' | 'differential';
  status: 'completed' | 'in-progress' | 'failed' | 'scheduled';
  size: string;
  duration: string;
  createdAt: string;
  scheduledFor?: string;
  retentionDays: number;
}

interface SystemBackupModalProps {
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

const ModalContainer = styled(motion.div)`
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

const ModalHeader = styled.div`
  padding: 24px 32px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}05 0%, ${props => props.theme.colors.accentCyan}05 100%);
`;

const ModalTitle = styled.h2`
  font-size: 24px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const CloseButton = styled.button`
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

const ModalBody = styled.div`
  padding: 32px;
  overflow-y: auto;
  flex: 1;
`;

const TabContainer = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
`;

const Tab = styled.button<{ $active: boolean }>`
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

const ActionBar = styled.div`
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
`;

const Button = styled.button<{ $variant?: 'primary' | 'secondary' | 'danger' }>`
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

const BackupGrid = styled.div`
  display: grid;
  gap: 16px;
`;

const BackupCard = styled.div`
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

const BackupIcon = styled.div<{ $status: string }>`
  width: 48px;
  height: 48px;
  background: ${props => 
    props.$status === 'completed' ? props.theme.colors.success + '20' :
    props.$status === 'failed' ? props.theme.colors.errorRed + '20' :
    props.$status === 'in-progress' ? props.theme.colors.primary + '20' :
    props.theme.colors.textSecondary + '20'
  };
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => 
    props.$status === 'completed' ? props.theme.colors.success :
    props.$status === 'failed' ? props.theme.colors.errorRed :
    props.$status === 'in-progress' ? props.theme.colors.primary :
    props.theme.colors.textSecondary
  };
  font-size: 24px;
`;

const BackupInfo = styled.div`
  flex: 1;
`;

const BackupName = styled.h4`
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0 0 4px 0;
`;

const BackupMeta = styled.div`
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
`;

const BackupActions = styled.div`
  display: flex;
  gap: 8px;
`;

const IconButton = styled.button`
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

const ScheduleForm = styled.form`
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 24px;
  margin-bottom: 24px;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const FormLabel = styled.label`
  font-size: 13px;
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const FormInput = styled.input`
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

const FormSelect = styled.select`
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

const StatusCard = styled.div`
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 20px;
  margin-bottom: 24px;
`;

const StatusGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
`;

const StatusItem = styled.div`
  text-align: center;
`;

const StatusValue = styled.div`
  font-size: 32px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;

const StatusLabel = styled.div`
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 8px;
  background: ${props => props.theme.colors.border};
  border-radius: 4px;
  overflow: hidden;
  margin-top: 12px;
`;

const ProgressFill = styled.div<{ $percentage: number }>`
  height: 100%;
  width: ${props => props.$percentage}%;
  background: ${props => props.theme.colors.primary};
  transition: width 0.3s ease;
`;

export const SystemBackupModal: React.FC<SystemBackupModalProps> = ({ isOpen, onClose }) => {
  const toast = useToastContext();
  const [activeTab, setActiveTab] = useState('overview');
  const [isBackupRunning, setIsBackupRunning] = useState(false);
  const [backupProgress, setBackupProgress] = useState(0);

  // Mock data - in real app, this would come from API
  const [backups, setBackups] = useState<Backup[]>([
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
    type: 'full' as Backup['type'],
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
          const newBackup: Backup = {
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

  const handleScheduleBackup = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newBackup: Backup = {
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

  const handleRestoreBackup = (backup: Backup) => {
    if (window.confirm(`Are you sure you want to restore from "${backup.name}"? This will overwrite current data.`)) {
      toast.info('Restore Started', `Restoring from ${backup.name}...`);
      // In real app, this would trigger actual restore process
    }
  };

  const handleDeleteBackup = (backupId: string) => {
    const backup = backups.find(b => b.id === backupId);
    if (window.confirm(`Are you sure you want to delete "${backup?.name}"?`)) {
      setBackups(backups.filter(b => b.id !== backupId));
      toast.success('Backup Deleted', `${backup?.name} has been deleted`);
    }
  };

  const getBackupIcon = (status: Backup['status']) => {
    switch (status) {
      case 'completed':
        return <FiCheckCircle />;
      case 'failed':
        return <FiAlertCircle />;
      case 'in-progress':
        return <FiRefreshCw className="spin" />;
      case 'scheduled':
        return <FiClock />;
      default:
        return <FiDatabase />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <ModalOverlay
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <ModalContainer
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            <ModalHeader>
              <ModalTitle>
                <FiDatabase />
                System Backup & Restore
              </ModalTitle>
              <CloseButton onClick={onClose}>
                <FiX size={20} />
              </CloseButton>
            </ModalHeader>

            <ModalBody>
              <TabContainer>
                <Tab $active={activeTab === 'overview'} onClick={() => setActiveTab('overview')}>
                  Overview
                </Tab>
                <Tab $active={activeTab === 'schedule'} onClick={() => setActiveTab('schedule')}>
                  Schedule
                </Tab>
                <Tab $active={activeTab === 'history'} onClick={() => setActiveTab('history')}>
                  History
                </Tab>
                <Tab $active={activeTab === 'settings'} onClick={() => setActiveTab('settings')}>
                  Settings
                </Tab>
              </TabContainer>

              {activeTab === 'overview' && (
                <>
                  <StatusCard>
                    <StatusGrid>
                      <StatusItem>
                        <StatusValue>24</StatusValue>
                        <StatusLabel>Total Backups</StatusLabel>
                      </StatusItem>
                      <StatusItem>
                        <StatusValue>156.8 GB</StatusValue>
                        <StatusLabel>Total Storage Used</StatusLabel>
                      </StatusItem>
                      <StatusItem>
                        <StatusValue>98.5%</StatusValue>
                        <StatusLabel>Success Rate</StatusLabel>
                      </StatusItem>
                      <StatusItem>
                        <StatusValue>2h 15m</StatusValue>
                        <StatusLabel>Last Backup</StatusLabel>
                      </StatusItem>
                    </StatusGrid>
                  </StatusCard>

                  <ActionBar>
                    <Button 
                      $variant="primary" 
                      onClick={handleManualBackup}
                      disabled={isBackupRunning}
                    >
                      {isBackupRunning ? (
                        <>
                          <FiRefreshCw className="spin" />
                          Backup in Progress...
                        </>
                      ) : (
                        <>
                          <FiPlay />
                          Start Manual Backup
                        </>
                      )}
                    </Button>
                    <Button>
                      <FiSettings />
                      Configure
                    </Button>
                  </ActionBar>

                  {isBackupRunning && (
                    <div style={{ marginBottom: '24px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span>Backup Progress</span>
                        <span>{backupProgress}%</span>
                      </div>
                      <ProgressBar>
                        <ProgressFill $percentage={backupProgress} />
                      </ProgressBar>
                    </div>
                  )}

                  <h4 style={{ marginBottom: '16px' }}>Recent Backups</h4>
                  <BackupGrid>
                    {backups.slice(0, 3).map(backup => (
                      <BackupCard key={backup.id}>
                        <BackupIcon $status={backup.status}>
                          {getBackupIcon(backup.status)}
                        </BackupIcon>
                        <BackupInfo>
                          <BackupName>{backup.name}</BackupName>
                          <BackupMeta>
                            <span>{backup.type}</span>
                            <span>{backup.size}</span>
                            <span>{backup.createdAt}</span>
                          </BackupMeta>
                        </BackupInfo>
                        <BackupActions>
                          {backup.status === 'completed' && (
                            <>
                              <IconButton onClick={() => handleRestoreBackup(backup)}>
                                <FiUpload />
                              </IconButton>
                              <IconButton>
                                <FiDownload />
                              </IconButton>
                            </>
                          )}
                        </BackupActions>
                      </BackupCard>
                    ))}
                  </BackupGrid>
                </>
              )}

              {activeTab === 'schedule' && (
                <>
                  <ScheduleForm onSubmit={handleScheduleBackup}>
                    <h4 style={{ marginBottom: '20px' }}>Create Backup Schedule</h4>
                    <FormGrid>
                      <FormGroup>
                        <FormLabel>Backup Name</FormLabel>
                        <FormInput
                          type="text"
                          value={scheduleForm.name}
                          onChange={(e) => setScheduleForm({ ...scheduleForm, name: e.target.value })}
                          placeholder="e.g., Daily Database Backup"
                          required
                        />
                      </FormGroup>
                      <FormGroup>
                        <FormLabel>Backup Type</FormLabel>
                        <FormSelect
                          value={scheduleForm.type}
                          onChange={(e) => setScheduleForm({ ...scheduleForm, type: e.target.value as Backup['type'] })}
                        >
                          <option value="full">Full Backup</option>
                          <option value="incremental">Incremental</option>
                          <option value="differential">Differential</option>
                        </FormSelect>
                      </FormGroup>
                      <FormGroup>
                        <FormLabel>Frequency</FormLabel>
                        <FormSelect
                          value={scheduleForm.frequency}
                          onChange={(e) => setScheduleForm({ ...scheduleForm, frequency: e.target.value })}
                        >
                          <option value="daily">Daily</option>
                          <option value="weekly">Weekly</option>
                          <option value="monthly">Monthly</option>
                        </FormSelect>
                      </FormGroup>
                      <FormGroup>
                        <FormLabel>Time</FormLabel>
                        <FormInput
                          type="time"
                          value={scheduleForm.time}
                          onChange={(e) => setScheduleForm({ ...scheduleForm, time: e.target.value })}
                        />
                      </FormGroup>
                      <FormGroup>
                        <FormLabel>Retention Days</FormLabel>
                        <FormInput
                          type="number"
                          value={scheduleForm.retentionDays}
                          onChange={(e) => setScheduleForm({ ...scheduleForm, retentionDays: parseInt(e.target.value) })}
                          min="1"
                          max="365"
                        />
                      </FormGroup>
                    </FormGrid>
                    <Button type="submit" $variant="primary">
                      <FiCalendar />
                      Schedule Backup
                    </Button>
                  </ScheduleForm>

                  <h4 style={{ marginBottom: '16px' }}>Scheduled Backups</h4>
                  <BackupGrid>
                    {backups.filter(b => b.status === 'scheduled').map(backup => (
                      <BackupCard key={backup.id}>
                        <BackupIcon $status={backup.status}>
                          <FiClock />
                        </BackupIcon>
                        <BackupInfo>
                          <BackupName>{backup.name}</BackupName>
                          <BackupMeta>
                            <span>{backup.type}</span>
                            <span>Scheduled for: {backup.scheduledFor}</span>
                            <span>Retention: {backup.retentionDays} days</span>
                          </BackupMeta>
                        </BackupInfo>
                        <BackupActions>
                          <IconButton onClick={() => handleDeleteBackup(backup.id)}>
                            <FiX />
                          </IconButton>
                        </BackupActions>
                      </BackupCard>
                    ))}
                  </BackupGrid>
                </>
              )}

              {activeTab === 'history' && (
                <>
                  <h4 style={{ marginBottom: '16px' }}>Backup History</h4>
                  <BackupGrid>
                    {backups.map(backup => (
                      <BackupCard key={backup.id}>
                        <BackupIcon $status={backup.status}>
                          {getBackupIcon(backup.status)}
                        </BackupIcon>
                        <BackupInfo>
                          <BackupName>{backup.name}</BackupName>
                          <BackupMeta>
                            <span>{backup.type}</span>
                            <span>{backup.size}</span>
                            <span>{backup.status === 'scheduled' ? `Scheduled: ${backup.scheduledFor}` : backup.createdAt}</span>
                            <span>Duration: {backup.duration}</span>
                          </BackupMeta>
                        </BackupInfo>
                        <BackupActions>
                          {backup.status === 'completed' && (
                            <>
                              <IconButton onClick={() => handleRestoreBackup(backup)}>
                                <FiUpload />
                              </IconButton>
                              <IconButton>
                                <FiDownload />
                              </IconButton>
                            </>
                          )}
                          <IconButton onClick={() => handleDeleteBackup(backup.id)}>
                            <span>🗑️</span>
                          </IconButton>
                        </BackupActions>
                      </BackupCard>
                    ))}
                  </BackupGrid>
                </>
              )}

              {activeTab === 'settings' && (
                <>
                  <h4 style={{ marginBottom: '20px' }}>Backup Settings</h4>
                  <ScheduleForm>
                    <FormGrid>
                      <FormGroup>
                        <FormLabel>Backup Location</FormLabel>
                        <FormInput
                          type="text"
                          defaultValue="/var/backups/claimiq"
                          placeholder="Backup directory path"
                        />
                      </FormGroup>
                      <FormGroup>
                        <FormLabel>Compression Level</FormLabel>
                        <FormSelect defaultValue="medium">
                          <option value="none">None</option>
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                        </FormSelect>
                      </FormGroup>
                      <FormGroup>
                        <FormLabel>Encryption</FormLabel>
                        <FormSelect defaultValue="aes256">
                          <option value="none">None</option>
                          <option value="aes128">AES-128</option>
                          <option value="aes256">AES-256</option>
                        </FormSelect>
                      </FormGroup>
                      <FormGroup>
                        <FormLabel>Max Storage Size (GB)</FormLabel>
                        <FormInput
                          type="number"
                          defaultValue="500"
                          min="100"
                          max="5000"
                        />
                      </FormGroup>
                      <FormGroup style={{ gridColumn: 'span 2' }}>
                        <FormLabel>Email Notifications</FormLabel>
                        <FormInput
                          type="email"
                          placeholder="admin@claimiq.com"
                          defaultValue="admin@claimiq.com"
                        />
                      </FormGroup>
                    </FormGrid>
                    <Button type="submit" $variant="primary">
                      <FiSettings />
                      Save Settings
                    </Button>
                  </ScheduleForm>
                </>
              )}
            </ModalBody>
          </ModalContainer>
        </ModalOverlay>
      )}
    </AnimatePresence>
  );
};

export default SystemBackupModal;