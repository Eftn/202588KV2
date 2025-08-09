# API Integration Specifications for ClaimIQ Dashboard

## API Architecture Overview

```mermaid
graph TB
    subgraph "Frontend"
        A[React Dashboard]
        B[API Service Layer]
    end
    
    subgraph "API Gateway"
        C[REST API]
        D[WebSocket Server]
        E[Webhook Manager]
    end
    
    subgraph "Backend Services"
        F[ClaimIQ Core]
        G[Agent Orchestrator]
        H[Report Engine]
        I[Auth Service]
    end
    
    subgraph "External Systems"
        J[EHR Systems]
        K[Payer APIs]
        L[Compliance DBs]
    end
    
    A --> B
    B --> C
    B --> D
    C --> F
    C --> G
    C --> H
    C --> I
    F --> J
    F --> K
    F --> L
    E --> A
```

## 1. RESTful API Endpoints

### Authentication Endpoints
```typescript
// Base URL: https://api.claimiq.com/v1

interface AuthEndpoints {
  POST   /auth/login         // User login
  POST   /auth/logout        // User logout
  POST   /auth/refresh       // Refresh token
  GET    /auth/verify        // Verify token
  POST   /auth/sso/saml      // SAML SSO
  POST   /auth/sso/oauth     // OAuth SSO
}
```

### Dashboard Data Endpoints
```typescript
interface DashboardEndpoints {
  // KPI Metrics
  GET    /dashboard/kpis                    // Get all KPIs
  GET    /dashboard/kpis/:id                // Get specific KPI
  GET    /dashboard/kpis/realtime           // Real-time KPI stream
  
  // Denial Analytics
  GET    /analytics/denials/heatmap         // Heatmap data
  GET    /analytics/denials/by-state/:state // State-specific data
  GET    /analytics/denials/by-payer/:payer // Payer-specific data
  POST   /analytics/denials/export          // Export denial data
  
  // Claims Management
  GET    /claims                            // List claims
  GET    /claims/:id                        // Get claim details
  PUT    /claims/:id                        // Update claim
  POST   /claims/:id/fix                    // Apply agent fix
  GET    /claims/queue                      // Get claim queue
  POST   /claims/bulk-action                // Bulk operations
}
```

### Use Case Orchestration
```typescript
interface UseCaseEndpoints {
  GET    /usecases                          // List all use cases
  POST   /usecases/:id/execute              // Execute use case
  GET    /usecases/:id/status               // Get execution status
  GET    /usecases/:id/agents               // Get agent status
  DELETE /usecases/:id/cancel               // Cancel execution
  POST   /usecases/:id/reset                // Reset use case
}
```

### Agent Management
```typescript
interface AgentEndpoints {
  GET    /agents                            // List all agents
  GET    /agents/:id                        // Get agent details
  GET    /agents/:id/logs                   // Get agent logs
  POST   /agents/:id/execute                // Execute agent
  GET    /agents/:id/status                 // Get agent status
  PUT    /agents/:id/config                 // Update agent config
}
```

### Report Generation
```typescript
interface ReportEndpoints {
  GET    /reports                           // List reports
  GET    /reports/:id                       // Get report
  POST   /reports/generate                  // Generate report
  POST   /reports/:id/export/:format        // Export (pdf/excel/html)
  POST   /reports/:id/share                 // Share report
  GET    /reports/templates                 // Get templates
}
```

### Compliance & Audit
```typescript
interface ComplianceEndpoints {
  GET    /audit/logs                        // Get audit logs
  GET    /audit/logs/filter                 // Filter audit logs
  POST   /audit/export                      // Export audit data
  GET    /compliance/flags                  // Get compliance flags
  POST   /compliance/flags                  // Create flag
  PUT    /compliance/flags/:id              // Update flag
}
```

## 2. WebSocket Events

### Real-time Event Structure
```typescript
interface WebSocketMessage {
  event: string;
  data: any;
  timestamp: string;
  userId?: string;
  correlationId?: string;
}

// Event Types
enum WSEvents {
  // KPI Updates
  KPI_UPDATE = 'kpi:update',
  KPI_ALERT = 'kpi:alert',
  
  // Agent Events
  AGENT_STATUS = 'agent:status',
  AGENT_PROGRESS = 'agent:progress',
  AGENT_LOG = 'agent:log',
  AGENT_COMPLETE = 'agent:complete',
  
  // Use Case Events
  USECASE_START = 'usecase:start',
  USECASE_UPDATE = 'usecase:update',
  USECASE_COMPLETE = 'usecase:complete',
  USECASE_ERROR = 'usecase:error',
  
  // System Events
  NOTIFICATION = 'system:notification',
  ALERT = 'system:alert',
  MAINTENANCE = 'system:maintenance'
}
```

