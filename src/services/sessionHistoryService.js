import { EventEmitter } from '../utils/EventEmitter';
export var SessionEventType;
(function (SessionEventType) {
    // Navigation Events
    SessionEventType["PAGE_VIEW"] = "page_view";
    SessionEventType["ROUTE_CHANGE"] = "route_change";
    SessionEventType["TAB_SWITCH"] = "tab_switch";
    // User Actions
    SessionEventType["CLICK"] = "click";
    SessionEventType["FORM_SUBMIT"] = "form_submit";
    SessionEventType["SEARCH"] = "search";
    SessionEventType["FILTER_APPLY"] = "filter_apply";
    SessionEventType["SORT_CHANGE"] = "sort_change";
    // Data Operations
    SessionEventType["DATA_LOAD"] = "data_load";
    SessionEventType["DATA_EXPORT"] = "data_export";
    SessionEventType["DATA_IMPORT"] = "data_import";
    SessionEventType["DATA_UPDATE"] = "data_update";
    // Feature Usage
    SessionEventType["FEATURE_USE"] = "feature_use";
    SessionEventType["TOOL_OPEN"] = "tool_open";
    SessionEventType["MODAL_OPEN"] = "modal_open";
    SessionEventType["MODAL_CLOSE"] = "modal_close";
    // System Events
    SessionEventType["SESSION_START"] = "session_start";
    SessionEventType["SESSION_END"] = "session_end";
    SessionEventType["ERROR"] = "error";
    SessionEventType["PERFORMANCE"] = "performance";
})(SessionEventType || (SessionEventType = {}));
export var EventCategory;
(function (EventCategory) {
    EventCategory["NAVIGATION"] = "navigation";
    EventCategory["INTERACTION"] = "interaction";
    EventCategory["DATA"] = "data";
    EventCategory["FEATURE"] = "feature";
    EventCategory["SYSTEM"] = "system";
})(EventCategory || (EventCategory = {}));
// Session History Service
export class SessionHistoryService extends EventEmitter {
    constructor(options = {}) {
        super();
        Object.defineProperty(this, "sessionEvents", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "sessionId", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "userId", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "startTime", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "maxEvents", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "storageKey", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "autoSaveInterval", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "performanceObserver", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        this.maxEvents = options.maxEvents || 1000;
        this.storageKey = options.storageKey || 'claimiq_session_history';
        this.sessionId = this.generateSessionId();
        this.userId = options.userId;
        this.startTime = new Date();
        // Load existing session data
        this.loadFromStorage();
        // Track session start
        this.trackEvent({
            type: SessionEventType.SESSION_START,
            category: EventCategory.SYSTEM,
            action: 'session_started'
        });
        // Setup auto-save
        if (options.autoSave !== false) {
            this.autoSaveInterval = setInterval(() => {
                this.saveToStorage();
            }, 30000); // Save every 30 seconds
        }
        // Setup performance monitoring
        this.setupPerformanceMonitoring();
        // Setup page visibility tracking
        this.setupVisibilityTracking();
        // Setup unload handler
        this.setupUnloadHandler();
    }
    // Track an event
    trackEvent(event) {
        const fullEvent = {
            ...event,
            id: this.generateEventId(),
            timestamp: new Date().toISOString(),
            metadata: {
                ...event.metadata,
                userId: this.userId,
                sessionId: this.sessionId,
                pageUrl: window.location.href,
                referrer: document.referrer,
                userAgent: navigator.userAgent,
                screenResolution: `${screen.width}x${screen.height}`,
                viewport: {
                    width: window.innerWidth,
                    height: window.innerHeight
                }
            }
        };
        this.sessionEvents.push(fullEvent);
        // Trim events if exceeding max
        if (this.sessionEvents.length > this.maxEvents) {
            this.sessionEvents = this.sessionEvents.slice(-this.maxEvents);
        }
        // Emit event
        this.emit('event', fullEvent);
        // Emit specific event type
        this.emit(event.type, fullEvent);
    }
    // Track page view
    trackPageView(page, title) {
        this.trackEvent({
            type: SessionEventType.PAGE_VIEW,
            category: EventCategory.NAVIGATION,
            action: 'page_view',
            label: page,
            value: { title }
        });
    }
    // Track user interaction
    trackInteraction(action, label, value) {
        this.trackEvent({
            type: SessionEventType.CLICK,
            category: EventCategory.INTERACTION,
            action,
            label,
            value
        });
    }
    // Track feature usage
    trackFeatureUse(feature, action, value) {
        this.trackEvent({
            type: SessionEventType.FEATURE_USE,
            category: EventCategory.FEATURE,
            action: `${feature}_${action}`,
            label: feature,
            value
        });
    }
    // Track error
    trackError(error, context) {
        this.trackEvent({
            type: SessionEventType.ERROR,
            category: EventCategory.SYSTEM,
            action: 'error',
            label: typeof error === 'string' ? error : error.message,
            value: {
                stack: typeof error === 'object' ? error.stack : undefined,
                context
            }
        });
    }
    // Track performance metric
    trackPerformance(metric, value, metadata) {
        this.trackEvent({
            type: SessionEventType.PERFORMANCE,
            category: EventCategory.SYSTEM,
            action: 'performance',
            label: metric,
            value: { metric, value, ...metadata }
        });
    }
    // Get session summary
    getSessionSummary() {
        const endTime = new Date();
        const duration = endTime.getTime() - this.startTime.getTime();
        const pageViews = this.sessionEvents.filter(e => e.type === SessionEventType.PAGE_VIEW).length;
        const interactions = this.sessionEvents.filter(e => e.category === EventCategory.INTERACTION).length;
        const errors = this.sessionEvents.filter(e => e.type === SessionEventType.ERROR).length;
        const features = [...new Set(this.sessionEvents
                .filter(e => e.type === SessionEventType.FEATURE_USE)
                .map(e => e.label)
                .filter(Boolean))];
        const performanceEvents = this.sessionEvents.filter(e => e.type === SessionEventType.PERFORMANCE);
        const loadTimes = performanceEvents
            .filter(e => e.label === 'page_load')
            .map(e => e.value?.value)
            .filter(v => typeof v === 'number');
        return {
            sessionId: this.sessionId,
            userId: this.userId,
            startTime: this.startTime.toISOString(),
            endTime: endTime.toISOString(),
            duration,
            pageViews,
            interactions,
            errors,
            features,
            performance: {
                avgLoadTime: loadTimes.length > 0
                    ? loadTimes.reduce((a, b) => a + b, 0) / loadTimes.length
                    : undefined
            }
        };
    }
    // Get navigation paths
    getNavigationPaths() {
        const pageViews = this.sessionEvents.filter(e => e.type === SessionEventType.PAGE_VIEW);
        const paths = [];
        for (let i = 1; i < pageViews.length; i++) {
            const from = pageViews[i - 1];
            const to = pageViews[i];
            const duration = new Date(to.timestamp).getTime() - new Date(from.timestamp).getTime();
            paths.push({
                from: from.label || from.metadata?.pageUrl || '',
                to: to.label || to.metadata?.pageUrl || '',
                timestamp: to.timestamp,
                duration
            });
        }
        return paths;
    }
    // Get events by type
    getEventsByType(type) {
        return this.sessionEvents.filter(e => e.type === type);
    }
    // Get events by category
    getEventsByCategory(category) {
        return this.sessionEvents.filter(e => e.category === category);
    }
    // Get recent events
    getRecentEvents(count = 10) {
        return this.sessionEvents.slice(-count);
    }
    // Search events
    searchEvents(query) {
        const lowerQuery = query.toLowerCase();
        return this.sessionEvents.filter(e => e.action.toLowerCase().includes(lowerQuery) ||
            e.label?.toLowerCase().includes(lowerQuery) ||
            JSON.stringify(e.value).toLowerCase().includes(lowerQuery));
    }
    // Export session data
    exportSessionData() {
        const data = {
            summary: this.getSessionSummary(),
            events: this.sessionEvents,
            navigationPaths: this.getNavigationPaths()
        };
        return JSON.stringify(data, null, 2);
    }
    // Clear history
    clearHistory() {
        this.sessionEvents = [];
        this.removeFromStorage();
        this.emit('cleared');
    }
    // Destroy service
    destroy() {
        this.trackEvent({
            type: SessionEventType.SESSION_END,
            category: EventCategory.SYSTEM,
            action: 'session_ended'
        });
        this.saveToStorage();
        if (this.autoSaveInterval) {
            clearInterval(this.autoSaveInterval);
        }
        if (this.performanceObserver) {
            this.performanceObserver.disconnect();
        }
        this.removeAllListeners();
    }
    // Private methods
    generateSessionId() {
        return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    generateEventId() {
        return `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    saveToStorage() {
        try {
            const data = {
                sessionId: this.sessionId,
                userId: this.userId,
                startTime: this.startTime.toISOString(),
                events: this.sessionEvents
            };
            localStorage.setItem(this.storageKey, JSON.stringify(data));
        }
        catch (error) {
            console.error('Failed to save session history:', error);
        }
    }
    loadFromStorage() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                const data = JSON.parse(stored);
                // Only load if same session
                if (data.sessionId === this.sessionId) {
                    this.sessionEvents = data.events || [];
                }
            }
        }
        catch (error) {
            console.error('Failed to load session history:', error);
        }
    }
    removeFromStorage() {
        try {
            localStorage.removeItem(this.storageKey);
        }
        catch (error) {
            console.error('Failed to remove session history:', error);
        }
    }
    setupPerformanceMonitoring() {
        if ('PerformanceObserver' in window) {
            this.performanceObserver = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (entry.entryType === 'navigation') {
                        this.trackPerformance('page_load', entry.duration, {
                            domContentLoaded: entry.domContentLoadedEventEnd - entry.domContentLoadedEventStart,
                            domComplete: entry.domComplete
                        });
                    }
                }
            });
            try {
                this.performanceObserver.observe({ entryTypes: ['navigation'] });
            }
            catch (error) {
                console.warn('Failed to setup performance monitoring:', error);
            }
        }
    }
    setupVisibilityTracking() {
        let hiddenTime = null;
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                hiddenTime = Date.now();
            }
            else if (hiddenTime) {
                const duration = Date.now() - hiddenTime;
                this.trackEvent({
                    type: SessionEventType.TAB_SWITCH,
                    category: EventCategory.NAVIGATION,
                    action: 'tab_returned',
                    value: { duration }
                });
                hiddenTime = null;
            }
        });
    }
    setupUnloadHandler() {
        window.addEventListener('beforeunload', () => {
            this.destroy();
        });
    }
}
// Singleton instance
let sessionHistoryInstance = null;
// Get session history instance
export const getSessionHistory = (options) => {
    if (!sessionHistoryInstance) {
        sessionHistoryInstance = new SessionHistoryService(options);
    }
    return sessionHistoryInstance;
};
// React Hook
export const useSessionHistory = () => {
    const [events, setEvents] = React.useState([]);
    const history = getSessionHistory();
    React.useEffect(() => {
        const handleEvent = (event) => {
            setEvents(prev => [...prev, event].slice(-100)); // Keep last 100 events
        };
        history.on('event', handleEvent);
        // Load initial events
        setEvents(history.getRecentEvents(100));
        return () => {
            history.off('event', handleEvent);
        };
    }, []);
    return {
        events,
        trackEvent: history.trackEvent.bind(history),
        trackPageView: history.trackPageView.bind(history),
        trackInteraction: history.trackInteraction.bind(history),
        trackFeatureUse: history.trackFeatureUse.bind(history),
        trackError: history.trackError.bind(history),
        getSessionSummary: history.getSessionSummary.bind(history),
        getNavigationPaths: history.getNavigationPaths.bind(history),
        exportSessionData: history.exportSessionData.bind(history),
        clearHistory: history.clearHistory.bind(history)
    };
};
// Export React for the hook
import * as React from 'react';
