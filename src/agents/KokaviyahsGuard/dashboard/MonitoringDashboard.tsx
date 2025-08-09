/**
 * Real-time Monitoring Dashboard for KokaviYAH'sGuard
 * Displays status and metrics for all 93+ agents
 */

import React, { useState, useEffect } from 'react';
import { masterOrchestrator } from '../core/MasterOrchestrator';
import { kokaviyahsGuard } from '../index';

interface AgentMetrics {
    id: string;
    name: string;
    status: string;
    responseTime: number;
    successRate: number;
    errorRate: number;
    totalProcessed: number;
    lastActive: Date;
}

interface SystemHealth {
    uptime: number;
    totalAgents: number;
    activeAgents: number;
    errorRate: number;
    avgResponseTime: number;
    memoryUsage: number;
    cpuUsage: number;
}

export const MonitoringDashboard: React.FC = () => {
    const [systemHealth, setSystemHealth] = useState<SystemHealth | null>(null);
    const [agentMetrics, setAgentMetrics] = useState<AgentMetrics[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [refreshInterval, setRefreshInterval] = useState<number>(5000);
    const [isLive, setIsLive] = useState<boolean>(true);

    useEffect(() => {
        if (!isLive) return;

        const updateDashboard = () => {
            // Get system health
            const health = masterOrchestrator.getSystemHealth();
            setSystemHealth(health);

            // Get agent metrics
            const status = kokaviyahsGuard.getSystemStatus();
            const metrics: AgentMetrics[] = [];

            // This would normally fetch real metrics from each agent
            // For now, showing mock data structure
            if (status.agentStatuses) {
                status.agentStatuses.forEach((agentStatus: any, category: string) => {
                    agentStatus.forEach((agent: any, id: string) => {
                        metrics.push({
                            id,
                            name: agent.name,
                            status: agent.status,
                            responseTime: agent.metrics?.avgProcessingTime || 0,
                            successRate: agent.metrics?.successfulRequests / agent.metrics?.totalRequests * 100 || 0,
                            errorRate: agent.metrics?.failedRequests / agent.metrics?.totalRequests * 100 || 0,
                            totalProcessed: agent.metrics?.totalRequests || 0,
                            lastActive: agent.metrics?.lastProcessedAt || new Date()
                        });
                    });
                });
            }

            setAgentMetrics(metrics);
        };

        updateDashboard();
        const interval = setInterval(updateDashboard, refreshInterval);

        return () => clearInterval(interval);
    }, [isLive, refreshInterval]);

    const getStatusColor = (status: string): string => {
        switch (status) {
            case 'READY':
            case 'ACTIVE':
                return '#10b981'; // green
            case 'PROCESSING':
                return '#3b82f6'; // blue
            case 'ERROR':
                return '#ef4444'; // red
            case 'OFFLINE':
                return '#6b7280'; // gray
            default:
                return '#f59e0b'; // yellow
        }
    };

    const getHealthScore = (): number => {
        if (!systemHealth) return 0;

        const uptimeScore = Math.min(systemHealth.uptime / 86400, 1) * 25; // 1 day = 100%
        const activeScore = (systemHealth.activeAgents / systemHealth.totalAgents) * 25;
        const errorScore = Math.max(0, 25 - systemHealth.errorRate);
        const responseScore = Math.max(0, 25 - (systemHealth.avgResponseTime / 100));

        return Math.round(uptimeScore + activeScore + errorScore + responseScore);
    };

    const categories = [
        { id: 'all', name: 'All Agents', count: agentMetrics.length },
        { id: 'clinical', name: 'Clinical Intelligence', count: 9 },
        { id: 'financial', name: 'Financial Intelligence', count: 8 },
        { id: 'compliance', name: 'Compliance', count: 6 },
        { id: 'appeals', name: 'Appeals & Recovery', count: 4 },
        { id: 'innovation', name: 'Innovation', count: 10 },
        { id: 'audit', name: 'Audit Automation', count: 10 },
        { id: 'system', name: 'System Enhancement', count: 5 }
    ];

    return (
        <div style={{
            padding: '20px',
            backgroundColor: '#0f172a',
            color: '#e2e8f0',
            minHeight: '100vh',
            fontFamily: 'system-ui, -apple-system, sans-serif'
        }}>
            {/* Header */}
            <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '10px' }}>
                    KokaviYAH'sGuard Monitoring Dashboard
                </h1>
                <p style={{ color: '#94a3b8' }}>
                    Real-time monitoring of 93+ AI agents protecting healthcare operations
                </p>
            </div>

            {/* System Health Overview */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '20px',
                marginBottom: '30px'
            }}>
                {/* Health Score */}
                <div style={{
                    backgroundColor: '#1e293b',
                    padding: '20px',
                    borderRadius: '12px',
                    border: '1px solid #334155'
                }}>
                    <h3 style={{ fontSize: '0.875rem', color: '#94a3b8', marginBottom: '10px' }}>
                        System Health Score
                    </h3>
                    <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#10b981' }}>
                        {getHealthScore()}%
                    </div>
                    <div style={{
                        height: '8px',
                        backgroundColor: '#334155',
                        borderRadius: '4px',
                        marginTop: '10px',
                        overflow: 'hidden'
                    }}>
                        <div style={{
                            width: `${getHealthScore()}%`,
                            height: '100%',
                            backgroundColor: '#10b981',
                            transition: 'width 0.5s ease'
                        }} />
                    </div>
                </div>

                {/* Active Agents */}
                <div style={{
                    backgroundColor: '#1e293b',
                    padding: '20px',
                    borderRadius: '12px',
                    border: '1px solid #334155'
                }}>
                    <h3 style={{ fontSize: '0.875rem', color: '#94a3b8', marginBottom: '10px' }}>
                        Active Agents
                    </h3>
                    <div style={{ fontSize: '3rem', fontWeight: 'bold' }}>
                        {systemHealth?.activeAgents || 0}/{systemHealth?.totalAgents || 93}
                    </div>
                    <p style={{ color: '#10b981', fontSize: '0.875rem', marginTop: '5px' }}>
                        {((systemHealth?.activeAgents || 0) / (systemHealth?.totalAgents || 93) * 100).toFixed(1)}% operational
                    </p>
                </div>

                {/* Response Time */}
                <div style={{
                    backgroundColor: '#1e293b',
                    padding: '20px',
                    borderRadius: '12px',
                    border: '1px solid #334155'
                }}>
                    <h3 style={{ fontSize: '0.875rem', color: '#94a3b8', marginBottom: '10px' }}>
                        Avg Response Time
                    </h3>
                    <div style={{ fontSize: '3rem', fontWeight: 'bold' }}>
                        {systemHealth?.avgResponseTime.toFixed(0) || 0}ms
                    </div>
                    <p style={{
                        color: systemHealth?.avgResponseTime < 100 ? '#10b981' : '#f59e0b',
                        fontSize: '0.875rem',
                        marginTop: '5px'
                    }}>
                        Target: &lt;100ms
                    </p>
                </div>

                {/* Error Rate */}
                <div style={{
                    backgroundColor: '#1e293b',
                    padding: '20px',
                    borderRadius: '12px',
                    border: '1px solid #334155'
                }}>
                    <h3 style={{ fontSize: '0.875rem', color: '#94a3b8', marginBottom: '10px' }}>
                        Error Rate
                    </h3>
                    <div style={{ fontSize: '3rem', fontWeight: 'bold' }}>
                        {systemHealth?.errorRate.toFixed(2) || 0}%
                    </div>
                    <p style={{
                        color: systemHealth?.errorRate < 1 ? '#10b981' : '#ef4444',
                        fontSize: '0.875rem',
                        marginTop: '5px'
                    }}>
                        Target: &lt;0.1%
                    </p>
                </div>
            </div>

            {/* Controls */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px'
            }}>
                <div style={{ display: 'flex', gap: '10px' }}>
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id)}
                            style={{
                                padding: '8px 16px',
                                borderRadius: '8px',
                                border: 'none',
                                backgroundColor: selectedCategory === cat.id ? '#3b82f6' : '#334155',
                                color: '#e2e8f0',
                                cursor: 'pointer',
                                fontSize: '0.875rem',
                                transition: 'all 0.2s'
                            }}
                        >
                            {cat.name} ({cat.count})
                        </button>
                    ))}
                </div>

                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <label style={{ fontSize: '0.875rem' }}>
                        Refresh:
                        <select
                            value={refreshInterval}
                            onChange={(e) => setRefreshInterval(Number(e.target.value))}
                            style={{
                                marginLeft: '5px',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                backgroundColor: '#334155',
                                color: '#e2e8f0',
                                border: '1px solid #475569'
                            }}
                        >
                            <option value={1000}>1s</option>
                            <option value={5000}>5s</option>
                            <option value={10000}>10s</option>
                            <option value={30000}>30s</option>
                        </select>
                    </label>

                    <button
                        onClick={() => setIsLive(!isLive)}
                        style={{
                            padding: '8px 16px',
                            borderRadius: '8px',
                            border: 'none',
                            backgroundColor: isLive ? '#10b981' : '#ef4444',
                            color: '#ffffff',
                            cursor: 'pointer',
                            fontSize: '0.875rem',
                            fontWeight: 'bold'
                        }}
                    >
                        {isLive ? '● LIVE' : '■ PAUSED'}
                    </button>
                </div>
            </div>

            {/* Agent Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '15px'
            }}>
                {agentMetrics
                    .filter(agent => selectedCategory === 'all' || agent.id.includes(selectedCategory))
                    .map(agent => (
                        <div
                            key={agent.id}
                            style={{
                                backgroundColor: '#1e293b',
                                padding: '15px',
                                borderRadius: '8px',
                                border: '1px solid #334155',
                                transition: 'all 0.2s',
                                cursor: 'pointer'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.borderColor = '#3b82f6';
                                e.currentTarget.style.transform = 'translateY(-2px)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.borderColor = '#334155';
                                e.currentTarget.style.transform = 'translateY(0)';
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                <h4 style={{ fontSize: '1rem', fontWeight: 'bold' }}>{agent.name}</h4>
                                <div style={{
                                    width: '10px',
                                    height: '10px',
                                    borderRadius: '50%',
                                    backgroundColor: getStatusColor(agent.status),
                                    boxShadow: `0 0 10px ${getStatusColor(agent.status)}`
                                }} />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.75rem' }}>
                                <div>
                                    <span style={{ color: '#94a3b8' }}>Response:</span>
                                    <span style={{ marginLeft: '5px', fontWeight: 'bold' }}>
                                        {agent.responseTime.toFixed(0)}ms
                                    </span>
                                </div>
                                <div>
                                    <span style={{ color: '#94a3b8' }}>Success:</span>
                                    <span style={{ marginLeft: '5px', fontWeight: 'bold', color: '#10b981' }}>
                                        {agent.successRate.toFixed(1)}%
                                    </span>
                                </div>
                                <div>
                                    <span style={{ color: '#94a3b8' }}>Processed:</span>
                                    <span style={{ marginLeft: '5px', fontWeight: 'bold' }}>
                                        {agent.totalProcessed.toLocaleString()}
                                    </span>
                                </div>
                                <div>
                                    <span style={{ color: '#94a3b8' }}>Status:</span>
                                    <span style={{ marginLeft: '5px', fontWeight: 'bold' }}>
                                        {agent.status}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
            </div>

            {/* Footer */}
            <div style={{
                marginTop: '40px',
                padding: '20px',
                borderTop: '1px solid #334155',
                textAlign: 'center',
                color: '#64748b'
            }}>
                <p>KokaviYAH'sGuard © 2024 - Protecting Healthcare with 93+ AI Agents</p>
            </div>
        </div>
    );
};

export default MonitoringDashboard;