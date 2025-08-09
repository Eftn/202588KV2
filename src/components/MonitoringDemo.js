import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useCallback } from 'react';
import { MonitoringOrchestrator } from '../agents/KokaviyahsGuard/agents/monitoring';
import { AgentStatus } from '../agents/KokaviyahsGuard/core/types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { AlertCircle, CheckCircle, XCircle, Activity, RefreshCw, Zap } from 'lucide-react';
export const MonitoringDemo = () => {
    const [orchestrator, setOrchestrator] = useState(null);
    const [isRunning, setIsRunning] = useState(false);
    const [agentActivities, setAgentActivities] = useState(new Map());
    const [aggregatedResults, setAggregatedResults] = useState(null);
    const [recentIssues, setRecentIssues] = useState([]);
    const [autoFixEnabled, setAutoFixEnabled] = useState(false);
    const [scanInterval, setScanInterval] = useState(null);
    // Initialize orchestrator
    useEffect(() => {
        const initOrchestrator = async () => {
            const orch = new MonitoringOrchestrator({
                runInterval: 30000, // 30 seconds
                enableAutoFix: autoFixEnabled,
                enableRealTimeUpdates: true,
                maxConcurrentAgents: 3
            });
            // Set up event listeners
            orch.on('initialized', () => {
                console.log('Monitoring Orchestrator initialized');
            });
            orch.on('agent-completed', ({ agent, result }) => {
                setAgentActivities(prev => {
                    const newMap = new Map(prev);
                    const activity = newMap.get(agent) || {
                        agentId: agent,
                        agentName: result.agent,
                        status: AgentStatus.READY,
                        currentAction: 'Scan completed',
                        issuesFound: 0,
                        lastUpdate: new Date()
                    };
                    activity.issuesFound = result.issuesFound.length;
                    activity.lastUpdate = new Date();
                    activity.status = AgentStatus.READY;
                    newMap.set(agent, activity);
                    return newMap;
                });
                // Add new issues to recent issues
                if (result.issuesFound.length > 0) {
                    setRecentIssues(prev => [...result.issuesFound, ...prev].slice(0, 10));
                }
            });
            orch.on('run-started', () => {
                console.log('Monitoring run started');
                // Update all agents to executing status
                setAgentActivities(prev => {
                    const newMap = new Map(prev);
                    newMap.forEach((activity, key) => {
                        activity.status = AgentStatus.EXECUTING;
                        activity.currentAction = 'Scanning...';
                        newMap.set(key, { ...activity });
                    });
                    return newMap;
                });
            });
            orch.on('run-completed', ({ results }) => {
                console.log('Monitoring run completed');
                setAggregatedResults(results);
            });
            orch.on('error', (error) => {
                console.error('Monitoring error:', error);
            });
            await orch.initialize();
            setOrchestrator(orch);
            // Initialize agent activities
            const initialActivities = new Map();
            const agents = [
                { id: 'executive', name: 'Executive Dashboard Monitor' },
                { id: 'rcm', name: 'RCM Dashboard Monitor' },
                { id: 'appeals', name: 'Appeals Dashboard Monitor' },
                { id: 'compliance', name: 'Compliance Dashboard Monitor' },
                { id: 'admin', name: 'Admin Dashboard Monitor' }
            ];
            agents.forEach(agent => {
                initialActivities.set(agent.id, {
                    agentId: agent.id,
                    agentName: agent.name,
                    status: AgentStatus.READY,
                    currentAction: 'Ready to scan',
                    issuesFound: 0,
                    lastUpdate: new Date()
                });
            });
            setAgentActivities(initialActivities);
        };
        initOrchestrator();
        return () => {
            if (orchestrator) {
                orchestrator.shutdown();
            }
        };
    }, [autoFixEnabled]);
    // Start monitoring
    const startMonitoring = useCallback(async () => {
        if (!orchestrator)
            return;
        setIsRunning(true);
        await orchestrator.start();
        // Set up periodic UI updates
        const interval = setInterval(() => {
            // Force re-render to update relative times
            setAgentActivities(prev => new Map(prev));
        }, 1000);
        setScanInterval(interval);
    }, [orchestrator]);
    // Stop monitoring
    const stopMonitoring = useCallback(async () => {
        if (!orchestrator)
            return;
        setIsRunning(false);
        await orchestrator.stop();
        if (scanInterval) {
            clearInterval(scanInterval);
            setScanInterval(null);
        }
    }, [orchestrator, scanInterval]);
    // Run single scan
    const runSingleScan = useCallback(async () => {
        if (!orchestrator)
            return;
        await orchestrator.runAllAgents();
    }, [orchestrator]);
    // Toggle auto-fix
    const toggleAutoFix = useCallback(() => {
        setAutoFixEnabled(prev => !prev);
        if (orchestrator) {
            orchestrator.updateConfig({ enableAutoFix: !autoFixEnabled });
        }
    }, [orchestrator, autoFixEnabled]);
    // Get severity color
    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'critical': return 'text-red-600';
            case 'high': return 'text-orange-600';
            case 'medium': return 'text-yellow-600';
            case 'low': return 'text-blue-600';
            default: return 'text-gray-600';
        }
    };
    // Get status icon
    const getStatusIcon = (status) => {
        switch (status) {
            case AgentStatus.EXECUTING:
                return _jsx(Activity, { className: "w-4 h-4 animate-pulse" });
            case AgentStatus.READY:
                return _jsx(CheckCircle, { className: "w-4 h-4 text-green-500" });
            case AgentStatus.ERROR:
                return _jsx(XCircle, { className: "w-4 h-4 text-red-500" });
            default:
                return _jsx(AlertCircle, { className: "w-4 h-4 text-gray-500" });
        }
    };
    // Format relative time
    const formatRelativeTime = (date) => {
        const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
        if (seconds < 60)
            return `${seconds}s ago`;
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60)
            return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        return `${hours}h ago`;
    };
    return (_jsxs("div", { className: "p-6 space-y-6", children: [_jsxs("div", { className: "flex justify-between items-center", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-3xl font-bold", children: "Monitoring System Demo" }), _jsx("p", { className: "text-gray-600 mt-1", children: "Real-time dashboard quality monitoring" })] }), _jsxs("div", { className: "flex gap-4", children: [_jsxs(Button, { onClick: toggleAutoFix, variant: autoFixEnabled ? "default" : "outline", className: "flex items-center gap-2", children: [_jsx(Zap, { className: "w-4 h-4" }), "Auto-Fix: ", autoFixEnabled ? 'ON' : 'OFF'] }), _jsxs(Button, { onClick: runSingleScan, variant: "outline", disabled: isRunning, className: "flex items-center gap-2", children: [_jsx(RefreshCw, { className: "w-4 h-4" }), "Run Scan"] }), _jsx(Button, { onClick: isRunning ? stopMonitoring : startMonitoring, variant: isRunning ? "destructive" : "default", className: "flex items-center gap-2", children: isRunning ? (_jsxs(_Fragment, { children: [_jsx(XCircle, { className: "w-4 h-4" }), "Stop Monitoring"] })) : (_jsxs(_Fragment, { children: [_jsx(Activity, { className: "w-4 h-4" }), "Start Monitoring"] })) })] })] }), aggregatedResults && (_jsxs("div", { className: "grid grid-cols-4 gap-4", children: [_jsx(Card, { children: _jsxs(CardContent, { className: "p-4", children: [_jsx("div", { className: "text-2xl font-bold", children: aggregatedResults.totalIssuesFound }), _jsx("div", { className: "text-sm text-gray-600", children: "Total Issues Found" })] }) }), _jsx(Card, { children: _jsxs(CardContent, { className: "p-4", children: [_jsx("div", { className: "text-2xl font-bold", children: aggregatedResults.issuesBySeverity.get('critical') || 0 }), _jsx("div", { className: "text-sm text-gray-600", children: "Critical Issues" })] }) }), _jsx(Card, { children: _jsxs(CardContent, { className: "p-4", children: [_jsx("div", { className: "text-2xl font-bold", children: aggregatedResults.autoFixesApplied }), _jsx("div", { className: "text-sm text-gray-600", children: "Auto-Fixes Applied" })] }) }), _jsx(Card, { children: _jsxs(CardContent, { className: "p-4", children: [_jsx("div", { className: "text-2xl font-bold", children: agentActivities.size }), _jsx("div", { className: "text-sm text-gray-600", children: "Active Agents" })] }) })] })), _jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: "Agent Activities" }) }), _jsx(CardContent, { children: _jsx("div", { className: "space-y-4", children: Array.from(agentActivities.values()).map(activity => (_jsxs("div", { className: "flex items-center justify-between p-4 border rounded-lg", children: [_jsxs("div", { className: "flex items-center gap-4", children: [getStatusIcon(activity.status), _jsxs("div", { children: [_jsx("div", { className: "font-medium", children: activity.agentName }), _jsx("div", { className: "text-sm text-gray-600", children: activity.currentAction })] })] }), _jsxs("div", { className: "flex items-center gap-4", children: [_jsxs("div", { className: "text-right", children: [_jsxs("div", { className: "font-medium", children: [activity.issuesFound, " issues"] }), _jsx("div", { className: "text-sm text-gray-600", children: formatRelativeTime(activity.lastUpdate) })] }), _jsx(Badge, { variant: activity.status === AgentStatus.EXECUTING ? "default" : "secondary", children: activity.status })] })] }, activity.agentId))) }) })] }), _jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: "Recent Issues Detected" }) }), _jsx(CardContent, { children: recentIssues.length === 0 ? (_jsx("div", { className: "text-center py-8 text-gray-500", children: "No issues detected yet. Run a scan to start monitoring." })) : (_jsx("div", { className: "space-y-3", children: recentIssues.map(issue => (_jsx("div", { className: "border rounded-lg p-4", children: _jsxs("div", { className: "flex justify-between items-start", children: [_jsxs("div", { className: "flex-1", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Badge, { className: getSeverityColor(issue.severity), children: issue.severity.toUpperCase() }), _jsx(Badge, { variant: "outline", children: issue.type }), _jsx("span", { className: "text-sm text-gray-600", children: issue.dashboard })] }), _jsx("p", { className: "mt-2 font-medium", children: issue.description }), _jsxs("p", { className: "text-sm text-gray-600 mt-1", children: [issue.location.file, issue.location.line && `:${issue.location.line}`] }), issue.suggestedFix && (_jsxs("p", { className: "text-sm text-blue-600 mt-2", children: ["\uD83D\uDCA1 ", issue.suggestedFix] }))] }), issue.autoFixAvailable && (_jsx(Badge, { variant: "secondary", className: "ml-4", children: "Auto-fix available" }))] }) }, issue.id))) })) })] }), aggregatedResults && aggregatedResults.recommendations.length > 0 && (_jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: "Recommendations" }) }), _jsx(CardContent, { children: _jsx("ul", { className: "space-y-2", children: aggregatedResults.recommendations.slice(0, 5).map((rec, index) => (_jsxs("li", { className: "flex items-start gap-2", children: [_jsx("span", { className: "text-blue-500 mt-0.5", children: "\u2022" }), _jsx("span", { children: rec })] }, index))) }) })] }))] }));
};
