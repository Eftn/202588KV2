import React, { useState, useEffect, useCallback } from 'react';
import { MonitoringOrchestrator, MonitoringResult, MonitoringIssue, AggregatedResults } from '../agents/KokaviyahsGuard/agents/monitoring';
import { AgentStatus } from '../agents/KokaviyahsGuard/core/types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { AlertCircle, CheckCircle, XCircle, Activity, RefreshCw, Zap } from 'lucide-react';

interface AgentActivity {
  agentId: string;
  agentName: string;
  status: AgentStatus;
  currentAction: string;
  issuesFound: number;
  lastUpdate: Date;
}

export const MonitoringDemo: React.FC = () => {
  const [orchestrator, setOrchestrator] = useState<MonitoringOrchestrator | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [agentActivities, setAgentActivities] = useState<Map<string, AgentActivity>>(new Map());
  const [aggregatedResults, setAggregatedResults] = useState<AggregatedResults | null>(null);
  const [recentIssues, setRecentIssues] = useState<MonitoringIssue[]>([]);
  const [autoFixEnabled, setAutoFixEnabled] = useState(false);
  const [scanInterval, setScanInterval] = useState<NodeJS.Timeout | null>(null);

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

      orch.on('agent-completed', ({ agent, result }: { agent: string; result: MonitoringResult }) => {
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

      orch.on('run-completed', ({ results }: { results: AggregatedResults }) => {
        console.log('Monitoring run completed');
        setAggregatedResults(results);
      });

      orch.on('error', (error: Error) => {
        console.error('Monitoring error:', error);
      });

      await orch.initialize();
      setOrchestrator(orch);

      // Initialize agent activities
      const initialActivities = new Map<string, AgentActivity>();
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
    if (!orchestrator) return;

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
    if (!orchestrator) return;

    setIsRunning(false);
    await orchestrator.stop();

    if (scanInterval) {
      clearInterval(scanInterval);
      setScanInterval(null);
    }
  }, [orchestrator, scanInterval]);

  // Run single scan
  const runSingleScan = useCallback(async () => {
    if (!orchestrator) return;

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
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600';
      case 'high': return 'text-orange-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  // Get status icon
  const getStatusIcon = (status: AgentStatus) => {
    switch (status) {
      case AgentStatus.EXECUTING:
        return <Activity className="w-4 h-4 animate-pulse" />;
      case AgentStatus.READY:
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case AgentStatus.ERROR:
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  // Format relative time
  const formatRelativeTime = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Monitoring System Demo</h1>
          <p className="text-gray-600 mt-1">Real-time dashboard quality monitoring</p>
        </div>
        <div className="flex gap-4">
          <Button
            onClick={toggleAutoFix}
            variant={autoFixEnabled ? "default" : "outline"}
            className="flex items-center gap-2"
          >
            <Zap className="w-4 h-4" />
            Auto-Fix: {autoFixEnabled ? 'ON' : 'OFF'}
          </Button>
          <Button
            onClick={runSingleScan}
            variant="outline"
            disabled={isRunning}
            className="flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Run Scan
          </Button>
          <Button
            onClick={isRunning ? stopMonitoring : startMonitoring}
            variant={isRunning ? "destructive" : "default"}
            className="flex items-center gap-2"
          >
            {isRunning ? (
              <>
                <XCircle className="w-4 h-4" />
                Stop Monitoring
              </>
            ) : (
              <>
                <Activity className="w-4 h-4" />
                Start Monitoring
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Summary Stats */}
      {aggregatedResults && (
        <div className="grid grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold">{aggregatedResults.totalIssuesFound}</div>
              <div className="text-sm text-gray-600">Total Issues Found</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold">{aggregatedResults.issuesBySeverity.get('critical') || 0}</div>
              <div className="text-sm text-gray-600">Critical Issues</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold">{aggregatedResults.autoFixesApplied}</div>
              <div className="text-sm text-gray-600">Auto-Fixes Applied</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold">{agentActivities.size}</div>
              <div className="text-sm text-gray-600">Active Agents</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Agent Activities */}
      <Card>
        <CardHeader>
          <CardTitle>Agent Activities</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from(agentActivities.values()).map(activity => (
              <div key={activity.agentId} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  {getStatusIcon(activity.status)}
                  <div>
                    <div className="font-medium">{activity.agentName}</div>
                    <div className="text-sm text-gray-600">{activity.currentAction}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="font-medium">{activity.issuesFound} issues</div>
                    <div className="text-sm text-gray-600">{formatRelativeTime(activity.lastUpdate)}</div>
                  </div>
                  <Badge variant={activity.status === AgentStatus.EXECUTING ? "default" : "secondary"}>
                    {activity.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Issues */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Issues Detected</CardTitle>
        </CardHeader>
        <CardContent>
          {recentIssues.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No issues detected yet. Run a scan to start monitoring.
            </div>
          ) : (
            <div className="space-y-3">
              {recentIssues.map(issue => (
                <div key={issue.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Badge className={getSeverityColor(issue.severity)}>
                          {issue.severity.toUpperCase()}
                        </Badge>
                        <Badge variant="outline">{issue.type}</Badge>
                        <span className="text-sm text-gray-600">{issue.dashboard}</span>
                      </div>
                      <p className="mt-2 font-medium">{issue.description}</p>
                      <p className="text-sm text-gray-600 mt-1">
                        {issue.location.file}
                        {issue.location.line && `:${issue.location.line}`}
                      </p>
                      {issue.suggestedFix && (
                        <p className="text-sm text-blue-600 mt-2">
                          💡 {issue.suggestedFix}
                        </p>
                      )}
                    </div>
                    {issue.autoFixAvailable && (
                      <Badge variant="secondary" className="ml-4">
                        Auto-fix available
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recommendations */}
      {aggregatedResults && aggregatedResults.recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {aggregatedResults.recommendations.slice(0, 5).map((rec, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-blue-500 mt-0.5">•</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
};