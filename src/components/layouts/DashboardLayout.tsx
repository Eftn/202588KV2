import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { masterOrchestrator } from '../../agents/KokaviyahsGuard/core/MasterOrchestrator';
import './DashboardLayout.css';

interface NavItem {
    path: string;
    label: string;
    icon: string;
    role?: string;
}

export const DashboardLayout: React.FC = () => {
    const location = useLocation();
    const [agentStatus, setAgentStatus] = useState<'healthy' | 'degraded' | 'error'>('healthy');
    const [activeAgents, setActiveAgents] = useState(0);
    const [totalAgents, setTotalAgents] = useState(0);

    const navItems: NavItem[] = [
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
                } else if (health.errorRate > 5) {
                    setAgentStatus('degraded');
                } else {
                    setAgentStatus('healthy');
                }
            } catch (error) {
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

    return (
        <div className="dashboard-layout">
            {/* Top Bar */}
            <header className="dashboard-header">
                <div className="header-left">
                    <h1 className="logo">ClaimIQ</h1>
                    <span className="tagline">Powered by KokaviYAH'sGuard</span>
                </div>

                <div className="header-center">
                    <span className="datetime">{getCurrentDateTime()}</span>
                </div>

                <div className="header-right">
                    <div className="agent-status">
                        <span
                            className="status-indicator"
                            style={{ backgroundColor: getStatusColor() }}
                            title={`System ${agentStatus}`}
                        />
                        <span className="status-text">
                            {activeAgents}/{totalAgents} Agents Active
                        </span>
                    </div>

                    <div className="user-profile">
                        <span className="user-avatar">👤</span>
                        <span className="user-name">User</span>
                    </div>
                </div>
            </header>

            <div className="dashboard-body">
                {/* Sidebar Navigation */}
                <nav className="dashboard-sidebar">
                    <ul className="nav-list">
                        {navItems.map((item) => (
                            <li key={item.path} className="nav-item">
                                <NavLink
                                    to={item.path}
                                    className={({ isActive }) =>
                                        `nav-link ${isActive ? 'active' : ''}`
                                    }
                                >
                                    <span className="nav-icon">{item.icon}</span>
                                    <span className="nav-label">{item.label}</span>
                                </NavLink>
                            </li>
                        ))}
                    </ul>

                    {/* KokaviYAH'sGuard Status Panel */}
                    <div className="kokaviyahs-guard-panel">
                        <h3>🛡️ KokaviYAH'sGuard</h3>
                        <div className="guard-stats">
                            <div className="stat-item">
                                <span className="stat-label">Status</span>
                                <span className="stat-value" style={{ color: getStatusColor() }}>
                                    {agentStatus.toUpperCase()}
                                </span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-label">Active Agents</span>
                                <span className="stat-value">{activeAgents}</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-label">Total Agents</span>
                                <span className="stat-value">{totalAgents}</span>
                            </div>
                        </div>
                    </div>
                </nav>

                {/* Main Content Area */}
                <main className="dashboard-content">
                    <div className="content-wrapper">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};