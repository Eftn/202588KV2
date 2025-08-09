# Real-Time Event Tracking & Persistent State Specifications

## 1. Event Tracking Architecture

### Event Capture System
```mermaid
graph TB
    subgraph "Client Side"
        UC[User Click/Action]
        EC[Event Capture Layer]
        EQ[Event Queue]
        WS[WebSocket Client]
    end
    
    subgraph "Server Side"
        WSS[WebSocket Server]
        EP[Event Processor]
        PS[Persistent Store]
        BC[Broadcast Service]
    end
    
    subgraph "Storage"
        RD[(Redis)]
        PG[(PostgreSQL)]
        ES[(ElasticSearch)]
    end
    
    UC --> EC
    EC --> EQ
    EQ --> WS
    WS <--> WSS
    WSS --> EP
    EP --> PS
    PS --> RD
    PS --> PG
    PS --> ES
    EP --> BC
    BC --> WSS
```

## 2. Global Event Tracking Implementation

### Event Capture Hook
```typescript
interface TrackedEvent {
  id: string;
  timestamp: number;
  userId: string;
  sessionId: string;
  eventType: 'click' | 'change' | 'focus' | 'blur' | 'scroll' | 'hover';
  target: {
    element: string;
    id?: string;
    className?: string;
    text?: string;
    value?: any;
  };
  metadata: {
    page: string;
    component: string;
    coordinates?: { x: number; y: number };
    viewport?: { width: number; height: number };
    userAgent: string;
    ip?: string;
  };
  context: {
    previousEvent?: string;
    timeOnPage: number;
    scrollDepth: number;
    activeFilters?: any;
    searchQuery?: string;
  };
}

// Global event tracking hook
export const useEventTracking = () => {
  const { user, sessionId } = useAuth();
  const wsConnection = useWebSocket();
  const eventQueue = useRef<TrackedEvent[]>([]);
  const batchTimer = useRef<NodeJS.Timeout>();
  
  // Capture all click events
  useEffect(() => {
    const captureEvent = (e: MouseEvent | TouchEvent) => {
      const target = e.target as HTMLElement;
      
      // Skip if target has data-no-track attribute
      if (target.dataset.noTrack) return;
      
      const event: TrackedEvent = {
        id: generateEventId(),
        timestamp: Date.now(),
        userId: user?.id || 'anonymous',
        sessionId,
        eventType: 'click',
        target: {
          element: target.tagName.toLowerCase(),
          id: target.id,
          className: target.className,
          text: target.textContent?.substring(0, 100),
          value: (target as HTMLInputElement).value
        },
        metadata: {
          page: window.location.pathname,
          component: getComponentName(target),
          coordinates: {
            x: 'clientX' in e ? e.clientX : e.touches[0].clientX,
            y: 'clientY' in e ? e.clientY : e.touches[0].clientY
          },
          viewport: {
            width: window.innerWidth,
            height: window.innerHeight
          },
          userAgent: navigator.userAgent
        },
        context: {
          previousEvent: eventQueue.current[eventQueue.current.length - 1]?.id,
          timeOnPage: getTimeOnPage(),
          scrollDepth: getScrollDepth(),
          activeFilters: getActiveFilters(),
          searchQuery: getSearchQuery()
        }
      };
      
      // Add to queue
      eventQueue.current.push(event);
      
      // Send immediately for critical events
      if (isCriticalEvent(target)) {
        sendEvent(event);
      } else {
        // Batch non-critical events
        scheduleBatchSend();
      }
    };
    
    // Attach global listeners
    document.addEventListener('click', captureEvent, true);
    document.addEventListener('touchstart', captureEvent, true);
    
    return () => {
      document.removeEventListener('click', captureEvent, true);
      document.removeEventListener('touchstart', captureEvent, true);
    };
  }, [user, sessionId]);
  
  const sendEvent = (event: TrackedEvent) => {
    wsConnection.send({
      type: 'EVENT_TRACK',
      payload: event
    });
  };
  
  const scheduleBatchSend = () => {
    if (batchTimer.current) clearTimeout(batchTimer.current);
    
    batchTimer.current = setTimeout(() => {
      if (eventQueue.current.length > 0) {
        wsConnection.send({
          type: 'EVENT_BATCH',
          payload: eventQueue.current
        });
        eventQueue.current = [];
      }
    }, 1000); // Send batch every second
  };
  
  return {
    trackCustomEvent: (eventData: Partial<TrackedEvent>) => {
      const event = { ...createDefaultEvent(), ...eventData };
      sendEvent(event);
    }
  };
};
```

