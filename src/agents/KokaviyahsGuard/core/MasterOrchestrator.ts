/**
 * Master Orchestrator for KokaviYAH'sGuard Ultimate System
 * Manages and coordinates all 93+ AI agents across the platform
 */

console.log('[MasterOrchestrator] Module loading started');

import { EventEmitter } from '../../../utils/BrowserEventEmitter';
console.log('[MasterOrchestrator] EventEmitter imported');
import { v4 as uuidv4 } from 'uuid';
import { MessagePriority } from './types';

// System Layer enum definition
export enum SystemLayer {
    PERCEPTION = 'PERCEPTION',
    INTELLIGENCE = 'INTELLIGENCE',
    AUTHENTICATION = 'AUTHENTICATION',
    DATA_INTEGRITY = 'DATA_INTEGRITY',
    EXECUTION = 'EXECUTION',
    RECOVERY = 'RECOVERY',
    FEEDBACK = 'FEEDBACK',
    OFFLINE = 'OFFLINE',
    SUPERAGENT_LAYER = 'SUPERAGENT_LAYER',
    // Legacy layer names for compatibility
    LAYER_1_PERCEPTION = 'PERCEPTION',
    LAYER_2_INTELLIGENCE = 'INTELLIGENCE',
    LAYER_3_AUTH_ROUTING = 'AUTHENTICATION',
    LAYER_4_DATA_INTEGRITY = 'DATA_INTEGRITY',
    LAYER_5_EXECUTION = 'EXECUTION',
    LAYER_6_RECOVERY = 'RECOVERY',
    LAYER_7_FEEDBACK = 'FEEDBACK',
    LAYER_8_OFFLINE = 'OFFLINE'
}

// Agent types and interfaces
export interface AgentConfig {
    id: string;
    name: string;
    type: AgentType;
    category: AgentCategory;
    layer: SystemLayer;
    capabilities: string[];
    dependencies: string[];
    priority: number;
    status: AgentStatus;
    performance: AgentPerformance;
}

export enum AgentType {
    // KokaviYAH'sGuard Original
    UI_STATE_DETECTOR = 'UI_STATE_DETECTOR',
    ERROR_DETECTOR = 'ERROR_DETECTOR',
    PERFORMANCE_MONITOR = 'PERFORMANCE_MONITOR',
    USER_BEHAVIOR_TRACKER = 'USER_BEHAVIOR_TRACKER',
    DATA_SYNTHESIS = 'DATA_SYNTHESIS',
    TEMPORAL_DATA = 'TEMPORAL_DATA',
    PERSONA_DATA = 'PERSONA_DATA',
    PATTERN_ANALYZER = 'PATTERN_ANALYZER',

    // ClaimIQ Clinical Intelligence
    DR_CLARA_AI = 'DR_CLARA_AI',
    DIAGNOSIS_PRO = 'DIAGNOSIS_PRO',
    PROCEDURE_HAWK = 'PROCEDURE_HAWK',
    PHARMA_GUIDE = 'PHARMA_GUIDE',
    LAB_SENTINEL = 'LAB_SENTINEL',
    SURGERY_SCOUT = 'SURGERY_SCOUT',
    EMERGENCY_EYE = 'EMERGENCY_EYE',
    RADIOLOGY_REX = 'RADIOLOGY_REX',
    THERAPY_TRACKER = 'THERAPY_TRACKER',

    // ClaimIQ Financial Intelligence
    COST_CUTTER_AI = 'COST_CUTTER_AI',
    REVENUE_REX = 'REVENUE_REX',
    CONTRACT_COP = 'CONTRACT_COP',
    BUNDLE_BOSS = 'BUNDLE_BOSS',
    PAYMENT_PRO = 'PAYMENT_PRO',
    FRAUD_FIGHTER = 'FRAUD_FIGHTER',
    WASTE_WATCHER = 'WASTE_WATCHER',
    ROI_RANGER = 'ROI_RANGER',

    // Generic agent types for layers
    AUTH_AGENT = 'AUTH_AGENT',
    DATA_AGENT = 'DATA_AGENT',
    EXECUTION_AGENT = 'EXECUTION_AGENT',
    FEEDBACK_AGENT = 'FEEDBACK_AGENT',
    RECOVERY_AGENT = 'RECOVERY_AGENT',
    PERCEPTION_AGENT = 'PERCEPTION_AGENT',
    INTELLIGENCE_AGENT = 'INTELLIGENCE_AGENT',
    OFFLINE_AGENT = 'OFFLINE_AGENT',
    GENERIC_AGENT = 'GENERIC_AGENT'
}

