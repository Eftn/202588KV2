import React, { useEffect, useRef, useCallback } from 'react';
import { eventTracker } from '../../services/events/globalEventTracker';
import { stateSync } from '../../services/sync/stateSyncMiddleware';

// Types
export interface TrackingConfig {
  componentName: string;
  trackInteractions?: boolean;
  trackVisibility?: boolean;
  trackPerformance?: boolean;
  trackState?: boolean;
  trackErrors?: boolean;
  customEvents?: string[];
  debounceMs?: number;
  privacyMode?: boolean;
}

export interface TrackedComponentProps {
  config: TrackingConfig;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onTrackEvent?: (event: any) => void;
}

// Tracked Component Wrapper
export const TrackedComponent: React.FC<TrackedComponentProps> = ({
  config,
  children,
  className,
  style,
  onTrackEvent
}) => {
  const componentRef = useRef<HTMLDivElement>(null);
  const mountTimeRef = useRef<number>(Date.now());
  const visibilityObserverRef = useRef<IntersectionObserver | null>(null);
  const performanceObserverRef = useRef<PerformanceObserver | null>(null);
  const interactionTimeoutRef = useRef<any>(null);
  const stateRef = useRef<any>({});
  
  // Track component mount
  useEffect(() => {
    eventTracker.track('component_mount', {
      type: 'interaction',
      category: 'ui',
      metadata: {
        component: config.componentName,
        timestamp: mountTimeRef.current
      }
    });
    
    return () => {
      const duration = Date.now() - mountTimeRef.current;
      
      eventTracker.track('component_unmount', {
        type: 'interaction',
        category: 'ui',
        metadata: {
          component: config.componentName,
          duration,
          timestamp: Date.now()
        }
      });
    };
  }, [config.componentName]);
  
  // Track visibility
  useEffect(() => {
    if (!config.trackVisibility || !componentRef.current) return;
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          const event = {
            component: config.componentName,
            visible: entry.isIntersecting,
            intersectionRatio: entry.intersectionRatio,
            timestamp: Date.now()
          };
          
          eventTracker.track(
            entry.isIntersecting ? 'component_visible' : 'component_hidden',
            {
              type: 'interaction',
              category: 'ui',
              metadata: event
            }
          );
          
          onTrackEvent?.(event);
        });
      },
      {
        threshold: [0, 0.25, 0.5, 0.75, 1]
      }
    );
    
    observer.observe(componentRef.current);
    visibilityObserverRef.current = observer;
    
    return () => {
      observer.disconnect();
    };
  }, [config.trackVisibility, config.componentName, onTrackEvent]);
  
  // Track performance
  useEffect(() => {
    if (!config.trackPerformance) return;
    
    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      
      entries.forEach(entry => {
        if (entry.name.includes(config.componentName)) {
          const event = {
            component: config.componentName,
            entryType: entry.entryType,
            duration: entry.duration,
            startTime: entry.startTime,
            timestamp: Date.now()
          };
          
          eventTracker.trackPerformance(
            `component_${entry.entryType}`,
            entry.duration,
            event
          );
          
          onTrackEvent?.(event);
        }
      });
    });
    
    try {
      observer.observe({ entryTypes: ['measure', 'navigation', 'resource'] });
      performanceObserverRef.current = observer;
    } catch (error) {
      console.warn('Performance observer not supported:', error);
    }
    
    return () => {
      observer.disconnect();
    };
  }, [config.trackPerformance, config.componentName, onTrackEvent]);
  
  // Track interactions
  const handleInteraction = useCallback((e: React.SyntheticEvent, eventType: string) => {
    if (!config.trackInteractions) return;
    
    // Debounce if configured
    if (config.debounceMs && interactionTimeoutRef.current) {
      clearTimeout(interactionTimeoutRef.current);
    }
    
    const trackEvent = () => {
      const target = e.target as HTMLElement;
      const event = {
        component: config.componentName,
        eventType,
        targetTag: target.tagName,
        targetId: target.id,
        targetClass: target.className,
        timestamp: Date.now()
      };
      
      // Apply privacy mode
      if (config.privacyMode) {
        delete event.targetId;
        delete event.targetClass;
      }
      
      eventTracker.trackInteraction(
        `${config.componentName}:${target.tagName}`,
        eventType,
        event
      );
      
      onTrackEvent?.(event);
    };
    
    if (config.debounceMs) {
      interactionTimeoutRef.current = setTimeout(trackEvent, config.debounceMs);
    } else {
      trackEvent();
    }
  }, [config, onTrackEvent]);
  
  // Track state changes
  const trackState = useCallback((stateName: string, value: any) => {
    if (!config.trackState) return;
    
    const previousValue = stateRef.current[stateName];
    stateRef.current[stateName] = value;
    
    const event = {
      component: config.componentName,
      stateName,
      previousValue: config.privacyMode ? '[REDACTED]' : previousValue,
      currentValue: config.privacyMode ? '[REDACTED]' : value,
      timestamp: Date.now()
    };
    
    eventTracker.track('component_state_change', {
      type: 'custom',
      category: 'ui',
      metadata: event
    });
    
    // Sync state if enabled
    if (config.trackState) {
      stateSync.setState(`component:${config.componentName}:${stateName}`, value);
    }
    
    onTrackEvent?.(event);
  }, [config, onTrackEvent]);
  
  // Error boundary
  const errorHandler = useCallback((error: Error, errorInfo: React.ErrorInfo) => {
    if (!config.trackErrors) return;
    
    const event = {
      component: config.componentName,
      error: error.message,
      stack: config.privacyMode ? '[REDACTED]' : error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: Date.now()
    };
    
    eventTracker.trackError(error, event);
    onTrackEvent?.(event);
  }, [config, onTrackEvent]);
  
  // Provide tracking context to children
  const trackingContext = {
    trackEvent: (eventName: string, data?: any) => {
      eventTracker.track(eventName, {
        type: 'custom',
        category: 'ui',
        metadata: {
          component: config.componentName,
          ...data
        }
      });
    },
    trackState,
    trackInteraction: handleInteraction
  };
  
  return (
    <ErrorBoundary onError={errorHandler}>
      <div
        ref={componentRef}
        className={className}
        style={style}
        data-tracked-component={config.componentName}
        onClick={(e) => handleInteraction(e, 'click')}
        onFocus={(e) => handleInteraction(e, 'focus')}
        onBlur={(e) => handleInteraction(e, 'blur')}
        onMouseEnter={(e) => handleInteraction(e, 'mouseenter')}
        onMouseLeave={(e) => handleInteraction(e, 'mouseleave')}
      >
        <TrackingContext.Provider value={trackingContext}>
          {children}
        </TrackingContext.Provider>
      </div>
    </ErrorBoundary>
  );
};

