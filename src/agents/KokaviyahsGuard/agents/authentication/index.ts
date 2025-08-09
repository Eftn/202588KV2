/**
 * Authentication & Routing Layer Agents - Export all authentication and routing agents
 * 
 * The Authentication & Routing Layer is responsible for:
 * - Verifying user identities and managing authentication
 * - Controlling access to resources based on permissions
 * - Routing requests to appropriate handlers
 * - Managing user sessions and state
 */

// Export all authentication agents
export { IdentityVerificationAgent } from './IdentityVerificationAgent';
export { AccessControlAgent } from './AccessControlAgent';
export { RequestRouterAgent } from './RequestRouterAgent';
export { SessionManagerAgent } from './SessionManagerAgent';

// Export types
export * from './types';

// Agent initialization helper
import { IdentityVerificationAgent } from './IdentityVerificationAgent';
import { AccessControlAgent } from './AccessControlAgent';
import { RequestRouterAgent } from './RequestRouterAgent';
import { SessionManagerAgent } from './SessionManagerAgent';
import { IAgent } from '../../core/types';
import {
    adaptedIdentityVerificationAgent,
    adaptedRequestRouterAgent,
    adaptedSessionManagerAgent
} from './AgentExports';

/**
 * Initialize all authentication layer agents
 */
export async function initializeAuthenticationAgents(): Promise<IAgent[]> {
    const agents: IAgent[] = [
        adaptedIdentityVerificationAgent.value,
        new AccessControlAgent() as any, // TODO: Create adapter for this agent
        adaptedRequestRouterAgent.value,
        adaptedSessionManagerAgent.value
    ];

    // Initialize all agents
    await Promise.all(agents.map(agent => agent.initialize()));

    return agents;
}

/**
 * Create authentication agent instances without initialization
 */
export function createAuthenticationAgents(): IAgent[] {
    return [
        adaptedIdentityVerificationAgent.value,
        new AccessControlAgent() as any, // TODO: Create adapter for this agent
        adaptedRequestRouterAgent.value,
        adaptedSessionManagerAgent.value
    ];
}

/**
 * Authentication Layer agent factory
 */
export const AuthenticationAgentFactory = {
    createIdentityVerification: () => adaptedIdentityVerificationAgent.value,
    createAccessControl: () => new AccessControlAgent() as any, // TODO: Create adapter
    createRequestRouter: () => adaptedRequestRouterAgent.value,
    createSessionManager: () => adaptedSessionManagerAgent.value,

    /**
     * Create agent by name
     */
    createByName(name: string): IAgent | null {
        switch (name.toLowerCase()) {
            case 'identityverification':
            case 'identity-verification':
                return adaptedIdentityVerificationAgent.value;

            case 'accesscontrol':
            case 'access-control':
                return new AccessControlAgent() as any; // TODO: Create adapter

            case 'requestrouter':
            case 'request-router':
                return adaptedRequestRouterAgent.value;

            case 'sessionmanager':
            case 'session-manager':
                return adaptedSessionManagerAgent.value;

            default:
                return null;
        }
    }
};

/**
 * Authentication Layer configuration
 */
export const AuthenticationLayerConfig = {
    agents: [
        {
            name: 'IdentityVerificationAgent',
            description: 'Verifies user identities through various authentication methods',
            capabilities: ['verify_identity', 'manage_auth', 'detect_fraud', 'audit_auth']
        },
        {
            name: 'AccessControlAgent',
            description: 'Controls access to resources based on permissions and policies',
            capabilities: ['check_access', 'grant_permission', 'revoke_permission', 'manage_roles']
        },
        {
            name: 'RequestRouterAgent',
            description: 'Routes requests to appropriate handlers with load balancing',
            capabilities: ['route_request', 'register_route', 'unregister_route', 'load_balance']
        },
        {
            name: 'SessionManagerAgent',
            description: 'Manages user sessions and state persistence',
            capabilities: ['create_session', 'validate_session', 'renew_session', 'destroy_session']
        }
    ],

    /**
     * Inter-agent communication patterns
     */
    communicationPatterns: {
        // Identity Verification outputs
        identityVerificationOutputs: [
            'IDENTITY_VERIFIED -> AccessControl, SessionManager',
            'IDENTITY_FAILED -> Feedback Layer',
            'SUSPICIOUS_ACTIVITY -> Intelligence Layer, Recovery Layer'
        ],

        // Access Control outputs
        accessControlOutputs: [
            'ACCESS_GRANTED -> RequestRouter',
            'ACCESS_DENIED -> Feedback Layer',
            'SECURITY_ALERT -> Recovery Layer, Intelligence Layer'
        ],

        // Request Router outputs
        requestRouterOutputs: [
            'ROUTE_FOUND -> Execution Layer',
            'ROUTE_NOT_FOUND -> Feedback Layer',
            'RATE_LIMIT_EXCEEDED -> Feedback Layer'
        ],

        // Session Manager outputs
        sessionManagerOutputs: [
            'SESSION_CREATED -> Feedback Layer',
            'SESSION_EXPIRED -> IdentityVerification',
            'SESSION_ANOMALY -> Intelligence Layer'
        ]
    },

    /**
     * Authentication flow
     */
    authenticationFlow: [
        '1. User credentials -> IdentityVerificationAgent',
        '2. Identity verified -> SessionManagerAgent (create session)',
        '3. Session created -> AccessControlAgent (check permissions)',
        '4. Access granted -> RequestRouterAgent (route request)',
        '5. Route found -> Execution Layer (handle request)'
    ],

    /**
     * Security policies
     */
    securityPolicies: {
        authentication: {
            methods: ['password', 'biometric', 'two_factor', 'sso', 'token', 'certificate'],
            mfaRequired: false,
            sessionTimeout: 3600,
            maxFailedAttempts: 5
        },
        authorization: {
            model: 'RBAC', // Role-Based Access Control
            defaultDeny: true,
            auditAllAccess: true
        },
        routing: {
            rateLimiting: true,
            circuitBreaker: true,
            loadBalancing: 'weighted_round_robin'
        },
        session: {
            secure: true,
            httpOnly: true,
            sameSite: 'strict',
            maxConcurrent: 3
        }
    }
};