### WebSocket Connection Manager
```javascript
class WebSocketManager {
  private ws: WebSocket;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  
  connect(url: string, token: string) {
    this.ws = new WebSocket(`${url}?token=${token}`);
    
    this.ws.onopen = () => {
      console.log('WebSocket connected');
      this.reconnectAttempts = 0;
      this.subscribe(['kpi:*', 'agent:*', 'usecase:*']);
    };
    
    this.ws.onmessage = (event) => {
      const message: WebSocketMessage = JSON.parse(event.data);
      this.handleMessage(message);
    };
    
    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
    
    this.ws.onclose = () => {
      this.handleReconnect();
    };
  }
  
  private handleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      setTimeout(() => {
        this.reconnectAttempts++;
        this.connect(this.url, this.token);
      }, this.reconnectDelay * Math.pow(2, this.reconnectAttempts));
    }
  }
  
  subscribe(events: string[]) {
    this.send({
      action: 'subscribe',
      events
    });
  }
  
  send(data: any) {
    if (this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }
}
```

## 3. Webhook Integration

### Webhook Configuration
```typescript
interface WebhookConfig {
  id: string;
  url: string;
  events: string[];
  secret: string;
  active: boolean;
  retryPolicy: {
    maxAttempts: number;
    backoffMultiplier: number;
  };
}

// Webhook Events
interface WebhookEvent {
  id: string;
  type: string;
  data: any;
  timestamp: string;
  signature: string; // HMAC-SHA256
}
```

### Webhook Endpoints
```typescript
interface WebhookEndpoints {
  GET    /webhooks                          // List webhooks
  POST   /webhooks                          // Create webhook
  PUT    /webhooks/:id                      // Update webhook
  DELETE /webhooks/:id                      // Delete webhook
  POST   /webhooks/:id/test                 // Test webhook
  GET    /webhooks/:id/logs                 // Get delivery logs
}
```

## 4. Data Import/Export API

### Import Endpoints
```typescript
interface ImportEndpoints {
  POST   /import/claims                     // Import claims data
  POST   /import/agents                     // Import agent configs
  POST   /import/rules                      // Import rules
  GET    /import/jobs/:id                   // Get import status
  GET    /import/templates                  // Get import templates
}

// Import Job Structure
interface ImportJob {
  id: string;
  type: 'claims' | 'agents' | 'rules';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  totalRecords: number;
  processedRecords: number;
  errors: ImportError[];
  startTime: string;
  endTime?: string;
}
```

### Export Scheduling
```typescript
interface ExportSchedule {
  id: string;
  name: string;
  type: 'claims' | 'reports' | 'analytics';
  format: 'csv' | 'excel' | 'json';
  schedule: {
    frequency: 'daily' | 'weekly' | 'monthly';
    time: string; // HH:mm
    timezone: string;
    dayOfWeek?: number; // For weekly
    dayOfMonth?: number; // For monthly
  };
  destination: {
    type: 'email' | 'sftp' | 'webhook';
    config: any;
  };
  filters?: any;
  active: boolean;
}
```

## 5. API Service Layer Implementation

### Base API Service
```typescript
class APIService {
  private baseURL: string;
  private token: string;
  private refreshToken: string;
  
  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }
  
  private async request<T>(
    method: string,
    endpoint: string,
    data?: any,
    options?: RequestInit
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const config: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`,
        ...options?.headers
      },
      ...options
    };
    
    if (data && ['POST', 'PUT', 'PATCH'].includes(method)) {
      config.body = JSON.stringify(data);
    }
    
    try {
      const response = await fetch(url, config);
      
      if (response.status === 401) {
        await this.refreshAccessToken();
        return this.request(method, endpoint, data, options);
      }
      
      if (!response.ok) {
        throw new APIError(response.status, await response.text());
      }
      
      return await response.json();
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }
  
  // HTTP Methods
  get<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>('GET', endpoint, null, options);
  }
  
  post<T>(endpoint: string, data?: any, options?: RequestInit): Promise<T> {
    return this.request<T>('POST', endpoint, data, options);
  }
  
  put<T>(endpoint: string, data?: any, options?: RequestInit): Promise<T> {
    return this.request<T>('PUT', endpoint, data, options);
  }
  
  delete<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>('DELETE', endpoint, null, options);
  }
}
```

### Specialized API Services
```typescript
// Claims API Service
class ClaimsAPIService extends APIService {
  async getClaims(filters?: ClaimFilters): Promise<Claim[]> {
    const params = new URLSearchParams(filters as any);
    return this.get<Claim[]>(`/claims?${params}`);
  }
  
  async getClaimById(id: string): Promise<Claim> {
    return this.get<Claim>(`/claims/${id}`);
  }
  
  async fixClaim(id: string, fix: ClaimFix): Promise<Claim> {
    return this.post<Claim>(`/claims/${id}/fix`, fix);
  }
  
