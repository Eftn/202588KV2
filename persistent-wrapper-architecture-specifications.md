# Persistent Wrapper Architecture Specifications

## 1. Overview - Non-Invasive Persistence Layer

### Core Concept
A wrapper-based architecture that adds persistence capabilities to the existing ClaimIQ dashboard without requiring major refactoring. This approach intercepts state changes and user interactions at the boundary layer, persisting them transparently.

### Architecture Diagram
```mermaid
graph TB
    subgraph "Existing App"
        RC[React Components]
        ZS[Zustand Store]
        SVC[Services]
    end
    
    subgraph "Wrapper Layer"
        SW[Store Wrapper]
        CW[Component Wrapper]
        EI[Event Interceptor]
        PM[Persistence Manager]
    end
    
    subgraph "Storage"
        LS[LocalStorage]
        IDB[IndexedDB]
        WS[WebSocket]
        API[REST API]
    end
    
    RC --> CW
    ZS --> SW
    CW --> PM
    SW --> PM
    EI --> PM
    PM --> LS
    PM --> IDB
    PM --> WS
    PM --> API
```

## 2. Store Wrapper Implementation

### Generic Persistent Store Wrapper
```typescript
import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';

export function createPersistentStore<T>(
  storeName: string,
  createStore: any,
  options?: {
    partialize?: (state: T) => Partial<T>;
    syncToServer?: boolean;
  }
) {
  const persistedStore = create<T>()(
    subscribeWithSelector(
      persist(
        createStore,
        {
          name: `claimiq-${storeName}`,
          storage: createMultiLayerStorage(),
          partialize: options?.partialize,
          onRehydrateStorage: () => (state) => {
            console.log(`Store ${storeName} rehydrated`);
            if (options?.syncToServer && state) {
              syncToServer(storeName, state);
            }
          }
        }
      )
    )
  );

  // Subscribe to changes for real-time sync
  persistedStore.subscribe(
    (state) => state,
    (state) => {
      if (options?.syncToServer) {
        debouncedSync(storeName, state);
      }
    }
  );

  return persistedStore;
}

// Multi-layer storage implementation
function createMultiLayerStorage() {
  return {
    getItem: async (name: string) => {
      // Try IndexedDB first
      const idbData = await getFromIndexedDB(name);
      if (idbData) return idbData;
      
      // Fallback to localStorage
      return localStorage.getItem(name);
    },
    setItem: async (name: string, value: string) => {
      localStorage.setItem(name, value);
      await saveToIndexedDB(name, value);
    },
    removeItem: async (name: string) => {
      localStorage.removeItem(name);
      await removeFromIndexedDB(name);
    }
  };
}
```

## 3. Component Wrapper HOCs

### Auto-Persist Component Wrapper
```typescript
export function withPersistence<P>(
  Component: React.ComponentType<P>,
  persistKey: string
) {
  return function PersistentComponent(props: P) {
    const [persistedState, setPersistentState] = usePersistentState(
      persistKey,
      {}
    );

    // Merge props with persisted state
    const mergedProps = { ...persistedState, ...props };

    // Track prop changes
    useEffect(() => {
      const relevantProps = extractPersistableProps(props);
      setPersistentState(relevantProps);
    }, [props]);

    return <Component {...mergedProps} />;
  };
}

// Event tracking wrapper
export function withEventTracking<P>(
  Component: React.ComponentType<P>,
  componentName: string
) {
  return function TrackedComponent(props: P) {
    const ref = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
      if (!ref.current) return;
      
      const handleClick = (e: MouseEvent) => {
        trackEvent({
          type: 'click',
          component: componentName,
          target: e.target,
          timestamp: Date.now()
        });
      };
      
      ref.current.addEventListener('click', handleClick, true);
      return () => ref.current?.removeEventListener('click', handleClick, true);
    }, []);

    return (
      <div ref={ref} data-tracked-component={componentName}>
        <Component {...props} />
      </div>
    );
  };
}
```

## 4. Event Interceptor System

### Global Event Interceptor
```typescript
export class EventInterceptor {
  private static instance: EventInterceptor;
  private eventQueue: any[] = [];
  
  static init() {
    if (!this.instance) {
      this.instance = new EventInterceptor();
    }
    return this.instance;
  }
  
  private constructor() {
    this.interceptClicks();
    this.interceptStateChanges();
    this.startBatchSync();
  }
  
  private interceptClicks() {
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (target.closest('[data-no-track]')) return;
      
      this.queueEvent({
        type: 'click',
        element: target.tagName,
        id: target.id,
        class: target.className,
        text: target.textContent?.substring(0, 50),
        timestamp: Date.now()
      });
    }, true);
  }
  
  private queueEvent(event: any) {
    this.eventQueue.push(event);
    if (this.eventQueue.length >= 10) {
      this.flushEvents();
    }
  }
  
  private async flushEvents() {
    const events = [...this.eventQueue];
    this.eventQueue = [];
    
    await persistEvents(events);
    if (window.wsConnection?.readyState === WebSocket.OPEN) {
      window.wsConnection.send(JSON.stringify({
        type: 'EVENT_BATCH',
        events
      }));
    }
  }
}
```

## 5. Persistence Manager

