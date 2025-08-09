/**
 * KokaviYAH'sGuard Authentication Service
 * Bridges React authentication with KokaviYAH'sGuard authentication agents
 */
import { masterOrchestrator, MessagePriority } from '../../agents/KokaviyahsGuard/core/MasterOrchestrator';
import { AuthMethod, AuthMessageType } from '../../agents/KokaviyahsGuard/agents/authentication/types';
export class KokaviyahsGuardAuthService {
    constructor() {
        Object.defineProperty(this, "isInitialized", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "currentSession", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
    }
    static getInstance() {
        if (!KokaviyahsGuardAuthService.instance) {
            KokaviyahsGuardAuthService.instance = new KokaviyahsGuardAuthService();
        }
        return KokaviyahsGuardAuthService.instance;
    }
    /**
     * Initialize the authentication service
     */
    async initialize() {
        if (this.isInitialized)
            return;
        try {
            console.log('[KokaviyahsGuardAuth] Initializing authentication service...');
            // Ensure master orchestrator is initialized
            const health = masterOrchestrator.getSystemHealth();
            if (health.totalAgents === 0) {
                console.log('[KokaviyahsGuardAuth] Master orchestrator not initialized, waiting...');
                // In production, we would wait for proper initialization
                // For now, we'll proceed with limited functionality
            }
            this.isInitialized = true;
            console.log('[KokaviyahsGuardAuth] ✅ Authentication service initialized');
        }
        catch (error) {
            console.error('[KokaviyahsGuardAuth] Failed to initialize:', error);
            throw error;
        }
    }
    /**
     * Authenticate user with KokaviYAH'sGuard agents
     */
    async authenticate(email, password) {
        console.log('[KokaviyahsGuardAuth] Starting authentication flow...');
        try {
            // Create authentication request
            const authRequest = {
                method: AuthMethod.PASSWORD,
                credentials: {
                    email,
                    password
                },
                clientInfo: {
                    userAgent: navigator.userAgent,
                    ip: 'client-ip', // In production, get from server
                    deviceId: this.getDeviceId()
                },
                timestamp: new Date()
            };
            // Send to IdentityVerificationAgent
            console.log('[KokaviyahsGuardAuth] Sending identity verification request...');
            const verificationResult = await this.sendAuthMessage('identity-verification-agent', AuthMessageType.VERIFY_IDENTITY, { request: authRequest });
            if (!verificationResult || !verificationResult.success) {
                console.log('[KokaviyahsGuardAuth] Identity verification failed');
                return {
                    success: false,
                    reason: verificationResult?.reason || 'Identity verification failed'
                };
            }
            const identity = verificationResult.identity;
            console.log('[KokaviyahsGuardAuth] Identity verified:', identity.username);
            // Create session with SessionManagerAgent
            console.log('[KokaviyahsGuardAuth] Creating session...');
            const sessionResult = await this.sendAuthMessage('session-manager-agent', AuthMessageType.CREATE_SESSION, {
                identity,
                options: {
                    duration: 3600, // 1 hour
                    renewable: true,
                    maxRenewals: 5
                }
            });
            if (!sessionResult || !sessionResult.session) {
                console.log('[KokaviyahsGuardAuth] Session creation failed');
                return {
                    success: false,
                    reason: 'Failed to create session'
                };
            }
            this.currentSession = sessionResult.session;
            console.log('[KokaviyahsGuardAuth] Session created:', this.currentSession.sessionId);
            return {
                success: true,
                identity,
                token: sessionResult.token,
                expiresAt: this.currentSession.expiresAt
            };
        }
        catch (error) {
            console.error('[KokaviyahsGuardAuth] Authentication error:', error);
            // Fallback to demo authentication if agents are not available
            if (email === 'admin@claimiq.com' && password === 'admin123') {
                console.log('[KokaviyahsGuardAuth] Using fallback demo authentication');
                const demoIdentity = {
                    userId: '1',
                    username: 'admin',
                    email: 'admin@claimiq.com',
                    roles: ['admin'],
                    permissions: ['*'],
                    metadata: {
                        department: 'IT Administration'
                    },
                    lastAuthenticated: new Date(),
                    authMethod: AuthMethod.PASSWORD
                };
                return {
                    success: true,
                    identity: demoIdentity,
                    token: 'demo_token_' + Date.now(),
                    expiresAt: new Date(Date.now() + 3600000)
                };
            }
            return {
                success: false,
                reason: error instanceof Error ? error.message : 'Authentication failed'
            };
        }
    }
    /**
     * Check access permissions with AccessControlAgent
     */
    async checkAccess(identity, resource, action) {
        console.log(`[KokaviyahsGuardAuth] Checking access: ${resource}:${action}`);
        try {
            const accessRequest = {
                identity,
                resource,
                action,
                context: {
                    timestamp: new Date().toISOString(),
                    sessionId: this.currentSession?.sessionId
                }
            };
            const result = await this.sendAuthMessage('access-control-agent', AuthMessageType.CHECK_ACCESS, { request: accessRequest });
            return result || {
                allowed: false,
                reason: 'Access check failed'
            };
        }
        catch (error) {
            console.error('[KokaviyahsGuardAuth] Access check error:', error);
            // Fallback: Check basic role-based access
            if (identity.roles.includes('admin')) {
                return { allowed: true, reason: 'Admin access granted' };
            }
            return {
                allowed: false,
                reason: 'Access denied'
            };
        }
    }
    /**
     * Validate session with SessionManagerAgent
     */
    async validateSession(sessionId) {
        console.log('[KokaviyahsGuardAuth] Validating session:', sessionId);
        try {
            const result = await this.sendAuthMessage('session-manager-agent', AuthMessageType.VALIDATE_SESSION, { sessionId });
            return result?.valid === true;
        }
        catch (error) {
            console.error('[KokaviyahsGuardAuth] Session validation error:', error);
            // Fallback: Check if we have a current session
            return this.currentSession?.sessionId === sessionId &&
                this.currentSession.expiresAt > new Date();
        }
    }
    /**
     * Destroy session
     */
    async destroySession(sessionId) {
        console.log('[KokaviyahsGuardAuth] Destroying session:', sessionId);
        try {
            await this.sendAuthMessage('session-manager-agent', AuthMessageType.DESTROY_SESSION, { sessionId });
            if (this.currentSession?.sessionId === sessionId) {
                this.currentSession = null;
            }
        }
        catch (error) {
            console.error('[KokaviyahsGuardAuth] Session destruction error:', error);
        }
    }
    /**
     * Get routing decision from RequestRouterAgent
     */
    async getRouteDecision(path, identity) {
        console.log('[KokaviyahsGuardAuth] Getting route decision for:', path);
        try {
            const result = await this.sendAuthMessage('request-router-agent', AuthMessageType.ROUTE_REQUEST, {
                request: {
                    path,
                    method: 'GET',
                    headers: {},
                    identity
                }
            });
            if (result?.canProceed) {
                return { allowed: true };
            }
            return {
                allowed: false,
                reason: result?.reason || 'Route not allowed',
                redirectTo: '/signin'
            };
        }
        catch (error) {
            console.error('[KokaviyahsGuardAuth] Route decision error:', error);
            // Fallback: Basic route protection
            const protectedRoutes = ['/admin', '/settings', '/users'];
            const isProtected = protectedRoutes.some(route => path.startsWith(route));
            if (isProtected && !identity) {
                return {
                    allowed: false,
                    redirectTo: '/signin',
                    reason: 'Authentication required'
                };
            }
            return { allowed: true };
        }
    }
    /**
     * Send message to authentication agent
     */
    async sendAuthMessage(agentId, messageType, payload) {
        try {
            // Check if orchestrator is available
            const health = masterOrchestrator.getSystemHealth();
            if (health.totalAgents === 0) {
                console.warn('[KokaviyahsGuardAuth] Master orchestrator not available, using fallback');
                return null;
            }
            const response = await masterOrchestrator.sendMessage({
                from: 'auth-service',
                to: agentId,
                type: messageType,
                priority: MessagePriority.HIGH,
                payload,
                requiresResponse: true,
                timeout: 5000
            });
            return response;
        }
        catch (error) {
            console.error(`[KokaviyahsGuardAuth] Failed to send message to ${agentId}:`, error);
            return null;
        }
    }
    /**
     * Get or create device ID
     */
    getDeviceId() {
        let deviceId = localStorage.getItem('device_id');
        if (!deviceId) {
            deviceId = 'device_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('device_id', deviceId);
        }
        return deviceId;
    }
    /**
     * Get current session
     */
    getCurrentSession() {
        return this.currentSession;
    }
    /**
     * Check if user has specific permission
     */
    hasPermission(identity, permission) {
        // Check for wildcard permission
        if (identity.permissions.includes('*')) {
            return true;
        }
        // Check specific permission
        return identity.permissions.includes(permission);
    }
    /**
     * Check if user has specific role
     */
    hasRole(identity, role) {
        return identity.roles.includes(role);
    }
}
// Export singleton instance
export const kokaviyahsGuardAuth = KokaviyahsGuardAuthService.getInstance();
