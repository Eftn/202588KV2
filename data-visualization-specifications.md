# Data Visualization Library Specifications

## Library Comparison & Selection

### 1. Chart.js vs D3.js vs Recharts
| Feature | Chart.js | D3.js | Recharts |
|---------|----------|--------|----------|
| Learning Curve | Easy | Steep | Moderate |
| Customization | Limited | Unlimited | Good |
| Bundle Size | 60KB | 240KB | 98KB |
| React Integration | Wrapper needed | Manual | Native |
| Animation | Built-in | Custom | Built-in |
| Performance | Good | Excellent | Good |

**Recommendation**: Use **Recharts** for standard charts, **D3.js** for complex visualizations (heatmap)

## Chart Components Specifications

### 1. Revenue Recovery Trend Chart
```typescript
interface RevenueChartProps {
  data: RevenueDataPoint[];
  timeRange: 'day' | 'week' | 'month' | 'quarter';
  showComparison?: boolean;
}

interface RevenueDataPoint {
  date: string;
  recovered: number;
  potential: number;
  denied: number;
  inProgress: number;
}
```

**Implementation with Recharts**:
```javascript
import { LineChart, Line, Area, ComposedChart, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const RevenueRecoveryChart = ({ data, timeRange }) => {
  const formatCurrency = (value) => `$${(value / 1000000).toFixed(1)}M`;
  
  return (
    <ComposedChart width={600} height={300} data={data}>
      <defs>
        <linearGradient id="recoveredGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#27AE60" stopOpacity={0.8}/>
          <stop offset="95%" stopColor="#27AE60" stopOpacity={0.1}/>
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" />
      <XAxis 
        dataKey="date" 
        tick={{ fontSize: 12, fill: '#4F4F4F' }}
        tickFormatter={(date) => formatDate(date, timeRange)}
      />
      <YAxis 
        tick={{ fontSize: 12, fill: '#4F4F4F' }}
        tickFormatter={formatCurrency}
      />
      <Tooltip 
        formatter={formatCurrency}
        contentStyle={{ 
          backgroundColor: '#F8F9FB',
          border: '1px solid #E0E0E0',
          borderRadius: '4px'
        }}
      />
      <Legend />
      <Area 
        type="monotone" 
        dataKey="recovered" 
        stroke="#27AE60" 
        fillOpacity={1} 
        fill="url(#recoveredGradient)" 
      />
      <Line 
        type="monotone" 
        dataKey="potential" 
        stroke="#F2C94C" 
        strokeWidth={2}
        strokeDasharray="5 5"
      />
    </ComposedChart>
  );
};
```

### 2. Denial Rate by Payer Donut Chart
```typescript
interface DenialDonutProps {
  data: PayerDenialData[];
  centerValue?: string;
  showLegend?: boolean;
}

interface PayerDenialData {
  payer: string;
  denialRate: number;
  claimCount: number;
  color?: string;
}
```

**Implementation**:
```javascript
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';

const DenialRateDonut = ({ data, centerValue }) => {
  const COLORS = {
    'BCBS': '#2F80ED',
    'Aetna': '#0099A8',
    'UHC': '#F2C94C',
    'Medicare': '#BDB4F8',
    'Other': '#4F4F4F'
  };
  
  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
    const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);
    
    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize="12"
        fontWeight="600"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };
  
  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={renderCustomLabel}
          outerRadius={80}
          innerRadius={50}
          fill="#8884d8"
          dataKey="denialRate"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[entry.payer] || COLORS.Other} />
          ))}
        </Pie>
        {centerValue && (
          <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle">
            <tspan fontSize="24" fontWeight="600" fill="#1C1C1E">{centerValue}</tspan>
            <tspan x="50%" dy="20" fontSize="12" fill="#4F4F4F">Total Denial Rate</tspan>
          </text>
        )}
        <Legend 
          verticalAlign="bottom" 
          height={36}
          formatter={(value, entry) => `${value}: ${entry.payload.denialRate}%`}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};
```

### 3. Agent Performance Radar Chart
```typescript
interface AgentRadarProps {
  data: AgentMetrics[];
  agents: string[];
}

interface AgentMetrics {
  metric: string;
  [agentName: string]: number | string;
}
```