### Centralized Persistence Manager
```typescript
export class PersistenceManager {
  private static instance: PersistenceManager;
  private db: IDBDatabase | null = null;
  
  static getInstance() {
    if (!this.instance) {
      this.instance = new PersistenceManager();
    }
    return this.instance;
  }
  
  async init() {
    this.db = await this.openDB();
  }
  
  private openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('ClaimIQPersistence', 1);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Create stores
        if (!db.objectStoreNames.contains('states')) {
          db.createObjectStore('states', { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains('events')) {
          db.createObjectStore('events', { keyPath: 'id' });
        }
      };
    });
  }
  
  async saveState(key: string, state: any) {
    if (!this.db) return;
    
    const transaction = this.db.transaction(['states'], 'readwrite');
    const store = transaction.objectStore('states');
    
    await store.put({
      key,
      state,
      timestamp: Date.now()
    });
  }
  
  async getState(key: string) {
    if (!this.db) return null;
    
    const transaction = this.db.transaction(['states'], 'readonly');
    const store = transaction.objectStore('states');
    
    return new Promise((resolve) => {
      const request = store.get(key);
      request.onsuccess = () => resolve(request.result?.state);
      request.onerror = () => resolve(null);
    });
  }
}
```

## 6. WebSocket Sync Wrapper

### Real-time State Synchronization
```typescript
export class SyncManager {
  private ws: WebSocket | null = null;
  private syncQueue: any[] = [];
  
  connect(url: string) {
    this.ws = new WebSocket(url);
    
    this.ws.onopen = () => {
      console.log('Sync connected');
      this.flushQueue();
    };
    
    this.ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      this.handleRemoteUpdate(message);
    };
    
    this.ws.onclose = () => {
      setTimeout(() => this.connect(url), 5000);
    };
  }
  
  syncState(storeName: string, state: any) {
    const message = {
      type: 'STATE_UPDATE',
      store: storeName,
      state,
      timestamp: Date.now()
    };
    
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      this.syncQueue.push(message);
    }
  }
  
  private flushQueue() {
    while (this.syncQueue.length > 0 && this.ws?.readyState === WebSocket.OPEN) {
      const message = this.syncQueue.shift();
      this.ws.send(JSON.stringify(message));
    }
  }
}
```

## 7. App-Level Wrapper

### Root Application Wrapper
```typescript
// Wrap the entire app without modifying App.tsx
export function withPersistence(App: React.ComponentType) {
  return function PersistentApp() {
    useEffect(() => {
      // Initialize persistence layer
      PersistenceManager.getInstance().init();
      EventInterceptor.init();
      
      // Connect WebSocket for sync
      const syncManager = new SyncManager();
      syncManager.connect(process.env.REACT_APP_WS_URL || 'ws://localhost:8080');
      
      // Global error boundary
      window.addEventListener('error', (event) => {
        persistError(event.error);
      });
      
      // Save state before unload
      window.addEventListener('beforeunload', () => {
        flushAllPendingData();
      });
    }, []);
    
    return (
      <ErrorBoundary>
        <PersistenceProvider>
          <App />
        </PersistenceProvider>
      </ErrorBoundary>
    );
  };
}
```

## 8. Migration Strategy

### Step-by-Step Migration
```typescript
// Phase 1: Wrap stores
import { useCaseStore } from './state/useCaseStore';
export const persistentUseCaseStore = createPersistentStore(
  'useCase',
  useCaseStore,
  { syncToServer: true }
);

// Phase 2: Wrap key components
import { ExecutiveDashboard } from './pages/ExecutiveDashboard';
export const PersistentExecutiveDashboard = withPersistence(
  withEventTracking(ExecutiveDashboard, 'executive-dashboard'),
  'exec-dash-state'
);

// Phase 3: Update imports gradually
// Old: import { useCaseStore } from './state/useCaseStore';
// New: import { persistentUseCaseStore as useCaseStore } from './wrappers/stores';
```

## 9. Custom Hooks

### Persistence Hooks
```typescript
export function usePersistentState<T>(key: string, initialValue: T) {
  const [state, setState] = useState<T>(initialValue);
  const manager = PersistenceManager.getInstance();
  
  useEffect(() => {
    // Load persisted state
    manager.getState(key).then((persisted) => {
      if (persisted) setState(persisted);
    });
  }, [key]);
  
  const setPersistentState = useCallback((newState: T) => {
    setState(newState);
    manager.saveState(key, newState);
  }, [key]);
  
  return [state, setPersistentState] as const;
}

export function useEventTracking() {
  const track = useCallback((eventData: any) => {
    EventInterceptor.getInstance().trackEvent(eventData);
  }, []);
  
  return { track };
}
```

## 10. Implementation Checklist

### Wrapper Implementation Tasks:
1. [ ] Create persistence wrapper utilities
2. [ ] Build store wrapper factory function
3. [ ] Implement component wrapper HOCs
4. [ ] Create event interceptor system
5. [ ] Build persistence manager with IndexedDB
6. [ ] Implement WebSocket sync manager
7. [ ] Create app-level wrapper component
8. [ ] Build custom persistence hooks
9. [ ] Create migration utilities
10. [ ] Add error recovery mechanisms
11. [ ] Implement conflict resolution
12. [ ] Build persistence monitoring UI
13. [ ] Create configuration interface
14. [ ] Add performance optimizations
15. [ ] Write integration tests