  async bulkAction(action: string, claimIds: string[]): Promise<BulkResult> {
    return this.post<BulkResult>('/claims/bulk-action', {
      action,
      claimIds
    });
  }
}

// Analytics API Service
class AnalyticsAPIService extends APIService {
  async getDenialHeatmap(filters?: HeatmapFilters): Promise<HeatmapData> {
    const params = new URLSearchParams(filters as any);
    return this.get<HeatmapData>(`/analytics/denials/heatmap?${params}`);
  }
  
  async exportDenialData(format: ExportFormat, filters?: any): Promise<Blob> {
    const response = await fetch(`${this.baseURL}/analytics/denials/export`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ format, filters })
    });
    
    return response.blob();
  }
}
```

## 6. Error Handling & Retry Logic

```typescript
class APIError extends Error {
  constructor(
    public status: number,
    public message: string,
    public code?: string,
    public details?: any
  ) {
    super(message);
    this.name = 'APIError';
  }
}

class RetryableAPIService extends APIService {
  private retryConfig = {
    maxRetries: 3,
    retryDelay: 1000,
    retryableStatuses: [408, 429, 500, 502, 503, 504]
  };
  
  async requestWithRetry<T>(
    method: string,
    endpoint: string,
    data?: any,
    options?: RequestInit,
    attempt = 1
  ): Promise<T> {
    try {
      return await this.request<T>(method, endpoint, data, options);
    } catch (error) {
      if (
        error instanceof APIError &&
        this.retryConfig.retryableStatuses.includes(error.status) &&
        attempt < this.retryConfig.maxRetries
      ) {
        const delay = this.retryConfig.retryDelay * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, delay));
        
        return this.requestWithRetry<T>(
          method,
          endpoint,
          data,
          options,
          attempt + 1
        );
      }
      
      throw error;
    }
  }
}
```

## 7. API Response Caching

```typescript
class CachedAPIService extends APIService {
  private cache = new Map<string, CacheEntry>();
  private cacheConfig = {
    defaultTTL: 5 * 60 * 1000, // 5 minutes
    maxSize: 100
  };
  
  interface CacheEntry {
    data: any;
    timestamp: number;
    ttl: number;
  }
  
  async getCached<T>(
    endpoint: string,
    options?: RequestInit & { ttl?: number }
  ): Promise<T> {
    const cacheKey = this.getCacheKey('GET', endpoint);
    const cached = this.cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data as T;
    }
    
    const data = await this.get<T>(endpoint, options);
    
    this.cache.set(cacheKey, {
      data,
      timestamp: Date.now(),
      ttl: options?.ttl || this.cacheConfig.defaultTTL
    });
    
    this.pruneCache();
    
    return data;
  }
  
  private pruneCache() {
    if (this.cache.size > this.cacheConfig.maxSize) {
      const sortedEntries = Array.from(this.cache.entries())
        .sort((a, b) => a[1].timestamp - b[1].timestamp);
      
      const toRemove = sortedEntries.slice(
        0,
        this.cache.size - this.cacheConfig.maxSize
      );
      
      toRemove.forEach(([key]) => this.cache.delete(key));
    }
  }
}
```

## 8. API Integration with React

### API Context Provider
```typescript
const APIContext = React.createContext<APIServices | null>(null);

interface APIServices {
  auth: AuthAPIService;
  claims: ClaimsAPIService;
  analytics: AnalyticsAPIService;
  reports: ReportsAPIService;
  websocket: WebSocketManager;
}

export const APIProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [services, setServices] = useState<APIServices | null>(null);
  
  useEffect(() => {
    const baseURL = process.env.REACT_APP_API_URL || 'https://api.claimiq.com/v1';
    const wsURL = process.env.REACT_APP_WS_URL || 'wss://ws.claimiq.com';
    
    const apiServices: APIServices = {
      auth: new AuthAPIService(baseURL),
      claims: new ClaimsAPIService(baseURL),
      analytics: new AnalyticsAPIService(baseURL),
      reports: new ReportsAPIService(baseURL),
      websocket: new WebSocketManager(wsURL)
    };
    
    setServices(apiServices);
  }, []);
  
  return (
    <APIContext.Provider value={services}>
      {children}
    </APIContext.Provider>
  );
};

// Custom hook for API access
export const useAPI = () => {
  const context = useContext(APIContext);
  if (!context) {
    throw new Error('useAPI must be used within APIProvider');
  }
  return context;
};
```

### React Query Integration
```typescript
// Custom hooks with React Query
export const useClaimsQuery = (filters?: ClaimFilters) => {
  const { claims } = useAPI();
  
  return useQuery({
    queryKey: ['claims', filters],
    queryFn: () => claims.getClaims(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000 // 10 minutes
  });
};

export const useClaimMutation = () => {
  const { claims } = useAPI();
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Claim> }) =>
      claims.updateClaim(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['claims'] });
    }
  });
};