**Implementation**:
```javascript
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend } from 'recharts';

const AgentPerformanceRadar = ({ data, agents }) => {
  const AGENT_COLORS = ['#2F80ED', '#0099A8', '#F2C94C', '#BDB4F8'];
  
  return (
    <ResponsiveContainer width="100%" height={400}>
      <RadarChart data={data}>
        <PolarGrid 
          gridType="polygon"
          radialLines={true}
          stroke="#E0E0E0"
        />
        <PolarAngleAxis 
          dataKey="metric"
          tick={{ fontSize: 12, fill: '#4F4F4F' }}
        />
        <PolarRadiusAxis 
          angle={90}
          domain={[0, 100]}
          tick={{ fontSize: 10, fill: '#4F4F4F' }}
        />
        {agents.map((agent, index) => (
          <Radar
            key={agent}
            name={agent}
            dataKey={agent}
            stroke={AGENT_COLORS[index % AGENT_COLORS.length]}
            fill={AGENT_COLORS[index % AGENT_COLORS.length]}
            fillOpacity={0.3}
            strokeWidth={2}
          />
        ))}
        <Legend />
      </RadarChart>
    </ResponsiveContainer>
  );
};
```

### 4. Claim Volume Heatmap Calendar
```typescript
interface CalendarHeatmapProps {
  data: DailyClaimData[];
  year: number;
  colorScale?: string[];
}

interface DailyClaimData {
  date: string;
  count: number;
  denialRate: number;
}
```

**D3.js Implementation**:
```javascript
import * as d3 from 'd3';
import { useEffect, useRef } from 'react';

const ClaimVolumeCalendar = ({ data, year }) => {
  const svgRef = useRef(null);
  
  useEffect(() => {
    const svg = d3.select(svgRef.current);
    const width = 900;
    const height = 150;
    const cellSize = 15;
    
    // Clear previous render
    svg.selectAll("*").remove();
    
    // Set dimensions
    svg.attr("width", width).attr("height", height);
    
    // Create color scale
    const colorScale = d3.scaleSequential()
      .domain([0, d3.max(data, d => d.count)])
      .interpolator(d3.interpolateRgb("#F8F9FB", "#EB5757"));
    
    // Create calendar layout
    const yearGroup = svg.append("g")
      .attr("transform", `translate(40, 20)`);
    
    // Add month labels
    const monthLabels = d3.timeMonths(new Date(year, 0, 1), new Date(year + 1, 0, 1));
    yearGroup.selectAll(".month")
      .data(monthLabels)
      .enter().append("text")
      .attr("class", "month")
      .attr("x", d => d3.timeWeek.count(d3.timeYear(d), d) * cellSize)
      .attr("y", -5)
      .text(d => d3.timeFormat("%b")(d))
      .style("font-size", "12px")
      .style("fill", "#4F4F4F");
    
    // Add day labels
    const dayLabels = ["S", "M", "T", "W", "T", "F", "S"];
    yearGroup.selectAll(".day-label")
      .data(dayLabels)
      .enter().append("text")
      .attr("class", "day-label")
      .attr("x", -10)
      .attr("y", (d, i) => i * cellSize + 12)
      .text(d => d)
      .style("font-size", "10px")
      .style("fill", "#4F4F4F")
      .style("text-anchor", "end");
    
    // Create day cells
    const days = yearGroup.selectAll(".day")
      .data(data)
      .enter().append("rect")
      .attr("class", "day")
      .attr("width", cellSize - 2)
      .attr("height", cellSize - 2)
      .attr("x", d => {
        const date = new Date(d.date);
        return d3.timeWeek.count(d3.timeYear(date), date) * cellSize;
      })
      .attr("y", d => {
        const date = new Date(d.date);
        return date.getDay() * cellSize;
      })
      .attr("fill", d => colorScale(d.count))
      .attr("stroke", "#E0E0E0")
      .attr("stroke-width", 1)
      .attr("rx", 2);
    
    // Add tooltip
    const tooltip = d3.select("body").append("div")
      .attr("class", "calendar-tooltip")
      .style("opacity", 0)
      .style("position", "absolute")
      .style("background", "#1C1C1E")
      .style("color", "white")
      .style("padding", "8px")
      .style("border-radius", "4px")
      .style("font-size", "12px");
    
    days.on("mouseover", (event, d) => {
      tooltip.transition().duration(200).style("opacity", .9);
      tooltip.html(`
        <div>Date: ${d.date}</div>
        <div>Claims: ${d.count}</div>
        <div>Denial Rate: ${d.denialRate}%</div>
      `)
      .style("left", (event.pageX + 10) + "px")
      .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", () => {
      tooltip.transition().duration(500).style("opacity", 0);
    });
    
    return () => {
      d3.select("body").selectAll(".calendar-tooltip").remove();
    };
  }, [data, year]);
  
  return <svg ref={svgRef}></svg>;
};
```

