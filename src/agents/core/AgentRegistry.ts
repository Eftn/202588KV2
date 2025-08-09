/**
 * Agent Registry for service discovery and agent management
 * 
 * This component provides:
 * - Agent registration/deregistration
 * - Service discovery
 * - Health monitoring
 * - Load balancing logic
 */

import { EventEmitter } from 'events';
import {
    AgentDefinition,
    AgentInstance,
    AgentRegistration,
    AgentCriteria,
    HealthStatus,
    LoadBalancingStrategy,
    AgentState,
    AgentError,
    ValidationError
} from '../types';
import { Logger } from '../utils/Logger';

interface RegistryStorage {
    definitions: Map<string, AgentDefinition>;
    instances: Map<string, AgentInstance>;
    registrations: Map<string, AgentRegistration>;
    healthChecks: Map<string, NodeJS.Timeout>;
}

interface LoadBalancerState {
    roundRobinIndexes: Map<string, number>;
    connectionCounts: Map<string, number>;
    weights: Map<string, number>;
}

/**
 * Agent Registry class for managing agent lifecycle and discovery
 */
export class AgentRegistry extends EventEmitter {
    private storage: RegistryStorage;
    private loadBalancerState: LoadBalancerState;
    private logger: Logger;
    private healthCheckInterval: number = 30000; // 30 seconds
    private registrationTTL: number = 300000; // 5 minutes

    constructor() {
        super();
        this.logger = new Logger('AgentRegistry');
        this.storage = {
            definitions: new Map(),
            instances: new Map(),
            registrations: new Map(),
            healthChecks: new Map()
        };
        this.loadBalancerState = {
            roundRobinIndexes: new Map(),
            connectionCounts: new Map(),
            weights: new Map()
        };

        // Start cleanup interval
        this.startCleanupInterval();
    }

    /**
     * Register an agent definition
     * @param definition - Agent definition
     * @returns Registration confirmation
     */
    async registerAgentDefinition(definition: AgentDefinition): Promise<void> {
        try {
            // Validate definition
            this.validateAgentDefinition(definition);

            // Check for existing definition
            const existingDef = this.storage.definitions.get(definition.id);
            if (existingDef && existingDef.version !== definition.version) {
                this.logger.warn(`Updating agent definition ${definition.id} from version ${existingDef.version} to ${definition.version}`);
            }

            // Store definition
            this.storage.definitions.set(definition.id, definition);

            // Emit event
            this.emit('definition:registered', definition);
            this.logger.info(`Registered agent definition: ${definition.name} v${definition.version}`);
        } catch (error) {
            this.logger.error('Failed to register agent definition:', error);
            throw new AgentError(
                `Failed to register agent definition: ${error.message}`,
                'REGISTRATION_ERROR',
                false,
                { definition, error }
            );
        }
    }

    /**
     * Register an agent instance
     * @param instance - Agent instance
     * @returns Agent registration
     */
    async registerInstance(instance: AgentInstance): Promise<AgentRegistration> {
        try {
            // Validate instance
            this.validateAgentInstance(instance);

            // Verify definition exists
            const definition = this.storage.definitions.get(instance.definitionId);
            if (!definition) {
                throw new ValidationError(`Agent definition ${instance.definitionId} not found`);
            }

            // Create registration
            const registration: AgentRegistration = {
                agentId: instance.id,
                instanceId: instance.instanceId,
                registeredAt: new Date(),
                expiresAt: new Date(Date.now() + this.registrationTTL),
                renewalToken: this.generateRenewalToken()
            };

            // Store instance and registration
            this.storage.instances.set(instance.instanceId, instance);
            this.storage.registrations.set(instance.instanceId, registration);

            // Initialize load balancer state
            this.loadBalancerState.connectionCounts.set(instance.instanceId, 0);
            this.loadBalancerState.weights.set(instance.instanceId, 1);

            // Start health monitoring
            this.startHealthMonitoring(instance);

            // Emit event
            this.emit('instance:registered', instance);
            this.logger.info(`Registered agent instance: ${instance.instanceId}`);

            return registration;
        } catch (error) {
            this.logger.error('Failed to register agent instance:', error);
            throw new AgentError(
                `Failed to register agent instance: ${error.message}`,
                'REGISTRATION_ERROR',
                false,
                { instance, error }
            );
        }
    }

