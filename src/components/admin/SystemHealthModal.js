import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiCpu, FiHardDrive, FiActivity, FiClock, FiCheckCircle, FiTrendingUp, FiTrendingDown, FiRefreshCw } from 'react-icons/fi';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler } from 'chart.js';
// Register ChartJS components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);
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
const MetricsGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
`;
const MetricCard = styled.div `
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 20px;
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${props => props.theme.shadows.md};
  }
`;
const MetricHeader = styled.div `
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
`;
const MetricTitle = styled.h4 `
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.theme.colors.textSecondary};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;
const MetricValue = styled.div `
  font-size: 28px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
`;
const MetricChange = styled.div `
  font-size: 14px;
  color: ${props => props.$positive ? props.theme.colors.success : props.theme.colors.errorRed};
  display: flex;
  align-items: center;
  gap: 4px;
`;
const ChartContainer = styled.div `
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 24px;
  margin-bottom: 24px;
  height: 300px;
`;
const LogViewer = styled.div `
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 20px;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 13px;
  max-height: 400px;
  overflow-y: auto;
`;
const LogEntry = styled.div `
  padding: 8px 0;
  border-bottom: 1px solid ${props => props.theme.colors.border}20;
  color: ${props => props.$level === 'error' ? props.theme.colors.errorRed :
    props.$level === 'warning' ? props.theme.colors.warning :
        props.theme.colors.text};

  &:last-child {
    border-bottom: none;
  }
`;
const LogTimestamp = styled.span `
  color: ${props => props.theme.colors.textSecondary};
  margin-right: 12px;
`;
const AlertConfig = styled.div `
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 24px;
`;
const AlertRow = styled.div `
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 0;
  border-bottom: 1px solid ${props => props.theme.colors.border}20;

  &:last-child {
    border-bottom: none;
  }
`;
const AlertLabel = styled.div `
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.theme.colors.text};
`;
const AlertThreshold = styled.input `
  width: 100px;
  padding: 8px 12px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.sm};
  background: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  font-size: 14px;
  text-align: right;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;
const RefreshButton = styled.button `
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.primaryDark};
    transform: translateY(-1px);
  }
