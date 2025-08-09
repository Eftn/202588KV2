import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import {
    FiSettings,
    FiUsers,
    FiCpu,
    FiDatabase,
    FiShield,
    FiActivity,
    FiEdit,
    FiSave,
    FiPlus,
    FiTrash2,
    FiToggleLeft,
    FiToggleRight,
    FiUserPlus,
    FiClock,
    FiInfo,
    FiHardDrive,
    FiList,
    FiDownload
} from 'react-icons/fi';
import { PageTransition } from '../components/PageTransition';
import { useToastContext } from '../contexts/ToastContext';
import { useNavigate } from 'react-router-dom';
import { kokaviyahsGuardDataService } from '../services/KokaviyahsGuardDataService';
import { useMonitoring } from '../contexts/MonitoringContext';
import api from '../services/api';

// Import all the new modal components
import SystemHealthModal from '../components/admin/SystemHealthModal';
import UserManagementModal from '../components/admin/UserManagementModal';
import SystemBackupModal from '../components/admin/SystemBackupModal';
import AIAgentConfigModal from '../components/admin/AIAgentConfigModal';
import LogViewerModal from '../components/admin/LogViewerModal';
import ResourceUsageHistory from '../components/admin/ResourceUsageHistory';
import SystemEventsViewer from '../components/admin/SystemEventsViewer';

const Container = styled.div`
  padding: 32px;
  max-width: 1600px;
  margin: 0 auto;
  background: ${props => props.theme.colors.background};
  min-height: 100vh;
`;

const Header = styled.div`
  margin-bottom: 40px;
`;

const Title = styled.h1`
  font-size: 36px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
  letter-spacing: -0.5px;
`;

const Subtitle = styled.p`
  color: ${props => props.theme.colors.textSecondary};
  font-size: 18px;
`;

const TabContainer = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 32px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
`;

const Tab = styled(motion.button) <{ $active: boolean }>`
  background: none;
  border: none;
  padding: 12px 24px;
  font-size: 15px;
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

const Section = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 28px;
  border: 1px solid ${props => props.theme.colors.border};
  box-shadow: ${props => props.theme.shadows.sm};
  margin-bottom: 24px;
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
`;

const SectionTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Button = styled(motion.button) <{ $variant?: 'primary' | 'secondary' | 'danger' }>`
  padding: 10px 20px;
  border-radius: 8px;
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
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
`;

const Card = styled.div`
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  padding: 20px;
`;

const CardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const CardTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;

const Toggle = styled.button<{ $active: boolean }>`
  background: none;
  border: none;
  cursor: pointer;
  color: ${props => props.$active ? props.theme.colors.success : props.theme.colors.textSecondary};
  font-size: 24px;
  transition: all 0.2s ease;

  &:hover {
    transform: scale(1.1);
  }
`;

const Input = styled.input`
  width: 100%;
  padding: 10px 16px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  background: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  font-size: 14px;
  margin-bottom: 12px;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 10px 16px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  background: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  font-size: 14px;
  margin-bottom: 12px;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const Label = styled.label`
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 6px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 8px;
  background: ${props => props.theme.colors.background};
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 4px;
`;

const Progress = styled.div<{ width: number }>`
  height: 100%;
  width: ${props => props.width}%;
  background: ${props => props.theme.colors.primary};
  transition: width 0.3s ease;
`;

const RuleEditor = styled.div`
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  padding: 16px;
  margin-top: 16px;
`;

const RuleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const TeamBadge = styled.span<{ $color: string }>`
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  background: ${props => props.$color}20;
  color: ${props => props.$color};
  margin-right: 8px;
  margin-bottom: 8px;
`;

const TeamSelector = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
`;

const HistorySection = styled.div`
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  padding: 16px;
  margin-top: 16px;
  max-height: 300px;
  overflow-y: auto;
`;

const HistoryItem = styled.div`
  display: flex;
  align-items: start;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  
  &:last-child {
    border-bottom: none;
  }
`;

const HistoryTimestamp = styled.div`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
  min-width: 140px;
`;

const HistoryAction = styled.div`
  font-size: 14px;
  color: ${props => props.theme.colors.text};
  flex: 1;
