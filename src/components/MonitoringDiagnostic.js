import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { useMonitoring } from '../contexts/MonitoringContext';
export const MonitoringDiagnostic = () => {
    const [error, setError] = useState(null);
    const [status, setStatus] = useState('Checking...');
    const [contextData, setContextData] = useState(null);
    const [runError, setRunError] = useState(null);
    // Call the hook at the top level - this is the correct way
    let monitoring;
    try {
        monitoring = useMonitoring();
    }
    catch (err) {
        // If we're outside the provider, we'll catch the error
        setError(err instanceof Error ? err.message : 'Unknown error');
        setStatus('Failed to load context');
    }
    useEffect(() => {
        try {
            if (monitoring) {
                setStatus('Context loaded successfully');
                setContextData({
                    isRunning: monitoring.isRunning,
                    activeAgents: monitoring.activeAgents.size,
                    latestResults: monitoring.latestResults.size,
                    hasOrchestrator: !!monitoring.orchestrator
                });
                console.log('[MonitoringDiagnostic] Monitoring context loaded:', {
                    isRunning: monitoring.isRunning,
                    activeAgents: monitoring.activeAgents.size,
                    latestResults: monitoring.latestResults.size,
                    hasOrchestrator: !!monitoring.orchestrator
                });
            }
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error');
            setStatus('Failed to load context');
            console.error('[MonitoringDiagnostic] Error:', err);
        }
    }, [monitoring]);
    const handleRunNow = async () => {
        if (!monitoring)
            return;
        setRunError(null);
        try {
            console.log('[MonitoringDiagnostic] Manually triggering monitoring run...');
            await monitoring.runNow();
            console.log('[MonitoringDiagnostic] Manual run completed successfully');
        }
        catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Unknown error';
            console.error('[MonitoringDiagnostic] Manual run failed:', err);
            setRunError(errorMessage);
        }
    };
    return (_jsxs("div", { style: {
            position: 'fixed',
            bottom: 20,
            left: 20,
            background: error ? '#ffebee' : '#e8f5e9',
            color: error ? '#c62828' : '#2e7d32',
            padding: '10px 20px',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            zIndex: 9999,
            fontFamily: 'monospace',
            fontSize: '12px'
        }, children: [_jsx("div", { children: _jsx("strong", { children: "Monitoring Diagnostic" }) }), _jsxs("div", { children: ["Status: ", status] }), error && _jsxs("div", { children: ["Error: ", error] }), contextData && (_jsxs(_Fragment, { children: [_jsxs("div", { children: ["Running: ", contextData.isRunning ? 'Yes' : 'No'] }), _jsxs("div", { children: ["Active Agents: ", contextData.activeAgents] }), _jsxs("div", { children: ["Results: ", contextData.latestResults] }), _jsxs("div", { children: ["Has Orchestrator: ", contextData.hasOrchestrator ? 'Yes' : 'No'] })] })), monitoring && (_jsx("button", { onClick: handleRunNow, style: {
                    marginTop: '10px',
                    padding: '5px 10px',
                    background: '#4CAF50',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px'
                }, children: "Run Monitoring Now" })), runError && (_jsxs("div", { style: { color: '#f44336', marginTop: '5px', fontSize: '11px' }, children: ["Run Error: ", runError] }))] }));
};
