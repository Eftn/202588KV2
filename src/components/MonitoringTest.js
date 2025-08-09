import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { MonitoringOrchestratorSingleton } from '../agents/KokaviyahsGuard/agents/monitoring/MonitoringOrchestratorSingleton';
export const MonitoringTest = () => {
    const [status, setStatus] = useState('Initializing...');
    const [agentCount, setAgentCount] = useState(0);
    const [logs, setLogs] = useState([]);
    const addLog = (message) => {
        const timestamp = new Date().toISOString();
        setLogs(prev => [...prev, `[${timestamp}] ${message}`]);
        console.log(`[MonitoringTest] ${message}`);
    };
    useEffect(() => {
        addLog('MonitoringTest component mounted');
        try {
            // Get the singleton instance
            const orchestrator = MonitoringOrchestratorSingleton.getInstance();
            addLog('Got orchestrator instance');
            // Initialize it
            orchestrator.initialize().then(() => {
                addLog('Orchestrator initialized successfully');
                setStatus('Initialized');
                // Check agents
                const agentsMap = orchestrator.agents;
                const count = agentsMap?.size || 0;
                setAgentCount(count);
                addLog(`Agent count: ${count}`);
                // Try to run agents
                orchestrator.runAllAgents().then(results => {
                    addLog('Agents run completed');
                    // Log detailed results
                    if (results) {
                        addLog(`Total issues found: ${results.totalIssuesFound}`);
                        addLog(`Dashboards checked: ${results.issuesByDashboard.size}`);
                        // Log issues by dashboard
                        results.issuesByDashboard.forEach((count, dashboard) => {
                            addLog(`  ${dashboard}: ${count} issues`);
                        });
                        // Log issues by severity
                        addLog('Issues by severity:');
                        results.issuesBySeverity.forEach((count, severity) => {
                            addLog(`  ${severity}: ${count} issues`);
                        });
                        // Log recommendations
                        if (results.recommendations.length > 0) {
                            addLog('Recommendations:');
                            results.recommendations.forEach(rec => {
                                addLog(`  - ${rec}`);
                            });
                        }
                        // Log some actual issues
                        if (results.allIssues.length > 0) {
                            addLog(`First 3 issues found:`);
                            results.allIssues.slice(0, 3).forEach(issue => {
                                addLog(`  - [${issue.severity}] ${issue.type} in ${issue.dashboard}`);
                                addLog(`    ${issue.description}`);
                                addLog(`    Location: ${issue.location.file}:${issue.location.line || 'N/A'}`);
                            });
                        }
                    }
                    else {
                        addLog('No results returned from agents');
                    }
                    setStatus('Run completed');
                }).catch(error => {
                    addLog(`Error running agents: ${error.message}`);
                    setStatus('Run failed');
                });
            }).catch(error => {
                addLog(`Error initializing: ${error.message}`);
                setStatus('Initialization failed');
            });
        }
        catch (error) {
            addLog(`Error in component: ${error.message}`);
            setStatus('Error');
        }
    }, []);
    return (_jsxs("div", { style: {
            position: 'fixed',
            bottom: 20,
            left: 20,
            background: 'white',
            border: '2px solid #333',
            padding: '10px',
            borderRadius: '5px',
            maxWidth: '400px',
            maxHeight: '300px',
            overflow: 'auto',
            zIndex: 9999
        }, children: [_jsx("h3", { children: "Monitoring Test" }), _jsxs("p", { children: ["Status: ", _jsx("strong", { children: status })] }), _jsxs("p", { children: ["Agent Count: ", _jsx("strong", { children: agentCount })] }), _jsxs("div", { style: { marginTop: '10px' }, children: [_jsx("h4", { children: "Logs:" }), _jsx("div", { style: { fontSize: '12px', fontFamily: 'monospace' }, children: logs.map((log, index) => (_jsx("div", { children: log }, index))) })] }), _jsx("button", { onClick: () => {
                    addLog('Manual run triggered');
                    const orchestrator = MonitoringOrchestratorSingleton.getInstance();
                    orchestrator.runAllAgents().then(results => {
                        addLog('Manual run completed');
                        if (results) {
                            addLog(`Total issues found: ${results.totalIssuesFound}`);
                            // Log issues by dashboard
                            results.issuesByDashboard.forEach((count, dashboard) => {
                                addLog(`  ${dashboard}: ${count} issues`);
                            });
                            // Log first few issues
                            if (results.allIssues.length > 0) {
                                addLog(`Sample issues:`);
                                results.allIssues.slice(0, 2).forEach(issue => {
                                    addLog(`  - [${issue.severity}] ${issue.description}`);
                                });
                            }
                        }
                    }).catch(error => {
                        addLog(`Manual run error: ${error.message}`);
                    });
                }, style: { marginTop: '10px' }, children: "Run Agents Now" })] }));
};
