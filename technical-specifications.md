# Technical Specifications for Complex Components

## 1. Interactive Denial Heatmap Component

### Technical Architecture
```typescript
interface HeatmapProps {
  data: DenialData[][];
  onCellClick: (state: string, payer: string) => void;
  colorScale: ColorScale;
  interactive: boolean;
}

interface DenialData {
  state: string;
  payer: string;
  denialRate: number;
  volume: number;
  trend: 'up' | 'down' | 'stable';
  details: DenialDetail[];
}
```

### Implementation Details
- **Library**: D3.js for advanced visualization or React-Heatmap-Grid for simpler implementation
- **Color Mapping**:
  ```javascript
  const colorScale = d3.scaleSequential()
    .domain([0, maxDenialRate])
    .interpolator(d3.interpolateRgb('#27AE60', '#EB5757'));
  ```
- **Interactive Features**:
  - Hover: Show tooltip with denial rate, volume, and trend
  - Click: Drill down to state/payer specific view
  - Zoom: Pinch/scroll to zoom into regions
  - Filter: Toggle between denial rate/volume/trend views

### Data Structure
```javascript
const heatmapData = {
  rows: ['TX', 'CA', 'NY', 'FL', ...], // States
  columns: ['BCBS', 'Aetna', 'UHC', 'Medicare', ...], // Payers
  cells: [
    { row: 0, col: 0, value: 8.2, volume: 1247, trend: 'up' },
    { row: 0, col: 1, value: 5.4, volume: 892, trend: 'stable' },
    // ... more cells
  ]
};
```

### Animation & Transitions
```javascript
// Cell animation on data update
const cellTransition = d3.transition()
  .duration(750)
  .ease(d3.easeCubicInOut);

// Drill-down animation
const drillDown = (state, payer) => {
  // Zoom animation to specific cell
  // Fade out other cells
  // Expand selected cell to full view
};
```

## 2. KPI Cards with Real-time Updates

### Component Architecture
```typescript
interface KPICardProps {
  title: string;
  value: string | number;
  change: number;
  trend: 'up' | 'down' | 'neutral';
  sparkline?: number[];
  icon: ReactNode;
  updateInterval?: number;
}
```

### Real-time Update Mechanism
```javascript
// WebSocket simulation
class KPIUpdateService {
  private subscribers: Map<string, (data: KPIData) => void> = new Map();
  
  subscribe(kpiId: string, callback: (data: KPIData) => void) {
    this.subscribers.set(kpiId, callback);
    // Simulate updates every 5 seconds
    setInterval(() => {
      const mockData = this.generateMockUpdate(kpiId);
      callback(mockData);
    }, 5000);
  }
  
  private generateMockUpdate(kpiId: string): KPIData {
    // Generate realistic data changes
    return {
      value: Math.random() * 1000000,
      change: (Math.random() - 0.5) * 10,
      trend: Math.random() > 0.5 ? 'up' : 'down',
      timestamp: new Date().toISOString()
    };
  }
}
```

### Sparkline Implementation
```javascript
// Using react-sparklines
<Sparklines data={sparklineData} width={100} height={30}>
  <SparklinesLine color={trend === 'up' ? '#27AE60' : '#EB5757'} />
  <SparklinesSpots />
</Sparklines>
```

## 3. Claim Queue with Advanced Filtering

### Data Table Architecture
```typescript
interface ClaimQueueProps {
  claims: Claim[];
  filters: FilterConfig;
  onClaimSelect: (claim: Claim) => void;
  onBulkAction: (action: string, claimIds: string[]) => void;
}

interface Claim {
  id: string;
  patientName: string;
  dateOfService: Date;
  payer: string;
  amount: number;
  status: 'pending' | 'denied' | 'approved' | 'in_review';
  denialReason?: string;
  priority: 'high' | 'medium' | 'low';
}
```

### Filter Implementation
```javascript
// Advanced filter system
const filterEngine = {
  text: (claim, query) => {
    return Object.values(claim).some(value => 
      String(value).toLowerCase().includes(query.toLowerCase())
    );
  },
  
  status: (claim, statuses) => {
    return statuses.includes(claim.status);
  },
  
  dateRange: (claim, { start, end }) => {
    const claimDate = new Date(claim.dateOfService);
    return claimDate >= start && claimDate <= end;
  },
  
  amount: (claim, { min, max }) => {
    return claim.amount >= min && claim.amount <= max;
  }
};
```

### Virtual Scrolling for Performance
```javascript
// Using react-window for large datasets
import { FixedSizeList } from 'react-window';

<FixedSizeList
  height={600}
  itemCount={filteredClaims.length}
  itemSize={50}
  width="100%"
>
  {({ index, style }) => (
    <ClaimRow 
      claim={filteredClaims[index]} 
      style={style}
      onSelect={onClaimSelect}
    />
  )}
</FixedSizeList>
```

