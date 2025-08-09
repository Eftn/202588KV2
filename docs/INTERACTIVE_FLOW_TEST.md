# ClaimIQ Interactive Flow Test Guide

This document provides a comprehensive test plan for validating the complete interactive flow of the ClaimIQ application.

## Prerequisites

1. Ensure all services are running:
   - Frontend: `npm start` (port 3000)
   - Backend API: `npm run dev` (port 3001)
   - PostgreSQL database (via Docker)
   - Redis cache (via Docker)

2. Database should be seeded with test data:
   ```bash
   cd backend
   npm run seed
   ```

## Test Scenarios

### 1. Authentication Flow
- [ ] Navigate to http://localhost:3000
- [ ] Should redirect to sign-in page if not authenticated
- [ ] Enter test credentials (any email/password)
- [ ] Verify successful login and redirect to landing dashboard
- [ ] Check that JWT token is stored in localStorage

### 2. Persona Switching
- [ ] Click on PersonaSwitcher in sidebar
- [ ] Verify current persona shows context (stats, recent activity, capabilities)
- [ ] Switch to each persona and verify:
  - **Executive**: High-value claims, revenue metrics appear
  - **Manager**: Team performance, SLA metrics appear
  - **Analyst**: Data patterns, analytics tools appear
  - **Operator**: Personal queue, daily tasks appear
- [ ] Confirm persona data is preloaded (loading toast appears)
- [ ] Check that navigation changes to appropriate dashboard

### 3. Dashboard Navigation
- [ ] Test each dashboard link in sidebar:
  - [ ] Revenue Intelligence Hub (Executive Dashboard)
  - [ ] Claims Trend Engine (Analytics)
  - [ ] AI Control Center (AI Agents)
  - [ ] Clinical Appeals Studio (Appeals)
  - [ ] ClaimOps Command Center (Claims)
  - [ ] Audit & Risk Monitor (Compliance)
  - [ ] Data Ingestion Portal (Upload)
  - [ ] Insights & Exports Lab (Reports)

### 4. Real-time Data Updates
- [ ] Navigate to Executive Dashboard
- [ ] Verify WebSocket connection (check browser console)
- [ ] Open another browser tab with same dashboard
- [ ] Make changes in one tab and verify updates in other tab

### 5. Use Case Execution
- [ ] Navigate to Executive Dashboard
- [ ] Scroll to Use Case Cards section
- [ ] Click "Launch" on any use case (e.g., "ClaimIQ Score Generator")
- [ ] Verify:
  - [ ] Agent Canvas modal opens
  - [ ] Agents show real-time progress
  - [ ] DemoBar shows execution progress
  - [ ] WebSocket events update UI
  - [ ] Report is generated upon completion
  - [ ] Report appears in Report Viewer

### 6. Interactive Charts
- [ ] Click on any chart in dashboards
- [ ] Verify drill-down functionality works
- [ ] Test hover effects show tooltips
- [ ] Confirm data updates when filters change

### 7. Data Tables
- [ ] Navigate to Claims Processing
- [ ] Test inline editing:
  - [ ] Click on editable cell
  - [ ] Modify value
  - [ ] Verify save/cancel works
- [ ] Test sorting by clicking column headers
- [ ] Test pagination controls
- [ ] Apply filters and verify results update

### 8. Report Generation & Export
- [ ] Execute a use case to generate report
- [ ] Click "View Reports" button (bottom right)
- [ ] In Report Viewer:
  - [ ] View full report details
  - [ ] Export as PDF
  - [ ] Export as Markdown
  - [ ] Export as HTML
- [ ] Verify downloads work correctly

### 9. Session Management
- [ ] Check Session Manager (bottom left)
- [ ] Verify it tracks:
  - [ ] Session duration
  - [ ] Actions count
  - [ ] Recent activity
- [ ] Test minimize/maximize
- [ ] Export session data as JSON
- [ ] Reset session and verify new session starts

### 10. Demo Features
- [ ] Test DemoBar functionality:
  - [ ] Shows when use cases run
  - [ ] Displays progress accurately
  - [ ] Can be closed
- [ ] Test Agent Simulator toggle
- [ ] Test Audit Logger overlay
- [ ] Verify all demo components work

