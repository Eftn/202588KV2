/**
 * Type Compatibility Layer
 * 
 * This module provides type conversions and mappings between the two type systems:
 * 1. MasterOrchestrator types (used by BaseAgent)
 * 2. Local core/types.ts types (used by agent implementations)
 */

import {
    MessageType as MasterMessageType,
    AgentType,
    AgentCategory,
    SystemLayer,
    MessagePriority as MasterMessagePriority
} from './MasterOrchestrator';

import {
    AgentLayer,
    MessagePriority as LocalMessagePriority
} from './types';

// Import all custom message types
import { AuthMessageType } from '../agents/authentication/types';
import { PerceptionMessageType } from '../agents/perception/types';
import { DataIntegrityMessageType } from '../agents/dataintegrity/types';
import { RecoveryMessageType } from '../agents/recovery/types';
import { FeedbackMessageType } from '../agents/feedback/types';
import { OfflineMessageType } from '../agents/offline/types';

/**
 * Extended MessageType that includes all custom message types
 */
export type ExtendedMessageType = 
    | MasterMessageType 
    | AuthMessageType 
    | PerceptionMessageType
    | DataIntegrityMessageType
    | RecoveryMessageType
    | FeedbackMessageType
    | OfflineMessageType
    | string; // Allow string for custom types

/**
 * Convert AgentLayer to SystemLayer
 */
export function agentLayerToSystemLayer(layer: AgentLayer): SystemLayer {
    const mapping: Record<AgentLayer, SystemLayer> = {
        [AgentLayer.PERCEPTION]: SystemLayer.LAYER_1_PERCEPTION,
        [AgentLayer.INTELLIGENCE]: SystemLayer.LAYER_2_INTELLIGENCE,
        [AgentLayer.AUTHENTICATION_ROUTING]: SystemLayer.LAYER_3_AUTH_ROUTING,
        [AgentLayer.DATA_INTEGRITY]: SystemLayer.LAYER_4_DATA_INTEGRITY,
        [AgentLayer.EXECUTION]: SystemLayer.LAYER_5_EXECUTION,
        [AgentLayer.RECOVERY_RESILIENCE]: SystemLayer.LAYER_6_RECOVERY,
        [AgentLayer.FEEDBACK]: SystemLayer.LAYER_7_FEEDBACK,
        [AgentLayer.OFFLINE]: SystemLayer.LAYER_8_OFFLINE
    };
    return mapping[layer] || SystemLayer.LAYER_1_PERCEPTION;
}

/**
 * Convert SystemLayer to AgentLayer
 */
export function systemLayerToAgentLayer(layer: SystemLayer): AgentLayer {
    const mapping: Record<SystemLayer, AgentLayer> = {
        [SystemLayer.LAYER_1_PERCEPTION]: AgentLayer.PERCEPTION,
        [SystemLayer.LAYER_2_INTELLIGENCE]: AgentLayer.INTELLIGENCE,
        [SystemLayer.LAYER_3_AUTH_ROUTING]: AgentLayer.AUTHENTICATION_ROUTING,
        [SystemLayer.LAYER_4_DATA_INTEGRITY]: AgentLayer.DATA_INTEGRITY,
        [SystemLayer.LAYER_5_EXECUTION]: AgentLayer.EXECUTION,
        [SystemLayer.LAYER_6_RECOVERY]: AgentLayer.RECOVERY_RESILIENCE,
        [SystemLayer.LAYER_7_FEEDBACK]: AgentLayer.FEEDBACK,
        [SystemLayer.LAYER_8_OFFLINE]: AgentLayer.OFFLINE,
        [SystemLayer.SUPERAGENT_LAYER]: AgentLayer.INTELLIGENCE // Map superagent to intelligence
    };
    return mapping[layer] || AgentLayer.PERCEPTION;
}

/**
 * Convert custom message type to MasterMessageType
 */
