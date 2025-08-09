import { EventEmitter } from '../utils/EventEmitter';

// Session History Types
export interface SessionEvent {
  id: string;
  timestamp: string;
  type: SessionEventType;
  category: EventCategory;
  action: string;
  label?: string;
  value?: any;
  metadata?: {
    userId?: string;
    sessionId?: string;
    pageUrl?: string;
    referrer?: string;
    userAgent?: string;
    screenResolution?: string;
    viewport?: { width: number; height: number };
    [key: string]: any;
  };
}

export enum SessionEventType {
  // Navigation Events
  PAGE_VIEW = 'page_view',
  ROUTE_CHANGE = 'route_change',
  TAB_SWITCH = 'tab_switch',
  
  // User Actions
  CLICK = 'click',
  FORM_SUBMIT = 'form_submit',
  SEARCH = 'search',
  FILTER_APPLY = 'filter_apply',
  SORT_CHANGE = 'sort_change',
  
  // Data Operations
  DATA_LOAD = 'data_load',
  DATA_EXPORT = 'data_export',
  DATA_IMPORT = 'data_import',
  DATA_UPDATE = 'data_update',
  
  // Feature Usage
  FEATURE_USE = 'feature_use',
  TOOL_OPEN = 'tool_open',
  MODAL_OPEN = 'modal_open',
  MODAL_CLOSE = 'modal_close',
  
  // System Events
  SESSION_START = 'session_start',
  SESSION_END = 'session_end',
  ERROR = 'error',
  PERFORMANCE = 'performance'
}

export enum EventCategory {
  NAVIGATION = 'navigation',
  INTERACTION = 'interaction',
  DATA = 'data',
  FEATURE = 'feature',
  SYSTEM = 'system'
}

export interface SessionSummary {
  sessionId: string;
  userId?: string;
  startTime: string;
  endTime?: string;
  duration?: number;
  pageViews: number;
  interactions: number;
  errors: number;
  features: string[];
  performance: {
    avgLoadTime?: number;
    avgResponseTime?: number;
  };
}

export interface NavigationPath {
  from: string;
  to: string;
  timestamp: string;
  duration?: number;
}

// Session History Service
export class SessionHistoryService extends EventEmitter {
  private sessionEvents: SessionEvent[] = [];
  private sessionId: string;
  private userId?: string;
  private startTime: Date;
  private maxEvents: number;
  private storageKey: string;
  private autoSaveInterval: NodeJS.Timeout | null = null;
  private performanceObserver: PerformanceObserver | null = null;
  