// Error Boundary Component
class ErrorBoundary extends React.Component<{
  children: React.ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}, { hasError: boolean }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  
  static getDerivedStateFromError(error: Error) {
    return { hasError: true };
  }
  
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.props.onError?.(error, errorInfo);
  }
  
  render() {
    if (this.state.hasError) {
      return <div>Something went wrong in this component.</div>;
    }
    
    return this.props.children;
  }
}

// Tracking Context
const TrackingContext = React.createContext<{
  trackEvent: (eventName: string, data?: any) => void;
  trackState: (stateName: string, value: any) => void;
  trackInteraction: (e: React.SyntheticEvent, eventType: string) => void;
}>({
  trackEvent: () => {},
  trackState: () => {},
  trackInteraction: () => {}
});

// Hook to use tracking context
export const useTracking = () => {
  const context = React.useContext(TrackingContext);
  if (!context) {
    throw new Error('useTracking must be used within a TrackedComponent');
  }
  return context;
};

// HOC for tracking
export function withTracking<P extends object>(
  Component: React.ComponentType<P>,
  config: TrackingConfig
): React.ComponentType<P> {
  return (props: P) => (
    <TrackedComponent config={config}>
      <Component {...props} />
    </TrackedComponent>
  );
}

// Specialized tracked components
export const TrackedButton: React.FC<{
  onClick?: () => void;
  children: React.ReactNode;
  trackingName: string;
  [key: string]: any;
}> = ({ onClick, children, trackingName, ...props }) => {
  const handleClick = useCallback(() => {
    eventTracker.trackInteraction(trackingName, 'click');
    onClick?.();
  }, [onClick, trackingName]);
  
  return (
    <button {...props} onClick={handleClick} data-track-name={trackingName}>
      {children}
    </button>
  );
};