### 5. Real-time Metrics Sparkline
```typescript
interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  showDots?: boolean;
}
```

**Implementation**:
```javascript
import { Sparklines, SparklinesLine, SparklinesSpots, SparklinesReferenceLine } from 'react-sparklines';

const MetricSparkline = ({ data, width = 100, height = 30, color = '#2F80ED', showDots = false }) => {
  const trend = data[data.length - 1] > data[0] ? 'up' : 'down';
  const trendColor = trend === 'up' ? '#27AE60' : '#EB5757';
  
  return (
    <div style={{ position: 'relative' }}>
      <Sparklines data={data} width={width} height={height} margin={5}>
        <SparklinesLine 
          color={color} 
          style={{ strokeWidth: 2 }}
        />
        {showDots && <SparklinesSpots style={{ fill: color }} />}
        <SparklinesReferenceLine 
          type="mean" 
          style={{ stroke: '#4F4F4F', strokeOpacity: 0.5, strokeDasharray: '2, 2' }}
        />
      </Sparklines>
      <div style={{
        position: 'absolute',
        top: 0,
        right: 0,
        fontSize: '10px',
        color: trendColor
      }}>
        {trend === 'up' ? '↑' : '↓'}
      </div>
    </div>
  );
};
```

### 6. Denial Reasons Treemap
```typescript
interface TreemapProps {
  data: DenialReasonData;
  onCellClick?: (reason: string) => void;
}

interface DenialReasonData {
  name: string;
  children: {
    name: string;
    value: number;
    percentage: number;
  }[];
}
```

**D3.js Treemap Implementation**:
```javascript
const DenialReasonsTreemap = ({ data, onCellClick }) => {
  const svgRef = useRef(null);
  
  useEffect(() => {
    const width = 600;
    const height = 400;
    
    const svg = d3.select(svgRef.current)
      .attr("width", width)
      .attr("height", height);
    
    svg.selectAll("*").remove();
    
    // Create treemap layout
    const root = d3.hierarchy(data)
      .sum(d => d.value)
      .sort((a, b) => b.value - a.value);
    
    d3.treemap()
      .size([width, height])
      .padding(2)
      .round(true)(root);
    
    // Color scale
    const colorScale = d3.scaleOrdinal()
      .domain(data.children.map(d => d.name))
      .range(['#EB5757', '#F2994A', '#F2C94C', '#0099A8', '#2F80ED', '#BDB4F8']);
    
    // Create cells
    const cell = svg.selectAll("g")
      .data(root.leaves())
      .enter().append("g")
      .attr("transform", d => `translate(${d.x0},${d.y0})`);
    
    // Add rectangles
    cell.append("rect")
      .attr("width", d => d.x1 - d.x0)
      .attr("height", d => d.y1 - d.y0)
      .attr("fill", d => colorScale(d.data.name))
      .attr("stroke", "white")
      .attr("stroke-width", 2)
      .style("cursor", "pointer")
      .on("click", (event, d) => {
        if (onCellClick) onCellClick(d.data.name);
      });
    
    // Add text labels
    cell.append("text")
      .attr("x", 4)
      .attr("y", 20)
      .text(d => d.data.name)
      .style("font-size", "12px")
      .style("fill", "white")
      .style("font-weight", "600");
    
    cell.append("text")
      .attr("x", 4)
      .attr("y", 35)
      .text(d => `${d.data.percentage}%`)
      .style("font-size", "10px")
      .style("fill", "white");
    
  }, [data]);
  
  return <svg ref={svgRef}></svg>;
};
```

### 7. Appeal Success Rate Gauge
```typescript
interface GaugeChartProps {
  value: number;
  target?: number;
  title: string;
  color?: string;
}
```

**Implementation with react-gauge-chart**:
```javascript
import GaugeChart from 'react-gauge-chart';

const AppealSuccessGauge = ({ value, target = 75, title }) => {
  const percentage = value / 100;
  
  return (
    <div style={{ textAlign: 'center' }}>
      <h4 style={{ color: '#1C1C1E', marginBottom: '10px' }}>{title}</h4>
      <GaugeChart 
        id={`gauge-${title}`}
        nrOfLevels={3}
        colors={['#EB5757', '#F2C94C', '#27AE60']}
        arcWidth={0.3}
        percent={percentage}
        textColor="#1C1C1E"
        needleColor="#4F4F4F"
        needleBaseColor="#4F4F4F"
        formatTextValue={value => `${value}%`}
      />
      {target && (
        <div style={{ fontSize: '12px', color: '#4F4F4F', marginTop: '5px' }}>
          Target: {target}%
        </div>
      )}
    </div>
  );
};
```