export enum AgentCategory {
    PERCEPTION = 'PERCEPTION',
    INTELLIGENCE = 'INTELLIGENCE',
    AUTH_ROUTING = 'AUTH_ROUTING',
    DATA_INTEGRITY = 'DATA_INTEGRITY',
    EXECUTION = 'EXECUTION',
    RECOVERY = 'RECOVERY',
    FEEDBACK = 'FEEDBACK',
    OFFLINE = 'OFFLINE',
    CLINICAL = 'CLINICAL',
    FINANCIAL = 'FINANCIAL',
    COMPLIANCE = 'COMPLIANCE',
    APPEALS = 'APPEALS',
    INNOVATION = 'INNOVATION',
    AUDIT_AUTOMATION = 'AUDIT_AUTOMATION',
    SYSTEM_ENHANCEMENT = 'SYSTEM_ENHANCEMENT'
}

export enum AgentStatus {
    INITIALIZING = 'INITIALIZING',
    READY = 'READY',
    ACTIVE = 'ACTIVE',
    PROCESSING = 'PROCESSING',
    ERROR = 'ERROR',
    OFFLINE = 'OFFLINE',
    MAINTENANCE = 'MAINTENANCE'
}

export interface AgentPerformance {
    responseTime: number;
    accuracy: number;
    successRate: number;
    errorRate: number;
    lastActive: Date;
    totalProcessed: number;
}

export interface IAgentMessage {
    id: string;
    from: string;
    to: string | string[];
    type: MessageType;
    priority: MessagePriority;
    payload: any;
    timestamp: Date;
    requiresResponse: boolean;
    timeout?: number;
}

export enum MessageType {
    COMMAND = 'COMMAND',
    QUERY = 'QUERY',
    RESPONSE = 'RESPONSE',
    EVENT = 'EVENT',
    ERROR = 'ERROR',
    HEARTBEAT = 'HEARTBEAT'
}

export class MasterOrchestrator extends EventEmitter {
    private agents: Map<string, AgentConfig> = new Map();
    private messageQueue: Map<MessagePriority, IAgentMessage[]> = new Map();
    private activeProcesses: Map<string, any> = new Map();
    private systemHealth: SystemHealth;
    private isRunning: boolean = false;

    constructor() {
        super();
        this.initializeMessageQueues();
        this.systemHealth = {
            uptime: 0,
            totalAgents: 0,
            activeAgents: 0,
            errorRate: 0,
            avgResponseTime: 0,
            memoryUsage: 0,
            cpuUsage: 0
        };
    }

    /**
     * Initialize the Master Orchestrator and all agents
     */
    async initialize(): Promise<void> {
        console.log('🚀 Initializing KokaviYAH\'sGuard Master Orchestrator...');

        try {
            // Initialize core infrastructure
            await this.initializeInfrastructure();

            // Register all 93+ agents
            await this.registerAllAgents();

            // Initialize superagent groups
            await this.initializeSuperagents();

            // Start health monitoring
            this.startHealthMonitoring();

            // Start message processing
            this.startMessageProcessor();

            this.isRunning = true;
            console.log('✅ Master Orchestrator initialized successfully');
            console.log(`📊 Total agents registered: ${this.agents.size}`);

            this.emit('initialized', {
                totalAgents: this.agents.size,
                timestamp: new Date()
            });
        } catch (error) {
            console.error('❌ Failed to initialize Master Orchestrator:', error);
            throw error;
        }
    }

    /**
     * Register an agent with the orchestrator
     */
    registerAgent(config: AgentConfig): void {
        if (this.agents.has(config.id)) {
            throw new Error(`Agent ${config.id} already registered`);
        }

        this.agents.set(config.id, {
            ...config,
            status: AgentStatus.INITIALIZING,
            performance: {
                responseTime: 0,
                accuracy: 100,
                successRate: 100,
                errorRate: 0,
                lastActive: new Date(),
                totalProcessed: 0
            }
        });

        console.log(`✅ Registered agent: ${config.name} (${config.id})`);
        this.emit('agentRegistered', config);
    }

    /**
     * Send a message to one or more agents
     */
    async sendMessage(message: Omit<IAgentMessage, 'id' | 'timestamp'>): Promise<any> {
        const fullMessage: IAgentMessage = {
            ...message,
            id: uuidv4(),
            timestamp: new Date()
        };

        // Add to appropriate priority queue
        const queue = this.messageQueue.get(message.priority) || [];
        queue.push(fullMessage);
        this.messageQueue.set(message.priority, queue);

        // If expecting response, wait for it
        if (message.requiresResponse) {
            return this.waitForResponse(fullMessage.id, message.timeout || 5000);
        }

        return { messageId: fullMessage.id, queued: true };
    }

