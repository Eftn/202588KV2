# ClaimIQ Review Queue - Manual Testing Guide

## Overview
This guide provides step-by-step instructions for manually testing all five user journeys in the ClaimIQ review queue system. Follow these steps to verify that all functionality is working correctly.

## Prerequisites
1. Ensure the application is running (`npm start` or use `start-app.bat`)
2. Navigate to `http://localhost:3000` in your browser
3. Log in with any credentials (authentication is mocked)

## Test Setup
1. Navigate to the Claim Review Queue:
   - Click "Claim Review Queue" in the navigation menu
   - OR navigate directly to `http://localhost:3000/claim-review`

2. Verify the page loads with:
   - A list of claims showing claim IDs, patient names, amounts, and statuses
   - Action buttons for each claim (Approve, Decline, Request Docs, Escalate)
   - Checkboxes for bulk selection
   - Bulk action buttons at the top when claims are selected

## User Journey 1: Approve a Claim

### Steps:
1. Find any claim in the "pending" status
2. Click the green "Approve" button for that claim
3. A modal should appear asking for optional notes
4. Enter notes (optional) and click "Confirm"
5. Verify:
   - Toast notification appears saying "Claim approved successfully"
   - The claim status changes to "approved"
   - The claim row updates with a green background
   - Action buttons are disabled for the approved claim

### Expected Result:
- Claim is marked as approved
- Audit log entry is created (check localStorage: `claimiq_audit_logs`)

## User Journey 2: Decline a Claim

### Steps:
1. Find any claim in the "pending" status
2. Click the red "Decline" button for that claim
3. A modal should appear with:
   - Dropdown for decline reason (required)
   - Text area for additional notes (optional)
4. Select a reason from the dropdown:
   - "Documentation incomplete"
   - "Service not covered"
   - "Prior authorization required"
   - "Duplicate claim"
   - "Other"
5. Add optional notes and click "Confirm"
6. Verify:
   - Toast notification appears saying "Claim declined"
   - The claim status changes to "declined"
   - The claim row updates with a red background
   - Action buttons are disabled for the declined claim

### Expected Result:
- Claim is marked as declined with reason
- Audit log entry includes the decline reason

## User Journey 3: Request Documentation

### Steps:
1. Find any claim in the "pending" status
2. Click the blue "Request Docs" button for that claim
3. A modal should appear with a text area for feedback
4. Enter specific documentation requirements, e.g.:
   - "Please provide itemized bill from provider"
   - "Missing operative report with surgeon signature"
   - "Need proof of prior authorization"
5. Click "Send Feedback"
6. Verify:
   - Toast notification appears saying "Documentation request sent"
   - The claim remains in "pending" status
   - A note is added to the claim indicating docs were requested

### Expected Result:
- Documentation request is logged
- Claim remains pending for further review

## User Journey 4: Escalate to Senior Review

### Steps:
1. Find any claim in the "pending" status
2. Click the orange "Escalate" button for that claim
3. A modal should appear asking for:
   - Escalation reason (required)
   - Additional notes (optional)
4. Enter a reason, e.g.:
   - "High-value claim exceeds approval limit"
   - "Complex medical case requires specialist review"
   - "Potential fraud indicators detected"
5. Click "Confirm"
6. Verify:
   - Toast notification appears saying "Claim escalated to senior review"
   - The claim status changes to "escalated"
   - The claim row updates with an orange background
   - Action buttons are disabled for the escalated claim

### Expected Result:
- Claim is marked as escalated
- Audit log includes escalation reason

## User Journey 5: Bulk Operations

### Steps:
1. Select multiple claims by checking their checkboxes
2. The bulk action buttons should appear at the top:
   - "Bulk Approve"
   - "Bulk Decline"
   - "Bulk Escalate"

### Test 5A: Bulk Approve
1. Select 2-3 pending claims
2. Click "Bulk Approve"
3. Confirm in the modal
4. Verify all selected claims are approved

### Test 5B: Bulk Decline
1. Select 2-3 pending claims
2. Click "Bulk Decline"
3. Select a reason and confirm
4. Verify all selected claims are declined with the same reason

### Test 5C: Bulk Escalate
1. Select 2-3 pending claims
2. Click "Bulk Escalate"
3. Enter escalation reason and confirm
4. Verify all selected claims are escalated

### Expected Results:
- All selected claims are processed together
- Individual audit logs are created for each claim
- Toast notifications show success/failure for each claim

## Verification Steps

### 1. Check Audit Logs
Open browser developer console and run:
```javascript
const logs = JSON.parse(localStorage.getItem('claimiq_audit_logs') || '[]');
console.table(logs);
```

### 2. Verify Data Persistence
1. Perform some actions (approve/decline claims)
2. Refresh the page
3. Verify the claim statuses persist

### 3. Test Error Handling
1. Open `src/services/claimReviewApi.ts`
2. Change `USE_MOCK_API` to `false`
3. Try to perform actions
4. Verify error messages appear in toast notifications

### 4. Role-Based Access
1. Different roles should see different UI elements
2. Verify that role-based restrictions are applied

## Common Issues and Solutions

### Issue: Buttons not clickable
- **Solution**: Already fixed by removing event capture interference
- If still occurring, check browser console for errors

### Issue: Modals not appearing
- **Solution**: Check if any other modals are blocking the UI
- Verify no JavaScript errors in console

### Issue: Claims not updating after action
- **Solution**: Check if mock API is enabled
- Verify localStorage is not disabled in browser

### Issue: Bulk actions not working
- **Solution**: Ensure claims are properly selected
- Check console for any API errors

## Success Criteria
✅ All individual claim actions work correctly
✅ Bulk operations process multiple claims
✅ Audit trails are created for all actions
✅ UI provides clear feedback via toasts
✅ Data persists across page refreshes
✅ Error handling shows appropriate messages

## Notes
- The mock API simulates a 500ms delay to mimic real API calls
- All data is stored in localStorage for testing purposes
- In production, this would connect to real backend APIs
- The audit log system tracks all user actions for compliance

## Test Completion
Once all five user journeys have been successfully tested, the claim review queue system is ready for production deployment. All core functionality has been implemented and verified.