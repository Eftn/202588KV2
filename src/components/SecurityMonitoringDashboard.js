import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Lock, AlertTriangle, XCircle, Activity, Key, RefreshCw, Download, Users } from 'lucide-react';
import { auditLogger, AuditEventType, AuditSeverity } from '../services/security/auditLogger';
import { CertificatePinningService } from '../services/security/certificatePinning';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title as ChartTitle, Tooltip, Legend, Filler } from 'chart.js';
// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, ChartTitle, Tooltip, Legend, Filler);
const DashboardContainer = styled.div `
  padding: 2rem;
  background: ${props => props.theme.colors.background};
  min-height: 100vh;
`;
const Header = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;
const Title = styled.h1 `
  font-size: 2rem;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: center;
  gap: 1rem;
`;
const RefreshButton = styled(motion.button) `
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: ${props => props.theme.colors.primaryDark};
    transform: translateY(-1px);
  }
`;
const MetricsGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;
const MetricCard = styled(motion.div) `
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border-left: 4px solid ${props => props.$status === 'success' ? props.theme.colors.success :
    props.$status === 'warning' ? props.theme.colors.warning :
        props.$status === 'error' ? props.theme.colors.error :
            props.theme.colors.primary};
`;
const MetricHeader = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;
const MetricTitle = styled.h3 `
  font-size: 0.875rem;
  font-weight: 500;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;
const MetricValue = styled.div `
  font-size: 2rem;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
`;
const MetricChange = styled.span `
  font-size: 0.875rem;
  font-weight: 500;
  color: ${props => props.$positive ? props.theme.colors.success : props.theme.colors.error};
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;
const ChartsGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
`;
const ChartCard = styled(motion.div) `
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;
const ChartCardTitle = styled.h3 `
  font-size: 1.125rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 1rem;
`;
const AuditLogSection = styled(motion.div) `
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;
const AuditLogHeader = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;
const AuditLogList = styled.div `
  max-height: 400px;
  overflow-y: auto;
`;
const AuditLogItem = styled(motion.div) `
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 0.5rem;
  background: ${props => props.theme.colors.background};
  border-left: 3px solid ${props => props.$severity === 'CRITICAL' ? props.theme.colors.error :
    props.$severity === 'ERROR' ? props.theme.colors.error :
        props.$severity === 'WARNING' ? props.theme.colors.warning :
            props.theme.colors.primary};
  display: flex;
  justify-content: space-between;
  align-items: center;
`;
const AuditLogContent = styled.div `
  flex: 1;
`;
const AuditLogType = styled.div `
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 0.25rem;
`;
const AuditLogDetails = styled.div `
  font-size: 0.875rem;
  color: ${props => props.theme.colors.textSecondary};
`;
const AuditLogTime = styled.div `
  font-size: 0.75rem;
  color: ${props => props.theme.colors.gray500};
`;
const ActionButtons = styled.div `
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
`;
const ActionButton = styled(motion.button) `
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: ${props => props.theme.colors.primaryDark};
  }