    /**
     * Get agent by ID
     */
    getAgent(agentId: string): AgentConfig | undefined {
        return this.agents.get(agentId);
    }

    /**
     * Get agents by category
     */
    getAgentsByCategory(category: AgentCategory): AgentConfig[] {
        return Array.from(this.agents.values()).filter(
            agent => agent.category === category
        );
    }

    /**
     * Get agents by layer
     */
    getAgentsByLayer(layer: SystemLayer): AgentConfig[] {
        return Array.from(this.agents.values()).filter(
            agent => agent.layer === layer
        );
    }

    /**
     * Update agent status
     */
    updateAgentStatus(agentId: string, status: AgentStatus): void {
        const agent = this.agents.get(agentId);
        if (agent) {
            agent.status = status;
            this.emit('agentStatusChanged', { agentId, status });
        }
    }

    /**
     * Get system health metrics
     */
    getSystemHealth(): SystemHealth {
        return {
            ...this.systemHealth,
            totalAgents: this.agents.size,
            activeAgents: Array.from(this.agents.values()).filter(
                a => a.status === AgentStatus.ACTIVE || a.status === AgentStatus.PROCESSING
            ).length
        };
    }

    /**
     * Shutdown the orchestrator
     */
    async shutdown(): Promise<void> {
        console.log('🛑 Shutting down Master Orchestrator...');

        this.isRunning = false;

        // Notify all agents
        await this.broadcastMessage({
            from: 'MASTER_ORCHESTRATOR',
            to: 'ALL_AGENTS',
            type: MessageType.COMMAND,
            priority: MessagePriority.CRITICAL,
            payload: { command: 'SHUTDOWN' },
            requiresResponse: false
        });

        // Clear all queues
        this.messageQueue.clear();
        this.activeProcesses.clear();

        console.log('✅ Master Orchestrator shutdown complete');
        this.emit('shutdown');
    }

    /**
     * Private methods
     */
    private initializeMessageQueues(): void {
        this.messageQueue.set(MessagePriority.CRITICAL, []);
        this.messageQueue.set(MessagePriority.HIGH, []);
        this.messageQueue.set(MessagePriority.NORMAL, []);
        this.messageQueue.set(MessagePriority.LOW, []);
    }

    private async initializeInfrastructure(): Promise<void> {
        // Initialize Firebase connection
        // Initialize Claude AI connection
        // Initialize caching layer
        // Initialize monitoring systems
        console.log('📦 Infrastructure initialized');
    }

    private async registerAllAgents(): Promise<void> {
        // This will be expanded to register all 93+ agents
        // For now, registering a few examples

        // Perception Layer agents
        this.registerAgent({
            id: 'ui-state-detector',
            name: 'UI State Detector',
            type: AgentType.UI_STATE_DETECTOR,
            category: AgentCategory.PERCEPTION,
            layer: SystemLayer.LAYER_1_PERCEPTION,
            capabilities: ['UI monitoring', 'State detection', 'Anomaly detection'],
            dependencies: [],
            priority: 1,
            status: AgentStatus.INITIALIZING,
            performance: {} as AgentPerformance
        });

        // Clinical Intelligence agents
        this.registerAgent({
            id: 'dr-clara-ai',
            name: 'Dr. Clara AI',
            type: AgentType.DR_CLARA_AI,
            category: AgentCategory.CLINICAL,
            layer: SystemLayer.LAYER_2_INTELLIGENCE,
            capabilities: ['Medical necessity validation', 'Clinical appropriateness'],
            dependencies: ['data-synthesis'],
            priority: 1,
            status: AgentStatus.INITIALIZING,
            performance: {} as AgentPerformance
        });

        // More agents will be registered here...
    }

    private async initializeSuperagents(): Promise<void> {
        // Initialize superagent orchestrators
        console.log('🦸 Initializing superagent groups...');
    }

    private startHealthMonitoring(): void {
        window.setInterval(() => {
            this.updateSystemHealth();
        }, 5000); // Update every 5 seconds
    }

