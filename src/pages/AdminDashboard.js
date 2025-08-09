import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FiSettings, FiUsers, FiCpu, FiDatabase, FiShield, FiActivity, FiEdit, FiSave, FiPlus, FiTrash2, FiToggleLeft, FiToggleRight, FiUserPlus, FiClock, FiInfo, FiList } from 'react-icons/fi';
import { PageTransition } from '../components/PageTransition';
import { useToastContext } from '../contexts/ToastContext';
import { useNavigate } from 'react-router-dom';
import { kokaviyahsGuardDataService } from '../services/KokaviyahsGuardDataService';
import { useMonitoring } from '../contexts/MonitoringContext';
// Import all the new modal components
import SystemHealthModal from '../components/admin/SystemHealthModal';
import UserManagementModal from '../components/admin/UserManagementModal';
import SystemBackupModal from '../components/admin/SystemBackupModal';
import AIAgentConfigModal from '../components/admin/AIAgentConfigModal';
import LogViewerModal from '../components/admin/LogViewerModal';
import ResourceUsageHistory from '../components/admin/ResourceUsageHistory';
import SystemEventsViewer from '../components/admin/SystemEventsViewer';
const Container = styled.div `
  padding: 32px;
  max-width: 1600px;
  margin: 0 auto;
  background: ${props => props.theme.colors.background};
  min-height: 100vh;
`;
const Header = styled.div `
  margin-bottom: 40px;
`;
const Title = styled.h1 `
  font-size: 36px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
  letter-spacing: -0.5px;
`;
const Subtitle = styled.p `
  color: ${props => props.theme.colors.textSecondary};
  font-size: 18px;
`;
const TabContainer = styled.div `
  display: flex;
  gap: 8px;
  margin-bottom: 32px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
`;
const Tab = styled(motion.button) `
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
const Section = styled.div `
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 28px;
  border: 1px solid ${props => props.theme.colors.border};
  box-shadow: ${props => props.theme.shadows.sm};
  margin-bottom: 24px;
`;
const SectionHeader = styled.div `
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
`;
const SectionTitle = styled.h2 `
  font-size: 20px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: center;
  gap: 12px;
`;
const Button = styled(motion.button) `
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
const Grid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
`;
const Card = styled.div `
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  padding: 20px;
`;
const CardHeader = styled.div `
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;
const CardTitle = styled.h3 `
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;
const Toggle = styled.button `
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
const Input = styled.input `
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
const Select = styled.select `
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
const Label = styled.label `
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 6px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;
const ProgressBar = styled.div `
  width: 100%;
  height: 8px;
  background: ${props => props.theme.colors.background};
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 4px;
`;
const Progress = styled.div `
  height: 100%;
  width: ${props => props.width}%;
  background: ${props => props.theme.colors.primary};
  transition: width 0.3s ease;
`;
const RuleEditor = styled.div `
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  padding: 16px;
  margin-top: 16px;
