import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { UserRole, RolePermissions } from '../types/auth';
import { useApi } from './ApiContext';
import { showToast } from '../components/ErrorHandling';
import { kokaviyahsGuardAuth } from '../services/auth/KokaviyahsGuardAuthService';
const AuthContext = createContext(undefined);
// Mock user for demo
const DEMO_USER = {
    id: '1',
    email: 'admin@claimiq.com',
    name: 'John Administrator',
    role: UserRole.ADMIN,
    permissions: RolePermissions[UserRole.ADMIN],
    avatar: 'https://ui-avatars.com/api/?name=John+Administrator&background=428bca&color=fff',
    department: 'IT Administration',
    lastLogin: new Date().toISOString(),
    isActive: true,
    preferences: {
        theme: 'light',
        language: 'en',
        notifications: {
            email: true,
            push: true,
            sms: false
        },
        dashboard: {
            defaultView: 'overview',
            widgets: ['kpi', 'claims', 'agents', 'alerts']
        }
    }
};
export const AuthProvider = ({ children }) => {
    const api = useApi();
    const [state, setState] = useState({
        user: null,
        isAuthenticated: false,
        isLoading: true,
        error: null,
        token: null,
        refreshToken: null
    });
    // Auto sign-in function
    const performAutoSignIn = useCallback(async () => {
        console.log('[AuthContext] Auto sign-in initiated with demo credentials');
        setState(prev => ({ ...prev, isLoading: true, error: null }));
        try {
            // Use the demo credentials
            const credentials = {
                email: 'demo@claimiq.com',
                password: 'demo123',
                rememberMe: true
            };
            // Try to authenticate with KokaviYAH'sGuard
            let user;
            let guardResult = { success: false };
            try {
                console.log('[KokaviYAH\'sGuard] Auto sign-in authentication flow initiated');
                guardResult = await kokaviyahsGuardAuth.authenticate(credentials.email, credentials.password);
                console.log('[KokaviYAH\'sGuard] Auto sign-in authentication result:', {
                    success: guardResult.success,
                    hasIdentity: !!guardResult.identity,
                    hasToken: !!guardResult.token
                });
                if (guardResult.success && guardResult.identity) {
                    // Convert KokaviYAH'sGuard identity to app user format
                    const guardIdentity = guardResult.identity;
                    user = {
                        id: guardIdentity.userId,
                        email: guardIdentity.email || credentials.email,
                        name: guardIdentity.metadata?.name || guardIdentity.username,
                        role: (guardIdentity.roles[0] || 'user'),
                        permissions: guardIdentity.permissions,
                        avatar: guardIdentity.metadata?.avatar || `https://ui-avatars.com/api/?name=${guardIdentity.username}&background=428bca&color=fff`,
                        department: guardIdentity.metadata?.department || 'General',
                        lastLogin: new Date().toISOString(),
                        isActive: true,
                        preferences: DEMO_USER.preferences // Use default preferences
                    };
                    // Store session ID for future validation
                    const session = kokaviyahsGuardAuth.getCurrentSession();
                    if (session) {
                        localStorage.setItem('session_id', session.sessionId);
                        console.log('[KokaviYAH\'sGuard] Auto sign-in session stored:', session.sessionId);
                    }
                }
                else {
                    throw new Error('KokaviYAH\'sGuard authentication failed');
                }
            }
            catch (error) {
                console.log('[KokaviYAH\'sGuard] Authentication failed, using fallback demo user');
                // Fallback to demo user if KokaviYAH'sGuard fails
                user = {
                    ...DEMO_USER,
                    email: credentials.email,
                    lastLogin: new Date().toISOString()
                };
            }
            const response = {
                user,
                token: guardResult.token || 'demo_token_' + Date.now(),
                refreshToken: 'demo_refresh_' + Date.now(),
                expiresIn: 3600
            };
            // Store auth data
            localStorage.setItem('auth_token', response.token);
            localStorage.setItem('refresh_token', response.refreshToken);
            localStorage.setItem('auth_user', JSON.stringify(response.user));
            localStorage.setItem('remember_me', 'true');
            // Set API auth header
            api.setAuthToken(response.token);
            setState({
                user: response.user,
                isAuthenticated: true,
                isLoading: false,
                error: null,
                token: response.token,
                refreshToken: response.refreshToken
            });
            showToast({
                type: 'info',
                title: 'Auto Sign-In',
                message: 'You have been automatically signed in with demo credentials'
            });
            console.log('[KokaviYAH\'sGuard] Auto sign-in completed successfully');
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Auto sign-in failed';
            console.error('[AuthContext] Auto sign-in failed:', error);
            setState(prev => ({
                ...prev,
                isLoading: false,
                error: message
            }));
        }
    }, [api]);
    // Initialize auth state from localStorage
    useEffect(() => {
        const initAuth = async () => {
            console.log('[AuthContext] Initializing authentication...');
            console.log('[KokaviYAH\'sGuard Auth Check] ======================');
            try {
                // Initialize KokaviYAH'sGuard authentication service
                await kokaviyahsGuardAuth.initialize();
                console.log('[AuthContext] KokaviYAH\'sGuard auth service initialized');
                const token = localStorage.getItem('auth_token');
                const refreshToken = localStorage.getItem('refresh_token');
                const userStr = localStorage.getItem('auth_user');
                const sessionId = localStorage.getItem('session_id');
                console.log('[AuthContext] Token present:', !!token);
                console.log('[AuthContext] User data present:', !!userStr);
                console.log('[AuthContext] Session ID present:', !!sessionId);
                // Check if auto sign-in is enabled (default: true)
                const autoSignInEnabled = localStorage.getItem('auto_signin_disabled') !== 'true';
                // Validate session with KokaviYAH'sGuard if available
                if (sessionId && token && userStr) {
                    console.log('[KokaviYAH\'sGuard] Validating existing session...');
                    try {
                        const isValid = await kokaviyahsGuardAuth.validateSession(sessionId);
                        console.log('[KokaviYAH\'sGuard] Session validation result:', isValid);
                        if (!isValid) {
                            console.log('[KokaviYAH\'sGuard] Session invalid, clearing auth state');
                            localStorage.removeItem('auth_token');
                            localStorage.removeItem('refresh_token');
                            localStorage.removeItem('auth_user');
                            localStorage.removeItem('session_id');
                            // If auto sign-in is enabled and session is invalid, perform auto sign-in
                            if (autoSignInEnabled) {
                                console.log('[AuthContext] Session invalid, performing auto sign-in...');
                                await performAutoSignIn();
                                return;
                            }
                            setState(prev => ({ ...prev, isLoading: false }));
                            return;
                        }
                    }
                    catch (error) {
                        console.log('[KokaviYAH\'sGuard] Session validation error:', error);
                    }
                }
                if (token && userStr) {
                    const user = JSON.parse(userStr);
                    setState({
                        user,
                        isAuthenticated: true,
                        isLoading: false,
                        error: null,
                        token,
                        refreshToken
                    });
                    // Set API auth header
                    api.setAuthToken(token);
                    // Verify token is still valid
                    await verifyToken();
                }
                else if (autoSignInEnabled) {
                    // No existing session, perform auto sign-in
                    console.log('[AuthContext] No existing session, performing auto sign-in...');
                    await performAutoSignIn();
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
    }, [api, performAutoSignIn]);
    const verifyToken = async () => {
        try {
            // In production, verify with backend
            // const response = await api.get('/auth/verify');
            // For demo, just check if token exists
            const token = localStorage.getItem('auth_token');
            if (!token) {
                throw new Error('No token found');
            }
        }
        catch (error) {
            // Token invalid, clear auth
            logout();
        }
    };
    const login = useCallback(async (credentials) => {
        console.log('[AuthContext] Login attempt started');
        console.log('[KokaviYAH\'sGuard] Authentication flow initiated');
        setState(prev => ({ ...prev, isLoading: true, error: null }));
        try {
            // Authenticate with KokaviYAH'sGuard
            console.log('[KokaviYAH\'sGuard] Authenticating with guard agents...');
            const guardResult = await kokaviyahsGuardAuth.authenticate(credentials.email, credentials.password);
            console.log('[KokaviYAH\'sGuard] Authentication result:', {
                success: guardResult.success,
                hasIdentity: !!guardResult.identity,
                hasToken: !!guardResult.token
            });
            if (!guardResult.success) {
                throw new Error(guardResult.reason || 'Authentication failed');
            }
            // Convert KokaviYAH'sGuard identity to app user format
            const guardIdentity = guardResult.identity;
            const user = {
                id: guardIdentity.userId,
                email: guardIdentity.email || credentials.email,
                name: guardIdentity.metadata?.name || guardIdentity.username,
                role: (guardIdentity.roles[0] || 'user'),
                permissions: guardIdentity.permissions,
                avatar: guardIdentity.metadata?.avatar || `https://ui-avatars.com/api/?name=${guardIdentity.username}&background=428bca&color=fff`,
                department: guardIdentity.metadata?.department || 'General',
                lastLogin: new Date().toISOString(),
                isActive: true,
                preferences: DEMO_USER.preferences // Use default preferences
            };
            // Store session ID for future validation
            const session = kokaviyahsGuardAuth.getCurrentSession();
            if (session) {
                localStorage.setItem('session_id', session.sessionId);
                console.log('[KokaviYAH\'sGuard] Session stored:', session.sessionId);
            }
            const response = {
                user,
                token: guardResult.token || 'demo_token_' + Date.now(),
                refreshToken: 'demo_refresh_' + Date.now(),
                expiresIn: 3600
            };
            // Store auth data
            localStorage.setItem('auth_token', response.token);
            localStorage.setItem('refresh_token', response.refreshToken);
            localStorage.setItem('auth_user', JSON.stringify(response.user));
            if (credentials.rememberMe) {
                localStorage.setItem('remember_me', 'true');
            }
            // Set API auth header
            api.setAuthToken(response.token);
            setState({
                user: response.user,
                isAuthenticated: true,
                isLoading: false,
                error: null,
                token: response.token,
                refreshToken: response.refreshToken
            });
            showToast({
                type: 'success',
                title: 'Login Successful',
                message: `Welcome back, ${response.user.name}!`
            });
            console.log('[KokaviYAH\'sGuard] Session created successfully');
            console.log('[KokaviYAH\'sGuard] User permissions loaded:', response.user.permissions);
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
    }, [api]);
    const logout = useCallback(async () => {
        try {
            // Destroy session with KokaviYAH'sGuard
            const sessionId = localStorage.getItem('session_id');
            if (sessionId) {
                console.log('[KokaviYAH\'sGuard] Destroying session:', sessionId);
                await kokaviyahsGuardAuth.destroySession(sessionId);
            }
            // In production, call logout API
            // await api.post('/auth/logout');
            // Clear auth data
            localStorage.removeItem('auth_token');
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('auth_user');
            localStorage.removeItem('remember_me');
            localStorage.removeItem('session_id');
            // Clear API auth header
            api.setAuthToken(null);
            setState({
                user: null,
                isAuthenticated: false,
                isLoading: false,
                error: null,
                token: null,
                refreshToken: null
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
    }, [api]);
    const refreshAuth = useCallback(async () => {
        const refreshToken = state.refreshToken;
        if (!refreshToken) {
            throw new Error('No refresh token available');
        }
        try {
            // In production, call refresh API
            // const response = await api.post<AuthResponse>('/auth/refresh', { refreshToken });
            // For demo, simulate refresh
            const newToken = 'demo_token_' + Date.now();
            localStorage.setItem('auth_token', newToken);
            api.setAuthToken(newToken);
            setState(prev => ({
                ...prev,
                token: newToken
            }));
        }
        catch (error) {
            // Refresh failed, logout
            logout();
            throw error;
        }
    }, [state.refreshToken, api, logout]);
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
    const hasRole = useCallback((role) => {
        return state.user?.role === role;
    }, [state.user]);
    const hasPermission = useCallback((permission) => {
        if (!state.user)
            return false;
        // Check with KokaviYAH'sGuard if we have identity
        const guardIdentity = state.user ? {
            userId: state.user.id,
            username: state.user.name,
            email: state.user.email,
            roles: [state.user.role],
            permissions: state.user.permissions,
            metadata: {
                department: state.user.department
            }
        } : null;
        if (guardIdentity) {
            return kokaviyahsGuardAuth.hasPermission(guardIdentity, permission);
        }
        return state.user?.permissions.includes(permission) || false;
    }, [state.user]);
    const hasAnyRole = useCallback((roles) => {
        return roles.some(role => hasRole(role));
    }, [hasRole]);
    const hasAllPermissions = useCallback((permissions) => {
        return permissions.every(permission => hasPermission(permission));
    }, [hasPermission]);
    const switchRole = useCallback((newRole) => {
        if (!state.user)
            return;
        console.log('[AuthContext] Switching role from', state.user.role, 'to', newRole);
        // Update user with new role and permissions
        const updatedUser = {
            ...state.user,
            role: newRole,
            permissions: RolePermissions[newRole]
        };
        // Update state
        setState(prev => ({
            ...prev,
            user: updatedUser
        }));
        // Update localStorage
        localStorage.setItem('auth_user', JSON.stringify(updatedUser));
        // Update KokaviYAH'sGuard identity
        const guardIdentity = {
            userId: updatedUser.id,
            username: updatedUser.name,
            email: updatedUser.email,
            roles: [newRole],
            permissions: updatedUser.permissions,
            metadata: {
                department: updatedUser.department
            }
        };
        // Log the role change
        console.log('[AuthContext] Role switched successfully:', {
            newRole,
            permissions: updatedUser.permissions.length,
            user: updatedUser.email
        });
        showToast({
            type: 'success',
            title: 'Role Changed',
            message: `Your role has been changed to ${newRole}`
        });
    }, [state.user]);
    const value = {
        ...state,
        login,
        logout,
        refreshAuth,
        updateUser,
        hasRole,
        hasPermission,
        hasAnyRole,
        hasAllPermissions,
        switchRole
    };
    return _jsx(AuthContext.Provider, { value: value, children: children });
};
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};
// Higher-order component for role-based access
export function withAuth(Component, requiredRoles, requiredPermissions) {
    return (props) => {
        const { isAuthenticated, hasRole, hasPermission } = useAuth();
        if (!isAuthenticated) {
            return _jsx("div", { children: "Please login to access this page" });
        }
        if (requiredRoles && !requiredRoles.some(role => hasRole(role))) {
            return _jsx("div", { children: "You don't have the required role to access this page" });
        }
        if (requiredPermissions && !requiredPermissions.every(perm => hasPermission(perm))) {
            return _jsx("div", { children: "You don't have the required permissions to access this page" });
        }
        return _jsx(Component, { ...props });
    };
}
