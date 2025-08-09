/**
 * Adapter to make KokaviyahsGuard agents compatible with the main IAgent interface
 */

import { EventEmitter } from 'events';
import { 
    IAgent, 
    IAgentCapability, 
    IExecutionContext, 
    IExecutionResult, 
    IAgentMessage,
    AgentStatus as CoreAgentStatus,
    AgentLayer as CoreAgentLayer,
    MessagePriority as CoreMessagePriority
} from '../core/types';
import { BaseAgent } from './BaseAgent';
import {
    // @ts-ignore - TODO: Fix missing import

    AgentConfig,
    AgentStatus,
    SystemLayer,
    MessagePriority
} from './MasterOrchestrator';

/**
 * Maps KokaviyahsGuard AgentStatus to Core AgentStatus
 */
function mapAgentStatus(status: AgentStatus): CoreAgentStatus {
    const statusMap: Record<AgentStatus, CoreAgentStatus> = {
        [AgentStatus.INITIALIZING]: CoreAgentStatus.INITIALIZING,
        [AgentStatus.READY]: CoreAgentStatus.READY,
        [AgentStatus.ACTIVE]: CoreAgentStatus.READY,
        [AgentStatus.PROCESSING]: CoreAgentStatus.EXECUTING,
        [AgentStatus.ERROR]: CoreAgentStatus.ERROR,
        [AgentStatus.OFFLINE]: CoreAgentStatus.SHUTDOWN,
        [AgentStatus.MAINTENANCE]: CoreAgentStatus.SHUTDOWN
    };
    return statusMap[status] || CoreAgentStatus.ERROR;
}

/**
 * Maps SystemLayer to CoreAgentLayer
 */
function mapSystemLayer(layer: SystemLayer): CoreAgentLayer {
    const layerMap: Record<SystemLayer, CoreAgentLayer> = {
        [SystemLayer.LAYER_1_PERCEPTION]: CoreAgentLayer.PERCEPTION,
        [SystemLayer.LAYER_2_INTELLIGENCE]: CoreAgentLayer.INTELLIGENCE,
        [SystemLayer.LAYER_3_AUTH_ROUTING]: CoreAgentLayer.AUTHENTICATION_ROUTING,
        [SystemLayer.LAYER_4_DATA_INTEGRITY]: CoreAgentLayer.DATA_INTEGRITY,
        [SystemLayer.LAYER_5_EXECUTION]: CoreAgentLayer.EXECUTION,
        [SystemLayer.LAYER_6_RECOVERY]: CoreAgentLayer.RECOVERY_RESILIENCE,
        [SystemLayer.LAYER_7_FEEDBACK]: CoreAgentLayer.FEEDBACK,
        [SystemLayer.LAYER_8_OFFLINE]: CoreAgentLayer.OFFLINE,
        [SystemLayer.SUPERAGENT_LAYER]: CoreAgentLayer.INTELLIGENCE
    };
    return layerMap[layer] || CoreAgentLayer.EXECUTION;
}

/**
 * Maps MessagePriority between systems
 */
function mapMessagePriority(priority: CoreMessagePriority): MessagePriority {
    // Core system uses numeric values, KokaviyahsGuard uses different numeric values
    switch (priority) {
        case CoreMessagePriority.CRITICAL:
            return MessagePriority.CRITICAL;
        case CoreMessagePriority.HIGH:
            return MessagePriority.HIGH;
        case CoreMessagePriority.NORMAL:
            return MessagePriority.NORMAL;
        case CoreMessagePriority.LOW:
            return MessagePriority.LOW;
        default:
            return MessagePriority.NORMAL;
    }
}

/**
 * Maps KokaviyahsGuard MessagePriority to Core MessagePriority
 */
function mapMessagePriorityToCore(priority: MessagePriority): CoreMessagePriority {
    switch (priority) {
        case MessagePriority.CRITICAL:
            return CoreMessagePriority.CRITICAL;
        case MessagePriority.HIGH:
            return CoreMessagePriority.HIGH;
        case MessagePriority.NORMAL:
            return CoreMessagePriority.NORMAL;
        case MessagePriority.LOW:
            return CoreMessagePriority.LOW;
        default:
            return CoreMessagePriority.NORMAL;
    }
}

/**
 * Adapter class that wraps KokaviyahsGuard agents to implement IAgent
 */
export class KokaviyahsGuardAgentAdapter extends EventEmitter implements IAgent {
    private agent: BaseAgent;
    private config: AgentConfig;
    
    constructor(agent: BaseAgent, config: AgentConfig) {
        super();
        this.agent = agent;
        // @ts-ignore - TODO: Fix property access

        this.config = config;
    }
    
    // IAgent required properties
    get id(): string {
        return this.config.id;
    }
    
    get name(): string {
        return this.config.name;
    }
    
    get layer(): CoreAgentLayer {
        return mapSystemLayer(this.config.layer);
    }
    
    get status(): CoreAgentStatus {
        return mapAgentStatus(this.config.status);
    }
    
    get capabilities(): IAgentCapability[] {
        return this.config.capabilities.map(cap => ({
            name: cap,
            description: cap,
            version: '1.0.0'
        }));
    }
    
    // IAgent required methods
    async initialize(config?: any): Promise<void> {
        await this.agent.initialize();
    }
    
    async execute(context: IExecutionContext, ...args: any[]): Promise<IExecutionResult> {
        const result = await this.agent.process({
            context,
            args
        });
        
        return {
            success: result.success,
            data: result.data,
            error: result.error,
            duration: result.processingTime,
            metadata: {
                confidence: result.confidence
            }
        };
    }
    
    async communicate(message: IAgentMessage): Promise<void> {
        await this.agent.handleMessage({
            id: message.id,
            from: message.from,
            to: message.to,
            type: message.type as any,
            priority: mapMessagePriority(message.priority),
            payload: message.payload,
            timestamp: new Date(message.timestamp),
            requiresResponse: false
        });
    }
    
    async shutdown(): Promise<void> {
        await this.agent.shutdown();
    }
    
    getStatus(): CoreAgentStatus {
        return mapAgentStatus(this.config.status);
    }
    
    async getHealth(): Promise<{ healthy: boolean; details?: any }> {
        const status = this.config.status;
        const healthy = status === AgentStatus.READY || 
                       status === AgentStatus.ACTIVE || 
                       status === AgentStatus.PROCESSING;
        
        return {
            healthy,
            details: {
                status,
                performance: this.config.performance
            }
        };
    }
    
    async sendMessage(
        to: string | string[], 
        type: string, 
        payload: any, 
        priority?: CoreMessagePriority
    ): Promise<void> {
        const mappedPriority = priority ? mapMessagePriority(priority) : MessagePriority.NORMAL;
            
        await this.agent.sendMessage(to, type as any, payload, mappedPriority);
    }
    
    async handleMessage(message: IAgentMessage): Promise<void> {
        await this.communicate(message);
    }
}

/**
 * Factory function to create adapted agents
 */
export function createAdaptedAgent(agent: BaseAgent, config: AgentConfig): IAgent {
    return new KokaviyahsGuardAgentAdapter(agent, config);
}