`;
export const SecurityMonitoringDashboard = () => {
    const [metrics, setMetrics] = useState({
        totalEvents: 0,
        successfulAuth: 0,
        failedAuth: 0,
        dataAccess: 0,
        suspiciousActivity: 0,
        activeSessions: 0,
        encryptionOperations: 0,
        certificateValidations: 0
    });
    const [auditLogs, setAuditLogs] = useState([]);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [timeRange, setTimeRange] = useState('24h');
    useEffect(() => {
        loadSecurityData();
        const interval = setInterval(loadSecurityData, 30000); // Refresh every 30 seconds
        return () => clearInterval(interval);
    }, [timeRange]);
    const loadSecurityData = async () => {
        setIsRefreshing(true);
        try {
            // Get time range
            const now = new Date();
            const startDate = new Date();
            switch (timeRange) {
                case '1h':
                    startDate.setHours(now.getHours() - 1);
                    break;
                case '24h':
                    startDate.setDate(now.getDate() - 1);
                    break;
                case '7d':
                    startDate.setDate(now.getDate() - 7);
                    break;
                case '30d':
                    startDate.setDate(now.getDate() - 30);
                    break;
            }
            // Get audit logs
            const logs = await auditLogger.query({
                startDate,
                endDate: now,
                limit: 100
            });
            setAuditLogs(logs);
            // Calculate metrics
            const successfulAuth = logs.filter(log => log.type === AuditEventType.LOGIN_SUCCESS).length;
            const failedAuth = logs.filter(log => log.type === AuditEventType.LOGIN_FAILURE).length;
            const dataAccess = logs.filter(log => log.type === AuditEventType.DATA_ACCESSED).length;
            const suspiciousActivity = logs.filter(log => log.type === AuditEventType.SUSPICIOUS_ACTIVITY).length;
            // Get active sessions count (simplified for now)
            const activeSessions = 1; // Current session
            // Get certificate pinning status
            const pinningService = CertificatePinningService.getInstance();
            const pinningStatus = await pinningService.getPinningStatus();
            // Get encryption metrics (simplified for now)
            const encryptionMetrics = { totalOperations: logs.filter(log => log.type === AuditEventType.DATA_UPDATED ||
                    log.type === AuditEventType.DATA_ACCESSED).length };
            setMetrics({
                totalEvents: logs.length,
                successfulAuth,
                failedAuth,
                dataAccess,
                suspiciousActivity,
                activeSessions,
                encryptionOperations: encryptionMetrics.totalOperations,
                certificateValidations: pinningStatus.validations.total
            });
        }
        catch (error) {
            console.error('Failed to load security data:', error);
        }
        finally {
            setIsRefreshing(false);
        }
    };
    const exportAuditLogs = async () => {
        try {
            const csv = await auditLogger.exportLogs('csv');
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `audit-logs-${new Date().toISOString()}.csv`;
            a.click();
            URL.revokeObjectURL(url);
        }
        catch (error) {
            console.error('Failed to export audit logs:', error);
        }
    };
    const getEventTypeLabel = (type) => {
        const labels = {
            [AuditEventType.LOGIN_SUCCESS]: 'Successful Login',
            [AuditEventType.LOGIN_FAILURE]: 'Failed Login',
            [AuditEventType.LOGOUT]: 'Logout',
            [AuditEventType.DATA_ACCESSED]: 'Data Access',
            [AuditEventType.DATA_UPDATED]: 'Data Update',
            [AuditEventType.DATA_DELETED]: 'Data Deletion',
            [AuditEventType.PERMISSION_DENIED]: 'Permission Denied',
            [AuditEventType.SUSPICIOUS_ACTIVITY]: 'Suspicious Activity',
            [AuditEventType.SYSTEM_ERROR]: 'System Error',
            [AuditEventType.CONFIGURATION_CHANGED]: 'Configuration Change',
            [AuditEventType.SERVICE_STARTED]: 'Service Started',
            [AuditEventType.SERVICE_STOPPED]: 'Service Stopped',
            [AuditEventType.ENCRYPTION_KEY_ROTATED]: 'Key Rotation',
            [AuditEventType.DATA_EXPORTED]: 'Data Export',
            [AuditEventType.DATA_IMPORTED]: 'Data Import'
        };
        return labels[type] || type;
    };
    // Chart data
    const authChartData = {
        labels: ['Successful', 'Failed'],
        datasets: [{
                data: [metrics.successfulAuth, metrics.failedAuth],
                backgroundColor: ['#10B981', '#EF4444'],
                borderWidth: 0
            }]
    };
    const activityChartData = {
        labels: ['Data Access', 'Suspicious', 'Errors'],
        datasets: [{
                label: 'Security Events',
                data: [
                    metrics.dataAccess,
                    metrics.suspiciousActivity,
                    auditLogs.filter(log => log.severity === AuditSeverity.ERROR).length
                ],
                backgroundColor: ['#3B82F6', '#F59E0B', '#EF4444'],
                borderWidth: 0
            }]
    };
    return (_jsxs(DashboardContainer, { children: [_jsxs(Header, { children: [_jsxs(Title, { children: [_jsx(Shield, { size: 32 }), "Security Monitoring"] }), _jsxs(RefreshButton, { onClick: loadSecurityData, whileHover: { scale: 1.05 }, whileTap: { scale: 0.95 }, animate: { rotate: isRefreshing ? 360 : 0 }, transition: { duration: isRefreshing ? 1 : 0.2, repeat: isRefreshing ? Infinity : 0 }, children: [_jsx(RefreshCw, { size: 18 }), "Refresh"] })] }), _jsxs(MetricsGrid, { children: [_jsxs(MetricCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.1 }, "$status": "success", children: [_jsxs(MetricHeader, { children: [_jsx(MetricTitle, { children: "Active Sessions" }), _jsx(Users, { size: 20 })] }), _jsx(MetricValue, { children: metrics.activeSessions })] }), _jsxs(MetricCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.2 }, children: [_jsxs(MetricHeader, { children: [_jsx(MetricTitle, { children: "Total Events" }), _jsx(Activity, { size: 20 })] }), _jsx(MetricValue, { children: metrics.totalEvents })] }), _jsxs(MetricCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.3 }, "$status": metrics.failedAuth > 5 ? 'warning' : 'success', children: [_jsxs(MetricHeader, { children: [_jsx(MetricTitle, { children: "Failed Logins" }), _jsx(XCircle, { size: 20 })] }), _jsx(MetricValue, { children: metrics.failedAuth })] }), _jsxs(MetricCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.4 }, "$status": metrics.suspiciousActivity > 0 ? 'error' : 'success', children: [_jsxs(MetricHeader, { children: [_jsx(MetricTitle, { children: "Suspicious Activity" }), _jsx(AlertTriangle, { size: 20 })] }), _jsx(MetricValue, { children: metrics.suspiciousActivity })] }), _jsxs(MetricCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.5 }, children: [_jsxs(MetricHeader, { children: [_jsx(MetricTitle, { children: "Encryption Ops" }), _jsx(Lock, { size: 20 })] }), _jsx(MetricValue, { children: metrics.encryptionOperations })] }), _jsxs(MetricCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.6 }, children: [_jsxs(MetricHeader, { children: [_jsx(MetricTitle, { children: "Certificate Checks" }), _jsx(Key, { size: 20 })] }), _jsx(MetricValue, { children: metrics.certificateValidations })] })] }), _jsxs(ChartsGrid, { children: [_jsxs(ChartCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.7 }, children: [_jsx(ChartCardTitle, { children: "Authentication Status" }), _jsx(Doughnut, { data: authChartData, options: {
                                    responsive: true,
                                    maintainAspectRatio: false,
                                    plugins: {
                                        legend: {
                                            position: 'bottom'
                                        }
                                    }
                                }, height: 200 })] }), _jsxs(ChartCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.8 }, children: [_jsx(ChartCardTitle, { children: "Security Events" }), _jsx(Bar, { data: activityChartData, options: {
                                    responsive: true,
                                    maintainAspectRatio: false,
                                    plugins: {
                                        legend: {
                                            display: false
                                        }
                                    },
                                    scales: {
                                        y: {
                                            beginAtZero: true
                                        }
                                    }
                                }, height: 200 })] })] }), _jsxs(AuditLogSection, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.9 }, children: [_jsxs(AuditLogHeader, { children: [_jsx(ChartCardTitle, { children: "Recent Audit Logs" }), _jsx(ActionButtons, { children: _jsxs(ActionButton, { onClick: exportAuditLogs, whileHover: { scale: 1.05 }, whileTap: { scale: 0.95 }, children: [_jsx(Download, { size: 16 }), "Export"] }) })] }), _jsx(AuditLogList, { children: _jsx(AnimatePresence, { children: auditLogs.slice(0, 20).map((log, index) => (_jsxs(AuditLogItem, { "$severity": log.severity, initial: { opacity: 0, x: -20 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: 20 }, transition: { delay: index * 0.05 }, children: [_jsxs(AuditLogContent, { children: [_jsx(AuditLogType, { children: getEventTypeLabel(log.type) }), _jsxs(AuditLogDetails, { children: [log.userId && `User: ${log.userId} • `, log.ipAddress && `IP: ${log.ipAddress} • `, log.details?.message || 'No additional details'] }), _jsx(AuditLogTime, { children: new Date(log.timestamp).toLocaleString() })] }), log.severity === AuditSeverity.CRITICAL && (_jsx(AlertTriangle, { size: 20, color: "#EF4444" }))] }, log.id))) }) })] })] }));
};
