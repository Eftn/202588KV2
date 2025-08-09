import React, { useEffect, useState } from 'react';
import { useMonitoring } from '../contexts/MonitoringContext';

export const MonitoringDiagnostic: React.FC = () => {
    const [error, setError] = useState<string | null>(null);
    const [status, setStatus] = useState<string>('Checking...');
    const [contextData, setContextData] = useState<any>(null);
    const [runError, setRunError] = useState<string | null>(null);
    
    // Call the hook at the top level - this is the correct way
    let monitoring;
    try {
        monitoring = useMonitoring();
    } catch (err) {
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
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error');
            setStatus('Failed to load context');
            console.error('[MonitoringDiagnostic] Error:', err);
        }
    }, [monitoring]);
    
    const handleRunNow = async () => {
        if (!monitoring) return;
        
        setRunError(null);
        try {
            console.log('[MonitoringDiagnostic] Manually triggering monitoring run...');
            await monitoring.runNow();
            console.log('[MonitoringDiagnostic] Manual run completed successfully');
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Unknown error';
            console.error('[MonitoringDiagnostic] Manual run failed:', err);
            setRunError(errorMessage);
        }
    };
    
    return (
        <div style={{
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
        }}>
            <div><strong>Monitoring Diagnostic</strong></div>
            <div>Status: {status}</div>
            {error && <div>Error: {error}</div>}
            {contextData && (
                <>
                    <div>Running: {contextData.isRunning ? 'Yes' : 'No'}</div>
                    <div>Active Agents: {contextData.activeAgents}</div>
                    <div>Results: {contextData.latestResults}</div>
                    <div>Has Orchestrator: {contextData.hasOrchestrator ? 'Yes' : 'No'}</div>
                </>
            )}
            {monitoring && (
                <button
                    onClick={handleRunNow}
                    style={{
                        marginTop: '10px',
                        padding: '5px 10px',
                        background: '#4CAF50',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                    }}
                >
                    Run Monitoring Now
                </button>
            )}
            {runError && (
                <div style={{ color: '#f44336', marginTop: '5px', fontSize: '11px' }}>
                    Run Error: {runError}
                </div>
            )}
        </div>
    );
};