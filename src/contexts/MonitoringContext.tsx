import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { MonitoringOrchestrator, MonitoringResult, AggregatedResults } from '../agents/KokaviyahsGuard/agents/monitoring';
import { MonitoringOrchestratorSingleton } from '../agents/KokaviyahsGuard/agents/monitoring/MonitoringOrchestratorSingleton';

interface MonitoringContextType {
    orchestrator: MonitoringOrchestrator;
    isRunning: boolean;
    activeAgents: Map<string, string>;
    latestResults: Map<string, MonitoringResult>;
    aggregatedResults: AggregatedResults | null;
    startMonitoring: () => Promise<void>;
    stopMonitoring: () => Promise<void>;
    runNow: () => Promise<void>;
}

const MonitoringContext = createContext<MonitoringContextType | undefined>(undefined);

export const useMonitoring = () => {
    const context = useContext(MonitoringContext);
    if (!context) {
        throw new Error('useMonitoring must be used within MonitoringProvider');
    }
    return context;
};

interface MonitoringProviderProps {
    children: ReactNode;
}

export const MonitoringProvider: React.FC<MonitoringProviderProps> = ({ children }) => {
    const [orchestrator] = useState(() => {
        console.log('[MonitoringProvider] Getting orchestrator instance');
        return MonitoringOrchestratorSingleton.getInstance({
            runInterval: 300000, // 5 minutes
            enableAutoFix: false,
            enableRealTimeUpdates: true,
            maxConcurrentAgents: 3
        });
    });

    const [isRunning, setIsRunning] = useState(false);
    const [activeAgents, setActiveAgents] = useState<Map<string, string>>(new Map());
    const [latestResults, setLatestResults] = useState<Map<string, MonitoringResult>>(new Map());
    const [aggregatedResults, setAggregatedResults] = useState<AggregatedResults | null>(null);

    useEffect(() => {
        console.log('[MonitoringContext] Initializing global monitoring orchestrator...');
        
        // Initialize orchestrator
        orchestrator.initialize().then(() => {
            console.log('[MonitoringContext] ✅ Orchestrator initialized');
            
            // Auto-start monitoring
            orchestrator.start().then(() => {
                console.log('[MonitoringContext] ✅ Monitoring started automatically');
                setIsRunning(true);
            }).catch(error => {
                console.error('[MonitoringContext] ❌ Failed to auto-start monitoring:', error);
                console.error('[MonitoringContext] Error details:', {
                    message: error?.message || 'Unknown error',
                    stack: error?.stack,
                    name: error?.name,
                    fullError: error
                });
            });
        }).catch(error => {
            console.error('[MonitoringContext] ❌ Failed to initialize orchestrator:', error);
            console.error('[MonitoringContext] Init error details:', {
                message: error?.message || 'Unknown error',
                stack: error?.stack,
                name: error?.name,
                fullError: error
            });
        });

        // Set up event listeners
        orchestrator.on('run-started', () => {
            console.log('[MonitoringContext] 🔄 Monitoring run started');
            setActiveAgents(new Map([
                ['executive', 'Running...'],
                ['rcm', 'Running...'],
                ['appeals', 'Running...'],
                ['compliance', 'Running...'],
                ['admin', 'Running...']
            ]));
        });

        orchestrator.on('agent-completed', ({ agent, result }: { agent: string; result: MonitoringResult }) => {
            console.log(`[MonitoringContext] ✅ Agent completed: ${agent}, Issues found: ${result.issuesFound.length}`);
            
            setActiveAgents(prev => {
                const newMap = new Map(prev);
                newMap.set(agent, 'Completed');
                return newMap;
            });

            setLatestResults(prev => {
                const newMap = new Map(prev);
                newMap.set(agent, result);
                return newMap;
            });
        });

        orchestrator.on('run-completed', ({ results }: { results: AggregatedResults }) => {
            console.log('[MonitoringContext] ✅ Full monitoring run completed');
            console.log(`[MonitoringContext] Total issues found: ${results.totalIssuesFound}`);
            console.log(`[MonitoringContext] Recommendations: ${results.recommendations.length}`);
            
            setAggregatedResults(results);
            setActiveAgents(new Map());
        });

        orchestrator.on('error', (error: Error) => {
            console.error('[MonitoringContext] ❌ Orchestrator error:', error);
        });

        // Cleanup
        return () => {
            orchestrator.shutdown().catch(console.error);
        };
    }, [orchestrator]);

    const startMonitoring = async () => {
        try {
            await orchestrator.start();
            setIsRunning(true);
            console.log('[MonitoringContext] ✅ Monitoring started');
        } catch (error) {
            console.error('[MonitoringContext] Failed to start monitoring:', error);
            throw error;
        }
    };

    const stopMonitoring = async () => {
        try {
            await orchestrator.stop();
            setIsRunning(false);
            setActiveAgents(new Map());
            console.log('[MonitoringContext] ⏹️ Monitoring stopped');
        } catch (error) {
            console.error('[MonitoringContext] Failed to stop monitoring:', error);
            throw error;
        }
    };

    const runNow = async () => {
        try {
            console.log('[MonitoringContext] 🚀 Running all agents now...');
            await orchestrator.runAllAgents();
        } catch (error) {
            console.error('[MonitoringContext] Failed to run agents:', error);
            throw error;
        }
    };

    return (
        <MonitoringContext.Provider value={{
            orchestrator,
            isRunning,
            activeAgents,
            latestResults,
            aggregatedResults,
            startMonitoring,
            stopMonitoring,
            runNow
        }}>
            {children}
        </MonitoringContext.Provider>
    );
};