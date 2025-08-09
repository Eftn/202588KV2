// @ts-nocheck
/**
 * Enhanced Base Agent Class that bridges the type systems
 * 
 * This class extends the original BaseAgent but provides compatibility
 * with the local type system used by agent implementations
 */

import { BaseAgent, createAgentConfig, AgentContext, ProcessResult } from './BaseAgent';
import {
    AgentStatus,
    AgentType,
    AgentCategory,
    SystemLayer,
    MessageType,
    MessagePriority
} from './MasterOrchestrator';

import {
    IAgent,
    IAgentMessage,
    IExecutionContext,
    IExecutionResult,
    AgentLayer,
    MessagePriority as LocalMessagePriority,
    AgentStatus as LocalAgentStatus
} from './types';

import {
    agentLayerToSystemLayer,
    getAgentTypeForLayer,
    getAgentCategory,
    toMasterMessageType,
    toMasterMessagePriority,
    ExtendedMessageType
} from './type-compatibility';

/**
 * Enhanced configuration helper that accepts local types
 */
export function createEnhancedAgentConfig(
    id: string,
    name: string,
    layer: AgentLayer,
    description: string,
    capabilities: any[],
    dependencies: string[] = [],
    priority: number = 1
) {
    // Convert local types to MasterOrchestrator types
    const systemLayer = agentLayerToSystemLayer(layer);
    const agentType = getAgentTypeForLayer(layer, name);
    const agentCategory = getAgentCategory(name, layer);
    
    // Extract capability names if they're objects
    const capabilityNames = capabilities.map(cap => 
        typeof cap === 'string' ? cap : cap.name || 'unknown'
    );
    
    return createAgentConfig(
        id,
        name,
        agentType,
        agentCategory,
        systemLayer,
        capabilityNames,
        dependencies,
        priority
    );
}

/**
 * Enhanced Base Agent that provides compatibility layer
 */
export abstract class EnhancedBaseAgent extends BaseAgent {
    // Expose properties required by IAgent interface
    get id(): string { return this.context.config.id; }
    get name(): string { return this.context.config.name; }
    get layer(): AgentLayer { 
        // Convert SystemLayer back to AgentLayer for compatibility
        const layerMap: Record<string, AgentLayer> = {
            'LAYER_1_PERCEPTION': AgentLayer.PERCEPTION,
            'LAYER_2_INTELLIGENCE': AgentLayer.INTELLIGENCE,
            'LAYER_3_AUTH_ROUTING': AgentLayer.AUTHENTICATION_ROUTING,
            'LAYER_4_DATA_INTEGRITY': AgentLayer.DATA_INTEGRITY,
            'LAYER_5_EXECUTION': AgentLayer.EXECUTION,
            'LAYER_6_RECOVERY': AgentLayer.RECOVERY_RESILIENCE,
            'LAYER_7_FEEDBACK': AgentLayer.FEEDBACK,
            'LAYER_8_OFFLINE': AgentLayer.OFFLINE
        };
        return layerMap[this.context.config.layer] || AgentLayer.PERCEPTION;
    }
    get status(): LocalAgentStatus {
        // Convert MasterOrchestrator AgentStatus to local AgentStatus
        const statusMap: Record<AgentStatus, LocalAgentStatus> = {
            [AgentStatus.INITIALIZING]: LocalAgentStatus.INITIALIZING,
            [AgentStatus.READY]: LocalAgentStatus.READY,
            [AgentStatus.ACTIVE]: LocalAgentStatus.EXECUTING,
            [AgentStatus.PROCESSING]: LocalAgentStatus.EXECUTING,
            [AgentStatus.ERROR]: LocalAgentStatus.ERROR,
            [AgentStatus.OFFLINE]: LocalAgentStatus.SHUTDOWN,
            [AgentStatus.MAINTENANCE]: LocalAgentStatus.SHUTDOWN
        };
        return statusMap[this.context.config.status] || LocalAgentStatus.IDLE;
    }
    get capabilities(): any[] {
        return this.context.config.capabilities.map(cap => ({ name: cap }));
    }

    /**
     * Implement getStatus method required by IAgent
     */
    getStatus(): LocalAgentStatus {
        return this.context.config.status;
    }