`;
const RuleRow = styled.div `
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }
`;
const TeamBadge = styled.span `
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
const TeamSelector = styled.div `
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
`;
const HistorySection = styled.div `
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  padding: 16px;
  margin-top: 16px;
  max-height: 300px;
  overflow-y: auto;
`;
const HistoryItem = styled.div `
  display: flex;
  align-items: start;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  
  &:last-child {
    border-bottom: none;
  }
`;
const HistoryTimestamp = styled.div `
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
  min-width: 140px;
`;
const HistoryAction = styled.div `
  font-size: 14px;
  color: ${props => props.theme.colors.text};
  flex: 1;
`;
const HistoryUser = styled.div `
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
`;
const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [editingRule, setEditingRule] = useState(null);
    const [showTeamModal, setShowTeamModal] = useState(null);
    const [adminData, setAdminData] = useState(null);
    const [aiAgentsData, setAiAgentsData] = useState([]);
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
    const handleToggleAgent = (agentId) => {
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
    const handleSaveRule = (ruleId) => {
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
    const handleDeleteRule = (ruleId) => {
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
        { id: 'overview', label: 'System Overview', icon: _jsx(FiActivity, {}) },
        { id: 'agents', label: 'AI Agents', icon: _jsx(FiCpu, {}) },
        { id: 'rules', label: 'Business Rules', icon: _jsx(FiShield, {}) },
        { id: 'users', label: 'User Management', icon: _jsx(FiUsers, {}) },
        { id: 'system', label: 'System Config', icon: _jsx(FiSettings, {}) },
        { id: 'history', label: 'Change History', icon: _jsx(FiClock, {}) }
    ];
    const formatTimestamp = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        if (diffHours < 1) {
            const diffMinutes = Math.floor(diffMs / (1000 * 60));
            return `${diffMinutes} minutes ago`;
        }
        else if (diffHours < 24) {
            return `${diffHours} hours ago`;
        }
        else {
            return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
        }
    };
    return (_jsxs(PageTransition, { children: [_jsxs(Container, { children: [_jsxs(Header, { children: [_jsx(Title, { children: "System Administration" }), _jsx(Subtitle, { children: "Configure AI agents, business rules, and system settings" })] }), _jsxs(Section, { style: { marginBottom: '32px' }, children: [_jsx(SectionHeader, { children: _jsxs(SectionTitle, { children: [_jsx(FiActivity, {}), "Quick Actions"] }) }), _jsxs(Grid, { children: [_jsxs(Card, { style: { cursor: 'pointer', transition: 'all 0.2s ease' }, onClick: () => setShowSystemHealthModal(true), onMouseEnter: (e) => e.currentTarget.style.transform = 'translateY(-2px)', onMouseLeave: (e) => e.currentTarget.style.transform = 'translateY(0)', children: [_jsx(CardHeader, { children: _jsxs(CardTitle, { style: { display: 'flex', alignItems: 'center', gap: '8px' }, children: [_jsx(FiActivity, { style: { color: '#10B981' } }), "System Health"] }) }), _jsx("p", { style: { fontSize: '14px', color: '#666' }, children: "View system diagnostics, performance metrics, and configure alerts" })] }), _jsxs(Card, { style: { cursor: 'pointer', transition: 'all 0.2s ease' }, onClick: () => setShowUserManagementModal(true), onMouseEnter: (e) => e.currentTarget.style.transform = 'translateY(-2px)', onMouseLeave: (e) => e.currentTarget.style.transform = 'translateY(0)', children: [_jsx(CardHeader, { children: _jsxs(CardTitle, { style: { display: 'flex', alignItems: 'center', gap: '8px' }, children: [_jsx(FiUsers, { style: { color: '#0066CC' } }), "Manage Users"] }) }), _jsx("p", { style: { fontSize: '14px', color: '#666' }, children: "Add, edit, and manage user accounts and permissions" })] }), _jsxs(Card, { style: { cursor: 'pointer', transition: 'all 0.2s ease' }, onClick: () => setShowSystemBackupModal(true), onMouseEnter: (e) => e.currentTarget.style.transform = 'translateY(-2px)', onMouseLeave: (e) => e.currentTarget.style.transform = 'translateY(0)', children: [_jsx(CardHeader, { children: _jsxs(CardTitle, { style: { display: 'flex', alignItems: 'center', gap: '8px' }, children: [_jsx(FiDatabase, { style: { color: '#8B5CF6' } }), "System Backup"] }) }), _jsx("p", { style: { fontSize: '14px', color: '#666' }, children: "Configure backups, restore data, and manage backup schedules" })] }), _jsxs(Card, { style: { cursor: 'pointer', transition: 'all 0.2s ease' }, onClick: () => setShowAIAgentConfigModal(true), onMouseEnter: (e) => e.currentTarget.style.transform = 'translateY(-2px)', onMouseLeave: (e) => e.currentTarget.style.transform = 'translateY(0)', children: [_jsx(CardHeader, { children: _jsxs(CardTitle, { style: { display: 'flex', alignItems: 'center', gap: '8px' }, children: [_jsx(FiCpu, { style: { color: '#F59E0B' } }), "AI Agent Config"] }) }), _jsx("p", { style: { fontSize: '14px', color: '#666' }, children: "Configure AI agents, performance tuning, and monitoring" })] }), _jsxs(Card, { style: { cursor: 'pointer', transition: 'all 0.2s ease' }, onClick: () => setShowLogViewerModal(true), onMouseEnter: (e) => e.currentTarget.style.transform = 'translateY(-2px)', onMouseLeave: (e) => e.currentTarget.style.transform = 'translateY(0)', children: [_jsx(CardHeader, { children: _jsxs(CardTitle, { style: { display: 'flex', alignItems: 'center', gap: '8px' }, children: [_jsx(FiList, { style: { color: '#EF4444' } }), "View Logs"] }) }), _jsx("p", { style: { fontSize: '14px', color: '#666' }, children: "Real-time system logs with filtering and search capabilities" })] }), _jsxs(Card, { style: { cursor: 'pointer', transition: 'all 0.2s ease' }, onClick: () => navigate('/kokaviyahs-guard'), onMouseEnter: (e) => e.currentTarget.style.transform = 'translateY(-2px)', onMouseLeave: (e) => e.currentTarget.style.transform = 'translateY(0)', children: [_jsx(CardHeader, { children: _jsxs(CardTitle, { style: { display: 'flex', alignItems: 'center', gap: '8px' }, children: [_jsx(FiShield, { style: { color: '#00BCD4' } }), "KokaviYAH's Guard"] }) }), _jsx("p", { style: { fontSize: '14px', color: '#666' }, children: "Monitor and manage all AI agents across the platform" })] })] })] }), _jsx(TabContainer, { children: tabs.map(tab => (_jsxs(Tab, { "$active": activeTab === tab.id, onClick: () => setActiveTab(tab.id), whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: [tab.icon, _jsx("span", { style: { marginLeft: '8px' }, children: tab.label })] }, tab.id))) }), activeTab === 'overview' && (_jsxs(Section, { children: [_jsx(SectionHeader, { children: _jsxs(SectionTitle, { children: [_jsx(FiActivity, {}), "System Overview"] }) }), _jsxs(Grid, { children: [_jsxs(Card, { children: [_jsx(CardTitle, { children: "Resource Usage" }), _jsxs("div", { style: { marginBottom: '16px' }, children: [_jsx(Label, { children: "CPU Usage" }), _jsx(ProgressBar, { children: _jsx(Progress, { width: adminData?.resourceUsage?.cpu || 0 }) }), _jsxs("span", { style: { fontSize: '14px', color: '#666' }, children: [adminData?.resourceUsage?.cpu || 0, "%"] })] }), _jsxs("div", { style: { marginBottom: '16px' }, children: [_jsx(Label, { children: "Memory Usage" }), _jsx(ProgressBar, { children: _jsx(Progress, { width: adminData?.resourceUsage?.memory || 0 }) }), _jsxs("span", { style: { fontSize: '14px', color: '#666' }, children: [adminData?.resourceUsage?.memory || 0, "%"] })] }), _jsxs("div", { style: { marginBottom: '16px' }, children: [_jsx(Label, { children: "Disk Usage" }), _jsx(ProgressBar, { children: _jsx(Progress, { width: adminData?.resourceUsage?.storage || 0 }) }), _jsxs("span", { style: { fontSize: '14px', color: '#666' }, children: [adminData?.resourceUsage?.storage || 0, "%"] })] }), _jsxs(Button, { "$variant": "secondary", onClick: () => setShowResourceUsageHistory(true), style: { width: '100%', marginTop: '16px' }, children: [_jsx(FiActivity, {}), "View Detailed History"] })] }), _jsxs(Card, { children: [_jsx(CardTitle, { children: "System Status" }), _jsxs("div", { style: { marginBottom: '16px' }, children: [_jsx(Label, { children: "API Status" }), _jsx("div", { style: { fontSize: '24px', fontWeight: '600', color: adminData?.systemHealth?.apiStatus === 'Operational' ? '#10B981' : '#EF4444' }, children: adminData?.systemHealth?.apiStatus || 'Unknown' }), _jsxs("span", { style: { fontSize: '14px', color: '#666' }, children: ["Response time: ", adminData?.systemHealth?.responseTime || 0, "ms"] })] }), _jsxs("div", { style: { marginBottom: '16px' }, children: [_jsx(Label, { children: "AI Agents" }), _jsxs("div", { style: { fontSize: '24px', fontWeight: '600' }, children: [adminData?.systemHealth?.aiAgents?.active || 0, " / ", adminData?.systemHealth?.aiAgents?.total || 0] }), _jsx("span", { style: { fontSize: '14px', color: '#10B981' }, children: "Active agents" })] }), _jsxs(Button, { "$variant": "secondary", onClick: () => setShowSystemHealthModal(true), style: { width: '100%', marginTop: '16px' }, children: [_jsx(FiActivity, {}), "View System Health"] })] }), _jsxs(Card, { children: [_jsx(CardTitle, { children: "Recent Activity" }), _jsxs("div", { style: { fontSize: '14px', color: '#666' }, children: [_jsxs("div", { style: { padding: '8px 0', borderBottom: '1px solid #e5e5e5' }, children: [_jsx("strong", { children: "System Backup" }), " completed", _jsx("div", { style: { fontSize: '12px', marginTop: '2px' }, children: "2 hours ago" })] }), _jsxs("div", { style: { padding: '8px 0', borderBottom: '1px solid #e5e5e5' }, children: [_jsx("strong", { children: "AI Agent Update" }), " deployed", _jsx("div", { style: { fontSize: '12px', marginTop: '2px' }, children: "5 hours ago" })] }), _jsxs("div", { style: { padding: '8px 0' }, children: [_jsx("strong", { children: "Security Scan" }), " passed", _jsx("div", { style: { fontSize: '12px', marginTop: '2px' }, children: "1 day ago" })] })] }), _jsxs(Button, { "$variant": "secondary", onClick: () => setActiveTab('history'), style: { width: '100%', marginTop: '16px' }, children: [_jsx(FiClock, {}), "View All History"] })] }), _jsxs(Card, { children: [_jsx(CardTitle, { children: "Quick Stats" }), _jsxs("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }, children: [_jsxs("div", { children: [_jsx(Label, { children: "Total Users" }), _jsx("div", { style: { fontSize: '24px', fontWeight: '600' }, children: adminData?.userStats?.totalUsers || 0 })] }), _jsxs("div", { children: [_jsx(Label, { children: "Active Today" }), _jsx("div", { style: { fontSize: '24px', fontWeight: '600' }, children: adminData?.userStats?.activeToday || 0 })] }), _jsxs("div", { children: [_jsx(Label, { children: "New This Week" }), _jsx("div", { style: { fontSize: '24px', fontWeight: '600' }, children: adminData?.userStats?.newThisWeek || 0 })] }), _jsxs("div", { children: [_jsx(Label, { children: "Pending Approval" }), _jsx("div", { style: { fontSize: '24px', fontWeight: '600', color: adminData?.userStats?.pendingApproval > 0 ? '#F59E0B' : '#10B981' }, children: adminData?.userStats?.pendingApproval || 0 })] })] })] })] }), _jsx("div", { style: { marginTop: '24px' }, children: _jsxs(Card, { style: { padding: '0', overflow: 'hidden' }, children: [_jsxs("div", { style: { padding: '20px', borderBottom: '1px solid #e5e5e5' }, children: [_jsx(CardTitle, { style: { marginBottom: '8px' }, children: "System Events" }), _jsx("p", { style: { fontSize: '14px', color: '#666', marginBottom: '16px' }, children: "Real-time system events with advanced filtering and correlation analysis" }), _jsxs(Button, { "$variant": "primary", onClick: () => setShowSystemEventsViewer(true), style: { width: '100%' }, children: [_jsx(FiActivity, {}), "Open Event Viewer"] })] }), _jsx("div", { style: { height: '300px' }, children: _jsx(SystemEventsViewer, {}) })] }) })] })), activeTab === 'agents' && (_jsxs(Section, { children: [_jsxs(SectionHeader, { children: [_jsxs(SectionTitle, { children: [_jsx(FiCpu, {}), "AI Agent Configuration"] }), _jsxs("div", { style: { display: 'flex', gap: '12px' }, children: [_jsxs(Button, { onClick: () => setShowAIAgentConfigModal(true), whileHover: { scale: 1.05 }, whileTap: { scale: 0.95 }, children: [_jsx(FiSettings, {}), "Advanced Config"] }), _jsxs(Button, { "$variant": "primary", onClick: () => navigate('/ai-agents'), whileHover: { scale: 1.05 }, whileTap: { scale: 0.95 }, children: [_jsx(FiActivity, {}), "View Performance"] })] })] }), _jsx(Grid, { children: aiAgentsData.slice(0, 6).map((agent, index) => (_jsxs(Card, { children: [_jsxs(CardHeader, { children: [_jsx(CardTitle, { children: agent.name }), _jsx(Toggle, { "$active": agent.status !== 'MAINTENANCE' && agent.status !== 'ERROR', onClick: () => handleToggleAgent(agent.id), children: agent.status !== 'MAINTENANCE' && agent.status !== 'ERROR' ? _jsx(FiToggleRight, {}) : _jsx(FiToggleLeft, {}) })] }), _jsx(Label, { children: "Agent Type" }), _jsxs(Select, { defaultValue: agent.type, style: { marginBottom: '16px' }, children: [_jsx("option", { value: "ML_PREDICTOR", children: "ML Predictor" }), _jsx("option", { value: "APPEAL_ANALYZER", children: "Appeal Analyzer" }), _jsx("option", { value: "FRAUD_DETECTOR", children: "Fraud Detector" }), _jsx("option", { value: "RULE_ENGINE", children: "Rule Engine" }), _jsx("option", { value: "COMPLIANCE", children: "Compliance Monitor" }), _jsx("option", { value: "FINANCIAL", children: "Financial Analyzer" })] }), _jsx(Label, { children: "Performance Metrics" }), _jsxs("div", { style: { marginBottom: '16px' }, children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }, children: [_jsx("span", { style: { fontSize: '13px', color: '#666' }, children: "Success Rate" }), _jsxs("span", { style: { fontSize: '13px', fontWeight: '600' }, children: [agent.successRate, "%"] })] }), _jsx(ProgressBar, { children: _jsx(Progress, { width: agent.successRate }) })] }), _jsxs("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }, children: [_jsxs("div", { children: [_jsx(Label, { style: { fontSize: '11px' }, children: "Total Runs" }), _jsx("div", { style: { fontSize: '16px', fontWeight: '600' }, children: agent.totalRuns })] }), _jsxs("div", { children: [_jsx(Label, { style: { fontSize: '11px' }, children: "Avg Runtime" }), _jsxs("div", { style: { fontSize: '16px', fontWeight: '600' }, children: [agent.avgRunTime, "s"] })] })] }), _jsx(Label, { children: "Status" }), _jsx("div", { style: {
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
                                            }, children: agent.status })] }, agent.id))) })] })), activeTab === 'rules' && (_jsxs(Section, { children: [_jsxs(SectionHeader, { children: [_jsxs(SectionTitle, { children: [_jsx(FiShield, {}), "Business Rules Engine"] }), _jsxs(Button, { "$variant": "primary", onClick: handleAddRule, whileHover: { scale: 1.05 }, whileTap: { scale: 0.95 }, children: [_jsx(FiPlus, {}), "Add Rule"] })] }), rules.map(rule => (_jsxs(RuleEditor, { children: [_jsxs(RuleRow, { children: [_jsxs("div", { style: { flex: 1 }, children: [_jsx(Label, { children: "Rule Name" }), _jsx(Input, { value: rule.name, onChange: (e) => setRules(rules.map(r => r.id === rule.id ? { ...r, name: e.target.value } : r)), disabled: editingRule !== rule.id })] }), _jsxs("div", { style: { display: 'flex', alignItems: 'flex-end', gap: '8px' }, children: [editingRule === rule.id ? (_jsxs(Button, { "$variant": "primary", onClick: () => handleSaveRule(rule.id), children: [_jsx(FiSave, {}), "Save"] })) : (_jsxs(Button, { onClick: () => setEditingRule(rule.id), children: [_jsx(FiEdit, {}), "Edit"] })), _jsx(Button, { "$variant": "danger", onClick: () => handleDeleteRule(rule.id), children: _jsx(FiTrash2, {}) }), _jsx(Toggle, { "$active": rule.active, onClick: () => setRules(rules.map(r => r.id === rule.id ? { ...r, active: !r.active } : r)), children: rule.active ? _jsx(FiToggleRight, {}) : _jsx(FiToggleLeft, {}) })] })] }), _jsxs(RuleRow, { children: [_jsxs("div", { style: { flex: 1 }, children: [_jsx(Label, { children: "Condition" }), _jsx(Input, { value: rule.condition, onChange: (e) => setRules(rules.map(r => r.id === rule.id ? { ...r, condition: e.target.value } : r)), placeholder: "e.g., amount > 10000 AND status = 'pending'", disabled: editingRule !== rule.id })] }), _jsxs("div", { style: { flex: 1 }, children: [_jsx(Label, { children: "Action" }), _jsxs(Select, { value: rule.action, onChange: (e) => setRules(rules.map(r => r.id === rule.id ? { ...r, action: e.target.value } : r)), disabled: editingRule !== rule.id, children: [_jsx("option", { value: "flag_for_review", children: "Flag for Review" }), _jsx("option", { value: "auto_approve", children: "Auto Approve" }), _jsx("option", { value: "auto_deny", children: "Auto Deny" }), _jsx("option", { value: "require_auth", children: "Require Authorization" }), _jsx("option", { value: "escalate", children: "Escalate to Supervisor" })] })] })] })] }, rule.id)))] })), activeTab === 'users' && (_jsxs(Section, { children: [_jsxs(SectionHeader, { children: [_jsxs(SectionTitle, { children: [_jsx(FiUsers, {}), "User Management"] }), _jsxs(Button, { "$variant": "primary", onClick: () => setShowUserManagementModal(true), whileHover: { scale: 1.05 }, whileTap: { scale: 0.95 }, children: [_jsx(FiUserPlus, {}), "Manage Users"] })] }), _jsxs("div", { style: { textAlign: 'center', padding: '60px', background: '#f5f5f5', borderRadius: '8px' }, children: [_jsx(FiUsers, { size: 48, style: { marginBottom: '16px', color: '#999' } }), _jsx("p", { style: { fontSize: '16px', color: '#666', marginBottom: '20px' }, children: "Manage users, roles, and permissions from the centralized interface" }), _jsxs(Button, { "$variant": "primary", onClick: () => setShowUserManagementModal(true), whileHover: { scale: 1.05 }, whileTap: { scale: 0.95 }, children: [_jsx(FiUsers, {}), "Open User Management"] })] })] })), activeTab === 'system' && (_jsxs(Section, { children: [_jsx(SectionHeader, { children: _jsxs(SectionTitle, { children: [_jsx(FiSettings, {}), "System Configuration"] }) }), _jsxs(Grid, { children: [_jsxs(Card, { children: [_jsxs(CardTitle, { style: { display: 'flex', alignItems: 'center', gap: '8px' }, children: [_jsx(FiActivity, {}), "System Health & Performance"] }), _jsx("p", { style: { fontSize: '14px', color: '#666', marginBottom: '16px' }, children: "Monitor system health, performance metrics, and configure alerts" }), _jsxs(Button, { "$variant": "primary", onClick: () => setShowSystemHealthModal(true), style: { width: '100%' }, children: [_jsx(FiActivity, {}), "View System Health"] })] }), _jsxs(Card, { children: [_jsxs(CardTitle, { style: { display: 'flex', alignItems: 'center', gap: '8px' }, children: [_jsx(FiDatabase, {}), "Backup & Recovery"] }), _jsx("p", { style: { fontSize: '14px', color: '#666', marginBottom: '16px' }, children: "Configure automated backups and manage recovery options" }), _jsxs(Button, { "$variant": "primary", onClick: () => setShowSystemBackupModal(true), style: { width: '100%' }, children: [_jsx(FiDatabase, {}), "Manage Backups"] })] }), _jsxs(Card, { children: [_jsxs(CardTitle, { style: { display: 'flex', alignItems: 'center', gap: '8px' }, children: [_jsx(FiList, {}), "System Logs"] }), _jsx("p", { style: { fontSize: '14px', color: '#666', marginBottom: '16px' }, children: "View real-time system logs with advanced filtering" }), _jsxs(Button, { "$variant": "primary", onClick: () => setShowLogViewerModal(true), style: { width: '100%' }, children: [_jsx(FiList, {}), "View Logs"] })] }), _jsxs(Card, { children: [_jsx(CardTitle, { children: "Database Settings" }), _jsx(Label, { children: "Connection String" }), _jsx(Input, { defaultValue: "postgresql://localhost:5432/claimiq" }), _jsx(Label, { children: "Connection Pool Size" }), _jsx(Input, { type: "number", defaultValue: "20" })] }), _jsxs(Card, { children: [_jsx(CardTitle, { children: "API Configuration" }), _jsx(Label, { children: "Rate Limit (requests/min)" }), _jsx(Input, { type: "number", defaultValue: "100" }), _jsx(Label, { children: "Timeout (seconds)" }), _jsx(Input, { type: "number", defaultValue: "30" })] }), _jsxs(Card, { children: [_jsx(CardTitle, { children: "Security Settings" }), _jsx(Label, { children: "Session Timeout (minutes)" }), _jsx(Input, { type: "number", defaultValue: "60" }), _jsx(Label, { children: "Password Policy" }), _jsxs(Select, { children: [_jsx("option", { children: "Strong (12+ chars, mixed case, numbers, symbols)" }), _jsx("option", { children: "Medium (8+ chars, mixed case, numbers)" }), _jsx("option", { children: "Basic (8+ chars)" })] })] })] }), _jsx("div", { style: { marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }, children: _jsxs(Button, { "$variant": "primary", onClick: () => toast.success('Settings Saved', 'System configuration has been updated'), whileHover: { scale: 1.05 }, whileTap: { scale: 0.95 }, children: [_jsx(FiSave, {}), "Save All Settings"] }) })] })), activeTab === 'history' && (_jsxs(Section, { children: [_jsxs(SectionHeader, { children: [_jsxs(SectionTitle, { children: [_jsx(FiClock, {}), "Configuration Change History"] }), _jsx(Button, { onClick: () => {
                                            setConfigHistory([]);
                                            toast.info('History Cleared', 'Configuration history has been cleared');
                                        }, children: "Clear History" })] }), _jsxs("div", { style: { marginBottom: '16px', display: 'flex', gap: '8px' }, children: [_jsx(Button, { "$variant": activeTab === 'history' ? 'primary' : undefined, onClick: () => { }, children: "All Changes" }), _jsxs(Button, { onClick: () => { }, children: [_jsx(FiCpu, {}), " Agents"] }), _jsxs(Button, { onClick: () => { }, children: [_jsx(FiShield, {}), " Rules"] }), _jsxs(Button, { onClick: () => { }, children: [_jsx(FiSettings, {}), " System"] })] }), _jsx(HistorySection, { children: configHistory.length === 0 ? (_jsxs("div", { style: { textAlign: 'center', padding: '40px', color: '#666' }, children: [_jsx(FiInfo, { size: 48, style: { marginBottom: '16px', opacity: 0.5 } }), _jsx("p", { children: "No configuration changes recorded" })] })) : (configHistory.map(item => (_jsxs(HistoryItem, { children: [_jsx(HistoryTimestamp, { children: formatTimestamp(item.timestamp) }), _jsx(HistoryAction, { children: item.action }), _jsxs(HistoryUser, { children: ["by ", item.user] })] }, item.id)))) })] }))] }), _jsx(SystemHealthModal, { isOpen: showSystemHealthModal, onClose: () => setShowSystemHealthModal(false) }), _jsx(UserManagementModal, { isOpen: showUserManagementModal, onClose: () => setShowUserManagementModal(false) }), _jsx(SystemBackupModal, { isOpen: showSystemBackupModal, onClose: () => setShowSystemBackupModal(false) }), _jsx(AIAgentConfigModal, { isOpen: showAIAgentConfigModal, onClose: () => setShowAIAgentConfigModal(false) }), _jsx(LogViewerModal, { isOpen: showLogViewerModal, onClose: () => setShowLogViewerModal(false) }), showResourceUsageHistory && (_jsx("div", { style: {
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
                }, children: _jsxs("div", { style: {
                        background: 'white',
                        borderRadius: '12px',
                        width: '100%',
                        maxWidth: '1200px',
                        maxHeight: '90vh',
                        overflow: 'auto',
                        position: 'relative'
                    }, children: [_jsx("button", { onClick: () => setShowResourceUsageHistory(false), style: {
                                position: 'absolute',
                                top: '20px',
                                right: '20px',
                                background: 'none',
                                border: 'none',
                                fontSize: '24px',
                                cursor: 'pointer',
                                zIndex: 1
                            }, children: "\u00D7" }), _jsx(ResourceUsageHistory, { onClose: () => setShowResourceUsageHistory(false) })] }) })), showSystemEventsViewer && (_jsx("div", { style: {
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
                }, children: _jsxs("div", { style: {
                        background: 'white',
                        borderRadius: '12px',
                        width: '100%',
                        maxWidth: '1400px',
                        height: '90vh',
                        overflow: 'hidden',
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column'
                    }, children: [_jsx("button", { onClick: () => setShowSystemEventsViewer(false), style: {
                                position: 'absolute',
                                top: '20px',
                                right: '20px',
                                background: 'none',
                                border: 'none',
                                fontSize: '24px',
                                cursor: 'pointer',
                                zIndex: 1
                            }, children: "\u00D7" }), _jsx(SystemEventsViewer, { onClose: () => setShowSystemEventsViewer(false) })] }) }))] }));
};
export default AdminDashboard;