export function toMasterMessageType(messageType: ExtendedMessageType): MasterMessageType {
    // If it's already a MasterMessageType, return it
    if (Object.values(MasterMessageType).includes(messageType as MasterMessageType)) {
        return messageType as MasterMessageType;
    }

    // Map custom message types to appropriate MasterMessageType
    const typeString = messageType.toString();
    
    // Authentication messages
    if (typeString.includes('IDENTITY') || typeString.includes('ACCESS') || typeString.includes('SESSION')) {
        return MasterMessageType.COMMAND;
    }
    
    // Query-like messages
    if (typeString.includes('CHECK') || typeString.includes('VALIDATE') || typeString.includes('GET')) {
        return MasterMessageType.QUERY;
    }
    
    // Event-like messages
    if (typeString.includes('ALERT') || typeString.includes('DETECTED') || typeString.includes('COMPLETED')) {
        return MasterMessageType.EVENT;
    }
    
    // Status messages
    if (typeString.includes('STATUS') || typeString.includes('HEALTH')) {
        return MasterMessageType.RESPONSE; // Use RESPONSE for status updates
    }
    
    // Default to COMMAND
    return MasterMessageType.COMMAND;
}

/**
 * Convert local MessagePriority to Master MessagePriority
 */
export function toMasterMessagePriority(priority: LocalMessagePriority | MasterMessagePriority): MasterMessagePriority {
    // If it's already a MasterMessagePriority, return it
    if (typeof priority === 'string') {
        return priority as MasterMessagePriority;
    }
    
    // Convert numeric priority to MasterMessagePriority
    const mapping: Record<number, MasterMessagePriority> = {
        0: MasterMessagePriority.LOW,
        1: MasterMessagePriority.NORMAL,
        2: MasterMessagePriority.HIGH,
        3: MasterMessagePriority.CRITICAL
    };
    
    return mapping[priority as number] || MasterMessagePriority.NORMAL;
}

/**
 * Get appropriate AgentType based on layer and agent name
 */
export function getAgentTypeForLayer(layer: AgentLayer | SystemLayer, agentName?: string): AgentType {
    // Try to match specific agent types first
    if (agentName) {
        const name = agentName.toLowerCase();
        
        // KokaviYAH'sGuard agents
        if (name.includes('ui') && name.includes('state')) return AgentType.UI_STATE_DETECTOR;
        if (name.includes('error') && name.includes('detector')) return AgentType.ERROR_DETECTOR;
        if (name.includes('performance') && name.includes('monitor')) return AgentType.PERFORMANCE_MONITOR;
        if (name.includes('behavior')) return AgentType.USER_BEHAVIOR_TRACKER;
        if (name.includes('synthesis')) return AgentType.DATA_SYNTHESIS;
        if (name.includes('temporal')) return AgentType.TEMPORAL_DATA;
        if (name.includes('persona')) return AgentType.PERSONA_DATA;
        if (name.includes('pattern')) return AgentType.PATTERN_ANALYZER;
        
        // Clinical agents
        if (name.includes('clara')) return AgentType.DR_CLARA_AI;
        if (name.includes('diagnosis')) return AgentType.DIAGNOSIS_PRO;
        if (name.includes('procedure')) return AgentType.PROCEDURE_HAWK;
        if (name.includes('pharma')) return AgentType.PHARMA_GUIDE;
        if (name.includes('lab')) return AgentType.LAB_SENTINEL;
        if (name.includes('surgery')) return AgentType.SURGERY_SCOUT;
        if (name.includes('emergency')) return AgentType.EMERGENCY_EYE;
        if (name.includes('radiology')) return AgentType.RADIOLOGY_REX;
        if (name.includes('therapy')) return AgentType.THERAPY_TRACKER;
        
        // Financial agents
        if (name.includes('cost')) return AgentType.COST_CUTTER_AI;
        if (name.includes('revenue')) return AgentType.REVENUE_REX;
        if (name.includes('contract')) return AgentType.CONTRACT_COP;
        if (name.includes('bundle')) return AgentType.BUNDLE_BOSS;
        if (name.includes('payment')) return AgentType.PAYMENT_PRO;
        if (name.includes('fraud')) return AgentType.FRAUD_FIGHTER;
        if (name.includes('waste')) return AgentType.WASTE_WATCHER;
        if (name.includes('roi')) return AgentType.ROI_RANGER;
    }
    
    // Default based on layer
    const layerString = layer.toString().toLowerCase();
    if (layerString.includes('perception')) return AgentType.UI_STATE_DETECTOR;
    if (layerString.includes('intelligence')) return AgentType.DATA_SYNTHESIS;
    if (layerString.includes('auth')) return AgentType.USER_BEHAVIOR_TRACKER;
    
    return AgentType.UI_STATE_DETECTOR; // Default
}

