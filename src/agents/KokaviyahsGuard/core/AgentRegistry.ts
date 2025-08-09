/**
 * Agent Registry - Central registry for agent discovery and management
 */

import {
    IAgent,
    IAgentRegistry,
    AgentLayer,
    IAgentCapability,
    AgentStatus,
    ILogger
} from './types';

/**
 * Registry entry for tracking agent metadata
 */
interface IRegistryEntry {
    agent: IAgent;
    registeredAt: number;
    capabilities: Map<string, IAgentCapability>;
    tags: Set<string>;
}

/**
 * Central registry for all agents in the KokaviyahsGuard system
 */
export class AgentRegistry implements IAgentRegistry {
    private agents: Map<string, IRegistryEntry> = new Map();
    private agentsByLayer: Map<AgentLayer, Set<string>> = new Map();
    private agentsByCapability: Map<string, Set<string>> = new Map();
    private logger: ILogger | null = null;

    constructor() {
        // Initialize layer maps
        Object.values(AgentLayer).forEach(layer => {
            this.agentsByLayer.set(layer as AgentLayer, new Set());
        });
    }

    /**
     * Register an agent
     */
    register(agent: IAgent): void {
        if (this.agents.has(agent.id)) {
            this.log('warn', `Agent ${agent.id} is already registered`);
            return;
        }

        // Create registry entry
        const entry: IRegistryEntry = {
            agent,
            registeredAt: Date.now(),
            capabilities: new Map(),
            tags: new Set()
        };

        // Index capabilities
        agent.capabilities.forEach(capability => {
            entry.capabilities.set(capability.name, capability);

            // Update capability index
            if (!this.agentsByCapability.has(capability.name)) {
                this.agentsByCapability.set(capability.name, new Set());
            }
            this.agentsByCapability.get(capability.name)!.add(agent.id);
        });

        // Update layer index
        const layerAgents = this.agentsByLayer.get(agent.layer);
        if (layerAgents) {
            layerAgents.add(agent.id);
        }

        // Store entry
        this.agents.set(agent.id, entry);

        this.log('info', `Registered agent: ${agent.name} (${agent.id})`);
    }

    /**
     * Unregister an agent
     */
    unregister(agentId: string): void {
        const entry = this.agents.get(agentId);
        if (!entry) {
            this.log('warn', `Agent ${agentId} not found in registry`);
            return;
        }

        // Remove from capability index
        entry.capabilities.forEach((_, capabilityName) => {
            const capabilityAgents = this.agentsByCapability.get(capabilityName);
            if (capabilityAgents) {
                capabilityAgents.delete(agentId);
                if (capabilityAgents.size === 0) {
                    this.agentsByCapability.delete(capabilityName);
                }
            }
        });

        // Remove from layer index
        const layerAgents = this.agentsByLayer.get(entry.agent.layer);
        if (layerAgents) {
            layerAgents.delete(agentId);
        }

        // Remove entry
        this.agents.delete(agentId);

        this.log('info', `Unregistered agent: ${entry.agent.name} (${agentId})`);
    }

    /**
     * Get an agent by ID
     */
    get(agentId: string): IAgent | undefined {
        const entry = this.agents.get(agentId);
        return entry?.agent;
    }

    /**
     * Get all registered agents
     */
    getAll(): IAgent[] {
        return Array.from(this.agents.values()).map(entry => entry.agent);
    }

    /**
     * Get agents by layer
     */
    getByLayer(layer: AgentLayer): IAgent[] {
        const agentIds = this.agentsByLayer.get(layer);
        if (!agentIds) return [];

        return Array.from(agentIds)
            .map(id => this.agents.get(id)?.agent)
            .filter(agent => agent !== undefined) as IAgent[];
    }

    /**
     * Get agents by capability
     */
    getByCapability(capability: string): IAgent[] {
        const agentIds = this.agentsByCapability.get(capability);
        if (!agentIds) return [];

        return Array.from(agentIds)
            .map(id => this.agents.get(id)?.agent)
            .filter(agent => agent !== undefined) as IAgent[];
    }

    /**
     * Check if an agent exists
     */
    exists(agentId: string): boolean {
        return this.agents.has(agentId);
    }

    /**
     * Clear all registrations
     */
    clear(): void {
        this.agents.clear();
        this.agentsByLayer.forEach(set => set.clear());
        this.agentsByCapability.clear();

        this.log('info', 'Registry cleared');
    }

    /**
     * Get registry statistics
     */
    getStats(): {
        totalAgents: number;
        agentsByLayer: Record<string, number>;
        agentsByStatus: Record<string, number>;
        capabilities: string[];
    } {
        const agentsByLayer: Record<string, number> = {};
        const agentsByStatus: Record<string, number> = {};

        // Count agents by layer
        this.agentsByLayer.forEach((agents, layer) => {
            agentsByLayer[layer] = agents.size;
        });

        // Count agents by status
        this.agents.forEach(entry => {
            const status = entry.agent.getStatus();
            agentsByStatus[status] = (agentsByStatus[status] || 0) + 1;
        });

        return {
            totalAgents: this.agents.size,
            agentsByLayer,
            agentsByStatus,
            capabilities: Array.from(this.agentsByCapability.keys())
        };
    }