### 8. Compliance Timeline Chart
```typescript
interface TimelineData {
  date: Date;
  event: string;
  type: 'action' | 'flag' | 'review' | 'approval';
  user: string;
  details?: string;
}
```

**Implementation**:
```javascript
const ComplianceTimeline = ({ data }) => {
  const typeColors = {
    action: '#2F80ED',
    flag: '#EB5757',
    review: '#F2C94C',
    approval: '#27AE60'
  };
  
  return (
    <div style={{ position: 'relative', padding: '20px' }}>
      <div style={{
        position: 'absolute',
        left: '40px',
        top: '0',
        bottom: '0',
        width: '2px',
        backgroundColor: '#E0E0E0'
      }} />
      
      {data.map((item, index) => (
        <div key={index} style={{
          display: 'flex',
          marginBottom: '30px',
          position: 'relative'
        }}>
          <div style={{
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            backgroundColor: typeColors[item.type],
            position: 'absolute',
            left: '30px',
            top: '5px',
            zIndex: 1
          }} />
          
          <div style={{ marginLeft: '70px', flex: 1 }}>
            <div style={{ 
              fontSize: '12px', 
              color: '#4F4F4F',
              marginBottom: '4px'
            }}>
              {new Date(item.date).toLocaleString()}
            </div>
            <div style={{ 
              fontSize: '14px', 
              fontWeight: '600',
              color: '#1C1C1E',
              marginBottom: '4px'
            }}>
              {item.event}
            </div>
            <div style={{ 
              fontSize: '12px', 
              color: '#4F4F4F'
            }}>
              by {item.user}
            </div>
            {item.details && (
              <div style={{
                marginTop: '8px',
                padding: '8px',
                backgroundColor: '#F8F9FB',
                borderRadius: '4px',
                fontSize: '12px'
              }}>
                {item.details}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
```

## Performance Considerations

### 1. Data Aggregation
```javascript
// Use memoization for expensive calculations
const aggregatedData = useMemo(() => {
  return data.reduce((acc, item) => {
    // Complex aggregation logic
    return acc;
  }, {});
}, [data]);
```

### 2. Virtualization for Large Datasets
```javascript
// For charts with many data points
const sampledData = useMemo(() => {
  if (data.length > 1000) {
    // Implement data sampling algorithm
    const sampleRate = Math.ceil(data.length / 500);
    return data.filter((_, index) => index % sampleRate === 0);
  }
  return data;
}, [data]);
```

### 3. Progressive Loading
```javascript
// Load chart data progressively
const [visibleData, setVisibleData] = useState([]);

useEffect(() => {
  const loadData = async () => {
    const chunks = chunkArray(data, 100);
    for (const chunk of chunks) {
      setVisibleData(prev => [...prev, ...chunk]);
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  };
  loadData();
}, [data]);
```

## Responsive Design

### Chart Container Component
```javascript
const ResponsiveChartContainer = ({ children, aspectRatio = 16/9 }) => {
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const containerRef = useRef(null);
  
  useEffect(() => {
    const resizeObserver = new ResizeObserver(entries => {
      for (let entry of entries) {
        const { width } = entry.contentRect;
        setDimensions({
          width,
          height: width / aspectRatio
        });
      }
    });
    
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    
    return () => resizeObserver.disconnect();
  }, [aspectRatio]);
  
  return (
    <div ref={containerRef} style={{ width: '100%' }}>
      {React.cloneElement(children, dimensions)}
    </div>
  );
};
```

## Animation Specifications

### 1. Entry Animations
```javascript
const chartVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut"
    }
  }
};
```

### 2. Data Update Animations
```javascript
// Smooth transitions for data updates
const animationConfig = {
  duration: 750,
  easing: 'ease-in-out',
  onStart: () => setIsAnimating(true),
  onComplete: () => setIsAnimating(false)
};
```

### 3. Interactive Hover Effects
```javascript
const hoverAnimation = {
  scale: 1.05,
  transition: { duration: 0.2 }
};