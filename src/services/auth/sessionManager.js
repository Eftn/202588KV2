// Session Management Service with Timeout
// Handles user sessions, activity tracking, and automatic logout
import { redisCache } from '../cache/redisCache';
import { eventTracker } from '../events/globalEventTracker';
class SessionManager {
    constructor() {
        Object.defineProperty(this, "sessions", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "userSessions", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "activityTimers", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "warningTimers", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "config", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: {
                sessionTimeout: 30 * 60 * 1000, // 30 minutes
                inactivityTimeout: 15 * 60 * 1000, // 15 minutes
                absoluteTimeout: 8 * 60 * 60 * 1000, // 8 hours
                slidingExpiration: true,
                concurrentSessions: 3,
                rememberMeDuration: 30 * 24 * 60 * 60 * 1000 // 30 days
            }
        });
        Object.defineProperty(this, "WARNING_BEFORE_TIMEOUT", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 2 * 60 * 1000
        }); // 2 minutes
        Object.defineProperty(this, "throttledActivityUpdate", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: this.throttle(() => {
                // Update activity for current session
                const currentSessionId = this.getCurrentSessionId();
                if (currentSessionId) {
                    this.updateActivity(currentSessionId, {
                        type: 'interaction',
                        details: { event: 'user_interaction' }
                    });
                }
            }, 60000)
        }); // Update at most once per minute
        this.initializeEventListeners();
        this.startCleanupProcess();
    }
    static getInstance() {
        if (!SessionManager.instance) {
            SessionManager.instance = new SessionManager();
        }
        return SessionManager.instance;
    }
    /**
     * Create a new session
     */
    async createSession(userId, options) {
        // Check concurrent sessions
        await this.enforceSessionLimit(userId);
        const sessionId = this.generateSessionId();
        const now = new Date();
        const timeout = options.rememberMe
            ? this.config.rememberMeDuration
            : this.config.sessionTimeout;
        const session = {
            id: sessionId,
            userId,
            createdAt: now,
            lastActivityAt: now,
            expiresAt: new Date(now.getTime() + timeout),
            ipAddress: options.ipAddress,
            userAgent: options.userAgent,
            metadata: {
                device: this.parseUserAgent(options.userAgent),
                loginMethod: options.loginMethod,
                mfaVerified: options.mfaVerified,
                permissions: options.permissions,
                roles: options.roles,
                ...options.metadata
            },
            isActive: true
        };
        // Store session
        this.sessions.set(sessionId, session);
        // Track user sessions
        const userSessionSet = this.userSessions.get(userId) || new Set();
        userSessionSet.add(sessionId);
        this.userSessions.set(userId, userSessionSet);
        // Cache in Redis
        await this.cacheSession(session);
        // Start activity monitoring
        this.startActivityMonitoring(sessionId);
        // Track session creation
        eventTracker.track('session_created', {
            type: 'custom',
            category: 'security',
            metadata: {
                sessionId,
                userId,
                loginMethod: options.loginMethod,
                device: session.metadata.device
            }
        });
        return session;
    }
    /**
     * Get session by ID
     */
    async getSession(sessionId) {
        // Check memory first
        let session = this.sessions.get(sessionId);
        if (!session) {
            // Check cache
            session = await this.getCachedSession(sessionId);
            if (session) {
                this.sessions.set(sessionId, session);
            }
        }
        if (!session || !session.isActive) {
            return null;
        }
        // Check expiration
        if (new Date() > session.expiresAt) {
            await this.terminateSession(sessionId, 'expired');
            return null;
        }
        return session;
    }
    /**
     * Update session activity
     */
    async updateActivity(sessionId, activity) {
        const session = await this.getSession(sessionId);
        if (!session)
            return;
        const now = new Date();
        session.lastActivityAt = now;
        // Update expiration if sliding expiration is enabled
        if (this.config.slidingExpiration) {
            const newExpiry = new Date(now.getTime() + this.config.sessionTimeout);
            const absoluteExpiry = new Date(session.createdAt.getTime() + this.config.absoluteTimeout);
            // Don't exceed absolute timeout
            session.expiresAt = newExpiry > absoluteExpiry ? absoluteExpiry : newExpiry;
        }
        // Reset inactivity timer
        this.resetInactivityTimer(sessionId);
        // Cache update
        await this.cacheSession(session);
        // Track activity
        const activityEvent = {
            sessionId,
            timestamp: now,
            ...activity
        };
        eventTracker.track('session_activity', {
            type: 'custom',
            category: 'security',
            metadata: activityEvent
        });
    }
    /**
     * Refresh session tokens
     */
    async refreshSession(sessionId, newTokens) {
        const session = await this.getSession(sessionId);
        if (!session)
            return null;
        session.accessToken = newTokens.accessToken;
        if (newTokens.refreshToken) {
            session.refreshToken = newTokens.refreshToken;
        }
        await this.cacheSession(session);
        return session;
    }
    /**
     * Terminate session
     */
    async terminateSession(sessionId, reason) {
        const session = this.sessions.get(sessionId);
        if (!session)
            return;
        // Mark as inactive
        session.isActive = false;
        // Clear timers
        this.clearSessionTimers(sessionId);
        // Remove from memory
        this.sessions.delete(sessionId);
        // Remove from user sessions
        const userSessions = this.userSessions.get(session.userId);
        if (userSessions) {
            userSessions.delete(sessionId);
            if (userSessions.size === 0) {
                this.userSessions.delete(session.userId);
            }
        }
        // Remove from cache
        await redisCache.delete(`session:${sessionId}`);
        // Track termination
        eventTracker.track('session_terminated', {
            type: 'custom',
            category: 'security',
            metadata: {
                sessionId,
                userId: session.userId,
                reason,
                duration: Date.now() - session.createdAt.getTime()
            }
        });
        // Notify user if needed
        if (reason === 'security' || reason === 'concurrent') {
            this.notifySessionTermination(session, reason);
        }
    }
    /**
     * Get all active sessions for a user
     */
    async getUserSessions(userId) {
        const sessionIds = this.userSessions.get(userId);
        if (!sessionIds)
            return [];
        const sessions = [];
        for (const sessionId of sessionIds) {
            const session = await this.getSession(sessionId);
            if (session) {
                sessions.push(session);
            }
        }
        return sessions;
    }
    /**
     * Terminate all user sessions
     */
    async terminateUserSessions(userId, exceptSessionId) {
        const sessions = await this.getUserSessions(userId);
        for (const session of sessions) {
            if (session.id !== exceptSessionId) {
                await this.terminateSession(session.id, 'security');
            }
        }
    }
    /**
     * Check if session is about to expire
     */
    isSessionExpiringSoon(session) {
        const timeUntilExpiry = session.expiresAt.getTime() - Date.now();
        return timeUntilExpiry <= this.WARNING_BEFORE_TIMEOUT;
    }
    /**
     * Extend session
     */
    async extendSession(sessionId, duration) {
        const session = await this.getSession(sessionId);
        if (!session)
            return null;
        const extension = duration || this.config.sessionTimeout;
        const newExpiry = new Date(Date.now() + extension);
        const absoluteExpiry = new Date(session.createdAt.getTime() + this.config.absoluteTimeout);
        // Don't exceed absolute timeout
        session.expiresAt = newExpiry > absoluteExpiry ? absoluteExpiry : newExpiry;
        await this.cacheSession(session);
        this.resetInactivityTimer(sessionId);
        return session;
    }
    /**
     * Update session configuration
     */
    updateConfig(config) {
        this.config = { ...this.config, ...config };
    }
    /**
     * Get session statistics
     */
    getSessionStats() {
        const stats = {
            totalActive: this.sessions.size,
            byUser: new Map(),
            byDevice: {},
            byLoginMethod: {}
        };
        for (const session of this.sessions.values()) {
            // By user
            const userCount = stats.byUser.get(session.userId) || 0;
            stats.byUser.set(session.userId, userCount + 1);
            // By device
            const deviceType = session.metadata.device.type;
            stats.byDevice[deviceType] = (stats.byDevice[deviceType] || 0) + 1;
            // By login method
            const loginMethod = session.metadata.loginMethod;
            stats.byLoginMethod[loginMethod] = (stats.byLoginMethod[loginMethod] || 0) + 1;
        }
        return stats;
    }
    /**
     * Private helper methods
     */
    async enforceSessionLimit(userId) {
        const sessions = await this.getUserSessions(userId);
        if (sessions.length >= this.config.concurrentSessions) {
            // Sort by last activity (oldest first)
            sessions.sort((a, b) => a.lastActivityAt.getTime() - b.lastActivityAt.getTime());
            // Terminate oldest sessions
            const toTerminate = sessions.length - this.config.concurrentSessions + 1;
            for (let i = 0; i < toTerminate; i++) {
                await this.terminateSession(sessions[i].id, 'concurrent');
            }
        }
    }
    startActivityMonitoring(sessionId) {
        // Set inactivity timer
        this.resetInactivityTimer(sessionId);
        // Set warning timer
        this.resetWarningTimer(sessionId);
    }
    resetInactivityTimer(sessionId) {
        // Clear existing timer
        const existingTimer = this.activityTimers.get(sessionId);
        if (existingTimer) {
            clearTimeout(existingTimer);
        }
        // Set new timer
        const timer = setTimeout(async () => {
            await this.terminateSession(sessionId, 'inactivity');
        }, this.config.inactivityTimeout);
        this.activityTimers.set(sessionId, timer);
    }
    resetWarningTimer(sessionId) {
        const session = this.sessions.get(sessionId);
        if (!session)
            return;
        // Clear existing timer
        const existingTimer = this.warningTimers.get(sessionId);
        if (existingTimer) {
            clearTimeout(existingTimer);
        }
        // Calculate time until warning
        const timeUntilExpiry = session.expiresAt.getTime() - Date.now();
        const timeUntilWarning = timeUntilExpiry - this.WARNING_BEFORE_TIMEOUT;
        if (timeUntilWarning > 0) {
            const timer = setTimeout(() => {
                this.emitExpiryWarning(sessionId);
            }, timeUntilWarning);
            this.warningTimers.set(sessionId, timer);
        }
    }
    clearSessionTimers(sessionId) {
        // Clear activity timer
        const activityTimer = this.activityTimers.get(sessionId);
        if (activityTimer) {
            clearTimeout(activityTimer);
            this.activityTimers.delete(sessionId);
        }
        // Clear warning timer
        const warningTimer = this.warningTimers.get(sessionId);
        if (warningTimer) {
            clearTimeout(warningTimer);
            this.warningTimers.delete(sessionId);
        }
    }
    async cacheSession(session) {
        const ttl = Math.floor((session.expiresAt.getTime() - Date.now()) / 1000);
        await redisCache.set(`session:${session.id}`, session, { ttl });
    }
    async getCachedSession(sessionId) {
        const cached = await redisCache.get(`session:${sessionId}`);
        if (cached) {
            // Convert date strings back to Date objects
            cached.createdAt = new Date(cached.createdAt);
            cached.lastActivityAt = new Date(cached.lastActivityAt);
            cached.expiresAt = new Date(cached.expiresAt);
        }
        return cached;
    }
    parseUserAgent(userAgent) {
        const ua = userAgent.toLowerCase();
        // Detect device type
        let type = 'desktop';
        if (/mobile|android|iphone/i.test(ua))
            type = 'mobile';
        else if (/tablet|ipad/i.test(ua))
            type = 'tablet';
        // Detect OS
        let os = 'unknown';
        if (/windows/i.test(ua))
            os = 'Windows';
        else if (/mac/i.test(ua))
            os = 'macOS';
        else if (/linux/i.test(ua))
            os = 'Linux';
        else if (/android/i.test(ua))
            os = 'Android';
        else if (/ios|iphone|ipad/i.test(ua))
            os = 'iOS';
        // Detect browser
        let browser = 'unknown';
        if (/chrome/i.test(ua) && !/edge/i.test(ua))
            browser = 'Chrome';
        else if (/firefox/i.test(ua))
            browser = 'Firefox';
        else if (/safari/i.test(ua) && !/chrome/i.test(ua))
            browser = 'Safari';
        else if (/edge/i.test(ua))
            browser = 'Edge';
        return { type, os, browser };
    }
    emitExpiryWarning(sessionId) {
        const session = this.sessions.get(sessionId);
        if (!session)
            return;
        // Emit warning event
        eventTracker.track('session_expiry_warning', {
            type: 'custom',
            category: 'security',
            metadata: {
                sessionId,
                userId: session.userId,
                expiresAt: session.expiresAt
            }
        });
        // In a real app, would send notification to user
        console.warn(`Session ${sessionId} will expire soon`);
    }
    notifySessionTermination(session, reason) {
        // In a real app, would send email/notification
        console.warn(`Session terminated for user ${session.userId}: ${reason}`);
    }
    initializeEventListeners() {
        // Listen for user activity events
        if (typeof window !== 'undefined') {
            // Page visibility change
            document.addEventListener('visibilitychange', () => {
                if (!document.hidden) {
                    // Update activity for all active sessions
                    for (const session of this.sessions.values()) {
                        this.updateActivity(session.id, {
                            type: 'page_view',
                            details: { event: 'visibility_change' }
                        });
                    }
                }
            });
            // User interaction
            ['click', 'keypress', 'scroll'].forEach(eventType => {
                document.addEventListener(eventType, () => {
                    // Throttle updates
                    this.throttledActivityUpdate();
                }, { passive: true });
            });
        }
    }
    throttle(func, delay) {
        let timeoutId;
        let lastExecTime = 0;
        return function (...args) {
            const currentTime = Date.now();
            if (currentTime - lastExecTime > delay) {
                func.apply(this, args);
                lastExecTime = currentTime;
            }
            else {
                clearTimeout(timeoutId);
                timeoutId = setTimeout(() => {
                    func.apply(this, args);
                    lastExecTime = Date.now();
                }, delay - (currentTime - lastExecTime));
            }
        };
    }
    getCurrentSessionId() {
        // In a real app, would get from auth context or cookie
        // For now, return first active session
        return this.sessions.size > 0
            ? Array.from(this.sessions.keys())[0]
            : null;
    }
    startCleanupProcess() {
        // Clean up expired sessions every 5 minutes
        setInterval(async () => {
            const now = new Date();
            for (const [sessionId, session] of this.sessions.entries()) {
                if (now > session.expiresAt) {
                    await this.terminateSession(sessionId, 'expired');
                }
            }
        }, 5 * 60 * 1000);
    }
    generateSessionId() {
        return `sess_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
}
// Export singleton instance
export const sessionManager = SessionManager.getInstance();
