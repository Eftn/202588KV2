// Global Event Tracking System
// Tracks all user interactions, system events, and application state changes

// Types
export interface TrackedEvent {
  id: string;
  type: EventType;
  category: EventCategory;
  action: string;
  label?: string;
  value?: any;
  timestamp: Date;
  userId?: string;
  sessionId: string;
  metadata?: EventMetadata;
  context?: EventContext;
}

export type EventType = 
  | 'interaction'
  | 'navigation'
  | 'api'
  | 'error'
  | 'performance'
  | 'custom';

export type EventCategory = 
  | 'user'
  | 'system'
  | 'ui'
  | 'data'
  | 'security'
  | 'analytics';

export interface EventMetadata {
  component?: string;
  page?: string;
  feature?: string;
  duration?: number;
  result?: 'success' | 'failure' | 'cancelled';
  errorMessage?: string;
  errorStack?: string;
  [key: string]: any;
}

export interface EventContext {
  url: string;
  userAgent: string;
  viewport: {
    width: number;
    height: number;
  };
  screen: {
    width: number;
    height: number;
  };
  referrer?: string;
  language: string;
  timezone: string;
  connection?: {
    type: string;
    effectiveType: string;
    downlink?: number;
  };
}

export interface EventFilter {
  types?: EventType[];
  categories?: EventCategory[];
  userId?: string;
  sessionId?: string;
  startDate?: Date;
  endDate?: Date;
  action?: string | RegExp;
  metadata?: Partial<EventMetadata>;
}

export interface EventListener {
  id: string;
  filter?: EventFilter;
  handler: (event: TrackedEvent) => void | Promise<void>;
  options?: {
    once?: boolean;
    async?: boolean;
    priority?: number;
  };
}

export interface EventStats {
  totalEvents: number;
  eventsByType: Record<EventType, number>;
  eventsByCategory: Record<EventCategory, number>;
  topActions: Array<{ action: string; count: number }>;
  errorRate: number;
  avgEventRate: number; // events per minute
}

// Global Event Tracker Implementation
export class GlobalEventTracker {
  private static instance: GlobalEventTracker;
  private events: TrackedEvent[] = [];
  private listeners: Map<string, EventListener> = new Map();
  private sessionId: string;
  private context: EventContext;
  private buffer: TrackedEvent[] = [];
  private flushInterval: any;
  private maxBufferSize: number = 100;
  private maxEventsInMemory: number = 10000;
  private trackingEnabled: boolean = true;
  private privacyMode: boolean = false;
  
  private constructor() {
    this.sessionId = this.generateSessionId();
    this.context = this.captureContext();
    this.startFlushInterval();
    this.attachGlobalListeners();
  }
  
  static getInstance(): GlobalEventTracker {
    if (!GlobalEventTracker.instance) {
      GlobalEventTracker.instance = new GlobalEventTracker();
    }
    return GlobalEventTracker.instance;
  }
  
  // Core Tracking Methods
  track(
    action: string,
    options: {
      type?: EventType;
      category?: EventCategory;
      label?: string;
      value?: any;
      metadata?: EventMetadata;
    } = {}
  ): void {
    if (!this.trackingEnabled) return;
    
    const event: TrackedEvent = {
      id: this.generateEventId(),
      type: options.type || 'custom',
      category: options.category || 'user',
      action,
      label: options.label,
      value: options.value,
      timestamp: new Date(),
      userId: this.getCurrentUserId(),
      sessionId: this.sessionId,
      metadata: options.metadata,
      context: this.context
    };
    
    // Apply privacy filters
    if (this.privacyMode) {
      event.metadata = this.sanitizeMetadata(event.metadata);
      event.value = this.sanitizeValue(event.value);
    }
    
    // Add to buffer
    this.buffer.push(event);
    
    // Notify listeners
    this.notifyListeners(event);
    
    // Flush if buffer is full
    if (this.buffer.length >= this.maxBufferSize) {
      this.flush();
    }
  }
  
  // Specialized Tracking Methods
  trackInteraction(element: HTMLElement | string, action: string, value?: any): void {
    const elementInfo = typeof element === 'string' ? element : this.getElementInfo(element);
    
    this.track(action, {
      type: 'interaction',
      category: 'ui',
      label: elementInfo,
      value,
      metadata: {
        component: typeof element === 'object' ? element.getAttribute('data-component') : undefined,
        feature: typeof element === 'object' ? element.getAttribute('data-feature') : undefined
      }
    });
  }
  
