/**
 * AgentShifts Dashboard Component
 * Displays real-time monitoring results from KokaviYAH's Guard monitoring agents
 */

import React, { useState, useEffect, useCallback } from 'react';
import { MonitoringResult, MonitoringIssue, AggregatedResults } from '../../agents/KokaviyahsGuard/agents/monitoring';
import { useMonitoring } from '../../contexts/MonitoringContext';
import './AgentShiftsDashboard.css';

interface TestResult {
    id: string;
    agentName: string;
    dashboard: string;
    testType: string;
    status: 'running' | 'completed' | 'failed';
    issuesFound: number;
    timestamp: Date;
}

interface ErrorDetail {
    id: string;
    type: string;
    location: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    suggestedFix: string;
    autoFixAvailable: boolean;
}

interface Change {
    id: string;
    description: string;
    fileAffected: string;
    beforeContent?: string;
    afterContent?: string;
    timestamp: Date;
    canRollback: boolean;
}

export const AgentShiftsDashboard: React.FC = () => {
    const {
        orchestrator,
        isRunning: contextIsRunning,
        activeAgents: contextActiveAgents,
        latestResults: contextLatestResults,
        aggregatedResults: contextAggregatedResults,
        startMonitoring: contextStartMonitoring,
        stopMonitoring: contextStopMonitoring,
        runNow: contextRunNow
    } = useMonitoring();

    const [isRunning, setIsRunning] = useState(contextIsRunning);
    const [activeMonitoring, setActiveMonitoring] = useState<Map<string, string>>(new Map());
    const [testResults, setTestResults] = useState<TestResult[]>([]);
    const [errors, setErrors] = useState<ErrorDetail[]>([]);
    const [recommendations, setRecommendations] = useState<string[]>([]);
    const [changes, setChanges] = useState<Change[]>([]);
    const [aggregatedResults, setAggregatedResults] = useState<AggregatedResults | null>(contextAggregatedResults);
    const [selectedDashboard, setSelectedDashboard] = useState<string>('all');

    useEffect(() => {
        // Update local state when context changes
        setIsRunning(contextIsRunning);
        setAggregatedResults(contextAggregatedResults);
        
        // Convert context active agents to local format
        if (contextActiveAgents.size > 0) {
            setActiveMonitoring(contextActiveAgents);
        }
        
        // Convert context latest results to local format
        if (contextLatestResults.size > 0) {
            const newTestResults: TestResult[] = [];
            const newErrors: ErrorDetail[] = [];
            
            contextLatestResults.forEach((result, agent) => {
                const testResult: TestResult = {
                    id: `${agent}-${Date.now()}`,
                    agentName: result.agent,
                    dashboard: result.dashboard,
                    testType: 'Full Scan',
                    status: result.issuesFound.length > 0 ? 'failed' : 'completed',
                    issuesFound: result.issuesFound.length,
                    timestamp: result.timestamp
                };
                newTestResults.push(testResult);
                
                const errors: ErrorDetail[] = result.issuesFound.map(issue => ({
                    id: issue.id,
                    type: issue.type,
                    location: `${issue.location.file}:${issue.location.line || 'N/A'}`,
                    severity: issue.severity,
                    description: issue.description,
                    suggestedFix: issue.suggestedFix || 'No suggestion available',
                    autoFixAvailable: issue.autoFixAvailable
                }));
                newErrors.push(...errors);
            });
            
            setTestResults(prev => [...newTestResults, ...prev].slice(0, 50));
            setErrors(prev => [...newErrors, ...prev].slice(0, 100));
        }
        
        if (contextAggregatedResults) {
            setRecommendations(contextAggregatedResults.recommendations);
        }
    }, [contextIsRunning, contextActiveAgents, contextLatestResults, contextAggregatedResults]);

    useEffect(() => {
        // Set up event listeners for real-time updates
        orchestrator.on('run-started', () => {
            setActiveMonitoring(new Map([
                ['executive', 'Running...'],
                ['rcm', 'Running...'],
                ['appeals', 'Running...'],
                ['compliance', 'Running...'],
                ['admin', 'Running...']
            ]));
        });

        orchestrator.on('agent-completed', ({ agent, result }: { agent: string; result: MonitoringResult }) => {
            setActiveMonitoring(prev => {
                const newMap = new Map(prev);
                newMap.set(agent, 'Completed');
                return newMap;
            });

            // Add test result
            const testResult: TestResult = {
                id: `${agent}-${Date.now()}`,
                agentName: result.agent,
                dashboard: result.dashboard,
                testType: 'Full Scan',
                status: result.issuesFound.length > 0 ? 'failed' : 'completed',
                issuesFound: result.issuesFound.length,
                timestamp: result.timestamp
            };
            setTestResults(prev => [testResult, ...prev].slice(0, 50)); // Keep last 50 results

            // Add errors
            const newErrors: ErrorDetail[] = result.issuesFound.map(issue => ({
                id: issue.id,
                type: issue.type,
                location: `${issue.location.file}:${issue.location.line || 'N/A'}`,
                severity: issue.severity,
                description: issue.description,
                suggestedFix: issue.suggestedFix || 'No suggestion available',
                autoFixAvailable: issue.autoFixAvailable
            }));
            setErrors(prev => [...newErrors, ...prev].slice(0, 100)); // Keep last 100 errors
        });

        orchestrator.on('run-completed', ({ results }: { results: AggregatedResults }) => {
            setAggregatedResults(results);
            setRecommendations(results.recommendations);
            setActiveMonitoring(new Map());
        });

        orchestrator.on('error', (error: Error) => {
            console.error('Orchestrator error:', error);
        });

        // No cleanup needed as we're using the global orchestrator
    }, [orchestrator]);

    const handleStartMonitoring = useCallback(async () => {
        try {
            await contextStartMonitoring();
            console.log('[AgentShifts] Started monitoring');
        } catch (error) {
            console.error('[AgentShifts] Failed to start monitoring:', error);
        }
    }, [contextStartMonitoring]);

    const handleStopMonitoring = useCallback(async () => {
        try {
            await contextStopMonitoring();
            console.log('[AgentShifts] Stopped monitoring');
        } catch (error) {
            console.error('[AgentShifts] Failed to stop monitoring:', error);
        }
    }, [contextStopMonitoring]);

    const handleRunNow = useCallback(async () => {
        try {
            console.log('[AgentShifts] Running all agents now...');
            await contextRunNow();
        } catch (error) {
            console.error('[AgentShifts] Failed to run agents:', error);
        }
    }, [contextRunNow]);

    const handleAutoFix = useCallback(async (errorId: string) => {
        // In a real implementation, this would trigger the auto-fix
        const change: Change = {
            id: `change-${Date.now()}`,
            description: `Auto-fixed issue: ${errorId}`,
            fileAffected: 'src/components/example.tsx',
            beforeContent: 'console.log("debug");',
            afterContent: '// console.log("debug"); // Removed by monitoring agent',
            timestamp: new Date(),
            canRollback: true
        };
        setChanges(prev => [change, ...prev]);
        
        // Remove the fixed error
        setErrors(prev => prev.filter(e => e.id !== errorId));
    }, []);

    const handleRollback = useCallback((changeId: string) => {
        // In a real implementation, this would rollback the change
        setChanges(prev => prev.filter(c => c.id !== changeId));
    }, []);

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'critical': return '#e74c3c';
            case 'high': return '#e67e22';
            case 'medium': return '#f39c12';
            case 'low': return '#3498db';
            default: return '#95a5a6';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'running': return '🔄';
            case 'completed': return '✅';
            case 'failed': return '❌';
            default: return '❓';
        }
    };

    const filteredErrors = selectedDashboard === 'all' 
        ? errors 
        : errors.filter(e => {
            const result = testResults.find(r => r.id.includes(e.id.split('-')[0]));
            return result?.dashboard.toLowerCase() === selectedDashboard;
        });

    return (
        <div className="agent-shifts-dashboard">
            <div className="dashboard-header">
                <h1>🔍 KokaviYAH's Guard - Agent Shifts Monitor</h1>
                <p className="dashboard-subtitle">Real-time monitoring of dashboard quality and issues</p>
                <div className="header-actions">
                    <button 
                        className={`btn ${isRunning ? 'btn-danger' : 'btn-primary'}`}
                        onClick={isRunning ? handleStopMonitoring : handleStartMonitoring}
                    >
                        {isRunning ? 'Stop Monitoring' : 'Start Monitoring'}
                    </button>
                    <button 
                        className="btn btn-secondary"
                        onClick={handleRunNow}
                        disabled={activeMonitoring.size > 0}
                    >
                        Run Now
                    </button>
                </div>
            </div>

            {/* Active Monitoring Section */}
            <section className="monitoring-section">
                <h2>Active Monitoring</h2>
                <div className="active-agents">
                    {Array.from(activeMonitoring.entries()).map(([agent, status]) => (
                        <div key={agent} className="agent-status-card">
                            <h3>{agent.charAt(0).toUpperCase() + agent.slice(1)} Agent</h3>
                            <p className="status">{status}</p>
                            {status === 'Running...' && <div className="spinner" />}
                        </div>
                    ))}
                    {activeMonitoring.size === 0 && (
                        <p className="no-activity">No active monitoring. Click "Run Now" to start.</p>
                    )}
                </div>
            </section>

            {/* Test Results Table */}
            <section className="results-section">
                <h2>Test Results</h2>
                <div className="table-container">
                    <table className="results-table">
                        <thead>
                            <tr>
                                <th>Agent Name</th>
                                <th>Dashboard</th>
                                <th>Test Type</th>
                                <th>Status</th>
                                <th>Issues Found</th>
                                <th>Timestamp</th>
                            </tr>
                        </thead>
                        <tbody>
                            {testResults.map(result => (
                                <tr key={result.id}>
                                    <td>{result.agentName}</td>
                                    <td>{result.dashboard}</td>
                                    <td>{result.testType}</td>
                                    <td>
                                        <span className={`status-badge status-${result.status}`}>
                                            {getStatusIcon(result.status)} {result.status}
                                        </span>
                                    </td>
                                    <td className={result.issuesFound > 0 ? 'issues-found' : ''}>
                                        {result.issuesFound}
                                    </td>
                                    <td>{result.timestamp.toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {testResults.length === 0 && (
                        <p className="no-data">No test results yet. Run monitoring to see results.</p>
                    )}
                </div>
            </section>

            {/* Errors Found Section */}
            <section className="errors-section">
                <div className="section-header">
                    <h2>Errors Found</h2>
                    <select 
                        value={selectedDashboard} 
                        onChange={(e) => setSelectedDashboard(e.target.value)}
                        className="dashboard-filter"
                    >
                        <option value="all">All Dashboards</option>
                        <option value="executive">Executive</option>
                        <option value="rcm">RCM</option>
                        <option value="appeals">Appeals</option>
                        <option value="compliance">Compliance</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>
                <div className="errors-grid">
                    {filteredErrors.map(error => (
                        <div key={error.id} className="error-card">
                            <div className="error-header">
                                <span 
                                    className="severity-badge"
                                    style={{ backgroundColor: getSeverityColor(error.severity) }}
                                >
                                    {error.severity.toUpperCase()}
                                </span>
                                <span className="error-type">{error.type}</span>
                            </div>
                            <p className="error-location">{error.location}</p>
                            <p className="error-description">{error.description}</p>
                            <div className="error-fix">
                                <p className="suggested-fix">💡 {error.suggestedFix}</p>
                                {error.autoFixAvailable && (
                                    <button 
                                        className="btn btn-small btn-fix"
                                        onClick={() => handleAutoFix(error.id)}
                                    >
                                        Auto-Fix
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
                {filteredErrors.length === 0 && (
                    <p className="no-data">No errors found. Great job! 🎉</p>
                )}
            </section>

            {/* Recommendations Section */}
            <section className="recommendations-section">
                <h2>KVG Recommendations</h2>
                <div className="recommendations-list">
                    {recommendations.map((rec, index) => (
                        <div key={index} className="recommendation-card">
                            <span className="rec-icon">💡</span>
                            <p>{rec}</p>
                        </div>
                    ))}
                </div>
                {recommendations.length === 0 && (
                    <p className="no-data">No recommendations available yet.</p>
                )}
            </section>

            {/* Changes Made Section */}
            <section className="changes-section">
                <h2>Changes Made</h2>
                <div className="changes-list">
                    {changes.map(change => (
                        <div key={change.id} className="change-card">
                            <div className="change-header">
                                <h4>{change.description}</h4>
                                <span className="change-time">
                                    {change.timestamp.toLocaleString()}
                                </span>
                            </div>
                            <p className="file-affected">📁 {change.fileAffected}</p>
                            {change.beforeContent && change.afterContent && (
                                <div className="change-diff">
                                    <div className="diff-before">
                                        <h5>Before:</h5>
                                        <code>{change.beforeContent}</code>
                                    </div>
                                    <div className="diff-after">
                                        <h5>After:</h5>
                                        <code>{change.afterContent}</code>
                                    </div>
                                </div>
                            )}
                            {change.canRollback && (
                                <button 
                                    className="btn btn-small btn-rollback"
                                    onClick={() => handleRollback(change.id)}
                                >
                                    Rollback
                                </button>
                            )}
                        </div>
                    ))}
                </div>
                {changes.length === 0 && (
                    <p className="no-data">No changes have been made yet.</p>
                )}
            </section>

            {/* Summary Statistics */}
            {aggregatedResults && (
                <section className="summary-section">
                    <h2>Summary Statistics</h2>
                    <div className="stats-grid">
                        <div className="stat-card">
                            <h3>Total Issues</h3>
                            <p className="stat-value">{aggregatedResults.totalIssuesFound}</p>
                        </div>
                        <div className="stat-card">
                            <h3>Auto-Fixes Applied</h3>
                            <p className="stat-value">{aggregatedResults.autoFixesApplied}</p>
                        </div>
                        <div className="stat-card">
                            <h3>Critical Issues</h3>
                            <p className="stat-value">
                                {aggregatedResults.issuesBySeverity.get('critical') || 0}
                            </p>
                        </div>
                        <div className="stat-card">
                            <h3>Last Run</h3>
                            <p className="stat-value">
                                {aggregatedResults.timestamp.toLocaleString()}
                            </p>
                        </div>
                    </div>
                    
                    {/* Detailed Breakdown */}
                    <div className="breakdown-section">
                        <h3>Issues by Dashboard</h3>
                        <div className="breakdown-grid">
                            {Array.from(aggregatedResults.issuesByDashboard.entries()).map(([dashboard, count]) => (
                                <div key={dashboard} className="breakdown-item">
                                    <span className="dashboard-name">{dashboard}</span>
                                    <span className="issue-count">{count} issues</span>
                                </div>
                            ))}
                        </div>
                        
                        <h3>Issues by Type</h3>
                        <div className="breakdown-grid">
                            {Array.from(aggregatedResults.issuesByType.entries()).map(([type, count]) => (
                                <div key={type} className="breakdown-item">
                                    <span className="type-name">{type.replace(/_/g, ' ')}</span>
                                    <span className="issue-count">{count} issues</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </div>
    );
};