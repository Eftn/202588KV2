# Executive Dashboard - KPI Modal Trigger Locations

## Visual Layout of ExecutiveDashboard

```
┌─────────────────────────────────────────────────────────────────┐
│                    Executive Command Center                      │
│              Healthcare Claims Intelligence Platform             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │           AI-Powered Daily Briefing                      │   │
│  │                                                          │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │   │
│  │  │ KPI Card 1  │  │ KPI Card 2  │  │ KPI Card 3  │    │   │
│  │  │             │  │             │  │             │    │   │
│  │  │ Today's     │  │ Claims      │  │ AI          │    │   │
│  │  │ Impact      │  │ Processed   │  │ Accuracy    │    │   │
│  │  │             │  │             │  │             │    │   │
│  │  │ $XXK        │  │ 12,847      │  │ 96.5%       │    │   │
│  │  │             │  │             │  │             │    │   │
│  │  │ [CLICKABLE] │  │ [CLICKABLE] │  │ [CLICKABLE] │    │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘    │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## KPI Modal Implementation Details

### Location in Code
- **File**: `src/pages/ExecutiveDashboard.tsx`
- **Lines**: 1091-1130 (KPI Grid rendering)
- **Handler**: `handleKPIClick` (lines 814-825)

### Click Event Flow
1. User clicks on any KPI Card in the "AI-Powered Daily Briefing" section
2. `onClick={() => handleKPIClick(kpi)}` is triggered (line 1116)
3. Handler opens modal using `openModal('executive-kpi-detail', data)`
4. Modal shows with 4 action buttons from Modal Action Registry

### KPI Cards Available
1. **Today's Impact** 
   - Shows financial impact (e.g., $485K)
   - Type: 'impact'
   
2. **Claims Processed**
   - Shows number of claims (e.g., 12,847)
   - Type: 'claims'
   
3. **AI Accuracy**
   - Shows percentage (e.g., 96.5%)
   - Type: 'accuracy'

### Modal Actions Available (from Registry)
1. **View Detailed Analytics** - GET `/api/analytics/kpi/{kpiType}/details`
2. **Export KPI Report** - POST `/api/export/kpi/{kpiType}`
3. **Set Alert Threshold** - PUT `/api/kpi/{kpiType}/threshold`
4. **Compare Periods** - GET `/api/analytics/kpi/{kpiType}/compare`

### Data Passed to Modal
```javascript
{
  ...kpi,                    // Original KPI data
  kpiType: kpi.type,        // 'impact', 'claims', or 'accuracy'
  description: `Detailed analytics for ${kpi.label}`,
  target: kpi.type === 'impact' ? '$3M' : 
          kpi.type === 'claims' ? '15,000' : '99%',
  forecast: kpi.type === 'impact' ? '$2.8M' : 
            kpi.type === 'claims' ? '14,500' : '98.5%'
}
```

## How to Access
1. Navigate to http://localhost:5173
2. Sign in (if required)
3. Click on "Executive" or "Revenue Ops Leader" role
4. You'll see the KPI cards in the "AI-Powered Daily Briefing" section
5. Click any KPI card to open the modal with action buttons