export const TrackedForm: React.FC<{
  onSubmit?: (data: any) => void;
  children: React.ReactNode;
  trackingName: string;
  [key: string]: any;
}> = ({ onSubmit, children, trackingName, ...props }) => {
  const formRef = useRef<HTMLFormElement>(null);
  const startTimeRef = useRef<number>(Date.now());
  
  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    
    const formData = new FormData(formRef.current!);
    const data = Object.fromEntries(formData.entries());
    const duration = Date.now() - startTimeRef.current;
    
    eventTracker.track('form_submit', {
      type: 'interaction',
      category: 'ui',
      metadata: {
        form: trackingName,
        duration,
        fields: Object.keys(data).length
      }
    });
    
    onSubmit?.(data);
  }, [onSubmit, trackingName]);
  
  return (
    <form
      ref={formRef}
      {...props}
      onSubmit={handleSubmit}
      data-track-name={trackingName}
    >
      {children}
    </form>
  );
};

export const TrackedInput: React.FC<{
  onChange?: (value: string) => void;
  trackingName: string;
  debounceMs?: number;
  [key: string]: any;
}> = ({ onChange, trackingName, debounceMs = 500, ...props }) => {
  const timeoutRef = useRef<any>(null);
  
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(() => {
      eventTracker.track('input_change', {
        type: 'interaction',
        category: 'ui',
        metadata: {
          input: trackingName,
          hasValue: !!value,
          length: value.length
        }
      });
    }, debounceMs);
    
    onChange?.(value);
  }, [onChange, trackingName, debounceMs]);
  
  return (
    <input
      {...props}
      onChange={handleChange}
      data-track-name={trackingName}
    />
  );
};

// Performance tracking wrapper
export const TrackedPerformance: React.FC<{
  name: string;
  children: React.ReactNode;
}> = ({ name, children }) => {
  useEffect(() => {
    performance.mark(`${name}-start`);
    
    return () => {
      performance.mark(`${name}-end`);
      performance.measure(name, `${name}-start`, `${name}-end`);
      
      const measure = performance.getEntriesByName(name)[0];
      if (measure) {
        eventTracker.trackPerformance(name, measure.duration);
      }
    };
  }, [name]);
  
  return <>{children}</>;
};

// Visibility tracking wrapper
export const TrackedVisibility: React.FC<{
  name: string;
  threshold?: number;
  children: React.ReactNode;
  onVisible?: () => void;
  onHidden?: () => void;
}> = ({ name, threshold = 0.5, children, onVisible, onHidden }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = React.useState(false);
  
  useEffect(() => {
    if (!ref.current) return;
    
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        setIsVisible(visible);
        
        eventTracker.track(visible ? 'element_visible' : 'element_hidden', {
          type: 'interaction',
          category: 'ui',
          metadata: {
            element: name,
            intersectionRatio: entry.intersectionRatio
          }
        });
        
        if (visible) {
          onVisible?.();
        } else {
          onHidden?.();
        }
      },
      { threshold }
    );
    
    observer.observe(ref.current);
    
    return () => {
      observer.disconnect();
    };
  }, [name, threshold, onVisible, onHidden]);
  
  return (
    <div ref={ref} data-visible={isVisible}>
      {children}
    </div>
  );
};