## 4. Appeal Letter Editor with Rich Text

### Editor Architecture
```typescript
interface AppealEditorProps {
  template: AppealTemplate;
  claim: Claim;
  onSave: (content: string) => void;
  onCertify: (npi: string, signature: string) => void;
}

interface AppealTemplate {
  id: string;
  name: string;
  content: string;
  variables: TemplateVariable[];
  payerSpecific: boolean;
}
```

### Rich Text Editor Implementation
```javascript
// Using Quill or TinyMCE
import ReactQuill from 'react-quill';

const modules = {
  toolbar: [
    [{ 'header': [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
    ['link', 'image'],
    ['clean']
  ],
  clipboard: {
    matchVisual: false,
  }
};

// Template variable replacement
const processTemplate = (template, variables) => {
  let content = template;
  variables.forEach(({ key, value }) => {
    content = content.replace(new RegExp(`{{${key}}}`, 'g'), value);
  });
  return content;
};
```

### NPI Certification Modal
```javascript
const NPICertification = ({ onCertify }) => {
  const [npi, setNpi] = useState('');
  const [signature, setSignature] = useState('');
  
  const validateNPI = (npi) => {
    // NPI validation algorithm (Luhn check)
    const digits = npi.replace(/\D/g, '');
    if (digits.length !== 10) return false;
    
    let sum = 0;
    let isEven = false;
    
    for (let i = digits.length - 1; i >= 0; i--) {
      let digit = parseInt(digits[i]);
      if (isEven) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      isEven = !isEven;
    }
    
    return sum % 10 === 0;
  };
};
```

## 5. Rules Engine Editor

### Visual Rule Builder
```typescript
interface RuleEngineProps {
  rules: Rule[];
  agents: Agent[];
  onRuleUpdate: (rule: Rule) => void;
  onPublish: (rules: Rule[]) => void;
}

interface Rule {
  id: string;
  name: string;
  conditions: Condition[];
  actions: Action[];
  priority: number;
  enabled: boolean;
}

interface Condition {
  field: string;
  operator: 'equals' | 'contains' | 'greater' | 'less' | 'regex';
  value: any;
  combinator: 'AND' | 'OR';
}
```

### Drag-and-Drop Rule Builder
```javascript
// Using react-dnd
import { useDrag, useDrop } from 'react-dnd';

const RuleCondition = ({ condition, onUpdate }) => {
  const [{ isDragging }, drag] = useDrag({
    type: 'condition',
    item: { condition },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });
  
  return (
    <div ref={drag} style={{ opacity: isDragging ? 0.5 : 1 }}>
      <Select value={condition.field} onChange={e => onUpdate({ field: e.target.value })}>
        <option value="claim.amount">Claim Amount</option>
        <option value="claim.payer">Payer</option>
        <option value="denial.reason">Denial Reason</option>
      </Select>
      {/* More condition UI */}
    </div>
  );
};
```

## 6. WebSocket Simulation Service

### Real-time Update Architecture
```javascript
class WebSocketSimulator {
  private connections: Map<string, WebSocketConnection> = new Map();
  
  connect(url: string): WebSocketConnection {
    const connection = new WebSocketConnection(url);
    this.connections.set(url, connection);
    
    // Simulate real-time updates
    this.startSimulation(connection);
    
    return connection;
  }
  
  private startSimulation(connection: WebSocketConnection) {
    // Agent status updates
    setInterval(() => {
      connection.emit('agent:status', {
        agentId: `agent-${Math.floor(Math.random() * 10)}`,
        status: ['active', 'idle', 'processing'][Math.floor(Math.random() * 3)],
        progress: Math.random() * 100
      });
    }, 2000);
    
    // KPI updates
    setInterval(() => {
      connection.emit('kpi:update', {
        kpiId: 'revenue-recovery',
        value: Math.floor(Math.random() * 1000000),
        change: (Math.random() - 0.5) * 10
      });
    }, 5000);
  }
}

class WebSocketConnection extends EventEmitter {
  send(event: string, data: any) {
    // Simulate sending data
    console.log(`WS Send: ${event}`, data);
  }
  
  close() {
    this.removeAllListeners();
  }
}
```

## 7. PDF Export Service