/**
 * Get appropriate AgentCategory based on agent name, type, or layer
 */
export function getAgentCategory(agentName: string, layer?: AgentLayer | SystemLayer): AgentCategory {
    const name = agentName.toLowerCase();
    
    // Check layer-based categories first
    if (layer) {
        const layerStr = layer.toString().toLowerCase();
        if (layerStr.includes('perception')) return AgentCategory.PERCEPTION;
        if (layerStr.includes('intelligence')) return AgentCategory.INTELLIGENCE;
        if (layerStr.includes('auth')) return AgentCategory.AUTH_ROUTING;
        if (layerStr.includes('data_integrity')) return AgentCategory.DATA_INTEGRITY;
        if (layerStr.includes('execution')) return AgentCategory.EXECUTION;
        if (layerStr.includes('recovery')) return AgentCategory.RECOVERY;
        if (layerStr.includes('feedback')) return AgentCategory.FEEDBACK;
        if (layerStr.includes('offline')) return AgentCategory.OFFLINE;
    }
    
    // Clinical agents
    if (name.includes('clara') || name.includes('diagnosis') || name.includes('procedure') ||
        name.includes('pharma') || name.includes('lab') || name.includes('surgery') ||
        name.includes('emergency') || name.includes('radiology') || name.includes('therapy')) {
        return AgentCategory.CLINICAL;
    }
    
    // Financial agents
    if (name.includes('cost') || name.includes('revenue') || name.includes('contract') ||
        name.includes('bundle') || name.includes('payment') || name.includes('fraud') ||
        name.includes('waste') || name.includes('roi')) {
        return AgentCategory.FINANCIAL;
    }
    
    // Compliance agents
    if (name.includes('rule') || name.includes('policy') || name.includes('compliance') ||
        name.includes('legal')) {
        return AgentCategory.COMPLIANCE;
    }
    
    // Appeals agents
    if (name.includes('appeal') || name.includes('denial')) {
        return AgentCategory.APPEALS;
    }
    
    // Innovation agents
    if (name.includes('innovation') || name.includes('predict') || name.includes('ml')) {
        return AgentCategory.INNOVATION;
    }
    
    // Audit agents
    if (name.includes('audit') || name.includes('scanner') || name.includes('checker')) {
        return AgentCategory.AUDIT_AUTOMATION;
    }
    
    // System enhancement agents
    if (name.includes('system') || name.includes('performance') || name.includes('optimization')) {
        return AgentCategory.SYSTEM_ENHANCEMENT;
    }
    
    return AgentCategory.PERCEPTION; // Default
}

/**
 * Create a compatible message object
 */
export function createCompatibleMessage(
    from: string,
    to: string | string[],
    type: ExtendedMessageType,
    payload: any,
    priority: LocalMessagePriority | MasterMessagePriority = LocalMessagePriority.NORMAL
) {
    return {
        from,
        to,
        type: toMasterMessageType(type),
        priority: toMasterMessagePriority(priority),
        payload,
        timestamp: Date.now(),
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
}

/**
 * Type guard to check if a value is a valid MessageType
 */
export function isValidMessageType(type: any): type is MasterMessageType {
    return Object.values(MasterMessageType).includes(type);
}

/**
 * Convert any message type to string for logging
 */
export function messageTypeToString(type: ExtendedMessageType): string {
    return type.toString();
}