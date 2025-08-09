import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * AgentShifts Dashboard Component
 * Displays real-time monitoring results from KokaviYAH's Guard monitoring agents
 */
import { useState, useEffect, useCallback } from 'react';
import { useMonitoring } from '../../contexts/MonitoringContext';
import './AgentShiftsDashboard.css';
export const AgentShiftsDashboard = () => {
    const { orchestrator, isRunning: contextIsRunning, activeAgents: contextActiveAgents, latestResults: contextLatestResults, aggregatedResults: contextAggregatedResults, startMonitoring: contextStartMonitoring, stopMonitoring: contextStopMonitoring, runNow: contextRunNow } = useMonitoring();
    const [isRunning, setIsRunning] = useState(contextIsRunning);
    const [activeMonitoring, setActiveMonitoring] = useState(new Map());
    const [testResults, setTestResults] = useState([]);
    const [errors, setErrors] = useState([]);
    const [recommendations, setRecommendations] = useState([]);
    const [changes, setChanges] = useState([]);
    const [aggregatedResults, setAggregatedResults] = useState(contextAggregatedResults);
    const [selectedDashboard, setSelectedDashboard] = useState('all');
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
            const newTestResults = [];
            const newErrors = [];
            contextLatestResults.forEach((result, agent) => {
                const testResult = {
                    id: `${agent}-${Date.now()}`,
                    agentName: result.agent,
                    dashboard: result.dashboard,
                    testType: 'Full Scan',
                    status: result.issuesFound.length > 0 ? 'failed' : 'completed',
                    issuesFound: result.issuesFound.length,
                    timestamp: result.timestamp
                };
                newTestResults.push(testResult);
                const errors = result.issuesFound.map(issue => ({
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
        orchestrator.on('agent-completed', ({ agent, result }) => {
            setActiveMonitoring(prev => {
                const newMap = new Map(prev);
                newMap.set(agent, 'Completed');
                return newMap;
            });
            // Add test result
            const testResult = {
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
            const newErrors = result.issuesFound.map(issue => ({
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
        orchestrator.on('run-completed', ({ results }) => {
            setAggregatedResults(results);
            setRecommendations(results.recommendations);
            setActiveMonitoring(new Map());
        });
        orchestrator.on('error', (error) => {
            console.error('Orchestrator error:', error);
        });
        // No cleanup needed as we're using the global orchestrator
    }, [orchestrator]);
    const handleStartMonitoring = useCallback(async () => {
        try {
            await contextStartMonitoring();
            console.log('[AgentShifts] Started monitoring');
        }
        catch (error) {
            console.error('[AgentShifts] Failed to start monitoring:', error);
        }
    }, [contextStartMonitoring]);
    const handleStopMonitoring = useCallback(async () => {
        try {
            await contextStopMonitoring();
            console.log('[AgentShifts] Stopped monitoring');
        }
        catch (error) {
            console.error('[AgentShifts] Failed to stop monitoring:', error);
        }
    }, [contextStopMonitoring]);
    const handleRunNow = useCallback(async () => {
        try {
            console.log('[AgentShifts] Running all agents now...');
            await contextRunNow();
        }
        catch (error) {
            console.error('[AgentShifts] Failed to run agents:', error);
        }
    }, [contextRunNow]);
    const handleAutoFix = useCallback(async (errorId) => {
        // In a real implementation, this would trigger the auto-fix
        const change = {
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
    const handleRollback = useCallback((changeId) => {
        // In a real implementation, this would rollback the change
        setChanges(prev => prev.filter(c => c.id !== changeId));
    }, []);
    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'critical': return '#e74c3c';
            case 'high': return '#e67e22';
            case 'medium': return '#f39c12';
            case 'low': return '#3498db';
            default: return '#95a5a6';
        }
    };
    const getStatusIcon = (status) => {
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
    return (_jsxs("div", { className: "agent-shifts-dashboard", children: [_jsxs("div", { className: "dashboard-header", children: [_jsx("h1", { children: "\uD83D\uDD0D KokaviYAH's Guard - Agent Shifts Monitor" }), _jsx("p", { className: "dashboard-subtitle", children: "Real-time monitoring of dashboard quality and issues" }), _jsxs("div", { className: "header-actions", children: [_jsx("button", { className: `btn ${isRunning ? 'btn-danger' : 'btn-primary'}`, onClick: isRunning ? handleStopMonitoring : handleStartMonitoring, children: isRunning ? 'Stop Monitoring' : 'Start Monitoring' }), _jsx("button", { className: "btn btn-secondary", onClick: handleRunNow, disabled: activeMonitoring.size > 0, children: "Run Now" })] })] }), _jsxs("section", { className: "monitoring-section", children: [_jsx("h2", { children: "Active Monitoring" }), _jsxs("div", { className: "active-agents", children: [Array.from(activeMonitoring.entries()).map(([agent, status]) => (_jsxs("div", { className: "agent-status-card", children: [_jsxs("h3", { children: [agent.charAt(0).toUpperCase() + agent.slice(1), " Agent"] }), _jsx("p", { className: "status", children: status }), status === 'Running...' && _jsx("div", { className: "spinner" })] }, agent))), activeMonitoring.size === 0 && (_jsx("p", { className: "no-activity", children: "No active monitoring. Click \"Run Now\" to start." }))] })] }), _jsxs("section", { className: "results-section", children: [_jsx("h2", { children: "Test Results" }), _jsxs("div", { className: "table-container", children: [_jsxs("table", { className: "results-table", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Agent Name" }), _jsx("th", { children: "Dashboard" }), _jsx("th", { children: "Test Type" }), _jsx("th", { children: "Status" }), _jsx("th", { children: "Issues Found" }), _jsx("th", { children: "Timestamp" })] }) }), _jsx("tbody", { children: testResults.map(result => (_jsxs("tr", { children: [_jsx("td", { children: result.agentName }), _jsx("td", { children: result.dashboard }), _jsx("td", { children: result.testType }), _jsx("td", { children: _jsxs("span", { className: `status-badge status-${result.status}`, children: [getStatusIcon(result.status), " ", result.status] }) }), _jsx("td", { className: result.issuesFound > 0 ? 'issues-found' : '', children: result.issuesFound }), _jsx("td", { children: result.timestamp.toLocaleString() })] }, result.id))) })] }), testResults.length === 0 && (_jsx("p", { className: "no-data", children: "No test results yet. Run monitoring to see results." }))] })] }), _jsxs("section", { className: "errors-section", children: [_jsxs("div", { className: "section-header", children: [_jsx("h2", { children: "Errors Found" }), _jsxs("select", { value: selectedDashboard, onChange: (e) => setSelectedDashboard(e.target.value), className: "dashboard-filter", children: [_jsx("option", { value: "all", children: "All Dashboards" }), _jsx("option", { value: "executive", children: "Executive" }), _jsx("option", { value: "rcm", children: "RCM" }), _jsx("option", { value: "appeals", children: "Appeals" }), _jsx("option", { value: "compliance", children: "Compliance" }), _jsx("option", { value: "admin", children: "Admin" })] })] }), _jsx("div", { className: "errors-grid", children: filteredErrors.map(error => (_jsxs("div", { className: "error-card", children: [_jsxs("div", { className: "error-header", children: [_jsx("span", { className: "severity-badge", style: { backgroundColor: getSeverityColor(error.severity) }, children: error.severity.toUpperCase() }), _jsx("span", { className: "error-type", children: error.type })] }), _jsx("p", { className: "error-location", children: error.location }), _jsx("p", { className: "error-description", children: error.description }), _jsxs("div", { className: "error-fix", children: [_jsxs("p", { className: "suggested-fix", children: ["\uD83D\uDCA1 ", error.suggestedFix] }), error.autoFixAvailable && (_jsx("button", { className: "btn btn-small btn-fix", onClick: () => handleAutoFix(error.id), children: "Auto-Fix" }))] })] }, error.id))) }), filteredErrors.length === 0 && (_jsx("p", { className: "no-data", children: "No errors found. Great job! \uD83C\uDF89" }))] }), _jsxs("section", { className: "recommendations-section", children: [_jsx("h2", { children: "KVG Recommendations" }), _jsx("div", { className: "recommendations-list", children: recommendations.map((rec, index) => (_jsxs("div", { className: "recommendation-card", children: [_jsx("span", { className: "rec-icon", children: "\uD83D\uDCA1" }), _jsx("p", { children: rec })] }, index))) }), recommendations.length === 0 && (_jsx("p", { className: "no-data", children: "No recommendations available yet." }))] }), _jsxs("section", { className: "changes-section", children: [_jsx("h2", { children: "Changes Made" }), _jsx("div", { className: "changes-list", children: changes.map(change => (_jsxs("div", { className: "change-card", children: [_jsxs("div", { className: "change-header", children: [_jsx("h4", { children: change.description }), _jsx("span", { className: "change-time", children: change.timestamp.toLocaleString() })] }), _jsxs("p", { className: "file-affected", children: ["\uD83D\uDCC1 ", change.fileAffected] }), change.beforeContent && change.afterContent && (_jsxs("div", { className: "change-diff", children: [_jsxs("div", { className: "diff-before", children: [_jsx("h5", { children: "Before:" }), _jsx("code", { children: change.beforeContent })] }), _jsxs("div", { className: "diff-after", children: [_jsx("h5", { children: "After:" }), _jsx("code", { children: change.afterContent })] })] })), change.canRollback && (_jsx("button", { className: "btn btn-small btn-rollback", onClick: () => handleRollback(change.id), children: "Rollback" }))] }, change.id))) }), changes.length === 0 && (_jsx("p", { className: "no-data", children: "No changes have been made yet." }))] }), aggregatedResults && (_jsxs("section", { className: "summary-section", children: [_jsx("h2", { children: "Summary Statistics" }), _jsxs("div", { className: "stats-grid", children: [_jsxs("div", { className: "stat-card", children: [_jsx("h3", { children: "Total Issues" }), _jsx("p", { className: "stat-value", children: aggregatedResults.totalIssuesFound })] }), _jsxs("div", { className: "stat-card", children: [_jsx("h3", { children: "Auto-Fixes Applied" }), _jsx("p", { className: "stat-value", children: aggregatedResults.autoFixesApplied })] }), _jsxs("div", { className: "stat-card", children: [_jsx("h3", { children: "Critical Issues" }), _jsx("p", { className: "stat-value", children: aggregatedResults.issuesBySeverity.get('critical') || 0 })] }), _jsxs("div", { className: "stat-card", children: [_jsx("h3", { children: "Last Run" }), _jsx("p", { className: "stat-value", children: aggregatedResults.timestamp.toLocaleString() })] })] }), _jsxs("div", { className: "breakdown-section", children: [_jsx("h3", { children: "Issues by Dashboard" }), _jsx("div", { className: "breakdown-grid", children: Array.from(aggregatedResults.issuesByDashboard.entries()).map(([dashboard, count]) => (_jsxs("div", { className: "breakdown-item", children: [_jsx("span", { className: "dashboard-name", children: dashboard }), _jsxs("span", { className: "issue-count", children: [count, " issues"] })] }, dashboard))) }), _jsx("h3", { children: "Issues by Type" }), _jsx("div", { className: "breakdown-grid", children: Array.from(aggregatedResults.issuesByType.entries()).map(([type, count]) => (_jsxs("div", { className: "breakdown-item", children: [_jsx("span", { className: "type-name", children: type.replace(/_/g, ' ') }), _jsxs("span", { className: "issue-count", children: [count, " issues"] })] }, type))) })] })] }))] }));
};
