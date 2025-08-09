import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { masterOrchestrator } from '../../agents/KokaviyahsGuard/core/MasterOrchestrator';
import './DashboardLayout.css';
export const DashboardLayout = () => {
    const location = useLocation();
    const [agentStatus, setAgentStatus] = useState('healthy');
    const [activeAgents, setActiveAgents] = useState(0);
    const [totalAgents, setTotalAgents] = useState(0);
    const navItems = [
        { path: '/dashboard/executive', label: 'Executive', icon: '📊', role: 'executive' },
        { path: '/dashboard/rcm', label: 'RCM Analyst', icon: '💰', role: 'rcm_analyst' },
        { path: '/dashboard/appeals', label: 'Appeals', icon: '📝', role: 'appeals_nurse' },
        { path: '/dashboard/compliance', label: 'Compliance', icon: '⚖️', role: 'compliance_officer' },
        { path: '/dashboard/admin', label: 'Admin', icon: '⚙️', role: 'admin' },
        { path: '/dashboard/agent-shifts', label: 'AgentShifts', icon: '🔍' }
    ];
    useEffect(() => {
        // Monitor KokaviYAH'sGuard system health
        const interval = setInterval(() => {
            try {
                const health = masterOrchestrator.getSystemHealth();
                setActiveAgents(health.activeAgents);
                setTotalAgents(health.totalAgents);
                // Determine overall status
                if (health.errorRate > 10) {
                    setAgentStatus('error');
                }
                else if (health.errorRate > 5) {
                    setAgentStatus('degraded');
                }
                else {
                    setAgentStatus('healthy');
                }
            }
            catch (error) {
                console.error('Failed to get system health:', error);
                setAgentStatus('error');
            }
        }, 5000); // Check every 5 seconds
        return () => clearInterval(interval);
    }, []);
    const getStatusColor = () => {
        switch (agentStatus) {
            case 'healthy': return '#27ae60';
            case 'degraded': return '#f39c12';
            case 'error': return '#e74c3c';
            default: return '#95a5a6';
        }
    };
    const getCurrentDateTime = () => {
        return new Date().toLocaleString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };
    return (_jsxs("div", { className: "dashboard-layout", children: [_jsxs("header", { className: "dashboard-header", children: [_jsxs("div", { className: "header-left", children: [_jsx("h1", { className: "logo", children: "ClaimIQ" }), _jsx("span", { className: "tagline", children: "Powered by KokaviYAH'sGuard" })] }), _jsx("div", { className: "header-center", children: _jsx("span", { className: "datetime", children: getCurrentDateTime() }) }), _jsxs("div", { className: "header-right", children: [_jsxs("div", { className: "agent-status", children: [_jsx("span", { className: "status-indicator", style: { backgroundColor: getStatusColor() }, title: `System ${agentStatus}` }), _jsxs("span", { className: "status-text", children: [activeAgents, "/", totalAgents, " Agents Active"] })] }), _jsxs("div", { className: "user-profile", children: [_jsx("span", { className: "user-avatar", children: "\uD83D\uDC64" }), _jsx("span", { className: "user-name", children: "User" })] })] })] }), _jsxs("div", { className: "dashboard-body", children: [_jsxs("nav", { className: "dashboard-sidebar", children: [_jsx("ul", { className: "nav-list", children: navItems.map((item) => (_jsx("li", { className: "nav-item", children: _jsxs(NavLink, { to: item.path, className: ({ isActive }) => `nav-link ${isActive ? 'active' : ''}`, children: [_jsx("span", { className: "nav-icon", children: item.icon }), _jsx("span", { className: "nav-label", children: item.label })] }) }, item.path))) }), _jsxs("div", { className: "kokaviyahs-guard-panel", children: [_jsx("h3", { children: "\uD83D\uDEE1\uFE0F KokaviYAH'sGuard" }), _jsxs("div", { className: "guard-stats", children: [_jsxs("div", { className: "stat-item", children: [_jsx("span", { className: "stat-label", children: "Status" }), _jsx("span", { className: "stat-value", style: { color: getStatusColor() }, children: agentStatus.toUpperCase() })] }), _jsxs("div", { className: "stat-item", children: [_jsx("span", { className: "stat-label", children: "Active Agents" }), _jsx("span", { className: "stat-value", children: activeAgents })] }), _jsxs("div", { className: "stat-item", children: [_jsx("span", { className: "stat-label", children: "Total Agents" }), _jsx("span", { className: "stat-value", children: totalAgents })] })] })] })] }), _jsx("main", { className: "dashboard-content", children: _jsx("div", { className: "content-wrapper", children: _jsx(Outlet, {}) }) })] })] }));
};