## 3. Persistent State Management

### Redux Persist Configuration with Real-Time Sync
```typescript
import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import { createWebSocketMiddleware } from './middleware/websocket';

// Persist configuration
const persistConfig = {
  key: 'claimiq-root',
  storage,
  whitelist: ['user', 'preferences', 'cache', 'session'],
  blacklist: ['temporary', 'ui']
};

// WebSocket middleware for real-time state sync
const websocketMiddleware = createWebSocketMiddleware({
  url: process.env.REACT_APP_WS_URL,
  reconnect: true,
  heartbeat: 30000,
  onMessage: (message) => {
    // Handle incoming state updates
    if (message.type === 'STATE_UPDATE') {
      store.dispatch(syncState(message.payload));
    }
  }
});

// State sync actions
const stateSyncSlice = createSlice({
  name: 'stateSync',
  initialState: {
    lastSync: null,
    syncStatus: 'idle',
    conflicts: []
  },
  reducers: {
    syncState: (state, action) => {
      // Merge remote state with local state
      return mergeStates(state, action.payload);
    },
    resolveConflict: (state, action) => {
      // Handle state conflicts
    }
  }
});

// Enhanced store with persistence and real-time sync
export const store = configureStore({
  reducer: {
    ...persistReducer(persistConfig, rootReducer),
    stateSync: stateSyncSlice.reducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER]
      }
    }).concat(websocketMiddleware, eventTrackingMiddleware)
});

export const persistor = persistStore(store);
```

### Server-Side State Persistence
```typescript
// State persistence service
class StatePersistenceService {
  private redis: Redis;
  private postgres: PostgreSQL;
  private elasticsearch: ElasticSearch;
  
  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST,
      port: process.env.REDIS_PORT,
      password: process.env.REDIS_PASSWORD
    });
    
    this.postgres = new PostgreSQL({
      connectionString: process.env.DATABASE_URL
    });
    
    this.elasticsearch = new ElasticSearch({
      node: process.env.ELASTICSEARCH_URL
    });
  }
  
  // Save state to multiple stores
  async persistState(userId: string, state: any): Promise<void> {
    const stateKey = `state:${userId}`;
    const timestamp = new Date();
    
    // 1. Cache in Redis for fast access
    await this.redis.setex(
      stateKey,
      3600, // 1 hour TTL
      JSON.stringify(state)
    );
    
    // 2. Store in PostgreSQL for durability
    await this.postgres.query(
      `INSERT INTO user_states (user_id, state, updated_at) 
       VALUES ($1, $2, $3) 
       ON CONFLICT (user_id) 
       DO UPDATE SET state = $2, updated_at = $3`,
      [userId, state, timestamp]
    );
    
    // 3. Index in ElasticSearch for analytics
    await this.elasticsearch.index({
      index: 'user-states',
      id: userId,
      body: {
        userId,
        state,
        timestamp,
        version: state.version || 1
      }
    });
  }
  
  // Retrieve state with fallback
  async getState(userId: string): Promise<any> {
    // Try Redis first
    const cached = await this.redis.get(`state:${userId}`);
    if (cached) return JSON.parse(cached);
    
    // Fallback to PostgreSQL
    const result = await this.postgres.query(
      'SELECT state FROM user_states WHERE user_id = $1',
      [userId]
    );
    
    if (result.rows.length > 0) {
      const state = result.rows[0].state;
      // Re-cache in Redis
      await this.redis.setex(`state:${userId}`, 3600, JSON.stringify(state));
      return state;
    }
    
    return null;
  }
}
```

## 4. Real-Time WebSocket Connection Manager

