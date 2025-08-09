/**
 * Export authentication agents with proper type compatibility
 */

console.log('[AgentExports] Module loading started');

import { IdentityVerificationAgent } from './IdentityVerificationAgent';
import { RequestRouterAgent } from './RequestRouterAgent';
import { SessionManagerAgent } from './SessionManagerAgent';
import { createAdaptedAgent } from '../../core/AgentAdapter';
import { IAgent } from '../../core/types';
import { AgentType, AgentCategory, SystemLayer, AgentStatus } from '../../core/MasterOrchestrator';

console.log('[AgentExports] Imports completed, checking if BaseAgent is available');
console.log('[AgentExports] typeof BaseAgent:', typeof (globalThis as any).BaseAgent);

// DIAGNOSTIC: Delay agent creation to avoid module loading issues
let identityAgent: any;
let routerAgent: any;
let sessionAgent: any;

// Create agents lazily to avoid module loading issues
function ensureAgentsCreated() {
    if (!identityAgent) {
        console.log('[AgentExports] Creating authentication agents lazily');
        try {
            identityAgent = new IdentityVerificationAgent();
            routerAgent = new RequestRouterAgent();
            sessionAgent = new SessionManagerAgent();
            console.log('[AgentExports] Agents created successfully');
        } catch (error) {
            console.error('[AgentExports] Error creating agents:', error);
            throw error;
        }
    }
}

// Create getter functions that lazily create adapted agents
function createIdentityVerificationAgent() {
    ensureAgentsCreated();
    return createAdaptedAgent(identityAgent as any, {
        id: 'identity-verification-agent',
        name: 'Identity Verification Agent',
        type: AgentType.UI_STATE_DETECTOR, // Using existing type as placeholder
        category: AgentCategory.AUTH_ROUTING,
        layer: SystemLayer.LAYER_3_AUTH_ROUTING,
        capabilities: ['identity-verification', 'authentication', 'fraud-detection'],
        dependencies: [],
        priority: 1,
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
}

function createRequestRouterAgent() {
    ensureAgentsCreated();
    return createAdaptedAgent(routerAgent as any, {
        id: 'request-router-agent',
        name: 'Request Router Agent',
        type: AgentType.UI_STATE_DETECTOR, // Using existing type as placeholder
        category: AgentCategory.AUTH_ROUTING,
        layer: SystemLayer.LAYER_3_AUTH_ROUTING,
        capabilities: ['request-routing', 'load-balancing', 'middleware'],
        dependencies: [],
        priority: 1,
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
}

function createSessionManagerAgent() {
    ensureAgentsCreated();
    return createAdaptedAgent(sessionAgent as any, {
        id: 'session-manager-agent',
        name: 'Session Manager Agent',
        type: AgentType.UI_STATE_DETECTOR, // Using existing type as placeholder
        category: AgentCategory.AUTH_ROUTING,
        layer: SystemLayer.LAYER_3_AUTH_ROUTING,
        capabilities: ['session-management', 'session-persistence', 'distributed-sessions'],
        dependencies: [],
        priority: 1,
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
}

// Export adapted agents that implement IAgent using lazy getters
export const AuthenticationAgents = {
    get IdentityVerificationAgent() {
        return createIdentityVerificationAgent();
    },
    
    get RequestRouterAgent() {
        return createRequestRouterAgent();
    },
    
    get SessionManagerAgent() {
        return createSessionManagerAgent();
    }
};

// Export individual adapted agents using lazy getters
export const adaptedIdentityVerificationAgent = {
    get value() {
        return AuthenticationAgents.IdentityVerificationAgent;
    }
};

export const adaptedRequestRouterAgent = {
    get value() {
        return AuthenticationAgents.RequestRouterAgent;
    }
};

export const adaptedSessionManagerAgent = {
    get value() {
        return AuthenticationAgents.SessionManagerAgent;
    }
};

console.log('[AgentExports] Module loading completed with lazy initialization');