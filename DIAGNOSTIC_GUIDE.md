# Executive Dashboard Diagnostic Guide

## How to Use the Diagnostic Tools

### 1. Console Viewer (Terminal Icon - Bottom Right)
- Click the terminal icon to open the console viewer
- Shows all console.log, console.error, console.warn messages
- Filter by type (All, Errors, Info, Log)
- Export logs as JSON for analysis

### 2. Diagnostic Panel (Bug Icon - Bottom Right)
- Add `?debug=true` to URL to enable
- Shows detailed API calls, UI actions, and WebSocket events
- More structured logging with categories

## What to Look For in Console Logs

### API Behaviors
Look for these log patterns:

```
[API] getExecutiveMetrics called
[API] Falling back to mock data for executive metrics
[useDashboardMetrics] Metrics received: {...}
```

**Expected Behaviors:**
- Each API call should log when it's called
- If real API fails, it falls back to mock data
- Data should be properly formatted with all required fields

### Common Issues to Check

#### 1. **Missing Chart Data**
Look for:
```
[useDashboardInsights] Insights received: [...]
```
Check if the insights array contains proper data with:
- `metric` field (should have values like "$2.4M", "96.5%")
- `icon` field (should be valid icon names)
- `color` field (should be hex colors)

#### 2. **Report Generation Issues**
Look for WebSocket events:
```
Use case report: {...}
[UseCaseCardGrid] Report generated
```
Check if:
- Report object has proper structure
- `showReportViewer` is set to true
- Reports array is populated

#### 3. **Navigation Errors**
Look for:
```
Error: Route not found
404 errors for /claims-trend-engine
```
This indicates missing route definitions

#### 4. **Use Case Execution**
Look for:
```
[UseCaseCardGrid] Launch use case
[UseCaseCardGrid] Starting use case execution
Use case status update: {status: 'running'}
Use case completed
```

#### 5. **Data Loading Errors**
Look for:
```
[useDashboardMetrics] Error fetching metrics: ...
[API] Request failed to ...
```

## Diagnostic Checklist

When testing, perform these actions and check the console:

1. **Page Load**
   - [ ] Check for "[App] ClaimIQ Application Started"
   - [ ] Check for successful API calls for metrics, alerts, insights
   - [ ] Look for any red error messages

2. **Click KPI Cards**
   - [ ] Check for "[ExecutiveDashboard] KPI clicked"
   - [ ] Verify navigation attempts

3. **Launch Use Case**
   - [ ] Check for "[UseCaseCardGrid] Launch use case"
   - [ ] Monitor WebSocket events
   - [ ] Look for completion status

4. **Generate Report**
   - [ ] Check for "usecase:report" WebSocket event
   - [ ] Verify report data structure
   - [ ] Check if ReportViewer opens

5. **Export Results**
   - [ ] Check for "[UseCaseCardGrid] Export results clicked"
   - [ ] Verify export success/failure logs

## Key Patterns Indicating Issues

### Pattern 1: API Fallback Loop
```
[API] Attempting request to http://localhost:3001/api/dashboard/metrics (attempt 1)
[API] Request failed...
[API] Trying alternative endpoint 1
[API] Falling back to mock data
```
**Issue**: Real API not available, using mock data

### Pattern 2: Missing Data Fields
```
[useDashboardMetrics] Metrics received: {totalSavings: undefined, ...}
```
**Issue**: API returning incomplete data

### Pattern 3: WebSocket Disconnection
```
WebSocket disconnected
Attempting to reconnect...
```
**Issue**: Real-time updates not working

### Pattern 4: Component Render Errors
```
Error: Cannot read property 'map' of undefined
```
**Issue**: Component expecting array but getting undefined

## Export and Share Logs

1. Click the download icon in Console Viewer
2. Save the JSON file
3. Look for patterns of:
   - Repeated errors
   - Missing data
   - Failed API calls
   - WebSocket issues

## Next Steps

After collecting logs:
1. Identify which of the 5 main issues is occurring
2. Note any error messages or missing data
3. Check if APIs are returning expected data format
4. Verify WebSocket events are firing correctly

Share:
- Screenshots of specific errors
- Exported console logs
- Which actions don't work as expected