### WebSocket Service with Auto-Reconnect
```typescript
class WebSocketManager {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private messageQueue: any[] = [];
  private subscribers: Map<string, Set<Function>> = new Map();
  
  constructor(private url: string) {
    this.connect();
  }
  
  private connect(): void {
    try {
      this.ws = new WebSocket(this.url);
      
      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
        this.flushMessageQueue();
        this.startHeartbeat();
        this.emit('connected');
      };
      
      this.ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        this.handleMessage(message);
      };
      
      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.emit('error', error);
      };
      
      this.ws.onclose = () => {
        console.log('WebSocket disconnected');
        this.stopHeartbeat();
        this.emit('disconnected');
        this.attemptReconnect();
      };
    } catch (error) {
      console.error('Failed to create WebSocket:', error);
      this.attemptReconnect();
    }
  }
  
  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached');
      this.emit('reconnectFailed');
      return;
    }
    
    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
    
    console.log(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);
    
    setTimeout(() => {
      this.connect();
    }, delay);
  }
  
  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.send({ type: 'PING' });
      }
    }, 30000);
  }
  
  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }
  
  send(message: any): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      // Queue message for later
      this.messageQueue.push(message);
    }
  }
  
  private flushMessageQueue(): void {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      this.send(message);
    }
  }
  
  subscribe(event: string, callback: Function): () => void {
    if (!this.subscribers.has(event)) {
      this.subscribers.set(event, new Set());
    }
    
    this.subscribers.get(event)!.add(callback);
    
    // Return unsubscribe function
    return () => {
      this.subscribers.get(event)?.delete(callback);
    };
  }
  
  private emit(event: string, data?: any): void {
    this.subscribers.get(event)?.forEach(callback => {
      callback(data);
    });
  }
  
  private handleMessage(message: any): void {
    switch (message.type) {
      case 'STATE_UPDATE':
        this.emit('stateUpdate', message.payload);
        break;
      case 'EVENT_ACK':
        this.emit('eventAcknowledged', message.payload);
        break;
      case 'SYNC_REQUIRED':
        this.emit('syncRequired', message.payload);
        break;
      case 'PONG':
        // Heartbeat response
        break;
      default:
        this.emit('message', message);
    }
  }
}
```

## 5. Click Event Enhancement Components

### Enhanced Button Component with Tracking
```typescript
interface TrackedButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  trackingId?: string;
  trackingData?: Record<string, any>;
  criticalAction?: boolean;
}

export const TrackedButton: React.FC<TrackedButtonProps> = ({
  onClick,
  children,
  trackingId,
  trackingData,
  criticalAction = false,
  ...props
}) => {
  const { trackEvent } = useEventTracking();
  const { syncState } = useStateSync();
  
  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    // Track the event
    const eventId = await trackEvent({
      type: 'button_click',
      target: trackingId || props.id || 'unknown_button',
      data: {
        ...trackingData,
        buttonText: children?.toString(),
        critical: criticalAction
      }
    });
    
    // Update persistent state
    await syncState({
      lastAction: {
        type: 'button_click',
        id: trackingId,
        timestamp: Date.now(),
        eventId
      }
    });
    
    // Call original onClick
    onClick?.(e);
  };
  
  return (
    <button {...props} onClick={handleClick}>
      {children}
    </button>
  );
};
```

### Global Click Interceptor HOC
```typescript
export const withClickTracking = <P extends object>(
  Component: React.ComponentType<P>,
  componentName: string
) => {
  return React.forwardRef<any, P>((props, ref) => {
    const { trackEvent } = useEventTracking();
    const elementRef = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
      const element = elementRef.current;
      if (!element) return;
      
      const handleClick = async (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        const path = e.composedPath();
        
        // Build click path
        const clickPath = path
          .filter(el => el instanceof HTMLElement)
          .map(el => ({
            tag: (el as HTMLElement).tagName,
            id: (el as HTMLElement).id,
            class: (el as HTMLElement).className
          }));
        
        await trackEvent({
          type: 'component_click',
          component: componentName,
          target: {
            element: target.tagName,
            id: target.id,
            text: target.textContent
          },
          path: clickPath,
          props: sanitizeProps(props)
        });
      };
      
      element.addEventListener('click', handleClick, true);
      
      return () => {
        element.removeEventListener('click', handleClick, true);
      };
    }, [props]);
    
    return (
      <div ref={elementRef}>
        <Component {...props} ref={ref} />
      </div>
    );
  });
};
```

## 6. State Synchronization Hooks

### useStateSync Hook
```typescript
export const useStateSync = () => {
  const dispatch = useAppDispatch();
  const wsManager = useWebSocketManager();
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  
  // Subscribe to WebSocket state updates
  useEffect(() => {
    const unsubscribe = wsManager.subscribe('stateUpdate', (update: any) => {
      dispatch(applyStateUpdate(update));
    });
    
    return unsubscribe;
  }, []);
  
  const syncState = useCallback(async (partialState: any) => {
    setSyncStatus('syncing');
    
    try {
      // Update local state immediately
      dispatch(updateLocalState(partialState));
      
      // Send to server
      wsManager.send({
        type: 'STATE_UPDATE',
        payload: {
          partial: true,
          state: partialState,
          timestamp: Date.now(),
          version: getCurrentStateVersion()
        }
      });
      
      setSyncStatus('synced');
    } catch (error) {
      console.error('State sync failed:', error);
      setSyncStatus('error');
    }
  }, [dispatch, wsManager]);
  
  const forceSync = useCallback(async () => {
    const fullState = store.getState();
    
    wsManager.send({
      type: 'FULL_STATE_SYNC',
      payload: {
        state: fullState,
        timestamp: Date.now()
      }
    });
  }, [wsManager]);
  
  return {
    syncState,
    forceSync,
    syncStatus
  };
};
```

