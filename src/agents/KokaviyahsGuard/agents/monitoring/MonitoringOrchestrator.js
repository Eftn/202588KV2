/**
 * Monitoring Orchestrator
 * Coordinates all dashboard monitoring agents and provides centralized control
 */
import { EventEmitter } from '../../../../utils/BrowserEventEmitter';
import { ExecutiveDashboardAgent } from './ExecutiveDashboardAgent';
import { RCMDashboardAgent } from './RCMDashboardAgent';
import { AppealsDashboardAgent } from './AppealsDashboardAgent';
import { ComplianceDashboardAgent } from './ComplianceDashboardAgent';
import { AdminDashboardAgent } from './AdminDashboardAgent';
import { AgentStatus } from '../../core/types';
export class MonitoringOrchestrator extends EventEmitter {
    constructor(config = {}) {
        super();
        Object.defineProperty(this, "agents", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "config", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "isRunning", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "runInterval", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "lastResults", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "aggregatedResults", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "initialized", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "instanceId", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: Math.random().toString(36).substring(7)
        });
        console.log(`[MonitoringOrchestrator ${this.instanceId}] Constructor called`);
        // @ts-ignore - TODO: Fix property access
        this.config = {
            runInterval: config.runInterval || 300000, // 5 minutes default
            enableAutoFix: config.enableAutoFix || false,
            enableRealTimeUpdates: config.enableRealTimeUpdates || true,
            maxConcurrentAgents: config.maxConcurrentAgents || 3
        };
        // Initialize the agents map
        this.agents = new Map();
        console.log(`[MonitoringOrchestrator ${this.instanceId}] Initial agents Map:`, {
            size: this.agents.size,
            map: this.agents,
            constructor: this.agents.constructor.name
        });
        // Add getter/setter for debugging
        const originalAgents = this.agents;
        Object.defineProperty(this, 'agents', {
            get: () => {
                return originalAgents;
            },
            set: (value) => {
                console.log(`[MonitoringOrchestrator ${this.instanceId}] WARNING: Agents map being replaced!`, {
                    oldSize: originalAgents.size,
                    newSize: value?.size || 0,
                    stack: new Error().stack
                });
                throw new Error('Agents map should not be replaced!');
            },
            configurable: false
        });
    }
    /**
     * Initialize all monitoring agents
     */
    async initialize() {
        if (this.initialized) {
            console.log('[MonitoringOrchestrator] Already initialized, skipping...');
            return;
        }
        console.log(`[MonitoringOrchestrator ${this.instanceId}] Initializing orchestrator...`);
        console.log(`[MonitoringOrchestrator ${this.instanceId}] Agents Map before init:`, {
            size: this.agents.size,
            keys: Array.from(this.agents.keys()),
            isMap: this.agents instanceof Map
        });
        // Create and register all monitoring agents
        const agentsToRegister = [
            { key: 'executive', agent: new ExecutiveDashboardAgent() },
            { key: 'rcm', agent: new RCMDashboardAgent() },
            { key: 'appeals', agent: new AppealsDashboardAgent() },
            { key: 'compliance', agent: new ComplianceDashboardAgent() },
            { key: 'admin', agent: new AdminDashboardAgent() }
        ];
        // Note: ModalMonitor will be run separately as it's a different type of agent
        // Clear and re-register agents
        this.agents.clear();
        // Register agents
        for (const { key, agent } of agentsToRegister) {
            this.agents.set(key, agent);
            console.log(`[MonitoringOrchestrator] Registered agent: ${key} - ${agent.name}`);
        }
        console.log(`[MonitoringOrchestrator ${this.instanceId}] Total agents registered: ${this.agents.size}`);
        console.log(`[MonitoringOrchestrator ${this.instanceId}] Agents Map after registration:`, {
            size: this.agents.size,
            keys: Array.from(this.agents.keys()),
            agents: Array.from(this.agents.entries()).map(([k, v]) => ({ key: k, name: v.name }))
        });
        // Setup listeners before initialization
        this.setupAgentListeners();
        // Initialize all agents
        const initPromises = Array.from(this.agents.entries()).map(([key, agent]) => agent.initialize().then(() => {
            console.log(`[MonitoringOrchestrator] ✅ Agent initialized: ${key}`);
            return true;
        }).catch(error => {
            console.error(`[MonitoringOrchestrator] ❌ Failed to initialize agent ${key}:`, error);
            return false;
        }));
        const results = await Promise.all(initPromises);
        const successCount = results.filter(r => r).length;
        console.log(`[MonitoringOrchestrator ${this.instanceId}] Initialization complete. ${successCount}/${agentsToRegister.length} agents initialized successfully`);
        console.log(`[MonitoringOrchestrator ${this.instanceId}] Final state:`, {
            instanceId: this.instanceId,
            initialized: this.initialized,
            agentsSize: this.agents.size,
            agentKeys: Array.from(this.agents.keys()),
            agents: Array.from(this.agents.entries()).map(([k, v]) => ({ key: k, name: v.name }))
        });
        this.initialized = true;
        this.emit('initialized');
    }
    /**
     * Start monitoring with periodic runs
     */
    async start() {
        console.log('[MonitoringOrchestrator] Start called, isRunning:', this.isRunning);
        if (this.isRunning) {
            console.warn('[MonitoringOrchestrator] Already running, skipping start');
            return; // Don't throw error, just return
        }
        this.isRunning = true;
        console.log('[MonitoringOrchestrator] Set isRunning to true');
        try {
            // Run immediately
            console.log('[MonitoringOrchestrator] Running all agents immediately...');
            await this.runAllAgents();
            console.log('[MonitoringOrchestrator] Initial run completed');
            // Set up periodic runs
            if (this.config.runInterval && this.config.runInterval > 0) {
                console.log('[MonitoringOrchestrator] Setting up periodic runs every', this.config.runInterval, 'ms');
                this.runInterval = window.setInterval(() => {
                    this.runAllAgents().catch(error => {
                        console.error('Error in periodic monitoring run:', error);
                        this.emit('error', error);
                    });
                }, this.config.runInterval);
            }
            this.emit('started');
            console.log('[MonitoringOrchestrator] Started successfully');
        }
        catch (error) {
            console.error('[MonitoringOrchestrator] Error during start:', error);
            this.isRunning = false; // Reset state on error
            throw error;
        }
    }
    /**
     * Stop monitoring
     */
    async stop() {
        if (!this.isRunning) {
            return;
        }
        this.isRunning = false;
        if (this.runInterval) {
            window.clearInterval(this.runInterval);
            this.runInterval = undefined;
        }
        this.emit('stopped');
    }
    /**
     * Run all monitoring agents
     */
    async runAllAgents() {
        const startTime = Date.now();
        console.log(`[MonitoringOrchestrator ${this.instanceId}] runAllAgents called`);
        console.log(`[MonitoringOrchestrator ${this.instanceId}] Current state:`, {
            instanceId: this.instanceId,
            initialized: this.initialized,
            agentsSize: this.agents.size,
            agentKeys: Array.from(this.agents.keys()),
            isMap: this.agents instanceof Map,
            agents: this.agents
        });
        // Check if agents map is empty and try to recover
        if (this.agents.size === 0) {
            console.error('[MonitoringOrchestrator] No agents found! The agents Map is empty.');
            console.log('[MonitoringOrchestrator] Initialized flag:', this.initialized);
            console.log('[MonitoringOrchestrator] Attempting to re-initialize agents...');
            // Force re-initialization
            this.initialized = false;
            await this.initialize();
            if (this.agents.size === 0) {
                console.error('[MonitoringOrchestrator] Still no agents after re-initialization!');
                return {
                    timestamp: new Date(),
                    totalIssuesFound: 0,
                    issuesByDashboard: new Map(),
                    issuesBySeverity: new Map(),
                    issuesByType: new Map(),
                    allIssues: [],
                    recommendations: ['No monitoring agents available. Please check system configuration.'],
                    autoFixesApplied: 0
                };
            }
        }
        this.emit('run-started');
        const context = {
            requestId: `orchestrator-${Date.now()}`,
            timestamp: Date.now(),
            metadata: {
                enableAutoFix: this.config.enableAutoFix
            }
        };
        // Run agents with concurrency limit
        const results = [];
        const agentEntries = Array.from(this.agents.entries());
        console.log('[MonitoringOrchestrator] Agent entries to process:', agentEntries.map(([key]) => key));
        for (let i = 0; i < agentEntries.length; i += this.config.maxConcurrentAgents) {
            const batch = agentEntries.slice(i, i + this.config.maxConcurrentAgents);
            const batchResults = await Promise.all(batch.map(async ([key, agent]) => {
                try {
                    const result = await agent.execute(context);
                    if (result.success && result.data) {
                        this.lastResults.set(key, result.data);
                        if (this.config.enableRealTimeUpdates) {
                            this.emit('agent-completed', { agent: key, result: result.data });
                        }
                        return result.data;
                    }
                    return null;
                }
                catch (error) {
                    console.error(`Error running agent ${agent.name}:`, error);
                    this.emit('agent-error', { agent: key, error });
                    return null;
                }
            }));
            results.push(...batchResults.filter(r => r !== null));
        }
        // Aggregate results
        this.aggregatedResults = this.aggregateResults(results);
        const duration = Date.now() - startTime;
        this.emit('run-completed', { results: this.aggregatedResults, duration });
        return this.aggregatedResults;
    }
    /**
     * Run a specific monitoring agent
     */
    async runAgent(agentKey) {
        const agent = this.agents.get(agentKey);
        if (!agent) {
            throw new Error(`Agent ${agentKey} not found`);
        }
        const context = {
            requestId: `single-${agentKey}-${Date.now()}`,
            timestamp: Date.now(),
            metadata: {
                enableAutoFix: this.config.enableAutoFix
            }
        };
        try {
            const result = await agent.execute(context);
            if (result.success && result.data) {
                this.lastResults.set(agentKey, result.data);
                this.emit('agent-completed', { agent: agentKey, result: result.data });
                return result.data;
            }
            return null;
        }
        catch (error) {
            console.error(`Error running agent ${agent.name}:`, error);
            this.emit('agent-error', { agent: agentKey, error });
            return null;
        }
    }
    /**
     * Get current status
     */
    getStatus() {
        const activeAgents = Array.from(this.agents.entries())
            .filter(([_, agent]) => agent.getStatus() === AgentStatus.EXECUTING)
            .map(([key, _]) => key);
        return {
            isRunning: this.isRunning,
            lastRunTime: this.aggregatedResults?.timestamp,
            nextRunTime: this.runInterval && this.isRunning
                ? new Date(Date.now() + this.config.runInterval)
                : undefined,
            activeAgents,
            totalIssuesFound: this.aggregatedResults?.totalIssuesFound || 0,
            totalFixesApplied: this.aggregatedResults?.autoFixesApplied || 0
        };
    }
    /**
     * Get last results for all agents
     */
    getLastResults() {
        return new Map(this.lastResults);
    }
    /**
     * Get aggregated results
     */
    getAggregatedResults() {
        return this.aggregatedResults;
    }
    /**
     * Get issues by dashboard
     */
    getIssuesByDashboard(dashboard) {
        if (!this.aggregatedResults)
            return [];
        return this.aggregatedResults.allIssues.filter(issue => issue.dashboard.toLowerCase() === dashboard.toLowerCase());
    }
    /**
     * Get issues by severity
     */
    getIssuesBySeverity(severity) {
        if (!this.aggregatedResults)
            return [];
        return this.aggregatedResults.allIssues.filter(issue => issue.severity === severity);
    }
    /**
     * Get issues by type
     */
    getIssuesByType(type) {
        if (!this.aggregatedResults)
            return [];
        return this.aggregatedResults.allIssues.filter(issue => issue.type === type);
    }
    /**
     * Update configuration
     */
    updateConfig(config) {
        // @ts-ignore - TODO: Fix property access
        this.config = { ...this.config, ...config };
        // Restart if interval changed
        if (config.runInterval !== undefined && this.isRunning) {
            this.stop().then(() => this.start());
        }
    }
    /**
     * Aggregate results from all agents
     */
    aggregateResults(results) {
        const allIssues = [];
        const issuesByDashboard = new Map();
        const issuesBySeverity = new Map();
        const issuesByType = new Map();
        const allRecommendations = [];
        let totalAutoFixes = 0;
        for (const result of results) {
            // Collect all issues
            allIssues.push(...result.issuesFound);
            // Count by dashboard
            issuesByDashboard.set(result.dashboard, (issuesByDashboard.get(result.dashboard) || 0) + result.issuesFound.length);
            // Count by severity and type
            for (const issue of result.issuesFound) {
                issuesBySeverity.set(issue.severity, (issuesBySeverity.get(issue.severity) || 0) + 1);
                issuesByType.set(issue.type, (issuesByType.get(issue.type) || 0) + 1);
            }
            // Collect recommendations
            allRecommendations.push(...result.recommendations);
            // Sum auto-fixes
            totalAutoFixes += result.autoFixesApplied;
        }
        // Deduplicate recommendations
        const uniqueRecommendations = Array.from(new Set(allRecommendations));
        return {
            timestamp: new Date(),
            totalIssuesFound: allIssues.length,
            issuesByDashboard,
            issuesBySeverity,
            issuesByType,
            allIssues,
            recommendations: uniqueRecommendations,
            autoFixesApplied: totalAutoFixes
        };
    }
    /**
     * Set up event listeners for agents
     */
    setupAgentListeners() {
        console.log(`[MonitoringOrchestrator] Setting up listeners for ${this.agents.size} agents`);
        for (const [key, agent] of this.agents) {
            console.log(`[MonitoringOrchestrator] Setting up listener for agent: ${key}`);
            agent.on('monitoring-complete', (result) => {
                this.emit('agent-monitoring-complete', { agent: key, result });
            });
            agent.on('error', (error) => {
                this.emit('agent-error', { agent: key, error });
            });
        }
    }
    /**
     * Cleanup resources
     */
    async shutdown() {
        await this.stop();
        // Shutdown all agents
        const shutdownPromises = Array.from(this.agents.values()).map(agent => agent.shutdown().catch(error => {
            console.error(`Error shutting down agent ${agent.name}:`, error);
        }));
        await Promise.all(shutdownPromises);
        this.removeAllListeners();
        this.agents.clear();
    }
}