    /**
     * Bridge method to handle IAgent execute interface
     */
    async execute(context: IExecutionContext, ...args: any[]): Promise<IExecutionResult> {
        // Convert IExecutionContext to request format expected by BaseAgent
        const request = {
            ...context,
            args
        };
        
        const result = await this.process(request);
        
        // Convert ProcessResult to IExecutionResult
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

    /**
     * Bridge method to handle IAgent communicate interface
     */
    async communicate(message: IAgentMessage): Promise<void> {
        // Convert IAgentMessage to internal message handling
        if (this.onMessage !== EnhancedBaseAgent.prototype.onMessage) {
            await this.onMessage(message);
        }
    }

    /**
     * Override handleMessage to work with both message types
     */
    async handleMessage(message: any): Promise<any> {
        // Check if it's an IAgentMessage or IAgentMessage
        if ('timestamp' in message && typeof message.timestamp === 'number') {
            // It's an IAgentMessage
            const iMessage = message as IAgentMessage;
            if (this.onMessage !== EnhancedBaseAgent.prototype.onMessage) {
                await this.onMessage(iMessage);
            }
            return;
        }
        
        // It's an IAgentMessage from BaseAgent
        return super.handleMessage(message);
    }

    /**
     * Bridge method for getHealth
     */
    async getHealth(): Promise<{ healthy: boolean; details?: any }> {
        const metrics = this.context.metrics;
        const errorRate = metrics.failedRequests / (metrics.totalRequests || 1);
        const healthy = errorRate < 0.1 && this.context.config.status !== AgentStatus.ERROR;
        
        return {
            healthy,
            details: {
                status: this.context.config.status,
                metrics,
                uptime: Date.now() - this.context.metrics.lastProcessedAt?.getTime()
            }
        };
    }

    /**
     * Enhanced sendMessage that accepts custom message types
     */
    async sendMessage(
        to: string | string[],
        type: ExtendedMessageType,
        payload: any,
        priority?: LocalMessagePriority | MessagePriority
    ): Promise<void> {
        // Use default priority if not provided
        const actualPriority = priority !== undefined ? priority : LocalMessagePriority.NORMAL;
        
        await super.sendMessage(
            to,
            toMasterMessageType(type),
            payload,
            toMasterMessagePriority(actualPriority)
        );
    }

    /**
     * Default implementations for common agent patterns
     */
    protected async onExecute(context: IExecutionContext, ...args: any[]): Promise<any> {
        // Default implementation - override in specific agents
        return { success: true, data: null };
    }

    protected async onMessage(message: IAgentMessage): Promise<void> {
        // Default implementation - override in specific agents
        this.log('info', `Received message: ${message.type}`, message);
    }

    protected async onHealthCheck(): Promise<any> {
        // Default implementation - override in specific agents
        return this.context.metrics;
    }

    /**
     * Implement abstract methods from BaseAgent with sensible defaults
     */
    protected async onProcess(request: any): Promise<any> {
        // If agent implements onExecute, use that
        if (this.onExecute !== EnhancedBaseAgent.prototype.onExecute) {
            return this.onExecute(request, ...(request.args || []));
        }
        
        // Otherwise, return a default response
        return { success: true, data: request };
    }

    protected async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        // Default validation - can be overridden
        if (!request) {
            return { isValid: false, error: 'Request is required' };
        }
        
        if (request.requestId && typeof request.requestId !== 'string') {
            return { isValid: false, error: 'Invalid requestId' };
        }
        
        return { isValid: true };
    }

    protected calculateConfidence(result: any): number {
        // Default confidence calculation - can be overridden
        if (!result) return 0;
        if (result.error) return 0;
        if (result.success === false) return 25;
        if (result.data === null || result.data === undefined) return 50;
        
        // Base confidence on data completeness
        let confidence = 75;
        
        if (result.data && typeof result.data === 'object') {
            const keys = Object.keys(result.data);
            if (keys.length > 5) confidence = 85;
            if (keys.length > 10) confidence = 95;
        }
        
        return confidence;
    }

    /**
     * Helper to handle different message types in a type-safe way
     */
    protected async handleTypedMessage<T extends ExtendedMessageType>(
        message: IAgentMessage,
        handlers: Partial<Record<T, (payload: any) => Promise<void>>>
    ): Promise<void> {
        const handler = handlers[message.type as T];
        if (handler) {
            await handler(message.payload);
        } else {
            this.log('warn', `Unhandled message type: ${message.type}`);
        }
    }
}

/**
 * Re-export types for convenience
 */
export type { AgentContext, ProcessResult } from './BaseAgent';
export type { IAgentMessage, IExecutionContext, IExecutionResult } from './types';