    private updateSystemHealth(): void {
        const agents = Array.from(this.agents.values());
        const activeAgents = agents.filter(a =>
            a.status === AgentStatus.ACTIVE || a.status === AgentStatus.PROCESSING
        );

        const totalResponseTime = agents.reduce((sum, a) =>
            sum + a.performance.responseTime, 0
        );

        // Check if running in browser environment
        const isBrowser = typeof window !== 'undefined' && typeof process === 'undefined';
        
        // Use browser-safe alternatives for Node.js specific functions
        let uptime = 0;
        let memoryUsage = 0;
        
        if (!isBrowser && typeof process !== 'undefined') {
            try {
                uptime = process.uptime();
                memoryUsage = process.memoryUsage().heapUsed / 1024 / 1024; // MB
            } catch (error) {
                console.warn('Failed to get process metrics:', error);
            }
        } else {
            // Browser fallback: use performance API for uptime
            if (typeof performance !== 'undefined' && performance.now) {
                uptime = performance.now() / 1000; // Convert to seconds
            }
            // Browser fallback: estimate memory usage if available
            if (typeof performance !== 'undefined' && (performance as any).memory) {
                memoryUsage = ((performance as any).memory.usedJSHeapSize || 0) / 1024 / 1024; // MB
            }
        }

        this.systemHealth = {
            uptime: uptime,
            totalAgents: agents.length,
            activeAgents: activeAgents.length,
            errorRate: agents.reduce((sum, a) => sum + a.performance.errorRate, 0) / agents.length,
            avgResponseTime: totalResponseTime / agents.length,
            memoryUsage: memoryUsage,
            cpuUsage: 0 // Would need proper CPU monitoring
        };

        this.emit('healthUpdate', this.systemHealth);
    }

    private startMessageProcessor(): void {
        window.setInterval(() => {
            this.processMessageQueues();
        }, 10); // Process every 10ms for near real-time
    }

    private async processMessageQueues(): Promise<void> {
        if (!this.isRunning) return;

        // Process in priority order
        for (const priority of [
            MessagePriority.CRITICAL,
            MessagePriority.HIGH,
            MessagePriority.NORMAL,
            MessagePriority.LOW
        ]) {
            const queue = this.messageQueue.get(priority) || [];
            if (queue.length > 0) {
                const message = queue.shift();
                if (message) {
                    await this.processMessage(message);
                }
            }
        }
    }

    private async processMessage(message: IAgentMessage): Promise<void> {
        // Route message to appropriate agent(s)
        const recipients = Array.isArray(message.to) ? message.to : [message.to];

        for (const recipient of recipients) {
            if (recipient === 'ALL_AGENTS') {
                // Broadcast to all agents
                for (const agent of this.agents.values()) {
                    this.deliverMessage(agent.id, message);
                }
            } else {
                this.deliverMessage(recipient, message);
            }
        }
    }

    private deliverMessage(agentId: string, message: IAgentMessage): void {
        const agent = this.agents.get(agentId);
        if (agent && agent.status === AgentStatus.ACTIVE) {
            // In real implementation, this would send to the actual agent
            this.emit('messageDelivered', { agentId, message });
        }
    }

    private async waitForResponse(messageId: string, timeout: number): Promise<any> {
        return new Promise((resolve, reject) => {
            const timer = window.setTimeout(() => {
                reject(new Error(`Response timeout for message ${messageId}`));
            }, timeout);

            const handler = (response: any) => {
                if (response.inResponseTo === messageId) {
                    window.clearTimeout(timer);
                    this.removeListener('messageResponse', handler);
                    resolve(response);
                }
            };

            this.on('messageResponse', handler);
        });
    }

    private async broadcastMessage(message: Omit<IAgentMessage, 'id' | 'timestamp'>): Promise<void> {
        await this.sendMessage(message);
    }
}

interface SystemHealth {
    uptime: number;
    totalAgents: number;
    activeAgents: number;
    errorRate: number;
    avgResponseTime: number;
    memoryUsage: number;
    cpuUsage: number;
}

// Create singleton instance lazily to avoid circular dependency issues
let _masterOrchestrator: MasterOrchestrator | null = null;

export function getMasterOrchestrator(): MasterOrchestrator {
    if (!_masterOrchestrator) {
        _masterOrchestrator = new MasterOrchestrator();
    }
    return _masterOrchestrator;
}

// Export a getter that creates the instance lazily
export const masterOrchestrator = {
    get instance() {
        return getMasterOrchestrator();
    },
    
    // Proxy methods to maintain compatibility
    registerAgent(config: AgentConfig): void {
        return getMasterOrchestrator().registerAgent(config);
    },
    
    updateAgentStatus(agentId: string, status: AgentStatus): void {
        return getMasterOrchestrator().updateAgentStatus(agentId, status);
    },
    
    sendMessage(message: Omit<IAgentMessage, 'id' | 'timestamp'>): Promise<any> {
        return getMasterOrchestrator().sendMessage(message);
    },
    
    initialize(): Promise<void> {
        return getMasterOrchestrator().initialize();
    },
    
    getSystemHealth(): SystemHealth {
        return getMasterOrchestrator().getSystemHealth();
    },
    
    shutdown(): Promise<void> {
        return getMasterOrchestrator().shutdown();
    }
};

// Re-export MessagePriority from types
export { MessagePriority } from './types';