`;
export const SystemHealthModal = ({ isOpen, onClose }) => {
    const [activeTab, setActiveTab] = useState('overview');
    const [isRefreshing, setIsRefreshing] = useState(false);
    // Mock data - in real app, this would come from API
    const [systemMetrics, setSystemMetrics] = useState({
        cpu: { value: 45, trend: 'up', change: 5 },
        memory: { value: 62, trend: 'down', change: -3 },
        disk: { value: 78, trend: 'up', change: 2 },
        responseTime: { value: 125, trend: 'down', change: -15 },
        uptime: { value: 99.98, trend: 'stable', change: 0 },
        activeConnections: { value: 342, trend: 'up', change: 23 }
    });
    const [logs, setLogs] = useState([
        { timestamp: '2024-01-15 10:23:45', level: 'info', message: 'System health check completed successfully' },
        { timestamp: '2024-01-15 10:22:30', level: 'warning', message: 'Memory usage approaching threshold (62%)' },
        { timestamp: '2024-01-15 10:21:15', level: 'info', message: 'Database backup completed' },
        { timestamp: '2024-01-15 10:20:00', level: 'error', message: 'Failed to connect to external API service' },
        { timestamp: '2024-01-15 10:18:45', level: 'info', message: 'Cache cleared successfully' }
    ]);
    const handleRefresh = () => {
        setIsRefreshing(true);
        // Simulate API call
        setTimeout(() => {
            setSystemMetrics({
                ...systemMetrics,
                cpu: { value: Math.floor(Math.random() * 100), trend: 'up', change: Math.floor(Math.random() * 10) },
                memory: { value: Math.floor(Math.random() * 100), trend: 'down', change: -Math.floor(Math.random() * 10) }
            });
            setIsRefreshing(false);
        }, 1000);
    };
    // Chart data
    const cpuChartData = {
        labels: ['10:00', '10:05', '10:10', '10:15', '10:20', '10:25'],
        datasets: [
            {
                label: 'CPU Usage %',
                data: [42, 48, 45, 52, 47, 45],
                borderColor: '#0066CC',
                backgroundColor: 'rgba(0, 102, 204, 0.1)',
                tension: 0.4,
                fill: true
            }
        ]
    };
    const memoryChartData = {
        labels: ['10:00', '10:05', '10:10', '10:15', '10:20', '10:25'],
        datasets: [
            {
                label: 'Memory Usage %',
                data: [65, 68, 64, 63, 65, 62],
                borderColor: '#10B981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                fill: true
            }
        ]
    };
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                mode: 'index',
                intersect: false
            }
        },
        scales: {
            x: {
                grid: {
                    display: false
                }
            },
            y: {
                beginAtZero: true,
                max: 100
            }
        }
    };
    return (_jsx(AnimatePresence, { children: isOpen && (_jsx(ModalOverlay, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: onClose, children: _jsxs(ModalContainer, { initial: { scale: 0.9, opacity: 0 }, animate: { scale: 1, opacity: 1 }, exit: { scale: 0.9, opacity: 0 }, transition: { type: 'spring', damping: 25, stiffness: 300 }, onClick: (e) => e.stopPropagation(), children: [_jsxs(ModalHeader, { children: [_jsxs(ModalTitle, { children: [_jsx(FiActivity, {}), "System Health & Diagnostics"] }), _jsxs("div", { style: { display: 'flex', gap: '12px', alignItems: 'center' }, children: [_jsxs(RefreshButton, { onClick: handleRefresh, disabled: isRefreshing, children: [_jsx(FiRefreshCw, { className: isRefreshing ? 'spin' : '' }), "Refresh"] }), _jsx(CloseButton, { onClick: onClose, children: _jsx(FiX, { size: 20 }) })] })] }), _jsxs(ModalBody, { children: [_jsxs(TabContainer, { children: [_jsx(Tab, { "$active": activeTab === 'overview', onClick: () => setActiveTab('overview'), children: "Overview" }), _jsx(Tab, { "$active": activeTab === 'performance', onClick: () => setActiveTab('performance'), children: "Performance" }), _jsx(Tab, { "$active": activeTab === 'logs', onClick: () => setActiveTab('logs'), children: "System Logs" }), _jsx(Tab, { "$active": activeTab === 'alerts', onClick: () => setActiveTab('alerts'), children: "Alert Config" })] }), activeTab === 'overview' && (_jsx(_Fragment, { children: _jsxs(MetricsGrid, { children: [_jsxs(MetricCard, { children: [_jsx(MetricHeader, { children: _jsxs(MetricTitle, { children: [_jsx(FiCpu, {}), "CPU Usage"] }) }), _jsxs(MetricValue, { children: [systemMetrics.cpu.value, "%"] }), _jsxs(MetricChange, { "$positive": systemMetrics.cpu.trend === 'down', children: [systemMetrics.cpu.trend === 'up' ? _jsx(FiTrendingUp, {}) : _jsx(FiTrendingDown, {}), Math.abs(systemMetrics.cpu.change), "% from last hour"] })] }), _jsxs(MetricCard, { children: [_jsx(MetricHeader, { children: _jsxs(MetricTitle, { children: [_jsx(FiHardDrive, {}), "Memory Usage"] }) }), _jsxs(MetricValue, { children: [systemMetrics.memory.value, "%"] }), _jsxs(MetricChange, { "$positive": systemMetrics.memory.trend === 'down', children: [systemMetrics.memory.trend === 'up' ? _jsx(FiTrendingUp, {}) : _jsx(FiTrendingDown, {}), Math.abs(systemMetrics.memory.change), "% from last hour"] })] }), _jsxs(MetricCard, { children: [_jsx(MetricHeader, { children: _jsxs(MetricTitle, { children: [_jsx(FiHardDrive, {}), "Disk Usage"] }) }), _jsxs(MetricValue, { children: [systemMetrics.disk.value, "%"] }), _jsxs(MetricChange, { "$positive": systemMetrics.disk.trend === 'down', children: [systemMetrics.disk.trend === 'up' ? _jsx(FiTrendingUp, {}) : _jsx(FiTrendingDown, {}), Math.abs(systemMetrics.disk.change), "% from last hour"] })] }), _jsxs(MetricCard, { children: [_jsx(MetricHeader, { children: _jsxs(MetricTitle, { children: [_jsx(FiClock, {}), "Response Time"] }) }), _jsxs(MetricValue, { children: [systemMetrics.responseTime.value, "ms"] }), _jsxs(MetricChange, { "$positive": systemMetrics.responseTime.trend === 'down', children: [systemMetrics.responseTime.trend === 'up' ? _jsx(FiTrendingUp, {}) : _jsx(FiTrendingDown, {}), Math.abs(systemMetrics.responseTime.change), "ms from last hour"] })] }), _jsxs(MetricCard, { children: [_jsx(MetricHeader, { children: _jsxs(MetricTitle, { children: [_jsx(FiCheckCircle, {}), "Uptime"] }) }), _jsxs(MetricValue, { children: [systemMetrics.uptime.value, "%"] }), _jsxs(MetricChange, { "$positive": true, children: [_jsx(FiCheckCircle, {}), "Stable"] })] }), _jsxs(MetricCard, { children: [_jsx(MetricHeader, { children: _jsxs(MetricTitle, { children: [_jsx(FiActivity, {}), "Active Connections"] }) }), _jsx(MetricValue, { children: systemMetrics.activeConnections.value }), _jsxs(MetricChange, { "$positive": systemMetrics.activeConnections.trend === 'up', children: [systemMetrics.activeConnections.trend === 'up' ? _jsx(FiTrendingUp, {}) : _jsx(FiTrendingDown, {}), Math.abs(systemMetrics.activeConnections.change), " from last hour"] })] })] }) })), activeTab === 'performance' && (_jsxs(_Fragment, { children: [_jsxs(ChartContainer, { children: [_jsx("h4", { style: { marginBottom: '16px' }, children: "CPU Usage Over Time" }), _jsx(Line, { data: cpuChartData, options: chartOptions })] }), _jsxs(ChartContainer, { children: [_jsx("h4", { style: { marginBottom: '16px' }, children: "Memory Usage Over Time" }), _jsx(Line, { data: memoryChartData, options: chartOptions })] })] })), activeTab === 'logs' && (_jsx(LogViewer, { children: logs.map((log, index) => (_jsxs(LogEntry, { "$level": log.level, children: [_jsx(LogTimestamp, { children: log.timestamp }), "[", log.level.toUpperCase(), "] ", log.message] }, index))) })), activeTab === 'alerts' && (_jsxs(AlertConfig, { children: [_jsx("h4", { style: { marginBottom: '20px' }, children: "Configure Alert Thresholds" }), _jsxs(AlertRow, { children: [_jsx(AlertLabel, { children: "CPU Usage Alert" }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: '8px' }, children: [_jsx(AlertThreshold, { type: "number", defaultValue: "80" }), _jsx("span", { children: "%" })] })] }), _jsxs(AlertRow, { children: [_jsx(AlertLabel, { children: "Memory Usage Alert" }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: '8px' }, children: [_jsx(AlertThreshold, { type: "number", defaultValue: "85" }), _jsx("span", { children: "%" })] })] }), _jsxs(AlertRow, { children: [_jsx(AlertLabel, { children: "Disk Usage Alert" }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: '8px' }, children: [_jsx(AlertThreshold, { type: "number", defaultValue: "90" }), _jsx("span", { children: "%" })] })] }), _jsxs(AlertRow, { children: [_jsx(AlertLabel, { children: "Response Time Alert" }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: '8px' }, children: [_jsx(AlertThreshold, { type: "number", defaultValue: "500" }), _jsx("span", { children: "ms" })] })] })] }))] })] }) })) }));
};
export default SystemHealthModal;
