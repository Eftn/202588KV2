# ClaimIQ Review Queue Testing Guide

## Overview
This guide provides step-by-step instructions for testing the ClaimIQ review queue system with all its features including API integration, audit trails, and bulk processing.

## Setup

1. **Navigate to the test page**: Go to `/claim-review-test` in your browser
2. **Check KokaviYAH'sGuard status**: The system should auto-initialize and show "Active" status
3. **Open browser console**: Press F12 to see detailed diagnostic logs

## Test Scenarios

### 1. Individual Claim Actions

#### Test Approve
1. Click "Approve" on any claim
2. Add optional notes in the modal
3. Confirm the action
4. **Expected**: 
   - Success message appears
   - Console shows mock API response
   - Audit log entry created

#### Test Decline
1. Click "Decline" on any claim
2. Select a decline reason
3. Add optional notes
4. Confirm the action
5. **Expected**: 
   - Success message appears
   - Console shows mock API response with reason
   - Audit log entry created

#### Test Escalate
1. Click "Escalate" on any claim
2. Select an escalation reason
3. Add optional notes
4. Confirm the action
5. **Expected**: 
   - Success message appears
   - Console shows mock API response
   - Audit log entry created

#### Test Request Docs
1. Click "Request Docs" on any claim
2. Enter feedback message
3. Select required documents
4. Confirm the action
5. **Expected**: 
   - Success message appears
   - Console shows mock API response
   - Audit log entry created

### 2. Bulk Operations

#### Test Bulk Selection
1. Click checkboxes next to multiple claims
2. **Expected**: 
   - Bulk actions bar appears at bottom
   - Shows count of selected claims
   - All bulk action buttons are visible

#### Test Bulk Approve
1. Select 2-3 claims
2. Click "Bulk Approve" in the actions bar
3. Add optional notes
4. Confirm the action
5. **Expected**: 
   - Success message shows number of claims processed
   - Console shows bulk operation details
   - Multiple audit log entries created

#### Test Bulk Decline
1. Select 2-3 claims
2. Click "Bulk Decline" in the actions bar
3. Select decline reason
4. Add optional notes
5. Confirm the action
6. **Expected**: 
   - Success message shows number of claims processed
   - All selected claims show declined reason
   - Multiple audit log entries created

#### Test Bulk Escalate
1. Select 2-3 claims
2. Click "Bulk Escalate" in the actions bar
3. Select escalation reason
4. Add optional notes
5. Confirm the action
6. **Expected**: 
   - Success message shows number of claims processed
   - Multiple audit log entries created

### 3. Audit Trail Verification

#### View Audit Logs
1. Open browser console
2. Run: `claimReviewApi.getMockAuditLogs()`
3. **Expected**: 
   - Array of all audit entries
   - Each entry contains:
     - claimId
     - action type
     - userId
     - timestamp
     - details object
     - userAgent
     - ipAddress

#### Clear Audit Logs
1. Run: `claimReviewApi.clearMockAuditLogs()`
2. **Expected**: 
   - Console shows "Mock audit logs cleared"
   - Running getMockAuditLogs() returns empty array

### 4. Error Handling

#### Test Network Failure (Simulated)
1. Set `USE_MOCK_API = false` in claimReviewApi.ts
2. Try any action
3. **Expected**: 
   - Error message appears
   - Console shows network error
   - UI remains functional

### 5. Integration Tests

Run the automated test suite:
1. Navigate to `/claim-review-test`
2. Click "Run All Tests"
3. **Expected**: 
   - All tests pass with green checkmarks
   - Console shows detailed test results

## Console Commands Reference

```javascript
// View all mock audit logs
claimReviewApi.getMockAuditLogs()

// Clear mock audit logs
claimReviewApi.clearMockAuditLogs()

// Check KokaviYAH'sGuard status
window.KokaviYAHsGuard?.isActive()

// Manually trigger an API call
claimReviewApi.approveClaim('CLM-001', 'Test notes')

// View localStorage data
localStorage.getItem('mockAuditLogs')
```

## Troubleshooting

### Issue: API calls failing
- **Solution**: Ensure `USE_MOCK_API = true` in claimReviewApi.ts
- Mock mode simulates backend responses without requiring a server

### Issue: KokaviYAH'sGuard not initializing
- **Solution**: Check console for initialization errors
- Ensure the guard script is properly loaded

### Issue: Bulk actions not appearing
- **Solution**: Select at least one claim checkbox
- The bulk actions bar only appears when claims are selected

### Issue: Audit logs not persisting
- **Solution**: Check localStorage is not disabled
- Mock audit logs are stored in browser localStorage

## Success Criteria

✅ All individual claim actions work with mock responses
✅ Bulk operations process multiple claims successfully
✅ Audit trail captures all actions with proper metadata
✅ Error handling shows appropriate messages
✅ UI remains responsive during operations
✅ Console logs provide debugging information
✅ All automated tests pass

## Notes

- This implementation uses mock API responses for testing
- In production, set `USE_MOCK_API = false` in claimReviewApi.ts
- Audit logs are stored in localStorage for testing purposes
- Real implementation would send audit logs to backend server