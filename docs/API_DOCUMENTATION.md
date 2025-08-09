# ClaimIQ Enterprise Dashboard API Documentation

## Table of Contents
1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Core Services](#core-services)
4. [Components](#components)
5. [State Management](#state-management)
6. [WebSocket Events](#websocket-events)
7. [Export & Share APIs](#export--share-apis)
8. [Machine Learning APIs](#machine-learning-apis)

## Overview

The ClaimIQ Enterprise Dashboard is a comprehensive React-based application built with TypeScript, providing real-time claims processing, analytics, and AI-powered insights.

### Technology Stack
- **Frontend**: React 18, TypeScript, Styled Components
- **State Management**: Zustand
- **Animation**: Framer Motion
- **Charts**: D3.js, Chart.js
- **ML/AI**: TensorFlow.js, Brain.js, Natural
- **Export**: jsPDF, xlsx, file-saver
- **Testing**: Vitest, React Testing Library

## Authentication

### AuthContext API

```typescript
interface AuthContextType {
  user: User | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  hasRole: (role: UserRole) => boolean;
  hasPermission: (permission: Permission) => boolean;
  loading: boolean;
}
```

### User Types

```typescript
interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  permissions: Permission[];
  department?: string;
  lastLogin?: Date;
}

type UserRole = 'admin' | 'manager' | 'analyst' | 'viewer';
type Permission = 
  | 'view_claims' 
  | 'edit_claims' 
  | 'approve_claims'
  | 'view_analytics'
  | 'export_data'
  | 'manage_users'
  | 'configure_system';
```

### Usage Example

```typescript
import { useAuth } from './contexts/AuthContext';

const MyComponent = () => {
  const { user, hasPermission, login } = useAuth();
  
  const handleLogin = async () => {
    await login({ email: 'user@example.com', password: 'password' });
  };
  
  if (!hasPermission('view_claims')) {
    return <AccessDenied />;
  }
  
  return <ClaimsDashboard />;
};
```

## Core Services

### UseCaseService

Manages use case states and transitions.

```typescript
class UseCaseService {
  // Get all use cases
  getUseCases(): UseCase[]
  
  // Get specific use case
  getUseCase(id: string): UseCase | undefined
  
  // Update use case state
  updateUseCase(id: string, updates: Partial<UseCase>): void
  
  // Reset use case
  resetUseCase(id: string): void
  
  // Get active use cases
  getActiveUseCases(): UseCase[]
}
```

### ExportService

Handles data export in multiple formats.

```typescript
class ExportService {
  // Main export method
  export(
    data: ExportData | TableData | any[],
    format: ExportFormat,
    options?: ExportOptions
  ): Promise<void>
  
  // Specialized exports
  exportClaimData(
    claims: any[],
    format: ExportFormat,
    options?: ExportOptions
  ): Promise<void>
  
  exportAnalyticsReport(
    data: AnalyticsData,
    format: 'pdf' | 'excel',
    options?: ExportOptions
  ): Promise<void>
}

type ExportFormat = 'pdf' | 'excel' | 'csv' | 'json';
```

### ShareService

Manages sharing functionality across multiple channels.

```typescript
class ShareService {
  // Main share method
  share(
    content: ShareContent,
    options: ShareOptions
  ): Promise<void>
  
  // Channel-specific methods
  shareClaimData(
    claims: any[],
    channel: ShareChannel,
    options?: Partial<ShareOptions>
  ): Promise<void>
  
  shareAnalyticsReport(
    metrics: Record<string, any>,
    channel: ShareChannel,
    options?: Partial<ShareOptions>
  ): Promise<void>
}

type ShareChannel = 'email' | 'slack' | 'teams' | 'copy';
```

## Components

### AgentCanvas

Main dashboard component that orchestrates all features.

```typescript
interface AgentCanvasProps {
  initialMode?: string;
  user?: User;
}

// Features:
// - Role-based UI filtering
// - Real-time updates via WebSocket
// - Demo mode with AI guidance
// - Multi-panel layout
```

### KPICards

Displays key performance indicators with real-time updates.

```typescript
interface KPICardsProps {
  metrics: KPIMetric[];
  onMetricClick?: (metric: KPIMetric) => void;
  loading?: boolean;
}

interface KPIMetric {
  id: string;
  label: string;
  value: number | string;
  change?: number;
  trend?: 'up' | 'down' | 'neutral';
  sparklineData?: number[];
  unit?: string;
  target?: number;
}
```

### ClaimQueue

Manages claim processing workflow.

```typescript
interface ClaimQueueProps {
  claims: Claim[];
  onClaimSelect: (claim: Claim) => void;
  onStatusChange: (claimId: string, status: ClaimStatus) => void;
  filters?: ClaimFilters;
}

interface Claim {
  id: string;
  patientName: string;
  providerName: string;
  amount: number;
  status: ClaimStatus;
  priority: 'high' | 'medium' | 'low';
  dateSubmitted: Date;
  dueDate?: Date;
  denialReason?: string;
}
```

### AppealLetterEditor

AI-powered appeal letter creation and editing.

```typescript
interface AppealLetterEditorProps {
  claim: Claim;
  onSave: (letter: AppealLetter) => void;
  onCancel: () => void;
  aiEnabled?: boolean;
}

interface AppealLetter {
  id: string;
  claimId: string;
  content: string;
  template: string;
  successProbability?: number;
  recommendations?: string[];
  certifications?: NPICertification[];
}
```

## State Management

### UseCaseStore

Zustand store for managing application state.

```typescript
interface UseCaseStore {
  // State
  useCases: UseCase[];
  activeUseCaseId: string | null;
  settings: Settings;
  
  // Actions
  setUseCases: (useCases: UseCase[]) => void;
  updateUseCase: (id: string, updates: Partial<UseCase>) => void;
  setActiveUseCase: (id: string | null) => void;
  updateSettings: (settings: Partial<Settings>) => void;
  reset: () => void;
}

// Usage
const { useCases, updateUseCase } = useUseCaseStore();
```

## WebSocket Events

### WebSocketService

Manages real-time communication.

```typescript
interface WebSocketService {
  connect(): void;
  disconnect(): void;
  subscribe(event: string, handler: EventHandler): void;
  unsubscribe(event: string, handler: EventHandler): void;
  emit(event: string, data: any): void;
}

// Event Types
type WebSocketEvent = 
  | 'claim.updated'
  | 'claim.statusChanged'
  | 'metrics.updated'
  | 'alert.new'
  | 'user.activity';
```

### Event Handlers

```typescript
// Subscribe to events
wsService.subscribe('claim.updated', (data: ClaimUpdate) => {
  console.log('Claim updated:', data);
});

// Emit events
wsService.emit('claim.approve', { 
  claimId: '123',
  userId: 'user456',
  reason: 'Meets all criteria'
});
```

## Export & Share APIs

### Export Options

```typescript
interface ExportOptions {
  filename?: string;
  title?: string;
  subtitle?: string;
  author?: string;
  date?: Date;
  includeHeaders?: boolean;
  includeFooter?: boolean;
  orientation?: 'portrait' | 'landscape';
  pageSize?: 'a4' | 'letter' | 'legal';
  theme?: 'default' | 'striped' | 'grid';
}
```

### Share Options

```typescript
interface ShareOptions {
  channel: ShareChannel;
  recipients?: string[];
  subject?: string;
  message?: string;
  includeLink?: boolean;
  includeAttachment?: boolean;
  attachmentFormat?: 'pdf' | 'excel' | 'csv';
}
```

## Machine Learning APIs

### MLService

Core machine learning service interface.

```typescript
interface MLService {
  // Prediction methods
  predictDenialRisk(claim: Claim): Promise<PredictionResult>;
  predictAppealSuccess(appeal: AppealLetter): Promise<PredictionResult>;
  
  // Analysis methods
  analyzeClaimPatterns(claims: Claim[]): Promise<PatternAnalysis>;
  detectAnomalies(data: any[]): Promise<AnomalyResult[]>;
  
  // NLP methods
  analyzeSentiment(text: string): Promise<SentimentResult>;
  extractEntities(text: string): Promise<Entity[]>;
  generateSummary(text: string): Promise<string>;
}

interface PredictionResult {
  probability: number;
  confidence: number;
  factors: Array<{
    name: string;
    impact: number;
    description: string;
  }>;
}
```

### Model Management

```typescript
interface ModelRegistry {
  // Model operations
  registerModel(model: MLModel): Promise<string>;
  getModel(id: string): Promise<MLModel>;
  updateModel(id: string, updates: Partial<MLModel>): Promise<void>;
  
  // Version control
  createVersion(modelId: string, version: ModelVersion): Promise<void>;
  rollbackVersion(modelId: string, versionId: string): Promise<void>;
  
  // A/B testing
  createExperiment(config: ExperimentConfig): Promise<string>;
  getExperimentResults(id: string): Promise<ExperimentResults>;
}
```

## Error Handling

### Error Boundary

```typescript
interface ErrorBoundaryProps {
  fallback?: React.ComponentType<ErrorFallbackProps>;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  children: React.ReactNode;
}

// Usage
<ErrorBoundary
  fallback={CustomErrorFallback}
  onError={(error) => logError(error)}
>
  <App />
</ErrorBoundary>
```

### Toast Notifications

```typescript
interface ToastOptions {
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// Usage
showToast({
  type: 'success',
  title: 'Claim Approved',
  message: 'The claim has been successfully approved.',
  duration: 5000
});
```

## API Endpoints

### Claims API

```typescript
// Get claims
GET /api/claims
Query params: {
  status?: ClaimStatus;
  priority?: Priority;
  page?: number;
  limit?: number;
  sort?: string;
}

// Get single claim
GET /api/claims/:id

// Update claim
PUT /api/claims/:id
Body: Partial<Claim>

// Create claim
POST /api/claims
Body: CreateClaimDto

// Delete claim
DELETE /api/claims/:id
```

### Analytics API

```typescript
// Get metrics
GET /api/analytics/metrics
Query params: {
  startDate: string;
  endDate: string;
  metrics: string[];
}

// Get reports
GET /api/analytics/reports/:type
Types: 'claims' | 'financial' | 'operational'

// Generate report
POST /api/analytics/reports/generate
Body: {
  type: ReportType;
  dateRange: DateRange;
  filters?: ReportFilters;
}
```

### User Management API

```typescript
// Get users
GET /api/users
Query params: {
  role?: UserRole;
  department?: string;
  active?: boolean;
}

// Create user
POST /api/users
Body: CreateUserDto

// Update user
PUT /api/users/:id
Body: UpdateUserDto

// Update permissions
PUT /api/users/:id/permissions
Body: Permission[]
```

## Webhook Configuration

### Webhook Events

```typescript
interface WebhookEvent {
  id: string;
  type: WebhookEventType;
  timestamp: Date;
  data: any;
  metadata?: Record<string, any>;
}

type WebhookEventType =
  | 'claim.created'
  | 'claim.updated'
  | 'claim.approved'
  | 'claim.denied'
  | 'report.generated'
  | 'alert.triggered';
```

### Webhook Configuration

```typescript
interface WebhookConfig {
  url: string;
  events: WebhookEventType[];
  headers?: Record<string, string>;
  secret?: string;
  active: boolean;
  retryPolicy?: {
    maxRetries: number;
    backoffMultiplier: number;
  };
}
```

## Testing

### Unit Testing

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';

describe('ClaimQueue', () => {
  it('should filter claims by status', () => {
    const claims = mockClaims();
    const { rerender } = render(
      <ClaimQueue claims={claims} filters={{ status: 'pending' }} />
    );
    
    expect(screen.getAllByTestId('claim-item')).toHaveLength(3);
    
    rerender(
      <ClaimQueue claims={claims} filters={{ status: 'approved' }} />
    );
    
    expect(screen.getAllByTestId('claim-item')).toHaveLength(1);
  });
});
```

### Integration Testing

```typescript
describe('Export Service Integration', () => {
  it('should export claims to PDF', async () => {
    const claims = generateTestClaims(10);
    const exportSpy = vi.spyOn(exportService, 'export');
    
    await exportService.exportClaimData(claims, 'pdf', {
      title: 'Test Report'
    });
    
    expect(exportSpy).toHaveBeenCalledWith(
      expect.any(Object),
      'pdf',
      expect.objectContaining({ title: 'Test Report' })
    );
  });
});
```

## Performance Optimization

### Code Splitting

```typescript
// Lazy load heavy components
const DataVisualization = lazy(() => import('./components/DataVisualization'));
const MLDashboard = lazy(() => import('./components/MLDashboard'));

// Use with Suspense
<Suspense fallback={<LoadingSpinner />}>
  <DataVisualization data={data} />
</Suspense>
```

### Memoization

```typescript
// Memoize expensive computations
const processedData = useMemo(() => {
  return processClaimData(claims, filters);
}, [claims, filters]);

// Memoize components
const MemoizedClaimItem = memo(ClaimItem, (prev, next) => {
  return prev.claim.id === next.claim.id && 
         prev.claim.status === next.claim.status;
});
```

## Security

### Input Validation

```typescript
// Validate user input
const validateClaim = (claim: any): claim is Claim => {
  return (
    typeof claim.id === 'string' &&
    typeof claim.amount === 'number' &&
    claim.amount > 0 &&
    ['pending', 'approved', 'denied'].includes(claim.status)
  );
};
```

### XSS Prevention

```typescript
// Sanitize HTML content
import DOMPurify from 'dompurify';

const SafeHTML: React.FC<{ html: string }> = ({ html }) => {
  const sanitized = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br'],
    ALLOWED_ATTR: []
  });
  
  return <div dangerouslySetInnerHTML={{ __html: sanitized }} />;
};
```

## Deployment

### Environment Variables

```bash
# API Configuration
REACT_APP_API_URL=https://api.claimiq.com
REACT_APP_WS_URL=wss://ws.claimiq.com

# Authentication
REACT_APP_AUTH_DOMAIN=auth.claimiq.com
REACT_APP_CLIENT_ID=your-client-id

# External Services
REACT_APP_SLACK_WEBHOOK_URL=https://hooks.slack.com/...
REACT_APP_TEAMS_WEBHOOK_URL=https://outlook.office.com/...

# Feature Flags
REACT_APP_ENABLE_ML=true
REACT_APP_ENABLE_DEMO_MODE=true
```

### Build Configuration

```json
{
  "scripts": {
    "build": "vite build",
    "build:prod": "vite build --mode production",
    "build:staging": "vite build --mode staging",
    "analyze": "vite build --mode production --analyze"
  }
}