`;

const HistoryUser = styled.div`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
`;

const AdminDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [editingRule, setEditingRule] = useState<string | null>(null);
    const [showTeamModal, setShowTeamModal] = useState<string | null>(null);
    const [adminData, setAdminData] = useState<any>(null);
    const [aiAgentsData, setAiAgentsData] = useState<any[]>([]);
    
    const toast = useToastContext();
    const navigate = useNavigate();
    const { aggregatedResults } = useMonitoring();

    // Modal states
    const [showSystemHealthModal, setShowSystemHealthModal] = useState(false);
    const [showUserManagementModal, setShowUserManagementModal] = useState(false);
    const [showSystemBackupModal, setShowSystemBackupModal] = useState(false);
    const [showAIAgentConfigModal, setShowAIAgentConfigModal] = useState(false);
    const [showLogViewerModal, setShowLogViewerModal] = useState(false);
    const [showResourceUsageHistory, setShowResourceUsageHistory] = useState(false);
    const [showSystemEventsViewer, setShowSystemEventsViewer] = useState(false);

    // Subscribe to admin data updates
    useEffect(() => {
        // Get initial data
        const initialAdminData = kokaviyahsGuardDataService.getAdminData();
        setAdminData(initialAdminData);

        const initialAgentsData = kokaviyahsGuardDataService.getAIAgentsData();
        setAiAgentsData(initialAgentsData);

        // Subscribe to updates
        const unsubscribeAdmin = kokaviyahsGuardDataService.subscribeToAdminData((data) => {
            setAdminData(data);
        });

        const unsubscribeAgents = kokaviyahsGuardDataService.subscribeToAIAgentsData((data) => {
            setAiAgentsData(data);
        });

        return () => {
            unsubscribeAdmin();
            unsubscribeAgents();
        };
    }, []);

    // Teams data
    const [teams] = useState([
        { id: 'team1', name: 'Claims Processing', color: '#0066CC' },
        { id: 'team2', name: 'Appeals Review', color: '#10B981' },
        { id: 'team3', name: 'Compliance Audit', color: '#F59E0B' },
        { id: 'team4', name: 'Analytics', color: '#8B5CF6' }
    ]);

    // Configuration history
    const [configHistory, setConfigHistory] = useState([
        {
            id: '1',
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            user: 'John Smith',
            action: 'Updated AI Agent "ClaimIQ Analyzer" - Changed type to ML_PREDICTOR',
            category: 'agent'
        },
        {
            id: '2',
            timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
            user: 'Sarah Johnson',
            action: 'Created new business rule "High Value Claim"',
            category: 'rule'
        },
        {
            id: '3',
            timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
            user: 'Mike Davis',
            action: 'Modified system setting - Changed session timeout to 60 minutes',
            category: 'system'
        }
    ]);


    const [rules, setRules] = useState([
        { id: '1', name: 'High Value Claim', condition: 'amount > 10000', action: 'flag_for_review', active: true },
        { id: '2', name: 'Prior Auth Required', condition: 'procedure_code IN (70450, 70460)', action: 'require_auth', active: true },
        { id: '3', name: 'Timely Filing', condition: 'days_since_service > 90', action: 'auto_deny', active: false }
    ]);

    const [users, setUsers] = useState([
        { id: '1', name: 'John Smith', email: 'john@claimiq.com', role: 'executive', active: true },
        { id: '2', name: 'Sarah Johnson', email: 'sarah@claimiq.com', role: 'analyst', active: true },
        { id: '3', name: 'Mike Davis', email: 'mike@claimiq.com', role: 'nurse', active: true }
    ]);

    const handleToggleAgent = (agentId: string) => {
        const agent = aiAgentsData.find(a => a.id === agentId);
        
        // Add to history
        const historyItem = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            user: localStorage.getItem('userEmail') || 'System',
            action: `${agent?.status !== 'MAINTENANCE' && agent?.status !== 'ERROR' ? 'Deactivated' : 'Activated'} AI Agent "${agent?.name}"`,
            category: 'agent'
        };
        setConfigHistory([historyItem, ...configHistory]);

        toast.success('Agent Updated', 'Agent status has been changed');
    };


    const handleSaveRule = (ruleId: string) => {
        const rule = rules.find(r => r.id === ruleId);
        setEditingRule(null);

        // Add to history
        const historyItem = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            user: localStorage.getItem('userEmail') || 'System',
            action: `Updated business rule "${rule?.name}"`,
            category: 'rule'
        };
        setConfigHistory([historyItem, ...configHistory]);

        toast.success('Rule Saved', 'Business rule has been updated');
    };

    const handleDeleteRule = (ruleId: string) => {
        setRules(rules.filter(rule => rule.id !== ruleId));
        toast.success('Rule Deleted', 'Business rule has been removed');
    };

    const handleAddRule = () => {
        const newRule = {
            id: Date.now().toString(),
            name: 'New Rule',
            condition: '',
            action: 'flag_for_review',
            active: false
        };
        setRules([...rules, newRule]);
        setEditingRule(newRule.id);
    };

    const tabs = [
        { id: 'overview', label: 'System Overview', icon: <FiActivity /> },
        { id: 'agents', label: 'AI Agents', icon: <FiCpu /> },
        { id: 'rules', label: 'Business Rules', icon: <FiShield /> },
        { id: 'users', label: 'User Management', icon: <FiUsers /> },
        { id: 'system', label: 'System Config', icon: <FiSettings /> },
        { id: 'history', label: 'Change History', icon: <FiClock /> }
    ];

    const formatTimestamp = (timestamp: string) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

        if (diffHours < 1) {
            const diffMinutes = Math.floor(diffMs / (1000 * 60));
            return `${diffMinutes} minutes ago`;
        } else if (diffHours < 24) {
            return `${diffHours} hours ago`;
        } else {
            return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
        }
    };

    return (
        <PageTransition>
            <Container>
                <Header>
                    <Title>System Administration</Title>
                    <Subtitle>Configure AI agents, business rules, and system settings</Subtitle>
                </Header>

                {/* Quick Actions Section */}
                <Section style={{ marginBottom: '32px' }}>
                    <SectionHeader>
                        <SectionTitle>
                            <FiActivity />
                            Quick Actions
                        </SectionTitle>
                    </SectionHeader>
                    <Grid>
                        <Card
                            style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
                            onClick={() => setShowSystemHealthModal(true)}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <CardHeader>
                                <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <FiActivity style={{ color: '#10B981' }} />
                                    System Health
                                </CardTitle>
                            </CardHeader>
                            <p style={{ fontSize: '14px', color: '#666' }}>
                                View system diagnostics, performance metrics, and configure alerts
                            </p>
                        </Card>

                        <Card
                            style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
                            onClick={() => setShowUserManagementModal(true)}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <CardHeader>
                                <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <FiUsers style={{ color: '#0066CC' }} />
                                    Manage Users
                                </CardTitle>
                            </CardHeader>
                            <p style={{ fontSize: '14px', color: '#666' }}>
                                Add, edit, and manage user accounts and permissions
                            </p>
                        </Card>

                        <Card
                            style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
                            onClick={() => setShowSystemBackupModal(true)}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <CardHeader>
                                <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <FiDatabase style={{ color: '#8B5CF6' }} />
                                    System Backup
                                </CardTitle>
                            </CardHeader>
                            <p style={{ fontSize: '14px', color: '#666' }}>
                                Configure backups, restore data, and manage backup schedules
                            </p>
                        </Card>

                        <Card
                            style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
                            onClick={() => setShowAIAgentConfigModal(true)}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <CardHeader>
                                <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <FiCpu style={{ color: '#F59E0B' }} />
                                    AI Agent Config
                                </CardTitle>
                            </CardHeader>
                            <p style={{ fontSize: '14px', color: '#666' }}>
                                Configure AI agents, performance tuning, and monitoring
                            </p>
                        </Card>

                        <Card
                            style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
                            onClick={() => setShowLogViewerModal(true)}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <CardHeader>
                                <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <FiList style={{ color: '#EF4444' }} />
                                    View Logs
                                </CardTitle>
                            </CardHeader>
                            <p style={{ fontSize: '14px', color: '#666' }}>
                                Real-time system logs with filtering and search capabilities
                            </p>
                        </Card>

                        <Card
                            style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
                            onClick={() => navigate('/kokaviyahs-guard')}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <CardHeader>
                                <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <FiShield style={{ color: '#00BCD4' }} />
                                    KokaviYAH's Guard
                                </CardTitle>
                            </CardHeader>
                            <p style={{ fontSize: '14px', color: '#666' }}>
                                Monitor and manage all AI agents across the platform
                            </p>
                        </Card>
                    </Grid>
                </Section>

                <TabContainer>
                    {tabs.map(tab => (
                        <Tab
                            key={tab.id}
                            $active={activeTab === tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            {tab.icon}
                            <span style={{ marginLeft: '8px' }}>{tab.label}</span>
                        </Tab>
                    ))}
                </TabContainer>

                {activeTab === 'overview' && (
                    <Section>
                        <SectionHeader>
                            <SectionTitle>
                                <FiActivity />
                                System Overview
                            </SectionTitle>
                        </SectionHeader>

                        <Grid>
                            <Card>
                                <CardTitle>Resource Usage</CardTitle>
                                <div style={{ marginBottom: '16px' }}>
                                    <Label>CPU Usage</Label>
                                    <ProgressBar>
                                        <Progress width={adminData?.resourceUsage?.cpu || 0} />
                                    </ProgressBar>
                                    <span style={{ fontSize: '14px', color: '#666' }}>{adminData?.resourceUsage?.cpu || 0}%</span>
                                </div>
                                <div style={{ marginBottom: '16px' }}>
                                    <Label>Memory Usage</Label>
                                    <ProgressBar>
                                        <Progress width={adminData?.resourceUsage?.memory || 0} />
                                    </ProgressBar>
                                    <span style={{ fontSize: '14px', color: '#666' }}>{adminData?.resourceUsage?.memory || 0}%</span>
                                </div>
                                <div style={{ marginBottom: '16px' }}>
                                    <Label>Disk Usage</Label>
                                    <ProgressBar>
                                        <Progress width={adminData?.resourceUsage?.storage || 0} />
                                    </ProgressBar>
                                    <span style={{ fontSize: '14px', color: '#666' }}>{adminData?.resourceUsage?.storage || 0}%</span>
                                </div>
                                <Button
                                    $variant="secondary"
                                    onClick={() => setShowResourceUsageHistory(true)}
                                    style={{ width: '100%', marginTop: '16px' }}
                                >
                                    <FiActivity />
                                    View Detailed History
                                </Button>
                            </Card>

                            <Card>
                                <CardTitle>System Status</CardTitle>
                                <div style={{ marginBottom: '16px' }}>
                                    <Label>API Status</Label>
                                    <div style={{ fontSize: '24px', fontWeight: '600', color: adminData?.systemHealth?.apiStatus === 'Operational' ? '#10B981' : '#EF4444' }}>
                                        {adminData?.systemHealth?.apiStatus || 'Unknown'}
                                    </div>
                                    <span style={{ fontSize: '14px', color: '#666' }}>Response time: {adminData?.systemHealth?.responseTime || 0}ms</span>
                                </div>
                                <div style={{ marginBottom: '16px' }}>
                                    <Label>AI Agents</Label>
                                    <div style={{ fontSize: '24px', fontWeight: '600' }}>
                                        {adminData?.systemHealth?.aiAgents?.active || 0} / {adminData?.systemHealth?.aiAgents?.total || 0}
                                    </div>
                                    <span style={{ fontSize: '14px', color: '#10B981' }}>Active agents</span>
                                </div>
                                <Button
                                    $variant="secondary"
                                    onClick={() => setShowSystemHealthModal(true)}
                                    style={{ width: '100%', marginTop: '16px' }}
                                >
                                    <FiActivity />
                                    View System Health
                                </Button>
                            </Card>

                            <Card>
                                <CardTitle>Recent Activity</CardTitle>
                                <div style={{ fontSize: '14px', color: '#666' }}>
                                    <div style={{ padding: '8px 0', borderBottom: '1px solid #e5e5e5' }}>
                                        <strong>System Backup</strong> completed
                                        <div style={{ fontSize: '12px', marginTop: '2px' }}>2 hours ago</div>
                                    </div>
                                    <div style={{ padding: '8px 0', borderBottom: '1px solid #e5e5e5' }}>
                                        <strong>AI Agent Update</strong> deployed
                                        <div style={{ fontSize: '12px', marginTop: '2px' }}>5 hours ago</div>
                                    </div>
                                    <div style={{ padding: '8px 0' }}>
                                        <strong>Security Scan</strong> passed
                                        <div style={{ fontSize: '12px', marginTop: '2px' }}>1 day ago</div>
                                    </div>
                                </div>
                                <Button
                                    $variant="secondary"
                                    onClick={() => setActiveTab('history')}
                                    style={{ width: '100%', marginTop: '16px' }}
                                >
                                    <FiClock />
                                    View All History
                                </Button>
                            </Card>

                            <Card>
                                <CardTitle>Quick Stats</CardTitle>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                    <div>
                                        <Label>Total Users</Label>
                                        <div style={{ fontSize: '24px', fontWeight: '600' }}>{adminData?.userStats?.totalUsers || 0}</div>
                                    </div>
                                    <div>
                                        <Label>Active Today</Label>
                                        <div style={{ fontSize: '24px', fontWeight: '600' }}>{adminData?.userStats?.activeToday || 0}</div>
                                    </div>
                                    <div>
                                        <Label>New This Week</Label>
                                        <div style={{ fontSize: '24px', fontWeight: '600' }}>{adminData?.userStats?.newThisWeek || 0}</div>
                                    </div>
                                    <div>
                                        <Label>Pending Approval</Label>
                                        <div style={{ fontSize: '24px', fontWeight: '600', color: adminData?.userStats?.pendingApproval > 0 ? '#F59E0B' : '#10B981' }}>
                                            {adminData?.userStats?.pendingApproval || 0}
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </Grid>

                        <div style={{ marginTop: '24px' }}>
                            <Card style={{ padding: '0', overflow: 'hidden' }}>
                                <div style={{ padding: '20px', borderBottom: '1px solid #e5e5e5' }}>
                                    <CardTitle style={{ marginBottom: '8px' }}>System Events</CardTitle>
                                    <p style={{ fontSize: '14px', color: '#666', marginBottom: '16px' }}>
                                        Real-time system events with advanced filtering and correlation analysis
                                    </p>
                                    <Button
                                        $variant="primary"
                                        onClick={() => setShowSystemEventsViewer(true)}
                                        style={{ width: '100%' }}
                                    >
                                        <FiActivity />
                                        Open Event Viewer
                                    </Button>
                                </div>
                                <div style={{ height: '300px' }}>
                                    <SystemEventsViewer />
                                </div>
                            </Card>
                        </div>
                    </Section>
                )}

                {activeTab === 'agents' && (
                    <Section>
                        <SectionHeader>
                            <SectionTitle>
                                <FiCpu />
                                AI Agent Configuration
                            </SectionTitle>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <Button
                                    onClick={() => setShowAIAgentConfigModal(true)}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <FiSettings />
                                    Advanced Config
                                </Button>
                                <Button
                                    $variant="primary"
                                    onClick={() => navigate('/ai-agents')}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <FiActivity />
                                    View Performance
                                </Button>
                            </div>
                        </SectionHeader>

                        <Grid>
                            {aiAgentsData.slice(0, 6).map((agent, index) => (
                                <Card key={agent.id}>
                                    <CardHeader>
                                        <CardTitle>{agent.name}</CardTitle>
                                        <Toggle
                                            $active={agent.status !== 'MAINTENANCE' && agent.status !== 'ERROR'}
                                            onClick={() => handleToggleAgent(agent.id)}
                                        >
                                            {agent.status !== 'MAINTENANCE' && agent.status !== 'ERROR' ? <FiToggleRight /> : <FiToggleLeft />}
                                        </Toggle>
                                    </CardHeader>

                                    <Label>Agent Type</Label>
                                    <Select defaultValue={agent.type} style={{ marginBottom: '16px' }}>
                                        <option value="ML_PREDICTOR">ML Predictor</option>
                                        <option value="APPEAL_ANALYZER">Appeal Analyzer</option>
                                        <option value="FRAUD_DETECTOR">Fraud Detector</option>
                                        <option value="RULE_ENGINE">Rule Engine</option>
                                        <option value="COMPLIANCE">Compliance Monitor</option>
                                        <option value="FINANCIAL">Financial Analyzer</option>
                                    </Select>

                                    <Label>Performance Metrics</Label>
                                    <div style={{ marginBottom: '16px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                            <span style={{ fontSize: '13px', color: '#666' }}>Success Rate</span>
                                            <span style={{ fontSize: '13px', fontWeight: '600' }}>{agent.successRate}%</span>
                                        </div>
                                        <ProgressBar>
                                            <Progress width={agent.successRate} />
                                        </ProgressBar>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                                        <div>
                                            <Label style={{ fontSize: '11px' }}>Total Runs</Label>
                                            <div style={{ fontSize: '16px', fontWeight: '600' }}>{agent.totalRuns}</div>
                                        </div>
                                        <div>
                                            <Label style={{ fontSize: '11px' }}>Avg Runtime</Label>
                                            <div style={{ fontSize: '16px', fontWeight: '600' }}>{agent.avgRunTime}s</div>
                                        </div>
                                    </div>

                                    <Label>Status</Label>
                                    <div style={{
                                        padding: '6px 12px',
                                        borderRadius: '20px',
                                        fontSize: '13px',
                                        fontWeight: '600',
                                        display: 'inline-block',
                                        background: agent.status === 'RUNNING' ? '#10B98120' :
                                                   agent.status === 'ERROR' ? '#EF444420' :
                                                   agent.status === 'MAINTENANCE' ? '#F59E0B20' : '#6B728020',
                                        color: agent.status === 'RUNNING' ? '#10B981' :
                                               agent.status === 'ERROR' ? '#EF4444' :
                                               agent.status === 'MAINTENANCE' ? '#F59E0B' : '#6B7280'
                                    }}>
                                        {agent.status}
                                    </div>
                                </Card>
                            ))}
                        </Grid>
                    </Section>
                )}

                {activeTab === 'rules' && (
                    <Section>
                        <SectionHeader>
                            <SectionTitle>
                                <FiShield />
                                Business Rules Engine
                            </SectionTitle>
                            <Button
                                $variant="primary"
                                onClick={handleAddRule}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <FiPlus />
                                Add Rule
                            </Button>
                        </SectionHeader>

                        {rules.map(rule => (
                            <RuleEditor key={rule.id}>
                                <RuleRow>
                                    <div style={{ flex: 1 }}>
                                        <Label>Rule Name</Label>
                                        <Input
                                            value={rule.name}
                                            onChange={(e) => setRules(rules.map(r =>
                                                r.id === rule.id ? { ...r, name: e.target.value } : r
                                            ))}
                                            disabled={editingRule !== rule.id}
                                        />
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                                        {editingRule === rule.id ? (
                                            <Button
                                                $variant="primary"
                                                onClick={() => handleSaveRule(rule.id)}
                                            >
                                                <FiSave />
                                                Save
                                            </Button>
                                        ) : (
                                            <Button
                                                onClick={() => setEditingRule(rule.id)}
                                            >
                                                <FiEdit />
                                                Edit
                                            </Button>
                                        )}
                                        <Button
                                            $variant="danger"
                                            onClick={() => handleDeleteRule(rule.id)}
                                        >
                                            <FiTrash2 />
                                        </Button>
                                        <Toggle
                                            $active={rule.active}
                                            onClick={() => setRules(rules.map(r =>
                                                r.id === rule.id ? { ...r, active: !r.active } : r
                                            ))}
                                        >
                                            {rule.active ? <FiToggleRight /> : <FiToggleLeft />}
                                        </Toggle>
                                    </div>
                                </RuleRow>

                                <RuleRow>
                                    <div style={{ flex: 1 }}>
                                        <Label>Condition</Label>
                                        <Input
                                            value={rule.condition}
                                            onChange={(e) => setRules(rules.map(r =>
                                                r.id === rule.id ? { ...r, condition: e.target.value } : r
                                            ))}
                                            placeholder="e.g., amount > 10000 AND status = 'pending'"
                                            disabled={editingRule !== rule.id}
                                        />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <Label>Action</Label>
                                        <Select
                                            value={rule.action}
                                            onChange={(e) => setRules(rules.map(r =>
                                                r.id === rule.id ? { ...r, action: e.target.value } : r
                                            ))}
                                            disabled={editingRule !== rule.id}
                                        >
                                            <option value="flag_for_review">Flag for Review</option>
                                            <option value="auto_approve">Auto Approve</option>
                                            <option value="auto_deny">Auto Deny</option>
                                            <option value="require_auth">Require Authorization</option>
                                            <option value="escalate">Escalate to Supervisor</option>
                                        </Select>
                                    </div>
                                </RuleRow>
                            </RuleEditor>
                        ))}
                    </Section>
                )}

                {activeTab === 'users' && (
                    <Section>
                        <SectionHeader>
                            <SectionTitle>
                                <FiUsers />
                                User Management
                            </SectionTitle>
                            <Button
                                $variant="primary"
                                onClick={() => setShowUserManagementModal(true)}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <FiUserPlus />
                                Manage Users
                            </Button>
                        </SectionHeader>

                        <div style={{ textAlign: 'center', padding: '60px', background: '#f5f5f5', borderRadius: '8px' }}>
                            <FiUsers size={48} style={{ marginBottom: '16px', color: '#999' }} />
                            <p style={{ fontSize: '16px', color: '#666', marginBottom: '20px' }}>
                                Manage users, roles, and permissions from the centralized interface
                            </p>
                            <Button
                                $variant="primary"
                                onClick={() => setShowUserManagementModal(true)}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <FiUsers />
                                Open User Management
                            </Button>
                        </div>
                    </Section>
                )}

                {activeTab === 'system' && (
                    <Section>
                        <SectionHeader>
                            <SectionTitle>
                                <FiSettings />
                                System Configuration
                            </SectionTitle>
                        </SectionHeader>

                        <Grid>
                            <Card>
                                <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <FiActivity />
                                    System Health & Performance
                                </CardTitle>
                                <p style={{ fontSize: '14px', color: '#666', marginBottom: '16px' }}>
                                    Monitor system health, performance metrics, and configure alerts
                                </p>
                                <Button
                                    $variant="primary"
                                    onClick={() => setShowSystemHealthModal(true)}
                                    style={{ width: '100%' }}
                                >
                                    <FiActivity />
                                    View System Health
                                </Button>
                            </Card>

                            <Card>
                                <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <FiDatabase />
                                    Backup & Recovery
                                </CardTitle>
                                <p style={{ fontSize: '14px', color: '#666', marginBottom: '16px' }}>
                                    Configure automated backups and manage recovery options
                                </p>
                                <Button
                                    $variant="primary"
                                    onClick={() => setShowSystemBackupModal(true)}
                                    style={{ width: '100%' }}
                                >
                                    <FiDatabase />
                                    Manage Backups
                                </Button>
                            </Card>

                            <Card>
                                <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <FiList />
                                    System Logs
                                </CardTitle>
                                <p style={{ fontSize: '14px', color: '#666', marginBottom: '16px' }}>
                                    View real-time system logs with advanced filtering
                                </p>
                                <Button
                                    $variant="primary"
                                    onClick={() => setShowLogViewerModal(true)}
                                    style={{ width: '100%' }}
                                >
                                    <FiList />
                                    View Logs
                                </Button>
                            </Card>

                            <Card>
                                <CardTitle>Database Settings</CardTitle>
                                <Label>Connection String</Label>
                                <Input defaultValue="postgresql://localhost:5432/claimiq" />
                                <Label>Connection Pool Size</Label>
                                <Input type="number" defaultValue="20" />
                            </Card>

                            <Card>
                                <CardTitle>API Configuration</CardTitle>
                                <Label>Rate Limit (requests/min)</Label>
                                <Input type="number" defaultValue="100" />
                                <Label>Timeout (seconds)</Label>
                                <Input type="number" defaultValue="30" />
                            </Card>

                            <Card>
                                <CardTitle>Security Settings</CardTitle>
                                <Label>Session Timeout (minutes)</Label>
                                <Input type="number" defaultValue="60" />
                                <Label>Password Policy</Label>
                                <Select>
                                    <option>Strong (12+ chars, mixed case, numbers, symbols)</option>
                                    <option>Medium (8+ chars, mixed case, numbers)</option>
                                    <option>Basic (8+ chars)</option>
                                </Select>
                            </Card>
                        </Grid>

                        <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
                            <Button
                                $variant="primary"
                                onClick={() => toast.success('Settings Saved', 'System configuration has been updated')}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <FiSave />
                                Save All Settings
                            </Button>
                        </div>
                    </Section>
                )}

                {activeTab === 'history' && (
                    <Section>
                        <SectionHeader>
                            <SectionTitle>
                                <FiClock />
                                Configuration Change History
                            </SectionTitle>
                            <Button
                                onClick={() => {
                                    setConfigHistory([]);
                                    toast.info('History Cleared', 'Configuration history has been cleared');
                                }}
                            >
                                Clear History
                            </Button>
                        </SectionHeader>

                        <div style={{ marginBottom: '16px', display: 'flex', gap: '8px' }}>
                            <Button
                                $variant={activeTab === 'history' ? 'primary' : undefined}
                                onClick={() => {/* Filter logic */ }}
                            >
                                All Changes
                            </Button>
                            <Button onClick={() => {/* Filter by agents */ }}>
                                <FiCpu /> Agents
                            </Button>
                            <Button onClick={() => {/* Filter by rules */ }}>
                                <FiShield /> Rules
                            </Button>
                            <Button onClick={() => {/* Filter by system */ }}>
                                <FiSettings /> System
                            </Button>
                        </div>

                        <HistorySection>
                            {configHistory.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                                    <FiInfo size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
                                    <p>No configuration changes recorded</p>
                                </div>
                            ) : (
                                configHistory.map(item => (
                                    <HistoryItem key={item.id}>
                                        <HistoryTimestamp>
                                            {formatTimestamp(item.timestamp)}
                                        </HistoryTimestamp>
                                        <HistoryAction>
                                            {item.action}
                                        </HistoryAction>
                                        <HistoryUser>
                                            by {item.user}
                                        </HistoryUser>
                                    </HistoryItem>
                                ))
                            )}
                        </HistorySection>
                    </Section>
                )}
            </Container>

            {/* Modal Components */}
            <SystemHealthModal
                isOpen={showSystemHealthModal}
                onClose={() => setShowSystemHealthModal(false)}
            />
            <UserManagementModal
                isOpen={showUserManagementModal}
                onClose={() => setShowUserManagementModal(false)}
            />
            <SystemBackupModal
                isOpen={showSystemBackupModal}
                onClose={() => setShowSystemBackupModal(false)}
            />
            <AIAgentConfigModal
                isOpen={showAIAgentConfigModal}
                onClose={() => setShowAIAgentConfigModal(false)}
            />
            <LogViewerModal
                isOpen={showLogViewerModal}
                onClose={() => setShowLogViewerModal(false)}
            />
            {showResourceUsageHistory && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '20px'
                }}>
                    <div style={{
                        background: 'white',
                        borderRadius: '12px',
                        width: '100%',
                        maxWidth: '1200px',
                        maxHeight: '90vh',
                        overflow: 'auto',
                        position: 'relative'
                    }}>
                        <button
                            onClick={() => setShowResourceUsageHistory(false)}
                            style={{
                                position: 'absolute',
                                top: '20px',
                                right: '20px',
                                background: 'none',
                                border: 'none',
                                fontSize: '24px',
                                cursor: 'pointer',
                                zIndex: 1
                            }}
                        >
                            ×
                        </button>
                        <ResourceUsageHistory onClose={() => setShowResourceUsageHistory(false)} />
                    </div>
                </div>
            )}
            {showSystemEventsViewer && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '20px'
                }}>
                    <div style={{
                        background: 'white',
                        borderRadius: '12px',
                        width: '100%',
                        maxWidth: '1400px',
                        height: '90vh',
                        overflow: 'hidden',
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column'
                    }}>
                        <button
                            onClick={() => setShowSystemEventsViewer(false)}
                            style={{
                                position: 'absolute',
                                top: '20px',
                                right: '20px',
                                background: 'none',
                                border: 'none',
                                fontSize: '24px',
                                cursor: 'pointer',
                                zIndex: 1
                            }}
                        >
                            ×
                        </button>
                        <SystemEventsViewer onClose={() => setShowSystemEventsViewer(false)} />
                    </div>
                </div>
            )}
        </PageTransition>
    );
};

export default AdminDashboard;