  trackNavigation(from: string, to: string, method?: string): void {
    this.track('navigate', {
      type: 'navigation',
      category: 'user',
      metadata: {
        from,
        to,
        method: method || 'unknown'
      }
    });
  }
  
  trackAPI(
    endpoint: string,
    method: string,
    status: number,
    duration: number,
    error?: Error
  ): void {
    this.track('api_call', {
      type: 'api',
      category: 'system',
      metadata: {
        endpoint,
        method,
        status,
        duration,
        result: error ? 'failure' : 'success',
        errorMessage: error?.message,
        errorStack: error?.stack
      }
    });
  }
  
  trackError(error: Error, context?: Record<string, any>): void {
    this.track('error', {
      type: 'error',
      category: 'system',
      metadata: {
        errorMessage: error.message,
        errorStack: error.stack,
        ...context
      }
    });
  }
  
  trackPerformance(metric: string, value: number, metadata?: Record<string, any>): void {
    this.track(metric, {
      type: 'performance',
      category: 'system',
      value,
      metadata
    });
  }
  
  // Event Listening
  addEventListener(
    handler: EventListener['handler'],
    filter?: EventFilter,
    options?: EventListener['options']
  ): string {
    const listenerId = this.generateListenerId();
    
    const listener: EventListener = {
      id: listenerId,
      filter,
      handler,
      options
    };
    
    this.listeners.set(listenerId, listener);
    
    // Sort listeners by priority
    this.sortListeners();
    
    return listenerId;
  }
  
  removeEventListener(listenerId: string): void {
    this.listeners.delete(listenerId);
  }
  
  // Event Querying
  getEvents(filter?: EventFilter): TrackedEvent[] {
    let events = [...this.events, ...this.buffer];
    
    if (filter) {
      events = this.applyFilter(events, filter);
    }
    
    return events;
  }
  