    /**
     * Deregister an agent instance
     * @param instanceId - Instance ID to deregister
     */
    async deregisterInstance(instanceId: string): Promise<void> {
        try {
            const instance = this.storage.instances.get(instanceId);
            if (!instance) {
                throw new ValidationError(`Agent instance ${instanceId} not found`);
            }

            // Stop health monitoring
            this.stopHealthMonitoring(instanceId);

            // Remove from storage
            this.storage.instances.delete(instanceId);
            this.storage.registrations.delete(instanceId);

            // Clean up load balancer state
            this.loadBalancerState.connectionCounts.delete(instanceId);
            this.loadBalancerState.weights.delete(instanceId);

            // Emit event
            this.emit('instance:deregistered', instance);
            this.logger.info(`Deregistered agent instance: ${instanceId}`);
        } catch (error) {
            this.logger.error('Failed to deregister agent instance:', error);
            throw new AgentError(
                `Failed to deregister agent instance: ${error.message}`,
                'DEREGISTRATION_ERROR',
                false,
                { instanceId, error }
            );
        }
    }

    /**
     * Update instance heartbeat
     * @param instanceId - Instance ID
     */
    async updateHeartbeat(instanceId: string): Promise<void> {
        const instance = this.storage.instances.get(instanceId);
        if (!instance) {
            throw new ValidationError(`Agent instance ${instanceId} not found`);
        }

        instance.lastHeartbeat = new Date();

        // Renew registration
        const registration = this.storage.registrations.get(instanceId);
        if (registration) {
            registration.expiresAt = new Date(Date.now() + this.registrationTTL);
        }

        this.logger.debug(`Updated heartbeat for instance: ${instanceId}`);
    }

    /**
     * Discover agents by criteria
     * @param criteria - Search criteria
     * @returns Matching agent instances
     */
    async discoverAgents(criteria: AgentCriteria): Promise<AgentInstance[]> {
        const instances = Array.from(this.storage.instances.values());

        return instances.filter(instance => {
            // Check if instance matches criteria
            if (criteria.type) {
                const definition = this.storage.definitions.get(instance.definitionId);
                if (!definition || definition.type !== criteria.type) {
                    return false;
                }
            }

            if (criteria.capabilities && criteria.capabilities.length > 0) {
                const definition = this.storage.definitions.get(instance.definitionId);
                if (!definition) return false;

                const hasAllCapabilities = criteria.capabilities.every(
                    cap => definition.capabilities.includes(cap)
                );
                if (!hasAllCapabilities) return false;
            }

            if (criteria.healthStatus && instance.healthStatus !== criteria.healthStatus) {
                return false;
            }

            if (criteria.tags && criteria.tags.length > 0) {
                const instanceTags = instance.metadata?.tags || [];
                const hasAllTags = criteria.tags.every(tag => instanceTags.includes(tag));
                if (!hasAllTags) return false;
            }

            return true;
        });
    }

    /**
     * Discover agents by capability
     * @param capability - Required capability
     * @returns Matching agent instances
     */
    async discoverByCapability(capability: string): Promise<AgentInstance[]> {
        return this.discoverAgents({ capabilities: [capability] });
    }

    /**
     * Discover healthy agents of a specific type
     * @param type - Agent type
     * @returns Healthy agent instances
     */
    async discoverHealthyAgents(type: string): Promise<AgentInstance[]> {
        return this.discoverAgents({
            type,
            healthStatus: HealthStatus.HEALTHY
        });
    }

    /**
     * Check health of a specific instance
     * @param instanceId - Instance ID
     * @returns Health status
     */
    async checkHealth(instanceId: string): Promise<HealthStatus> {
        const instance = this.storage.instances.get(instanceId);
        if (!instance) {
            throw new ValidationError(`Agent instance ${instanceId} not found`);
        }

        // Check last heartbeat
        const lastHeartbeat = instance.lastHeartbeat.getTime();
        const now = Date.now();
        const timeSinceHeartbeat = now - lastHeartbeat;

        if (timeSinceHeartbeat > this.healthCheckInterval * 3) {
            // No heartbeat for 3 intervals - unhealthy
            return HealthStatus.UNHEALTHY;
        } else if (timeSinceHeartbeat > this.healthCheckInterval * 2) {
            // No heartbeat for 2 intervals - degraded
            return HealthStatus.DEGRADED;
        }

        return instance.healthStatus;
    }

