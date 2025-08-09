import React, { useEffect, useState } from 'react';
import { MonitoringOrchestratorSingleton } from '../agents/KokaviyahsGuard/agents/monitoring/MonitoringOrchestratorSingleton';

export const MonitoringTest: React.FC = () => {
    const [status, setStatus] = useState<string>('Initializing...');
    const [agentCount, setAgentCount] = useState<number>(0);
    const [logs, setLogs] = useState<string[]>([]);

    const addLog = (message: string) => {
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
                const agentsMap = (orchestrator as any).agents;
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
                    } else {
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
        } catch (error: any) {
            addLog(`Error in component: ${error.message}`);
            setStatus('Error');
        }
    }, []);

    return (
        <div style={{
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
        }}>
            <h3>Monitoring Test</h3>
            <p>Status: <strong>{status}</strong></p>
            <p>Agent Count: <strong>{agentCount}</strong></p>
            <div style={{ marginTop: '10px' }}>
                <h4>Logs:</h4>
                <div style={{ fontSize: '12px', fontFamily: 'monospace' }}>
                    {logs.map((log, index) => (
                        <div key={index}>{log}</div>
                    ))}
                </div>
            </div>
            <button 
                onClick={() => {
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
                }}
                style={{ marginTop: '10px' }}
            >
                Run Agents Now
            </button>
        </div>
    );
};