### usePersistentState Hook
```typescript
export const usePersistentState = <T>(
  key: string,
  initialValue: T,
  options?: {
    syncToServer?: boolean;
    debounceMs?: number;
    encrypt?: boolean;
  }
) => {
  const [state, setState] = useState<T>(initialValue);
  const { syncState } = useStateSync();
  const debouncedSync = useMemo(
    () => debounce(syncState, options?.debounceMs || 500),
    [syncState, options?.debounceMs]
  );
  
  // Load from persistent storage on mount
  useEffect(() => {
    const loadState = async () => {
      try {
        // Try local storage first
        const localData = localStorage.getItem(key);
        if (localData) {
          const parsed = options?.encrypt 
            ? decrypt(localData) 
            : JSON.parse(localData);
          setState(parsed);
        }
        
        // Then sync with server if enabled
        if (options?.syncToServer) {
          const serverData = await fetchServerState(key);
          if (serverData) {
            setState(serverData);
          }
        }
      } catch (error) {
        console.error('Failed to load persistent state:', error);
      }
    };
    
    loadState();
  }, [key]);
  
  // Update function that persists changes
  const setPersistentState = useCallback((newState: T | ((prev: T) => T)) => {
    setState(prev => {
      const nextState = typeof newState === 'function' 
        ? (newState as (prev: T) => T)(prev)
        : newState;
      
      // Save to local storage
      const dataToStore = options?.encrypt 
        ? encrypt(nextState)
        : JSON.stringify(nextState);
      localStorage.setItem(key, dataToStore);
      
      // Sync to server if enabled
      if (options?.syncToServer) {
        debouncedSync({ [key]: nextState });
      }
      
      return nextState;
    });
  }, [key, options, debouncedSync]);
  
  return [state, setPersistentState] as const;
};
```

## 7. Event Analytics Dashboard

### Real-Time Event Visualization
```typescript
export const EventAnalyticsDashboard: React.FC = () => {
  const [events, setEvents] = useState<TrackedEvent[]>([]);
  const [heatmapData, setHeatmapData] = useState<HeatmapPoint[]>([]);
  const wsManager = useWebSocketManager();
  
  useEffect(() => {
    // Subscribe to real-time events
    const unsubscribe = wsManager.subscribe('eventStream', (event: TrackedEvent) => {
      setEvents(prev => [...prev.slice(-999), event]); // Keep last 1000 events
      
      // Update heatmap
      if (event.metadata.coordinates) {
        setHeatmapData(prev => [...prev, {
          x: event.metadata.coordinates.x,
          y: event.metadata.coordinates.y,
          value: 1
        }]);
      }
    });
    
    return unsubscribe;
  }, []);
  
  return (
    <DashboardContainer>
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardHeader title="Click Heatmap" />
            <CardContent>
              <ClickHeatmap data={heatmapData} />
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card>
            <CardHeader title="Real-Time Event Stream" />
            <CardContent>
              <EventStream events={events} />
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12}>
          <Card>
            <CardHeader title="User Journey Flow" />
            <CardContent>
              <UserJourneyVisualization events={events} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </DashboardContainer>
  );
};
```

## 8. Implementation Checklist

### New Tasks to Add:
1. [ ] Install WebSocket and state persistence dependencies
2. [ ] Set up Redis for state caching
3. [ ] Configure PostgreSQL for persistent storage
4. [ ] Set up ElasticSearch for event analytics
5. [ ] Implement global event tracking system
6. [ ] Create WebSocket server with event handling
7. [ ] Build state synchronization middleware
8. [ ] Implement persistent state hooks
9. [ ] Create tracked component wrappers
10. [ ] Build real-time analytics dashboard
11. [ ] Set up event replay system
12. [ ] Implement conflict resolution for state sync
13. [ ] Create event filtering and search
14. [ ] Build user session recording
15. [ ] Add privacy controls for event tracking