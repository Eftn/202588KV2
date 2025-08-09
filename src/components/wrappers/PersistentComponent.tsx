import React, { ComponentType, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { auditLogger, AuditEventType } from '../../services/security/auditLogger';
import { persistenceManager } from '../../services/persistence/persistenceWrapper';
import { encryptionService } from '../../services/encryption/encryptionService';

export interface PersistenceOptions {
  persistKey?: string;
  encryptState?: boolean;
  syncInterval?: number;
  includeProps?: string[];
  excludeProps?: string[];
  onStateRestore?: (state: any) => void;
  onStatePersist?: (state: any) => void;
}

interface ComponentMeta {
  componentName: string;
  mountTime: number;
  updateCount: number;
  lastUpdate: number;
  location: string;
}

// HOC to add persistence capabilities to components
export function withPersistence<P extends object>(
  Component: ComponentType<P>,
  options: PersistenceOptions = {}
): ComponentType<P> {
  const {
    persistKey,
    encryptState = false,
    syncInterval = 30000,
    includeProps = [],
    excludeProps = [],
    onStateRestore,
    onStatePersist
  } = options;

  return React.memo<P>((props: P) => {
    const componentName = Component.displayName || Component.name || 'Unknown';
    const location = useLocation();
    const [isRestoring, setIsRestoring] = useState(true);
    const [restoredState, setRestoredState] = useState<Partial<P>>({});
    const updateCountRef = useRef(0);
    const lastSyncRef = useRef(Date.now());
    const metaRef = useRef<ComponentMeta>({
      componentName,
      mountTime: Date.now(),
      updateCount: 0,
      lastUpdate: Date.now(),
      location: location.pathname
    });

    // Generate persistence key
    const getPersistKey = () => {
      if (persistKey) return persistKey;
      return `component:${componentName}:${location.pathname}`;
    };

    // Filter props for persistence
    const filterPropsForPersistence = (props: P): Partial<P> => {
      const filtered: any = {};
      
      if (includeProps.length > 0) {
        // Include only specified props
        includeProps.forEach(key => {
          if (key in props) {
            filtered[key] = (props as any)[key];
          }
        });
      } else {
        // Include all props except excluded ones
        Object.keys(props).forEach(key => {
          if (!excludeProps.includes(key) && 
              typeof (props as any)[key] !== 'function') {
            filtered[key] = (props as any)[key];
          }
        });
      }
      
      return filtered;
    };

    // Restore state on mount
    useEffect(() => {
      const restoreState = async () => {
        try {
          const key = getPersistKey();
          const savedState = await persistenceManager.loadSnapshot<Partial<P>>(
            key,
            {
              storeId: key,
              version: 1,
              encryptState
            }
          );

          if (savedState) {
            setRestoredState(savedState);
            onStateRestore?.(savedState);

            auditLogger.log(
              AuditEventType.DATA_ACCESSED,
              'success',
              {
                component: componentName,
                action: 'state_restored',
                location: location.pathname
              }
            );
          }
        } catch (error) {
          console.error('Failed to restore component state:', error);
          auditLogger.log(
            AuditEventType.SYSTEM_ERROR,
            'failure',
            {
              component: componentName,
              action: 'state_restore_failed',
              error: error instanceof Error ? error.message : 'Unknown error'
            }
          );
        } finally {
          setIsRestoring(false);
        }
      };

      restoreState();
    }, []);

    // Persist state on updates
    useEffect(() => {
      if (isRestoring) return;

      const persistState = async () => {
        try {
          const now = Date.now();
          
          // Throttle persistence based on sync interval
          if (now - lastSyncRef.current < syncInterval) {
            return;
          }

          const key = getPersistKey();
          const stateToPersist = filterPropsForPersistence(props);

          await persistenceManager.saveSnapshot(
            key,
            stateToPersist,
            {
              storeId: key,
              version: 1,
              encryptState
            }
          );
          lastSyncRef.current = now;
          updateCountRef.current++;

          // Update metadata
          metaRef.current = {
            ...metaRef.current,
            updateCount: updateCountRef.current,
            lastUpdate: now,
            location: location.pathname
          };

          onStatePersist?.(stateToPersist);

          auditLogger.log(
            AuditEventType.DATA_UPDATED,
            'success',
            {
              component: componentName,
              action: 'state_persisted',
              updateCount: updateCountRef.current
            }
          );
        } catch (error) {
          console.error('Failed to persist component state:', error);
          auditLogger.log(
            AuditEventType.SYSTEM_ERROR,
            'failure',
            {
              component: componentName,
              action: 'state_persist_failed',
              error: error instanceof Error ? error.message : 'Unknown error'
            }
          );
        }
      };

      // Debounce persistence
      const timeoutId = setTimeout(persistState, 1000);
      return () => clearTimeout(timeoutId);
    }, [props, isRestoring]);

    // Clean up on unmount
    useEffect(() => {
      return () => {
        // Log component unmount as a system event
        console.log(`Component ${componentName} unmounted`, {
          sessionDuration: Date.now() - metaRef.current.mountTime,
          totalUpdates: metaRef.current.updateCount
        });
      };
    }, []);

    // Merge restored state with current props
    const mergedProps = isRestoring 
      ? props 
      : { ...props, ...restoredState };

    return <Component {...mergedProps} />;
  });
}

// HOC for tracking component interactions
export function withTracking<P extends object>(
  Component: ComponentType<P>,
  trackingOptions: {
    trackClicks?: boolean;
    trackHover?: boolean;
    trackFocus?: boolean;
    trackScroll?: boolean;
    customEvents?: string[];
  } = {}
): ComponentType<P> {
  const {
    trackClicks = true,
    trackHover = false,
    trackFocus = false,
    trackScroll = false,
    customEvents = []
  } = trackingOptions;

  return React.memo<P>((props: P) => {
    const componentName = Component.displayName || Component.name || 'Unknown';
    const location = useLocation();
    const elementRef = useRef<HTMLDivElement>(null);
    const interactionCountRef = useRef({
      clicks: 0,
      hovers: 0,
      focuses: 0,
      scrolls: 0,
      custom: {} as Record<string, number>
    });

    // Track click events
    const handleClick = (e: React.MouseEvent) => {
      if (trackClicks) {
        interactionCountRef.current.clicks++;
        // Log user clicks as data access events
        console.log('User interaction:', {
          component: componentName,
          action: 'click',
          location: location.pathname,
          target: (e.target as HTMLElement).tagName,
          count: interactionCountRef.current.clicks
        });
      }
    };

    // Track hover events
    const handleMouseEnter = () => {
      if (trackHover) {
        interactionCountRef.current.hovers++;
        // Log hover events
        console.log('User interaction:', {
          component: componentName,
          action: 'hover',
          location: location.pathname,
          count: interactionCountRef.current.hovers
        });
      }
    };

    // Track focus events
    const handleFocus = () => {
      if (trackFocus) {
        interactionCountRef.current.focuses++;
        // Log focus events
        console.log('User interaction:', {
          component: componentName,
          action: 'focus',
          location: location.pathname,
          count: interactionCountRef.current.focuses
        });
      }
    };

    // Track scroll events
    useEffect(() => {
      if (!trackScroll || !elementRef.current) return;

      let scrollTimeout: NodeJS.Timeout;
      const handleScroll = () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
          interactionCountRef.current.scrolls++;
          // Log scroll events
          console.log('User interaction:', {
            component: componentName,
            action: 'scroll',
            location: location.pathname,
            count: interactionCountRef.current.scrolls
          });
        }, 150); // Debounce scroll events
      };

      const element = elementRef.current;
      element.addEventListener('scroll', handleScroll);
      
      return () => {
        element.removeEventListener('scroll', handleScroll);
        clearTimeout(scrollTimeout);
      };
    }, [trackScroll]);

    // Set up custom event tracking
    useEffect(() => {
      if (customEvents.length === 0 || !elementRef.current) return;

      const handlers = customEvents.map(eventName => {
        const handler = (e: Event) => {
          if (!interactionCountRef.current.custom[eventName]) {
            interactionCountRef.current.custom[eventName] = 0;
          }
          interactionCountRef.current.custom[eventName]++;
          
          // Log custom events
          console.log('User interaction:', {
            component: componentName,
            action: eventName,
            location: location.pathname,
            count: interactionCountRef.current.custom[eventName],
            detail: (e as CustomEvent).detail
          });
        };

        elementRef.current!.addEventListener(eventName, handler);
        return { eventName, handler };
      });

      return () => {
        handlers.forEach(({ eventName, handler }) => {
          elementRef.current?.removeEventListener(eventName, handler);
        });
      };
    }, [customEvents]);

    // Log component mount
    useEffect(() => {
      console.log(`Component ${componentName} mounted`, {
        location: location.pathname
      });

      return () => {
        // Log interaction summary on unmount
        console.log(`Component ${componentName} interaction summary`, {
          interactions: interactionCountRef.current
        });
      };
    }, []);

    return (
      <div
        ref={elementRef}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onFocus={handleFocus}
        style={{ width: '100%', height: '100%' }}
      >
        <Component {...props} />
      </div>
    );
  });
}

// Combined HOC for both persistence and tracking
export function withPersistenceAndTracking<P extends object>(
  Component: ComponentType<P>,
  persistenceOptions?: PersistenceOptions,
  trackingOptions?: Parameters<typeof withTracking>[1]
): ComponentType<P> {
  const TrackedComponent = withTracking(Component, trackingOptions);
  return withPersistence(TrackedComponent, persistenceOptions);
}

// Utility function to create persistent components
export function createPersistentComponent<P extends object>(
  Component: ComponentType<P>,
  defaultOptions?: PersistenceOptions
) {
  return (overrideOptions?: PersistenceOptions) => {
    const options = { ...defaultOptions, ...overrideOptions };
    return withPersistence(Component, options);
  };
}

// Export types
export type { ComponentMeta };