    /**
     * Get unhealthy instances
     * @returns List of unhealthy instances
     */
    async getUnhealthyInstances(): Promise<AgentInstance[]> {
        const instances = Array.from(this.storage.instances.values());
        const unhealthyInstances: AgentInstance[] = [];

        for (const instance of instances) {
            const health = await this.checkHealth(instance.instanceId);
            if (health === HealthStatus.UNHEALTHY || health === HealthStatus.DEGRADED) {
                unhealthyInstances.push(instance);
            }
        }

        return unhealthyInstances;
    }

    /**
     * Select an instance using load balancing strategy
     * @param agents - Available agents
     * @param strategy - Load balancing strategy
     * @returns Selected agent instance
     */
    selectInstance(agents: AgentInstance[], strategy: LoadBalancingStrategy): AgentInstance | null {
        if (agents.length === 0) {
            return null;
        }

        // Filter healthy agents
        const healthyAgents = agents.filter(
            agent => agent.healthStatus === HealthStatus.HEALTHY
        );

        if (healthyAgents.length === 0) {
            // Fall back to any available agent
            return agents[0];
        }

        switch (strategy) {
            case LoadBalancingStrategy.ROUND_ROBIN:
                return this.selectRoundRobin(healthyAgents);

            case LoadBalancingStrategy.LEAST_CONNECTIONS:
                return this.selectLeastConnections(healthyAgents);

            case LoadBalancingStrategy.WEIGHTED:
                return this.selectWeighted(healthyAgents);

            case LoadBalancingStrategy.RANDOM:
                return this.selectRandom(healthyAgents);

            case LoadBalancingStrategy.CONSISTENT_HASH:
                // Consistent hashing requires a key, using random for now
                return this.selectRandom(healthyAgents);

            default:
                return healthyAgents[0];
        }
    }

    /**
     * Get registry statistics
     * @returns Registry stats
     */
    getStats() {
        const definitions = this.storage.definitions.size;
        const instances = this.storage.instances.size;
        const healthyInstances = Array.from(this.storage.instances.values())
            .filter(instance => instance.healthStatus === HealthStatus.HEALTHY).length;

        const instancesByType = new Map<string, number>();
        const instancesByState = new Map<AgentState, number>();

        for (const instance of this.storage.instances.values()) {
            const definition = this.storage.definitions.get(instance.definitionId);
            if (definition) {
                const count = instancesByType.get(definition.type) || 0;
                instancesByType.set(definition.type, count + 1);
            }

            const stateCount = instancesByState.get(instance.state) || 0;
            instancesByState.set(instance.state, stateCount + 1);
        }

        return {
            definitions,
            instances,
            healthyInstances,
            unhealthyInstances: instances - healthyInstances,
            instancesByType: Object.fromEntries(instancesByType),
            instancesByState: Object.fromEntries(instancesByState)
        };
    }

    /**
     * Shutdown the registry
     */
    async shutdown(): Promise<void> {
        // Stop all health checks
        for (const [instanceId, interval] of this.storage.healthChecks) {
            clearInterval(interval);
        }
        this.storage.healthChecks.clear();

        // Clear all data
        this.storage.definitions.clear();
        this.storage.instances.clear();
        this.storage.registrations.clear();

        this.logger.info('Agent registry shutdown complete');
    }

    // Private methods

    /**
     * Validate agent definition
     * @param definition - Definition to validate
     */
    private validateAgentDefinition(definition: AgentDefinition): void {
        if (!definition.id || !definition.name || !definition.type || !definition.version) {
            throw new ValidationError('Invalid agent definition: missing required fields');
        }

        if (!definition.capabilities || definition.capabilities.length === 0) {
            throw new ValidationError('Invalid agent definition: must have at least one capability');
        }

        if (!definition.contract) {
            throw new ValidationError('Invalid agent definition: missing contract');
        }
    }

