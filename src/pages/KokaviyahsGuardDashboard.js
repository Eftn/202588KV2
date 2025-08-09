import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FiShield, FiActivity, FiCpu, FiDatabase, FiAlertCircle, FiCheckCircle, FiTrendingUp, FiTrendingDown, FiRefreshCw, FiSettings, FiAlertTriangle, FiInfo, FiClock } from 'react-icons/fi';
import { PageLayout } from '../components/PageTransition';
import { useToastContext } from '../contexts/ToastContext';
import { useNavigate } from 'react-router-dom';
import { Line, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title as ChartJSTitle, Tooltip, Legend, Filler } from 'chart.js';
// Register ChartJS components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, ChartJSTitle, Tooltip, Legend, Filler);
const Container = styled.div `
  max-width: 1600px;
  margin: 0 auto;
  padding: 32px;
`;
const Header = styled.div `
  margin-bottom: 32px;
`;
const Title = styled.h1 `
  font-size: 32px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
`;
const Subtitle = styled.p `
  font-size: 16px;
  color: ${props => props.theme.colors.textSecondary};
`;
const ControlBar = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  gap: 16px;
`;
const FilterGroup = styled.div `
  display: flex;
  gap: 12px;
  align-items: center;
`;
const Select = styled.select `
  padding: 8px 16px;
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

  ${props => props.$variant === 'primary' ? `
    background: ${props.theme.colors.primary};
    color: white;
    &:hover {
      background: ${props.theme.colors.primaryDark};
      transform: translateY(-1px);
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
const StatsGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
`;
const StatCard = styled(motion.div) `
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 20px;
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${props => props.theme.shadows.md};
  }
`;
const StatHeader = styled.div `
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
`;
const StatTitle = styled.h3 `
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;
const StatIcon = styled.div `
  width: 36px;
  height: 36px;
  background: ${props => props.$color ? props.$color + '20' : props.theme.colors.primary + '20'};
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.$color || props.theme.colors.primary};
  font-size: 18px;
`;
const StatValue = styled.div `
  font-size: 28px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;
const StatChange = styled.div `
  font-size: 13px;
  color: ${props => props.$positive ? props.theme.colors.success : props.theme.colors.errorRed};
  display: flex;
  align-items: center;
  gap: 4px;
`;
const MainGrid = styled.div `
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
  margin-bottom: 32px;

  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
  }
`;
const AgentGrid = styled.div `
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 24px;
`;
const AgentGridHeader = styled.div `
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
`;
const AgentGridTitle = styled.h2 `
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;
const AgentTable = styled.table `
  width: 100%;
  border-collapse: collapse;
`;
const TableHeader = styled.thead `
  border-bottom: 2px solid ${props => props.theme.colors.border};
`;
const TableRow = styled.tr `
  border-bottom: 1px solid ${props => props.theme.colors.border}20;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.background}50;
  }