### 11. Reset Functionality
- [ ] Click Reset Manager button (bottom right, red)
- [ ] Test each reset option:
  - [ ] Reset Session
  - [ ] Reset All Filters
  - [ ] Clear Reports
  - [ ] Reset Persona
  - [ ] Clear Cache
- [ ] Verify "Reset Everything" shows warning
- [ ] Confirm reset actions work correctly

### 12. Error Handling
- [ ] Stop backend server
- [ ] Try to load data - verify graceful error handling
- [ ] Restart backend server
- [ ] Verify app recovers and reconnects

### 13. Performance Tests
- [ ] Load large datasets (claims table)
- [ ] Verify pagination works smoothly
- [ ] Test multiple concurrent use case executions
- [ ] Monitor browser memory usage

### 14. Responsive Design
- [ ] Test on different screen sizes:
  - [ ] Desktop (1920x1080)
  - [ ] Laptop (1366x768)
  - [ ] Tablet (768x1024)
- [ ] Verify layouts adapt appropriately

### 15. Accessibility
- [ ] Test keyboard navigation
- [ ] Verify focus indicators are visible
- [ ] Check color contrast ratios
- [ ] Test with screen reader (if available)

## API Integration Tests

### Claims API
```bash
# Test GET claims with filters
curl http://localhost:3001/api/claims?status=pending&limit=10

# Test UPDATE claim
curl -X PUT http://localhost:3001/api/claims/1 \
  -H "Content-Type: application/json" \
  -d '{"status": "approved"}'
```

### Appeals API
```bash
# Test GET appeals
curl http://localhost:3001/api/appeals

# Test CREATE appeal
curl -X POST http://localhost:3001/api/appeals \
  -H "Content-Type: application/json" \
  -d '{"claimId": 1, "reason": "Medical necessity"}'
```

### Analytics API
```bash
# Test metrics endpoint
curl http://localhost:3001/api/analytics/metrics

# Test aggregations
curl http://localhost:3001/api/analytics/aggregations?groupBy=payer
```

### Use Cases API
```bash
# Test execute use case
curl -X POST http://localhost:3001/api/usecases/score-generator/execute

# Test get status
curl http://localhost:3001/api/usecases/score-generator/status
```

## WebSocket Tests

1. Open browser console
2. Check for WebSocket connection message
3. Execute a use case
4. Verify these events in console:
   - `usecase:status`
   - `usecase:progress`
   - `agent:status`
   - `agent:progress`
   - `agent:log`
   - `usecase:report`

## Known Issues & Workarounds

1. **Issue**: WebSocket disconnection on network change
   - **Workaround**: Refresh the page to reconnect

2. **Issue**: Large PDF exports may timeout
   - **Workaround**: Use HTML export for large reports

3. **Issue**: Session data persists after logout
   - **Workaround**: Use Reset Manager to clear all data

## Performance Benchmarks

Expected performance metrics:
- Page load: < 3 seconds
- API response: < 500ms
- Use case execution: < 30 seconds
- Report generation: < 5 seconds
- WebSocket latency: < 100ms

## Test Data

Default test accounts:
- Executive: `executive@claimiq.com`
- Manager: `manager@claimiq.com`
- Analyst: `analyst@claimiq.com`
- Operator: `operator@claimiq.com`

(Any password works in demo mode)

## Troubleshooting

### Frontend won't start
```bash
# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm start
```

### Backend API errors
```bash
# Check logs
cd backend
npm run dev

# Reset database
npm run db:reset
npm run seed
```

### WebSocket connection issues
1. Check that backend is running on port 3001
2. Verify no firewall blocking WebSocket
3. Try disabling browser extensions

## Success Criteria

The interactive flow test is considered successful when:
- [ ] All test scenarios pass without errors
- [ ] Performance meets benchmarks
- [ ] No console errors during normal operation
- [ ] All features work across different personas
- [ ] Data persists correctly between sessions
- [ ] Real-time updates work reliably
- [ ] Export functionality produces valid files

## Test Report Template

```
Test Date: ___________
Tester: _____________
Environment: ________

Overall Result: PASS / FAIL

Failed Tests:
1. ________________
2. ________________

Notes:
_____________________
_____________________