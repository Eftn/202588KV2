# Modal Action Registry System Documentation

## Overview

The Modal Action Registry system provides a centralized way to manage modal configurations and their associated action buttons with proper endpoint mappings. This ensures consistency across the application and makes it easy to maintain and update modal behaviors.

## Key Components

### 1. Modal Action Registry (`src/services/modalActionRegistry.ts`)

The central registry that manages all modal configurations and their actions.

**Key Features:**
- Central registration of modal configurations
- Dynamic action management
- Endpoint variable replacement
- Action visibility control
- Execution history tracking
- Interceptor support

### 2. Enhanced Card Component (`src/components/EnhancedCard.tsx`)

A reusable component that renders cards with action buttons based on modal configurations.

**Key Features:**
- Automatic action button rendering
- Loading states for each action
- Confirmation dialogs
- Error handling
- Integration with API preloader
- Audit logging support

### 3. Modal System (`src/services/modalSystem.ts`)

Handles modal state management, action execution, and UI updates.

**Key Features:**
- Modal state management
- Action executor with retry logic
- Optimistic updates
- Auto-refresh capability
- Audit trail integration
- React hook for easy integration

## Usage Guide

### Basic Usage

1. **Register a Modal Configuration**

```typescript
import { modalActionRegistry } from '@/services/modalActionRegistry';

modalActionRegistry.register('my-modal', {
  title: 'My Modal',
  actions: [
    {
      label: 'Save',
      endpoint: '/api/items/{id}/save',
      method: 'POST',
      variant: 'primary',
      requiresConfirmation: false,
      auditLog: true,
      loadingMessage: 'Saving...',
      successMessage: 'Saved successfully'
    }
  ],
  enableAuditTrail: true
});
```

2. **Use Enhanced Card Component**

```tsx
import { EnhancedCard } from '@/components/EnhancedCard';

function MyComponent() {
  const data = { id: '123', name: 'Item' };

  return (
    <EnhancedCard
      modalId="my-modal"
      data={data}
      onActionComplete={(action, result) => {
        console.log('Action completed:', action.label);
      }}
    />
  );
}
```

3. **Use Modal System Hook**

```tsx
import { useModalSystem } from '@/services/modalSystem';

function MyModal() {
  const { state, actions, isLoading } = useModalSystem('my-modal');

  return (
    <div>
      {isLoading && <LoadingSpinner />}
      <button onClick={() => actions.open({ id: '123' })}>
        Open Modal
      </button>
    </div>
  );
}
```

## Pre-configured Modals

### 1. Denial Detail Modal (`denial-detail`)

**Actions:**
- View Claims List: `GET /api/claims?filter=denial&code={code}`
- Compare Trends: `GET /api/analytics/denial-trends`
- Export Data: `POST /api/export/denial-analysis`
- Launch AI Agent: `POST /api/agents/execute/denial-analyzer`

### 2. Claim Detail Modal (`claim-detail`)

**Actions:**
- Approve: `PUT /api/claims/{id}/approve`
- Deny: `PUT /api/claims/{id}/deny`
- Request Info: `POST /api/claims/{id}/request-info`
- Escalate: `POST /api/claims/{id}/escalate`
- Assign Specialist: `PUT /api/claims/{id}/assign`
- View Audit: `GET /api/claims/{id}/audit-trail`
- Generate Appeal: `POST /api/appeals/generate?claim={id}`

### 3. Appeal Draft Modal (`appeal-draft`)

**Actions:**
- Save: `POST /api/appeals/save`
- Submit: `POST /api/appeals/submit`
- Attach Rules: `POST /api/appeals/{id}/attach-rules`
- Enhance with AI: `POST /api/agents/execute/appeal-enhancer`
- Export PDF: `GET /api/appeals/{id}/export/pdf`
- Send Review: `POST /api/appeals/{id}/send-review`

### 4. AI Use Case Execution Modal (`ai-use-case-execution`)