  getEventStats(filter?: EventFilter): EventStats {
    const events = this.getEvents(filter);
    
    const stats: EventStats = {
      totalEvents: events.length,
      eventsByType: {} as Record<EventType, number>,
      eventsByCategory: {} as Record<EventCategory, number>,
      topActions: [],
      errorRate: 0,
      avgEventRate: 0
    };
    
    // Count by type and category
    const actionCounts = new Map<string, number>();
    let errorCount = 0;
    
    events.forEach(event => {
      // Type counts
      stats.eventsByType[event.type] = (stats.eventsByType[event.type] || 0) + 1;
      
      // Category counts
      stats.eventsByCategory[event.category] = (stats.eventsByCategory[event.category] || 0) + 1;
      
      // Action counts
      actionCounts.set(event.action, (actionCounts.get(event.action) || 0) + 1);
      
      // Error count
      if (event.type === 'error') {
        errorCount++;
      }
    });
    
    // Calculate top actions
    stats.topActions = Array.from(actionCounts.entries())
      .map(([action, count]) => ({ action, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
    
    // Calculate rates
    stats.errorRate = events.length > 0 ? errorCount / events.length : 0;
    
    // Calculate average event rate
    if (events.length > 1) {
      const timeRange = events[events.length - 1].timestamp.getTime() - events[0].timestamp.getTime();
      stats.avgEventRate = events.length / (timeRange / 60000); // events per minute
    }
    
    return stats;
  }
  
  // Event Search
  searchEvents(query: string, fields?: string[]): TrackedEvent[] {
    const searchFields = fields || ['action', 'label', 'metadata'];
    const lowerQuery = query.toLowerCase();
    
    return this.getEvents().filter(event => {
      for (const field of searchFields) {
        const value = this.getFieldValue(event, field);
        if (value && String(value).toLowerCase().includes(lowerQuery)) {
          return true;
        }
      }
      return false;
    });
  }
  
  // Session Management
  startNewSession(): void {
    this.sessionId = this.generateSessionId();
    this.context = this.captureContext();
    
    this.track('session_start', {
      type: 'navigation',
      category: 'system'
    });
  }
  
  endSession(): void {
    this.track('session_end', {
      type: 'navigation',
      category: 'system',
      metadata: {
        duration: this.getSessionDuration()
      }
    });
    
    this.flush();
  }
  
  getSessionDuration(): number {
    const sessionEvents = this.getEvents({ sessionId: this.sessionId });
    if (sessionEvents.length === 0) return 0;
    
    const firstEvent = sessionEvents[0];
    const lastEvent = sessionEvents[sessionEvents.length - 1];
    
    return lastEvent.timestamp.getTime() - firstEvent.timestamp.getTime();
  }
  
  // Privacy Controls
  setPrivacyMode(enabled: boolean): void {
    this.privacyMode = enabled;
  }
  
  clearEvents(): void {
    this.events = [];
    this.buffer = [];
  }
  
  setTrackingEnabled(enabled: boolean): void {
    this.trackingEnabled = enabled;
    
    if (!enabled) {
      this.flush();
    }
  }
  
  // Export/Import
  exportEvents(format: 'json' | 'csv' = 'json'): string {
    const events = this.getEvents();
    
    if (format === 'json') {
      return JSON.stringify(events, null, 2);
    } else {
      // CSV export
      const headers = ['id', 'type', 'category', 'action', 'label', 'value', 'timestamp', 'userId', 'sessionId'];
      const rows = events.map(event => 
        headers.map(header => event[header as keyof TrackedEvent] || '').join(',')
      );
      
      return [headers.join(','), ...rows].join('\n');
    }
  }
  
  importEvents(data: string, format: 'json' | 'csv' = 'json'): void {
    let events: TrackedEvent[] = [];
    
    if (format === 'json') {
      events = JSON.parse(data);
    } else {
      // CSV import - simplified
      const lines = data.split('\n');
      const headers = lines[0].split(',');
      
      events = lines.slice(1).map(line => {
        const values = line.split(',');
        const event: any = {};
        
        headers.forEach((header, index) => {
          event[header] = values[index];
        });
        
        event.timestamp = new Date(event.timestamp);
        return event as TrackedEvent;
      });
    }
    
    this.events.push(...events);
  }
  
  // Private Methods
  private flush(): void {
    if (this.buffer.length === 0) return;
    
    // Move buffer to events
    this.events.push(...this.buffer);
    this.buffer = [];
    
    // Trim events if exceeding limit
    if (this.events.length > this.maxEventsInMemory) {
      this.events = this.events.slice(-this.maxEventsInMemory);
    }
    
    // In a real implementation, would send to backend
    console.log(`Flushed ${this.buffer.length} events`);
  }
  
  private startFlushInterval(): void {
    this.flushInterval = setInterval(() => {
      this.flush();
    }, 30000); // Flush every 30 seconds
  }
  
  private attachGlobalListeners(): void {
    // Click tracking
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (target.getAttribute('data-track') !== 'false') {
        this.trackInteraction(target, 'click');
      }
    });
    
    // Form submission tracking
    document.addEventListener('submit', (e) => {
      const form = e.target as HTMLFormElement;
      this.trackInteraction(form, 'submit', {
        formId: form.id,
        formName: form.name
      });
    });
    
    // Page visibility tracking
    document.addEventListener('visibilitychange', () => {
      this.track(document.hidden ? 'page_hidden' : 'page_visible', {
        type: 'navigation',
        category: 'system'
      });
    });
    
    // Error tracking
    window.addEventListener('error', (e) => {
      this.trackError(new Error(e.message), {
        filename: e.filename,
        lineno: e.lineno,
        colno: e.colno
      });
    });
    
    // Unhandled promise rejection tracking
    window.addEventListener('unhandledrejection', (e) => {
      this.trackError(new Error(e.reason), {
        type: 'unhandledRejection'
      });
    });
  }
  
  private captureContext(): EventContext {
    const nav = navigator as any;
    
    return {
      url: window.location.href,
      userAgent: navigator.userAgent,
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight
      },
      screen: {
        width: screen.width,
        height: screen.height
      },
      referrer: document.referrer,
      language: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      connection: nav.connection ? {
        type: nav.connection.type,
        effectiveType: nav.connection.effectiveType,
        downlink: nav.connection.downlink
      } : undefined
    };
  }
  