    /**
     * Find agents matching criteria
     */
    find(criteria: {
        layer?: AgentLayer;
        capability?: string;
        status?: AgentStatus;
        tags?: string[];
    }): IAgent[] {
        let results = Array.from(this.agents.values());

        // Filter by layer
        if (criteria.layer) {
            results = results.filter(entry => entry.agent.layer === criteria.layer);
        }

        // Filter by capability
        if (criteria.capability) {
            results = results.filter(entry =>
                entry.capabilities.has(criteria.capability!)
            );
        }

        // Filter by status
        if (criteria.status) {
            results = results.filter(entry =>
                entry.agent.getStatus() === criteria.status
            );
        }

        // Filter by tags
        if (criteria.tags && criteria.tags.length > 0) {
            results = results.filter(entry =>
                criteria.tags!.every(tag => entry.tags.has(tag))
            );
        }

        return results.map(entry => entry.agent);
    }

    /**
     * Add tags to an agent
     */
    addTags(agentId: string, tags: string[]): void {
        const entry = this.agents.get(agentId);
        if (entry) {
            tags.forEach(tag => entry.tags.add(tag));
        }
    }

    /**
     * Remove tags from an agent
     */
    removeTags(agentId: string, tags: string[]): void {
        const entry = this.agents.get(agentId);
        if (entry) {
            tags.forEach(tag => entry.tags.delete(tag));
        }
    }

    /**
     * Get tags for an agent
     */
    getTags(agentId: string): string[] {
        const entry = this.agents.get(agentId);
        return entry ? Array.from(entry.tags) : [];
    }

    /**
     * Get agent registration info
     */
    getRegistrationInfo(agentId: string): {
        registeredAt: number;
        uptime: number;
        capabilities: string[];
        tags: string[];
    } | undefined {
        const entry = this.agents.get(agentId);
        if (!entry) return undefined;

        return {
            registeredAt: entry.registeredAt,
            uptime: Date.now() - entry.registeredAt,
            capabilities: Array.from(entry.capabilities.keys()),
            tags: Array.from(entry.tags)
        };
    }

    /**
     * Set logger
     */
    setLogger(logger: ILogger): void {
        this.logger = logger;
    }

    /**
     * Log a message
     */
    private log(level: 'debug' | 'info' | 'warn' | 'error', message: string, meta?: any): void {
        if (!this.logger) {
            const timestamp = new Date().toISOString();
            const logMessage = `[${timestamp}] [AgentRegistry] ${message}`;

            switch (level) {
                case 'debug':
                    console.debug(logMessage, meta);
                    break;
                case 'info':
                    console.info(logMessage, meta);
                    break;
                case 'warn':
                    console.warn(logMessage, meta);
                    break;
                case 'error':
                    console.error(logMessage, meta);
                    break;
            }
            return;
        }

        switch (level) {
            case 'debug':
                this.logger.debug(message, meta);
                break;
            case 'info':
                this.logger.info(message, meta);
                break;
            case 'warn':
                this.logger.warn(message, meta);
                break;
            case 'error':
                this.logger.error(message, meta);
                break;
        }
    }
}

/**
 * Capability matcher utility
 */
export class CapabilityMatcher {
    /**
     * Find best agent for a capability
     */
    static findBestAgent(
        registry: IAgentRegistry,
        capability: string,
        preferredLayer?: AgentLayer
    ): IAgent | undefined {
        const agents = registry.getByCapability(capability);

        if (agents.length === 0) return undefined;
        if (agents.length === 1) return agents[0];

        // If preferred layer specified, prioritize agents from that layer
        if (preferredLayer) {
            const layerAgents = agents.filter(agent => agent.layer === preferredLayer);
            if (layerAgents.length > 0) {
                return this.selectHealthiestAgent(layerAgents);
            }
        }

        // Otherwise, select the healthiest agent
        return this.selectHealthiestAgent(agents);
    }

    /**
     * Select the healthiest agent from a list
     */
    private static selectHealthiestAgent(agents: IAgent[]): IAgent {
        // Filter out agents that are not ready
        const readyAgents = agents.filter(agent =>
            agent.getStatus() === AgentStatus.READY
        );

        if (readyAgents.length === 0) {
            // If no ready agents, return the first one
            return agents[0];
        }

        // For now, return the first ready agent
        // In the future, this could consider load, performance metrics, etc.
        return readyAgents[0];
    }

    /**
     * Find all agents matching multiple capabilities
     */
    static findAgentsWithCapabilities(
        registry: IAgentRegistry,
        capabilities: string[]
    ): IAgent[] {
        if (capabilities.length === 0) return [];

        // Start with agents having the first capability
        let matchingAgents = new Set(registry.getByCapability(capabilities[0]));

        // Intersect with agents having remaining capabilities
        for (let i = 1; i < capabilities.length; i++) {
            const capabilityAgents = new Set(registry.getByCapability(capabilities[i]));
            matchingAgents = new Set(
                [...matchingAgents].filter(agent => capabilityAgents.has(agent))
            );
        }

        return Array.from(matchingAgents);
    }
}