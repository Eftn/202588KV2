/**
 * KokaviyahsGuard - Main Integration Framework
 * 
 * This is the main orchestrator that initializes and manages all agents
 * across 8 layers for comprehensive UI/UX analysis and optimization.
 */

import { AgentRegistry } from './core/AgentRegistry';
import { MessageRouter } from './core/AgentProtocol';
import { KokaviyahsConductor } from './core/KokaviyahsConductor';
import {
    IAgentMessage,
    MessagePriority,
    AgentLayer,
    IExecutionContext,
    IAgent
} from './core/types';

export interface IKokaviyahsGuardConfig {
    enableAllAgents?: boolean;
    enabledLayers?: AgentLayer[];
    enabledAgents?: string[];
    autoStart?: boolean;
    debug?: boolean;
}

export interface ILayerStatus {
    layer: AgentLayer;
    agents: {
        id: string;
        name: string;
        status: string;
        healthy: boolean;
    }[];
    healthy: boolean;
}

export class KokaviyahsGuard {
    private static instance: KokaviyahsGuard | null = null;
    private registry: AgentRegistry;
    private router: MessageRouter;
    private conductor: KokaviyahsConductor;
    private config: IKokaviyahsGuardConfig;
    private initialized: boolean = false;
    private agents: Map<string, IAgent> = new Map();

    constructor(config: IKokaviyahsGuardConfig = {}) {
        // @ts-ignore - TODO: Fix property access

        this.config = {
            enableAllAgents: true,
            enabledLayers: Object.values(AgentLayer),
            enabledAgents: [],
            autoStart: true,
            debug: false,
            ...config
        };

        // Initialize core components
        this.registry = new AgentRegistry();
        this.router = new MessageRouter();
        this.conductor = new KokaviyahsConductor();
    }

    /**
     * Initialize the KokaviyahsGuard system
     */
    async initialize(): Promise<void> {
        if (this.initialized) {
            console.warn('KokaviyahsGuard is already initialized');
            return;
        }

        console.log('Initializing KokaviyahsGuard...');

        try {
            // Initialize the conductor
            await this.conductor.initialize();

            // Note: In a real implementation, agents would be loaded and initialized here
            // For now, this serves as a placeholder

            this.initialized = true;
            console.log('KokaviyahsGuard initialized successfully');

        } catch (error) {
            console.error('Failed to initialize KokaviyahsGuard:', error);
            throw error;
        }
    }

    /**
     * Register an agent with the system
     */
    async registerAgent(agent: IAgent): Promise<void> {
        await this.conductor.registerAgent(agent);
        this.agents.set(agent.id, agent);
    }

    /**
     * Start the KokaviyahsGuard system
     */
    async start(): Promise<void> {
        if (!this.initialized) {
            await this.initialize();
        }

        console.log('KokaviyahsGuard started');
    }

    /**
     * Stop the KokaviyahsGuard system
     */
    async stop(): Promise<void> {
        if (this.isRunning()) {
            await this.conductor.shutdown();
        }

        // Shutdown all agents
        for (const agent of this.agents.values()) {
            await agent.shutdown();
        }

        console.log('KokaviyahsGuard stopped');
    }

    /**
     * Get the status of all layers
     */
    async getStatus(): Promise<ILayerStatus[]> {
        const status: ILayerStatus[] = [];

        // Group agents by layer
        const agentsByLayer = new Map<AgentLayer, IAgent[]>();
        for (const layer of Object.values(AgentLayer)) {
            agentsByLayer.set(layer as AgentLayer, []);
        }

        for (const agent of this.agents.values()) {
            const layerAgents = agentsByLayer.get(agent.layer);
            if (layerAgents) {
                layerAgents.push(agent);
            }
        }

        // Build status for each layer
        for (const [layer, agents] of agentsByLayer) {
            const agentStatuses = await Promise.all(
                agents.map(async (agent) => {
                    const health = await agent.getHealth();
                    return {
                        id: agent.id,
                        name: agent.name,
                        status: agent.getStatus(),
                        healthy: health.healthy
                    };
                })
            );

            status.push({
                layer,
                agents: agentStatuses,
                healthy: agentStatuses.every(a => a.healthy)
            });
        }

        return status;
    }

    /**
     * Send a message to a specific agent
     */
    async sendMessage(
        targetAgentId: string,
        type: string,
        payload: any,
        priority: MessagePriority = MessagePriority.NORMAL
    ): Promise<void> {
        const message: IAgentMessage = {
            id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            from: 'kokaviyahs-guard',
            to: targetAgentId,
            type,
            payload,
            priority,
            timestamp: Date.now()
        };

        await this.router.routeMessage(message);
    }

    /**
     * Execute a task through the system
     */
    async executeTask(
        taskType: string,
        data: any,
        context?: IExecutionContext
    ): Promise<any> {
        const defaultContext: IExecutionContext = {
            requestId: `req-${Date.now()}`,
            timestamp: Date.now(),
            caller: 'kokaviyahs-guard',
            ...context
        };

        return await this.conductor.executeTask(taskType, defaultContext, data);
    }

    /**
     * Analyze UI/UX (placeholder implementation)
     */
    async analyzeUI(element: HTMLElement | string): Promise<any> {
        // This is a placeholder implementation
        // In a real system, this would coordinate multiple agents
        return {
            element: typeof element === 'string' ? element : element.tagName,
            timestamp: Date.now(),
            message: 'UI analysis would be performed by perception layer agents'
        };
    }

    /**
     * Get recommendations based on analysis (placeholder implementation)
     */
    async getRecommendations(analysisResults: any): Promise<any> {
        // This is a placeholder implementation
        // In a real system, this would use intelligence layer agents
        return {
            recommendations: [
                'Recommendation 1: Improve contrast ratio',
                'Recommendation 2: Add ARIA labels',
                'Recommendation 3: Optimize performance'
            ],
            basedOn: analysisResults
        };
    }

    /**
     * Get agent by ID
     */
    getAgent(agentId: string): IAgent | undefined {
        return this.agents.get(agentId) || this.registry.get(agentId);
    }

    /**
     * Get all agents in a layer
     */
    getLayerAgents(layer: AgentLayer): IAgent[] {
        return Array.from(this.agents.values()).filter(agent => agent.layer === layer);
    }

    /**
     * Check if the system is initialized
     */
    isInitialized(): boolean {
        return this.initialized;
    }

    /**
     * Check if the system is running
     */
    isRunning(): boolean {
        const status = this.conductor.getSystemStatus();
        return status.isRunning;
    }

    /**
     * Get singleton instance
     */
    static getInstance(config?: IKokaviyahsGuardConfig): KokaviyahsGuard {
        if (!KokaviyahsGuard.instance) {
            KokaviyahsGuard.instance = new KokaviyahsGuard(config);
        }
        return KokaviyahsGuard.instance;
    }
}

// Export singleton getter
export function getKokaviyahsGuard(config?: IKokaviyahsGuardConfig): KokaviyahsGuard {
    return KokaviyahsGuard.getInstance(config);
}

// Default export
export default KokaviyahsGuard;