### PDF Generation Architecture
```javascript
// Using jsPDF and html2canvas
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

class PDFExportService {
  async exportDashboard(elementId: string, options: ExportOptions) {
    const element = document.getElementById(elementId);
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false
    });
    
    const pdf = new jsPDF({
      orientation: options.orientation || 'portrait',
      unit: 'mm',
      format: 'a4'
    });
    
    const imgData = canvas.toDataURL('image/png');
    const imgWidth = 210; // A4 width in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
    
    // Add metadata
    pdf.setProperties({
      title: 'ClaimIQ Report',
      author: 'ClaimIQ System',
      subject: options.subject,
      keywords: 'claims, analysis, report',
      creator: 'ClaimIQ Enterprise'
    });
    
    return pdf;
  }
  
  async exportReport(report: Report, template: string) {
    const pdf = new jsPDF();
    
    // Add header
    pdf.setFontSize(20);
    pdf.text(report.title, 20, 20);
    
    // Add content with formatting
    let yPosition = 40;
    report.sections.forEach(section => {
      pdf.setFontSize(14);
      pdf.text(section.title, 20, yPosition);
      yPosition += 10;
      
      pdf.setFontSize(10);
      const lines = pdf.splitTextToSize(section.content, 170);
      pdf.text(lines, 20, yPosition);
      yPosition += lines.length * 5 + 10;
    });
    
    return pdf;
  }
}
```

## 8. Excel Export Service

### Excel Generation
```javascript
// Using SheetJS (xlsx)
import * as XLSX from 'xlsx';

class ExcelExportService {
  exportTableData(data: any[], columns: Column[], filename: string) {
    // Create workbook
    const wb = XLSX.utils.book_new();
    
    // Transform data
    const wsData = data.map(row => {
      const rowData = {};
      columns.forEach(col => {
        rowData[col.header] = this.getCellValue(row, col);
      });
      return rowData;
    });
    
    // Create worksheet
    const ws = XLSX.utils.json_to_sheet(wsData);
    
    // Apply styling
    const range = XLSX.utils.decode_range(ws['!ref']);
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const address = XLSX.utils.encode_col(C) + "1";
      if (!ws[address]) continue;
      ws[address].s = {
        font: { bold: true },
        fill: { fgColor: { rgb: "0B1F3A" } },
        alignment: { horizontal: "center" }
      };
    }
    
    // Add to workbook
    XLSX.utils.book_append_sheet(wb, ws, "Claims Data");
    
    // Generate file
    XLSX.writeFile(wb, `${filename}.xlsx`);
  }
  
  private getCellValue(row: any, column: Column) {
    const value = column.accessor(row);
    
    // Format based on type
    if (column.type === 'currency') {
      return `$${value.toFixed(2)}`;
    } else if (column.type === 'date') {
      return new Date(value).toLocaleDateString();
    }
    
    return value;
  }
}
```

## 9. Animation & Demo Mode

### Cursor Animation System
```javascript
class DemoModeService {
  private steps: DemoStep[] = [];
  private currentStep = 0;
  
  async playDemo(journey: string) {
    this.steps = this.getDemoSteps(journey);
    
    for (const step of this.steps) {
      await this.executeStep(step);
      await this.wait(step.duration || 1000);
    }
  }
  
  private async executeStep(step: DemoStep) {
    // Show tooltip
    this.showTooltip(step.tooltip, step.position);
    
    // Animate cursor
    await this.animateCursor(step.target);
    
    // Simulate click if needed
    if (step.action === 'click') {
      this.simulateClick(step.target);
    }
    
    // Type text if needed
    if (step.action === 'type' && step.text) {
      await this.simulateTyping(step.target, step.text);
    }
  }
  
  private animateCursor(target: string) {
    const element = document.querySelector(target);
    const rect = element.getBoundingClientRect();
    
    const cursor = document.getElementById('demo-cursor');
    cursor.style.transition = 'all 1s ease-in-out';
    cursor.style.left = `${rect.left + rect.width / 2}px`;
    cursor.style.top = `${rect.top + rect.height / 2}px`;
  }
}
```

## 10. Performance Optimizations

### Memoization Strategy
```javascript
// Component memoization
const HeatmapCell = React.memo(({ data, onClick }) => {
  return (
    <div 
      className="heatmap-cell"
      style={{ backgroundColor: getColor(data.value) }}
      onClick={() => onClick(data)}
    >
      {data.value}%
    </div>
  );
}, (prevProps, nextProps) => {
  return prevProps.data.value === nextProps.data.value;
});

// Selector memoization
const selectFilteredClaims = createSelector(
  [selectClaims, selectFilters],
  (claims, filters) => {
    return claims.filter(claim => 
      applyFilters(claim, filters)
    );
  }
);
```

### Lazy Loading
```javascript
// Route-based code splitting
const ExecutiveDashboard = lazy(() => import('./pages/ExecutiveDashboard'));
const RCMDashboard = lazy(() => import('./pages/RCMDashboard'));
const AppealsDashboard = lazy(() => import('./pages/AppealsDashboard'));

// Component lazy loading
<Suspense fallback={<DashboardSkeleton />}>
  <Routes>
    <Route path="/dashboard/executive" element={<ExecutiveDashboard />} />
    <Route path="/dashboard/rcm" element={<RCMDashboard />} />
    <Route path="/dashboard/appeals" element={<AppealsDashboard />} />
  </Routes>
</Suspense>