  constructor(options: {
    maxEvents?: number;
    storageKey?: string;
    autoSave?: boolean;
    userId?: string;
  } = {}) {
    super();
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
  trackEvent(event: Omit<SessionEvent, 'id' | 'timestamp'> & { metadata?: Partial<SessionEvent['metadata']> }): void {
    const fullEvent: SessionEvent = {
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
  trackPageView(page: string, title?: string): void {
    this.trackEvent({
      type: SessionEventType.PAGE_VIEW,
      category: EventCategory.NAVIGATION,
      action: 'page_view',
      label: page,
      value: { title }
    });
  }
  
  // Track user interaction
  trackInteraction(action: string, label?: string, value?: any): void {
    this.trackEvent({
      type: SessionEventType.CLICK,
      category: EventCategory.INTERACTION,
      action,
      label,
      value
    });
  }
  
  // Track feature usage
  trackFeatureUse(feature: string, action: string, value?: any): void {
    this.trackEvent({
      type: SessionEventType.FEATURE_USE,
      category: EventCategory.FEATURE,
      action: `${feature}_${action}`,
      label: feature,
      value
    });
  }
  
  // Track error
  trackError(error: Error | string, context?: any): void {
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
  trackPerformance(metric: string, value: number, metadata?: any): void {
    this.trackEvent({
      type: SessionEventType.PERFORMANCE,
      category: EventCategory.SYSTEM,
      action: 'performance',
      label: metric,
      value: { metric, value, ...metadata }
    });
  }
  
  // Get session summary
  getSessionSummary(): SessionSummary {
    const endTime = new Date();
    const duration = endTime.getTime() - this.startTime.getTime();
    
    const pageViews = this.sessionEvents.filter(e => e.type === SessionEventType.PAGE_VIEW).length;
    const interactions = this.sessionEvents.filter(e => e.category === EventCategory.INTERACTION).length;
    const errors = this.sessionEvents.filter(e => e.type === SessionEventType.ERROR).length;

    const features = [...new Set(
      this.sessionEvents
        .filter(e => e.type === SessionEventType.FEATURE_USE)
        .map(e => e.label)
        .filter(Boolean)
    )] as string[];
    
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
  getNavigationPaths(): NavigationPath[] {
    const pageViews = this.sessionEvents.filter(e => e.type === SessionEventType.PAGE_VIEW);
    const paths: NavigationPath[] = [];
    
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
  getEventsByType(type: SessionEventType): SessionEvent[] {
    return this.sessionEvents.filter(e => e.type === type);
  }

  // Get events by category
  getEventsByCategory(category: EventCategory): SessionEvent[] {
    return this.sessionEvents.filter(e => e.category === category);
  }

  // Get recent events
  getRecentEvents(count: number = 10): SessionEvent[] {
    return this.sessionEvents.slice(-count);
  }

  // Search events
  searchEvents(query: string): SessionEvent[] {
    const lowerQuery = query.toLowerCase();
    return this.sessionEvents.filter(e =>
      e.action.toLowerCase().includes(lowerQuery) ||
      e.label?.toLowerCase().includes(lowerQuery) ||
      JSON.stringify(e.value).toLowerCase().includes(lowerQuery)
    );
  }
  
  // Export session data
  exportSessionData(): string {
    const data = {
      summary: this.getSessionSummary(),
      events: this.sessionEvents,
      navigationPaths: this.getNavigationPaths()
    };
    return JSON.stringify(data, null, 2);
  }
  
  // Clear history
  clearHistory(): void {
    this.sessionEvents = [];
    this.removeFromStorage();
    this.emit('cleared');
  }
  
  // Destroy service
  destroy(): void {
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
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  private generateEventId(): string {
    return `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  private saveToStorage(): void {
    try {
      const data = {
        sessionId: this.sessionId,
        userId: this.userId,
        startTime: this.startTime.toISOString(),
        events: this.sessionEvents
      };
      localStorage.setItem(this.storageKey, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save session history:', error);
    }
  }
  
  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        const data = JSON.parse(stored);
        // Only load if same session
        if (data.sessionId === this.sessionId) {
          this.sessionEvents = data.events || [];
        }
      }
    } catch (error) {
      console.error('Failed to load session history:', error);
    }
  }
  
  private removeFromStorage(): void {
    try {
      localStorage.removeItem(this.storageKey);
    } catch (error) {
      console.error('Failed to remove session history:', error);
    }
  }
  
  private setupPerformanceMonitoring(): void {
    if ('PerformanceObserver' in window) {
      this.performanceObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'navigation') {
            this.trackPerformance('page_load', entry.duration, {
              domContentLoaded: (entry as any).domContentLoadedEventEnd - (entry as any).domContentLoadedEventStart,
              domComplete: (entry as any).domComplete
            });
          }
        }
      });
      
      try {
        this.performanceObserver.observe({ entryTypes: ['navigation'] });
      } catch (error) {
        console.warn('Failed to setup performance monitoring:', error);
      }
    }
  }
  
  private setupVisibilityTracking(): void {
    let hiddenTime: number | null = null;
    
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        hiddenTime = Date.now();
      } else if (hiddenTime) {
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
  
  private setupUnloadHandler(): void {
    window.addEventListener('beforeunload', () => {
      this.destroy();
    });
  }
}

// Singleton instance
let sessionHistoryInstance: SessionHistoryService | null = null;

// Get session history instance
export const getSessionHistory = (options?: {
  maxEvents?: number;
  storageKey?: string;
  autoSave?: boolean;
  userId?: string;
}): SessionHistoryService => {
  if (!sessionHistoryInstance) {
    sessionHistoryInstance = new SessionHistoryService(options);
  }
  return sessionHistoryInstance;
};

// React Hook
export const useSessionHistory = () => {
  const [events, setEvents] = React.useState<SessionEvent[]>([]);
  const history = getSessionHistory();
  
  React.useEffect(() => {
    const handleEvent = (event: SessionEvent) => {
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