  private notifyListeners(event: TrackedEvent): void {
    const sortedListeners = Array.from(this.listeners.values())
      .sort((a, b) => (b.options?.priority || 0) - (a.options?.priority || 0));
    
    for (const listener of sortedListeners) {
      if (this.matchesFilter(event, listener.filter)) {
        try {
          if (listener.options?.async) {
            Promise.resolve(listener.handler(event)).catch(console.error);
          } else {
            listener.handler(event);
          }
          
          if (listener.options?.once) {
            this.listeners.delete(listener.id);
          }
        } catch (error) {
          console.error('Error in event listener:', error);
        }
      }
    }
  }
  
  private applyFilter(events: TrackedEvent[], filter: EventFilter): TrackedEvent[] {
    return events.filter(event => this.matchesFilter(event, filter));
  }
  
  private matchesFilter(event: TrackedEvent, filter?: EventFilter): boolean {
    if (!filter) return true;
    
    if (filter.types && !filter.types.includes(event.type)) return false;
    if (filter.categories && !filter.categories.includes(event.category)) return false;
    if (filter.userId && event.userId !== filter.userId) return false;
    if (filter.sessionId && event.sessionId !== filter.sessionId) return false;
    if (filter.startDate && event.timestamp < filter.startDate) return false;
    if (filter.endDate && event.timestamp > filter.endDate) return false;
    
    if (filter.action) {
      if (filter.action instanceof RegExp) {
        if (!filter.action.test(event.action)) return false;
      } else {
        if (event.action !== filter.action) return false;
      }
    }
    
    if (filter.metadata) {
      for (const [key, value] of Object.entries(filter.metadata)) {
        if (event.metadata?.[key] !== value) return false;
      }
    }
    
    return true;
  }
  
  private sortListeners(): void {
    // Listeners are sorted on-demand when notifying
  }
  
  private getElementInfo(element: HTMLElement): string {
    const tag = element.tagName.toLowerCase();
    const id = element.id ? `#${element.id}` : '';
    const classes = element.className ? `.${element.className.split(' ').join('.')}` : '';
    const text = element.textContent?.slice(0, 50) || '';
    
    return `${tag}${id}${classes}${text ? ` "${text}"` : ''}`;
  }
  
  private getFieldValue(obj: any, path: string): any {
    const parts = path.split('.');
    let value = obj;
    
    for (const part of parts) {
      if (value && typeof value === 'object' && part in value) {
        value = value[part];
      } else {
        return undefined;
      }
    }
    
    return value;
  }
  
  private sanitizeMetadata(metadata?: EventMetadata): EventMetadata | undefined {
    if (!metadata) return undefined;
    
    const sanitized: EventMetadata = {};
    const sensitiveKeys = ['password', 'token', 'secret', 'key', 'ssn', 'creditcard'];
    
    for (const [key, value] of Object.entries(metadata)) {
      if (sensitiveKeys.some(sensitive => key.toLowerCase().includes(sensitive))) {
        sanitized[key] = '[REDACTED]';
      } else {
        sanitized[key] = value;
      }
    }
    
    return sanitized;
  }
  
  private sanitizeValue(value: any): any {
    if (typeof value === 'string' && value.length > 100) {
      return value.slice(0, 100) + '...';
    }
    return value;
  }
  
  private getCurrentUserId(): string | undefined {
    // Would get from auth context in real implementation
    return undefined;
  }
  
  private generateEventId(): string {
    return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  private generateSessionId(): string {
    return `ses_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  private generateListenerId(): string {
    return `lis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Cleanup
  destroy(): void {
    if (this.flushInterval) {
      clearInterval(this.flushInterval);
    }
    
    this.flush();
    this.listeners.clear();
  }
}

// Export singleton instance
export const eventTracker = GlobalEventTracker.getInstance();

// Export helper functions
export const trackEvent = (action: string, options?: any) =>
  eventTracker.track(action, options);

export const trackInteraction = (element: HTMLElement | string, action: string, value?: any) =>
  eventTracker.trackInteraction(element, action, value);

export const trackError = (error: Error, context?: Record<string, any>) =>
  eventTracker.trackError(error, context);

export const onEvent = (handler: EventListener['handler'], filter?: EventFilter) =>
  eventTracker.addEventListener(handler, filter);