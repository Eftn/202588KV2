import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { useApi } from './ApiContext';
import { showToast } from '../components/ErrorHandling';
import { sessionManager } from '../services/auth/sessionManager';
import { oauthService } from '../services/auth/oauthProviders';
import { samlService } from '../services/auth/samlProvider';
import { mfaService } from '../services/auth/mfaService';
const EnhancedAuthContext = createContext(undefined);
export const EnhancedAuthProvider = ({ children }) => {
    const api = useApi();
    const sessionWarningShownRef = useRef(false);
    const [state, setState] = useState({
        user: null,
        isAuthenticated: false,
        isLoading: true,
        error: null,
        token: null,
        refreshToken: null,
        session: null,
        mfaRequired: false,
        mfaChallenge: null,
        loginMethod: null,
        trustedDevice: false
    });
    // Initialize auth state
    useEffect(() => {
        const initAuth = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                const sessionId = localStorage.getItem('session_id');
                if (token && sessionId) {
                    const session = await sessionManager.getSession(sessionId);
                    if (session) {
                        const userStr = localStorage.getItem('auth_user');
                        const user = userStr ? JSON.parse(userStr) : null;
                        setState({
                            user,
                            isAuthenticated: true,
                            isLoading: false,
                            error: null,
                            token,
                            refreshToken: localStorage.getItem('refresh_token'),
                            session,
                            mfaRequired: false,
                            mfaChallenge: null,
                            loginMethod: session.metadata.loginMethod,
                            trustedDevice: false
                        });
                        api.setAuthToken(token);
                    }
                    else {
                        // Session expired
                        await logout();
                    }
                }
                else {
                    setState(prev => ({ ...prev, isLoading: false }));
                }
            }
            catch (error) {
                console.error('Failed to initialize auth:', error);
                setState(prev => ({ ...prev, isLoading: false }));
            }
        };
        initAuth();
    }, []);
    // Monitor session expiry
    useEffect(() => {
        if (!state.session)
            return;
        const checkSessionExpiry = setInterval(() => {
            if (sessionManager.isSessionExpiringSoon(state.session) && !sessionWarningShownRef.current) {
                sessionWarningShownRef.current = true;
                showToast({
                    type: 'warning',
                    title: 'Session Expiring Soon',
                    message: 'Your session will expire in 2 minutes.',
                    duration: 30000
                });
                // Also show a more prominent notification with action
                if (window.confirm('Your session will expire in 2 minutes. Would you like to extend it?')) {
                    extendSession();
                }
            }
        }, 60000); // Check every minute
        return () => clearInterval(checkSessionExpiry);
    }, [state.session]);
    // Standard login
    const login = useCallback(async (credentials) => {
        setState(prev => ({ ...prev, isLoading: true, error: null }));
        try {
            // Authenticate user
            const authResponse = await api.post('/auth/login', credentials);
            // Check if MFA is required
            const mfaMethods = await mfaService.getEnabledMethods(authResponse.user.id);
            if (mfaMethods.length > 0 && !state.trustedDevice) {
                // Create MFA challenge
                const challenge = await mfaService.createChallenge(authResponse.user.id);
                setState(prev => ({
                    ...prev,
                    isLoading: false,
                    mfaRequired: true,
                    mfaChallenge: challenge,
                    user: authResponse.user,
                    token: authResponse.token,
                    refreshToken: authResponse.refreshToken
                }));
                return;
            }
            // Create session
            const session = await sessionManager.createSession(authResponse.user.id, {
                ipAddress: await getClientIP(),
                userAgent: navigator.userAgent,
                loginMethod: 'password',
                mfaVerified: false,
                permissions: authResponse.user.permissions,
                roles: [authResponse.user.role],
                rememberMe: credentials.rememberMe
            });
            // Store auth data
            localStorage.setItem('auth_token', authResponse.token);
            localStorage.setItem('refresh_token', authResponse.refreshToken);
            localStorage.setItem('auth_user', JSON.stringify(authResponse.user));
            localStorage.setItem('session_id', session.id);
            // Set API auth header
            api.setAuthToken(authResponse.token);
            setState({
                user: authResponse.user,
                isAuthenticated: true,
                isLoading: false,
                error: null,
                token: authResponse.token,
                refreshToken: authResponse.refreshToken,
                session,
                mfaRequired: false,
                mfaChallenge: null,
                loginMethod: 'password',
                trustedDevice: false
            });
            showToast({
                type: 'success',
                title: 'Login Successful',
                message: `Welcome back, ${authResponse.user.name}!`
            });
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Login failed';
            setState(prev => ({
                ...prev,
                isLoading: false,
                error: message
            }));
            showToast({
                type: 'error',
                title: 'Login Failed',
                message
            });
            throw error;
        }
    }, [api, state.trustedDevice]);
    // OAuth login
    const loginWithOAuth = useCallback(async (provider) => {
        try {
            const authUrl = await oauthService.getAuthorizationUrl(provider, {
                redirectUrl: window.location.href
            });
            // Redirect to OAuth provider
            window.location.href = authUrl;
        }
        catch (error) {
            showToast({
                type: 'error',
                title: 'OAuth Error',
                message: 'Failed to initiate OAuth login'
            });
            throw error;
        }
    }, []);
    // Handle OAuth callback
    const handleOAuthCallback = useCallback(async (provider, code, state) => {
        setState(prev => ({ ...prev, isLoading: true }));
        try {
            const oauthUser = await oauthService.handleCallback(provider, code, state);
            // Exchange OAuth user for app user
            const authResponse = await api.post('/auth/oauth', {
                provider,
                oauthUser
            });
            // Create session
            const session = await sessionManager.createSession(authResponse.user.id, {
                ipAddress: await getClientIP(),
                userAgent: navigator.userAgent,
                loginMethod: 'oauth',
                mfaVerified: false,
                permissions: authResponse.user.permissions,
                roles: [authResponse.user.role]
            });
            // Store auth data
            localStorage.setItem('auth_token', authResponse.token);
            localStorage.setItem('refresh_token', authResponse.refreshToken);
            localStorage.setItem('auth_user', JSON.stringify(authResponse.user));
            localStorage.setItem('session_id', session.id);
            api.setAuthToken(authResponse.token);
            setState({
                user: authResponse.user,
                isAuthenticated: true,
                isLoading: false,
                error: null,
                token: authResponse.token,
                refreshToken: authResponse.refreshToken,
                session,
                mfaRequired: false,
                mfaChallenge: null,
                loginMethod: 'oauth',
                trustedDevice: false
            });
            showToast({
                type: 'success',
                title: 'Login Successful',
                message: `Welcome, ${authResponse.user.name}!`
            });
        }
        catch (error) {
            setState(prev => ({ ...prev, isLoading: false }));
            showToast({
                type: 'error',
                title: 'OAuth Login Failed',
                message: error instanceof Error ? error.message : 'Authentication failed'
            });
            throw error;
        }
    }, [api]);
    // SAML login
    const loginWithSAML = useCallback(async (configName) => {
        try {
            const { url } = samlService.generateAuthRequest(configName);
            window.location.href = url;
        }
        catch (error) {
            showToast({
                type: 'error',
                title: 'SAML Error',
                message: 'Failed to initiate SAML login'
            });
            throw error;
        }
    }, []);
    // Handle SAML response
    const handleSAMLResponse = useCallback(async (samlResponse) => {
        setState(prev => ({ ...prev, isLoading: true }));
        try {
            const samlUser = await samlService.processSAMLResponse(samlResponse);
            // Exchange SAML user for app user
            const authResponse = await api.post('/auth/saml', {
                samlUser
            });
            // Create session
            const session = await sessionManager.createSession(authResponse.user.id, {
                ipAddress: await getClientIP(),
                userAgent: navigator.userAgent,
                loginMethod: 'saml',
                mfaVerified: false,
                permissions: authResponse.user.permissions,
                roles: [authResponse.user.role]
            });
            // Store auth data
            localStorage.setItem('auth_token', authResponse.token);
            localStorage.setItem('refresh_token', authResponse.refreshToken);
            localStorage.setItem('auth_user', JSON.stringify(authResponse.user));
            localStorage.setItem('session_id', session.id);
            api.setAuthToken(authResponse.token);
            setState({
                user: authResponse.user,
                isAuthenticated: true,
                isLoading: false,
                error: null,
                token: authResponse.token,
                refreshToken: authResponse.refreshToken,
                session,
                mfaRequired: false,
                mfaChallenge: null,
                loginMethod: 'saml',
                trustedDevice: false
            });
            showToast({
                type: 'success',
                title: 'Login Successful',
                message: `Welcome, ${authResponse.user.name}!`
            });
        }
        catch (error) {
            setState(prev => ({ ...prev, isLoading: false }));
            showToast({
                type: 'error',
                title: 'SAML Login Failed',
                message: error instanceof Error ? error.message : 'Authentication failed'
            });
            throw error;
        }
    }, [api]);
    // MFA verification
    const verifyMFA = useCallback(async (verification) => {
        if (!state.mfaChallenge || !state.user) {
            throw new Error('No MFA challenge active');
        }
        try {
            const result = await mfaService.verifyChallenge(verification);
            if (result.success) {
                // Create session
                const session = await sessionManager.createSession(state.user.id, {
                    ipAddress: await getClientIP(),
                    userAgent: navigator.userAgent,
                    loginMethod: 'password',
                    mfaVerified: true,
                    permissions: state.user.permissions,
                    roles: [state.user.role]
                });
                localStorage.setItem('session_id', session.id);
                if (result.trustToken) {
                    localStorage.setItem('trust_token', result.trustToken);
                }
                setState(prev => ({
                    ...prev,
                    isAuthenticated: true,
                    session,
                    mfaRequired: false,
                    mfaChallenge: null,
                    trustedDevice: !!result.trustToken
                }));
                showToast({
                    type: 'success',
                    title: 'MFA Verified',
                    message: 'Multi-factor authentication successful'
                });
            }
            else {
                throw new Error('Invalid verification code');
            }
        }
        catch (error) {
            showToast({
                type: 'error',
                title: 'MFA Failed',
                message: error instanceof Error ? error.message : 'Verification failed'
            });
            throw error;
        }
    }, [state.mfaChallenge, state.user]);
    // Setup MFA
    const setupMFA = useCallback(async (method, data) => {
        if (!state.user)
            throw new Error('Not authenticated');
        switch (method) {
            case 'totp':
                return await mfaService.setupTOTP(state.user.id);
            case 'sms':
                if (!data?.phoneNumber)
                    throw new Error('Phone number required');
                return await mfaService.setupSMS(state.user.id, data.phoneNumber);
            default:
                throw new Error('Unsupported MFA method');
        }
    }, [state.user]);
    // Get MFA methods
    const getMFAMethods = useCallback(async () => {
        if (!state.user)
            return [];
        return mfaService.getUserMethods(state.user.id);
    }, [state.user]);
    // Logout
    const logout = useCallback(async () => {
        try {
            // Terminate session
            if (state.session) {
                await sessionManager.terminateSession(state.session.id, 'logout');
            }
            // Call logout API
            await api.post('/auth/logout');
            // Clear auth data
            localStorage.removeItem('auth_token');
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('auth_user');
            localStorage.removeItem('session_id');
            localStorage.removeItem('trust_token');
            // Clear API auth header
            api.setAuthToken(null);
            setState({
                user: null,
                isAuthenticated: false,
                isLoading: false,
                error: null,
                token: null,
                refreshToken: null,
                session: null,
                mfaRequired: false,
                mfaChallenge: null,
                loginMethod: null,
                trustedDevice: false
            });
            showToast({
                type: 'info',
                title: 'Logged Out',
                message: 'You have been successfully logged out'
            });
        }
        catch (error) {
            console.error('Logout error:', error);
        }
    }, [api, state.session]);
    // Refresh auth
    const refreshAuth = useCallback(async () => {
        const refreshToken = state.refreshToken;
        if (!refreshToken) {
            throw new Error('No refresh token available');
        }
        try {
            const response = await api.post('/auth/refresh', { refreshToken });
            localStorage.setItem('auth_token', response.token);
            api.setAuthToken(response.token);
            // Refresh session
            if (state.session) {
                await sessionManager.refreshSession(state.session.id, {
                    accessToken: response.token,
                    refreshToken: response.refreshToken
                });
            }
            setState(prev => ({
                ...prev,
                token: response.token,
                refreshToken: response.refreshToken
            }));
        }
        catch (error) {
            // Refresh failed, logout
            await logout();
            throw error;
        }
    }, [state.refreshToken, state.session, api, logout]);
    // Extend session
    const extendSession = useCallback(async () => {
        if (!state.session)
            return;
        try {
            const extendedSession = await sessionManager.extendSession(state.session.id);
            if (extendedSession) {
                setState(prev => ({ ...prev, session: extendedSession }));
                sessionWarningShownRef.current = false;
                showToast({
                    type: 'success',
                    title: 'Session Extended',
                    message: 'Your session has been extended'
                });
            }
        }
        catch (error) {
            console.error('Failed to extend session:', error);
        }
    }, [state.session]);
    // Get active sessions
    const getActiveSessions = useCallback(async () => {
        if (!state.user)
            return [];
        return sessionManager.getUserSessions(state.user.id);
    }, [state.user]);
    // Terminate session
    const terminateSession = useCallback(async (sessionId) => {
        await sessionManager.terminateSession(sessionId, 'security');
        if (sessionId === state.session?.id) {
            await logout();
        }
    }, [state.session, logout]);
    // Update user
    const updateUser = useCallback((updates) => {
        setState(prev => {
            if (!prev.user)
                return prev;
            const updatedUser = { ...prev.user, ...updates };
            localStorage.setItem('auth_user', JSON.stringify(updatedUser));
            return {
                ...prev,
                user: updatedUser
            };
        });
    }, []);
    // Permission helpers
    const hasRole = useCallback((role) => {
        return state.user?.role === role;
    }, [state.user]);
    const hasPermission = useCallback((permission) => {
        return state.user?.permissions.includes(permission) || false;
    }, [state.user]);
    const hasAnyRole = useCallback((roles) => {
        return roles.some(role => hasRole(role));
    }, [hasRole]);
    const hasAllPermissions = useCallback((permissions) => {
        return permissions.every(permission => hasPermission(permission));
    }, [hasPermission]);
    // Track session activity
    useEffect(() => {
        if (!state.session)
            return;
        const trackActivity = () => {
            sessionManager.updateActivity(state.session.id, {
                type: 'interaction'
            });
        };
        // Track page visibility
        document.addEventListener('visibilitychange', trackActivity);
        // Track user interaction (throttled)
        let interactionTimeout;
        const handleInteraction = () => {
            clearTimeout(interactionTimeout);
            interactionTimeout = setTimeout(trackActivity, 60000); // Update every minute max
        };
        document.addEventListener('click', handleInteraction);
        document.addEventListener('keypress', handleInteraction);
        return () => {
            document.removeEventListener('visibilitychange', trackActivity);
            document.removeEventListener('click', handleInteraction);
            document.removeEventListener('keypress', handleInteraction);
            clearTimeout(interactionTimeout);
        };
    }, [state.session]);
    const value = {
        ...state,
        login,
        logout,
        refreshAuth,
        updateUser,
        loginWithOAuth,
        handleOAuthCallback,
        loginWithSAML,
        handleSAMLResponse,
        setupMFA,
        verifyMFA,
        getMFAMethods,
        extendSession,
        getActiveSessions,
        terminateSession,
        hasRole,
        hasPermission,
        hasAnyRole,
        hasAllPermissions
    };
    return (_jsx(EnhancedAuthContext.Provider, { value: value, children: children }));
};
export const useEnhancedAuth = () => {
    const context = useContext(EnhancedAuthContext);
    if (!context) {
        throw new Error('useEnhancedAuth must be used within EnhancedAuthProvider');
    }
    return context;
};
// Helper function to get client IP
async function getClientIP() {
    try {
        const response = await fetch('https://api.ipify.org?format=json');
        const data = await response.json();
        return data.ip;
    }
    catch {
        return 'unknown';
    }
}
// Export auth hooks
export { useEnhancedAuth as useAuth };