    /**
     * Validate agent instance
     * @param instance - Instance to validate
     */
    private validateAgentInstance(instance: AgentInstance): void {
        if (!instance.id || !instance.instanceId || !instance.definitionId) {
            throw new ValidationError('Invalid agent instance: missing required fields');
        }

        if (!instance.host || !instance.port) {
            throw new ValidationError('Invalid agent instance: missing host/port information');
        }
    }

    /**
     * Start health monitoring for an instance
     * @param instance - Agent instance
     */
    private startHealthMonitoring(instance: AgentInstance): void {
        const interval = setInterval(async () => {
            try {
                const health = await this.checkHealth(instance.instanceId);
                const currentInstance = this.storage.instances.get(instance.instanceId);

                if (currentInstance && currentInstance.healthStatus !== health) {
                    currentInstance.healthStatus = health;
                    this.emit('health:changed', {
                        instanceId: instance.instanceId,
                        previousHealth: instance.healthStatus,
                        currentHealth: health
                    });
                }
            } catch (error) {
                this.logger.error(`Health check failed for ${instance.instanceId}:`, error);
            }
        }, this.healthCheckInterval);

        this.storage.healthChecks.set(instance.instanceId, interval);
    }

    /**
     * Stop health monitoring for an instance
     * @param instanceId - Instance ID
     */
    private stopHealthMonitoring(instanceId: string): void {
        const interval = this.storage.healthChecks.get(instanceId);
        if (interval) {
            clearInterval(interval);
            this.storage.healthChecks.delete(instanceId);
        }
    }

    /**
     * Start cleanup interval for expired registrations
     */
    private startCleanupInterval(): void {
        setInterval(() => {
            const now = Date.now();
            const expiredInstances: string[] = [];

            for (const [instanceId, registration] of this.storage.registrations) {
                if (registration.expiresAt.getTime() < now) {
                    expiredInstances.push(instanceId);
                }
            }

            for (const instanceId of expiredInstances) {
                this.logger.warn(`Registration expired for instance: ${instanceId}`);
                this.deregisterInstance(instanceId).catch(error => {
                    this.logger.error(`Failed to deregister expired instance ${instanceId}:`, error);
                });
            }
        }, 60000); // Check every minute
    }

    /**
     * Generate renewal token
     * @returns Renewal token
     */
    private generateRenewalToken(): string {
        return Math.random().toString(36).substring(2) + Date.now().toString(36);
    }

    /**
     * Select instance using round-robin
     * @param agents - Available agents
     * @returns Selected agent
     */
    private selectRoundRobin(agents: AgentInstance[]): AgentInstance {
        const key = agents.map(a => a.instanceId).sort().join(',');
        const currentIndex = this.loadBalancerState.roundRobinIndexes.get(key) || 0;
        const selectedAgent = agents[currentIndex];

        const nextIndex = (currentIndex + 1) % agents.length;
        this.loadBalancerState.roundRobinIndexes.set(key, nextIndex);

        return selectedAgent;
    }

    /**
     * Select instance with least connections
     * @param agents - Available agents
     * @returns Selected agent
     */
    private selectLeastConnections(agents: AgentInstance[]): AgentInstance {
        let minConnections = Infinity;
        let selectedAgent = agents[0];

        for (const agent of agents) {
            const connections = this.loadBalancerState.connectionCounts.get(agent.instanceId) || 0;
            if (connections < minConnections) {
                minConnections = connections;
                selectedAgent = agent;
            }
        }

        return selectedAgent;
    }

    /**
     * Select instance using weighted distribution
     * @param agents - Available agents
     * @returns Selected agent
     */
    private selectWeighted(agents: AgentInstance[]): AgentInstance {
        const totalWeight = agents.reduce((sum, agent) => {
            return sum + (this.loadBalancerState.weights.get(agent.instanceId) || 1);
        }, 0);

        let random = Math.random() * totalWeight;

        for (const agent of agents) {
            const weight = this.loadBalancerState.weights.get(agent.instanceId) || 1;
            random -= weight;
            if (random <= 0) {
                return agent;
            }
        }

        return agents[agents.length - 1];
    }

    /**
     * Select random instance
     * @param agents - Available agents
     * @returns Selected agent
     */
    private selectRandom(agents: AgentInstance[]): AgentInstance {
        const index = Math.floor(Math.random() * agents.length);
        return agents[index];
    }
}