**Actions:**
- Execute: `POST /api/agents/execute/{useCaseId}`
- Save Result: `POST /api/use-cases/{id}/results`
- Schedule Task: `POST /api/tasks/schedule`
- Export Report: `POST /api/export/use-case-report`
- Trigger Next: `POST /api/agents/next-best-action`

## Advanced Features

### Dynamic Action Management

```typescript
// Add action to existing modal
modalActionRegistry.addAction('my-modal', {
  label: 'New Action',
  endpoint: '/api/new-action',
  method: 'POST'
});

// Remove action
modalActionRegistry.removeAction('my-modal', 'New Action');

// Update configuration
modalActionRegistry.updateConfiguration('my-modal', {
  enableOptimisticUpdates: true
});
```

### Action Visibility Control

```typescript
{
  label: 'Delete',
  endpoint: '/api/items/{id}/delete',
  method: 'DELETE',
  // Only show for items with status 'active'
  visible: (data) => data.status === 'active'
}
```

### Pre-execution Validation

```typescript
{
  label: 'Submit',
  endpoint: '/api/submit',
  method: 'POST',
  preExecuteValidation: (data) => {
    if (!data.content || data.content.length < 100) {
      return 'Content must be at least 100 characters';
    }
    return true;
  }
}
```

### Custom Callbacks

```typescript
{
  label: 'Process',
  endpoint: '/api/process',
  method: 'POST',
  successCallback: (response) => {
    // Custom success handling
    console.log('Processed:', response);
  },
  errorCallback: (error) => {
    // Custom error handling
    console.error('Process failed:', error);
  },
  postExecuteAction: (response, data) => {
    // Additional actions after execution
    updateLocalState(response);
  }
}
```

### Interceptors

```typescript
// Add global interceptor
modalActionRegistry.addInterceptor(async (context) => {
  console.log('Executing action:', context.action.label);
  // Add custom headers, logging, etc.
});
```

### Audit Trail

```typescript
// Get execution history
const history = modalActionRegistry.getExecutionHistory('claim-detail');

// Get audit log from modal system
const auditLog = modalSystem.getAuditLog('claim-detail');
```

## Best Practices

1. **Consistent Action Naming**: Use clear, action-oriented labels (e.g., "Approve Claim" not just "Approve")

2. **Proper Error Messages**: Provide specific error messages for better user experience

3. **Loading States**: Always include loading messages for better UX

4. **Confirmation for Destructive Actions**: Use `requiresConfirmation` for delete/deny actions

5. **Audit Important Actions**: Enable `auditLog` for compliance-critical actions

6. **Validate Before Execution**: Use `preExecuteValidation` to prevent invalid requests

7. **Handle Edge Cases**: Consider network failures, timeouts, and concurrent updates

## Integration with Existing Systems

### With API Preloader

The Enhanced Card component automatically integrates with the `useAPIPreloader` hook for GET requests, providing:
- Automatic caching
- Request deduplication
- Optimized performance

### With Toast Notifications

Success and error messages are automatically displayed using the toast context.

### With Authentication

Authorization headers are automatically included based on the current user session.

## Troubleshooting

### Common Issues

1. **Actions not showing**: Check visibility conditions and data structure
2. **Endpoint variables not replaced**: Ensure data contains required fields
3. **Actions failing**: Check network tab for API errors
4. **Optimistic updates reverting**: Ensure proper error handling

### Debug Mode

Enable debug logging:
```typescript
// In modalActionRegistry
console.log(modalActionRegistry.getConfiguration('my-modal'));
console.log(modalActionRegistry.getExecutionHistory());

// In modalSystem
console.log(modalSystem.getAuditLog());
```

## Migration Guide

To migrate existing modals to use the new system:

1. Register modal configuration in `modalActionRegistry`
2. Replace custom action buttons with `EnhancedCard`
3. Update action handlers to use the registry
4. Test all actions and edge cases

## Future Enhancements

- Batch action support
- Undo/redo functionality
- Action scheduling
- Advanced permission controls
- Analytics integration