`;
const TableHead = styled.th `
  padding: 12px;
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;
const TableCell = styled.td `
  padding: 12px;
  font-size: 14px;
  color: ${props => props.theme.colors.text};
`;
const AgentName = styled.div `
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 2px;
`;
const AgentCategory = styled.div `
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
`;
const StatusBadge = styled.span `
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  ${props => {
    switch (props.$status) {
        case 'active':
            return `
          background: ${props.theme.colors.success}20;
          color: ${props.theme.colors.success};
        `;
        case 'error':
            return `
          background: ${props.theme.colors.errorRed}20;
          color: ${props.theme.colors.errorRed};
        `;
        case 'maintenance':
            return `
          background: ${props.theme.colors.warning}20;
          color: ${props.theme.colors.warning};
        `;
        default:
            return `
          background: ${props.theme.colors.textSecondary}20;
          color: ${props.theme.colors.textSecondary};
        `;
    }
}}
`;
const HealthBar = styled.div `
  width: 100px;
  height: 8px;
  background: ${props => props.theme.colors.border};
  border-radius: 4px;
  overflow: hidden;
`;
const HealthFill = styled.div `
  height: 100%;
  width: ${props => props.$percentage}%;
  background: ${props => props.$percentage >= 80 ? props.theme.colors.success :
    props.$percentage >= 50 ? props.theme.colors.warning :
        props.theme.colors.errorRed};
  transition: width 0.3s ease;
`;
const MetricValue = styled.div `
  font-size: 14px;
  font-weight: 500;
`;
const SidePanel = styled.div `
  display: flex;
  flex-direction: column;
  gap: 20px;
`;
const ChartCard = styled.div `
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 20px;
`;
const ChartTitle = styled.h3 `
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 16px;
`;
const AlertsCard = styled.div `
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 20px;
`;
const AlertItem = styled.div `
  display: flex;
  align-items: start;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid ${props => props.theme.colors.border}20;

  &:last-child {
    border-bottom: none;
  }
`;
const AlertIcon = styled.div `
  width: 32px;
  height: 32px;
  background: ${props => props.$severity === 'critical' ? props.theme.colors.errorRed + '20' :
    props.$severity === 'warning' ? props.theme.colors.warning + '20' :
        props.theme.colors.primary + '20'};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.$severity === 'critical' ? props.theme.colors.errorRed :
    props.$severity === 'warning' ? props.theme.colors.warning :
        props.theme.colors.primary};
  flex-shrink: 0;
`;
const AlertContent = styled.div `
  flex: 1;
`;
const AlertTitle = styled.div `
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.theme.colors.text};
  margin-bottom: 2px;
`;
const AlertTime = styled.div `
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
`;
const ActionButton = styled.button `
  background: none;
  border: none;
  padding: 6px;
  cursor: pointer;
  color: ${props => props.theme.colors.textSecondary};
  border-radius: ${props => props.theme.borderRadius.sm};
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.primary};
  }
`;
export const KokaviyahsGuardDashboard = () => {
    const toast = useToastContext();
    const navigate = useNavigate();
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [isRefreshing, setIsRefreshing] = useState(false);
    // Mock data - in real app, this would come from API
    const [agents, setAgents] = useState([
        {
            id: '1',
            name: 'Clinical Validation Engine',
            category: 'clinical',
            status: 'active',
            health: 95,
            performance: { cpu: 45, memory: 62, responseTime: 125, throughput: 1250 },
            metrics: { processed: 15234, successful: 14876, failed: 358, pending: 124 },
            lastUpdate: '2 min ago'
        },
        {
            id: '2',
            name: 'Fraud Detection Unit',
            category: 'compliance',
            status: 'active',
            health: 88,
            performance: { cpu: 72, memory: 85, responseTime: 245, throughput: 980 },
            metrics: { processed: 8923, successful: 8654, failed: 269, pending: 45 },
            lastUpdate: '1 min ago'
        },
        {
            id: '3',
            name: 'Appeal Optimization System',
            category: 'appeals',
            status: 'maintenance',
            health: 65,
            performance: { cpu: 30, memory: 45, responseTime: 0, throughput: 0 },
            metrics: { processed: 3456, successful: 3298, failed: 158, pending: 0 },
            lastUpdate: '15 min ago'
        },
        {
            id: '4',
            name: 'Data Integrity Monitor',
            category: 'dataintegrity',
            status: 'active',
            health: 92,
            performance: { cpu: 55, memory: 68, responseTime: 180, throughput: 2100 },
            metrics: { processed: 28456, successful: 28234, failed: 222, pending: 89 },
            lastUpdate: '30 sec ago'
        },
        {
            id: '5',
            name: 'Authentication Guardian',
            category: 'authentication',
            status: 'error',
            health: 25,
            performance: { cpu: 95, memory: 92, responseTime: 850, throughput: 120 },
            metrics: { processed: 1234, successful: 1089, failed: 145, pending: 234 },
            lastUpdate: '5 min ago'
        }
    ]);
    const [alerts] = useState([
        {
            id: '1',
            severity: 'critical',
            title: 'Authentication Guardian - High Error Rate',
            time: '5 minutes ago'
        },
        {
            id: '2',
            severity: 'warning',
            title: 'Fraud Detection Unit - Memory Usage Above 80%',
            time: '12 minutes ago'
        },
        {
            id: '3',
            severity: 'info',
            title: 'Appeal Optimization System - Scheduled Maintenance',
            time: '1 hour ago'
        }
    ]);
    const stats = {
        totalAgents: agents.length,
        activeAgents: agents.filter(a => a.status === 'active').length,
        systemHealth: Math.round(agents.reduce((acc, a) => acc + a.health, 0) / agents.length),
        totalProcessed: agents.reduce((acc, a) => acc + a.metrics.processed, 0)
    };
    const handleRefresh = () => {
        setIsRefreshing(true);
        setTimeout(() => {
            setIsRefreshing(false);
            toast.success('Dashboard Refreshed', 'All agent data has been updated');
        }, 1500);
    };
    const handleAgentClick = (agent) => {
        navigate('/admin', { state: { openTab: 'agents', selectedAgent: agent.id } });
    };
    // Chart data
    const performanceChartData = {
        labels: ['10:00', '10:10', '10:20', '10:30', '10:40', '10:50'],
        datasets: [
            {
                label: 'System Health %',
                data: [92, 94, 91, 93, 95, stats.systemHealth],
                borderColor: '#10B981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                fill: true
            }
        ]
    };
    const categoryDistributionData = {
        labels: ['Clinical', 'Compliance', 'Appeals', 'Data Integrity', 'Authentication'],
        datasets: [
            {
                data: [3, 2, 2, 3, 2],
                backgroundColor: [
                    '#0066CC',
                    '#10B981',
                    '#F59E0B',
                    '#8B5CF6',
                    '#EF4444'
                ]
            }
        ]
    };
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            }
        }
    };
    const filteredAgents = selectedCategory === 'all'
        ? agents
        : agents.filter(agent => agent.category === selectedCategory);
    return (_jsx(PageLayout, { title: "KokaviYAH's Guard Monitoring", description: "Real-time monitoring and management of all AI agents", children: _jsxs(Container, { children: [_jsxs(Header, { children: [_jsxs(Title, { children: [_jsx(FiShield, {}), "KokaviYAH's Guard Command Center"] }), _jsx(Subtitle, { children: "Monitor and manage all AI agents across the ClaimIQ platform" })] }), _jsxs(ControlBar, { children: [_jsx(FilterGroup, { children: _jsxs(Select, { value: selectedCategory, onChange: (e) => setSelectedCategory(e.target.value), children: [_jsx("option", { value: "all", children: "All Categories" }), _jsx("option", { value: "clinical", children: "Clinical" }), _jsx("option", { value: "compliance", children: "Compliance" }), _jsx("option", { value: "appeals", children: "Appeals" }), _jsx("option", { value: "dataintegrity", children: "Data Integrity" }), _jsx("option", { value: "authentication", children: "Authentication" })] }) }), _jsxs(FilterGroup, { children: [_jsxs(Button, { onClick: handleRefresh, disabled: isRefreshing, children: [_jsx(FiRefreshCw, { className: isRefreshing ? 'spin' : '' }), "Refresh"] }), _jsxs(Button, { "$variant": "primary", onClick: () => navigate('/admin'), children: [_jsx(FiSettings, {}), "Configure Agents"] })] })] }), _jsxs(StatsGrid, { children: [_jsxs(StatCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.1 }, children: [_jsxs(StatHeader, { children: [_jsx(StatTitle, { children: "Total Agents" }), _jsx(StatIcon, { children: _jsx(FiCpu, {}) })] }), _jsx(StatValue, { children: stats.totalAgents }), _jsxs(StatChange, { "$positive": true, children: [_jsx(FiCheckCircle, {}), stats.activeAgents, " Active"] })] }), _jsxs(StatCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.2 }, children: [_jsxs(StatHeader, { children: [_jsx(StatTitle, { children: "System Health" }), _jsx(StatIcon, { "$color": "#10B981", children: _jsx(FiActivity, {}) })] }), _jsxs(StatValue, { children: [stats.systemHealth, "%"] }), _jsxs(StatChange, { "$positive": stats.systemHealth >= 80, children: [stats.systemHealth >= 80 ? _jsx(FiTrendingUp, {}) : _jsx(FiTrendingDown, {}), stats.systemHealth >= 80 ? 'Healthy' : 'Needs Attention'] })] }), _jsxs(StatCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.3 }, children: [_jsxs(StatHeader, { children: [_jsx(StatTitle, { children: "Total Processed" }), _jsx(StatIcon, { "$color": "#8B5CF6", children: _jsx(FiDatabase, {}) })] }), _jsxs(StatValue, { children: [(stats.totalProcessed / 1000).toFixed(1), "K"] }), _jsxs(StatChange, { "$positive": true, children: [_jsx(FiTrendingUp, {}), "+12% from yesterday"] })] }), _jsxs(StatCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.4 }, children: [_jsxs(StatHeader, { children: [_jsx(StatTitle, { children: "Active Alerts" }), _jsx(StatIcon, { "$color": "#EF4444", children: _jsx(FiAlertCircle, {}) })] }), _jsx(StatValue, { children: alerts.length }), _jsxs(StatChange, { "$positive": false, children: [_jsx(FiAlertTriangle, {}), "1 Critical"] })] })] }), _jsxs(MainGrid, { children: [_jsxs(AgentGrid, { children: [_jsxs(AgentGridHeader, { children: [_jsx(AgentGridTitle, { children: "Agent Performance Matrix" }), _jsx(Button, { onClick: () => navigate('/admin'), children: "View All" })] }), _jsxs(AgentTable, { children: [_jsx(TableHeader, { children: _jsxs("tr", { children: [_jsx(TableHead, { children: "Agent" }), _jsx(TableHead, { children: "Status" }), _jsx(TableHead, { children: "Health" }), _jsx(TableHead, { children: "CPU" }), _jsx(TableHead, { children: "Memory" }), _jsx(TableHead, { children: "Processed" }), _jsx(TableHead, { children: "Actions" })] }) }), _jsx("tbody", { children: filteredAgents.map(agent => (_jsxs(TableRow, { onClick: () => handleAgentClick(agent), children: [_jsxs(TableCell, { children: [_jsx(AgentName, { children: agent.name }), _jsx(AgentCategory, { children: agent.category })] }), _jsx(TableCell, { children: _jsx(StatusBadge, { "$status": agent.status, children: agent.status }) }), _jsx(TableCell, { children: _jsx(HealthBar, { children: _jsx(HealthFill, { "$percentage": agent.health }) }) }), _jsx(TableCell, { children: _jsxs(MetricValue, { children: [agent.performance.cpu, "%"] }) }), _jsx(TableCell, { children: _jsxs(MetricValue, { children: [agent.performance.memory, "%"] }) }), _jsx(TableCell, { children: _jsx(MetricValue, { children: agent.metrics.processed.toLocaleString() }) }), _jsx(TableCell, { children: _jsx(ActionButton, { onClick: (e) => {
                                                                e.stopPropagation();
                                                                navigate('/admin');
                                                            }, children: _jsx(FiSettings, {}) }) })] }, agent.id))) })] })] }), _jsxs(SidePanel, { children: [_jsxs(ChartCard, { children: [_jsx(ChartTitle, { children: "System Health Trend" }), _jsx("div", { style: { height: '200px' }, children: _jsx(Line, { data: performanceChartData, options: chartOptions }) })] }), _jsxs(ChartCard, { children: [_jsx(ChartTitle, { children: "Agent Distribution" }), _jsx("div", { style: { height: '200px' }, children: _jsx(Doughnut, { data: categoryDistributionData, options: chartOptions }) })] }), _jsxs(AlertsCard, { children: [_jsx(ChartTitle, { children: "Recent Alerts" }), alerts.map(alert => (_jsxs(AlertItem, { "$severity": alert.severity, children: [_jsx(AlertIcon, { "$severity": alert.severity, children: alert.severity === 'critical' ? _jsx(FiAlertCircle, {}) :
                                                        alert.severity === 'warning' ? _jsx(FiAlertTriangle, {}) :
                                                            _jsx(FiInfo, {}) }), _jsxs(AlertContent, { children: [_jsx(AlertTitle, { children: alert.title }), _jsxs(AlertTime, { children: [_jsx(FiClock, { style: { marginRight: '4px', fontSize: '12px' } }), alert.time] })] })] }, alert.id)))] })] })] })] }) }));
};
export default KokaviyahsGuardDashboard;
