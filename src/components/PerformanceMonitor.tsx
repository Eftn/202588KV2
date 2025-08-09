import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  FiCpu,
  FiHardDrive,
  FiActivity,
  FiZap,
  FiAlertTriangle,
  FiTrendingUp,
  FiTrendingDown,
  FiRefreshCw,
  FiSettings,
  FiMaximize2
} from 'react-icons/fi';
import { usePerformanceStore } from '../state/performanceStore';
import { useAnalyticsStore } from '../state/analyticsStore';
import { format } from 'date-fns';

// Types
interface MetricThreshold {
  warning: number;
  critical: number;
}

interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  status: 'normal' | 'warning' | 'critical';
  trend: 'up' | 'down' | 'stable';
  change: number;
}

// Styled Components
const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f8f9fa;
  overflow: hidden;
`;

const Header = styled.div`
  padding: 20px;
  background: white;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1a;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const StatusBadge = styled.span<{ status: string }>`
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  
  ${props => {
    switch (props.status) {
      case 'normal':
        return `
          background: #d4edda;
          color: #155724;
        `;
      case 'warning':
        return `
          background: #fff3cd;
          color: #856404;
        `;
      case 'critical':
        return `
          background: #f8d7da;
          color: #721c24;
        `;
      default:
        return `
          background: #e2e3e5;
          color: #383d41;
        `;
    }
  }}
`;

const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const ControlButton = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: 1px solid #e0e0e0;
  background: white;
  color: #666;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: #f0f0f0;
    border-color: #ccc;
  }
`;

const Content = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;

const MetricCard = styled(motion.div)<{ status: string }>`
  background: white;
  border-radius: 8px;
  padding: 16px;
  border: 2px solid ${props => 
    props.status === 'critical' ? '#dc3545' :
    props.status === 'warning' ? '#ffc107' : '#e0e0e0'
  };
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
`;

const MetricHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
`;

const MetricName = styled.h3`
  margin: 0;
  font-size: 12px;
  font-weight: 500;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const MetricIcon = styled.div<{ status: string }>`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${props => 
    props.status === 'critical' ? '#f8d7da' :
    props.status === 'warning' ? '#fff3cd' : '#d1ecf1'
  };
  color: ${props => 
    props.status === 'critical' ? '#721c24' :
    props.status === 'warning' ? '#856404' : '#0c5460'
  };
`;

const MetricValue = styled.div`
  font-size: 24px;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 4px;
`;

const MetricTrend = styled.div<{ trend: string }>`
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: ${props => props.trend === 'up' ? '#dc3545' : '#28a745'};
  
  svg {
    font-size: 14px;
  }
`;

const ChartsSection = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
`;

const ChartCard = styled.div`
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border: 1px solid #e0e0e0;
`;

const ChartHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const ChartTitle = styled.h3`
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
`;

const ChartContainer = styled.div`
  height: 300px;
  width: 100%;
`;

const ViolationsSection = styled.div`
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border: 1px solid #e0e0e0;
`;

const ViolationsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 16px;
`;

const ViolationItem = styled.div<{ level: string }>`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 6px;
  background: ${props => 
    props.level === 'critical' ? '#f8d7da' : '#fff3cd'
  };
  border: 1px solid ${props => 
    props.level === 'critical' ? '#f5c6cb' : '#ffeeba'
  };
`;

const ViolationIcon = styled.div`
  font-size: 20px;
  color: ${props => props.color || '#856404'};
`;

const ViolationContent = styled.div`
  flex: 1;
`;

const ViolationMetric = styled.h4`
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
`;

const ViolationDetails = styled.p`
  margin: 0;
  font-size: 13px;
  color: #666;
`;

const ViolationTime = styled.span`
  font-size: 12px;
  color: #999;
`;

// Component
export const PerformanceMonitor: React.FC = () => {
  const [refreshInterval, setRefreshInterval] = useState(5000);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);
  
  const {
    metrics,
    resourceUsage,
    violations,
    isMonitoring,
    startMonitoring,
    stopMonitoring,
    getAverageMetric,
    recordMetric
  } = usePerformanceStore();
  
  const recordAnalyticsMetric = useAnalyticsStore(state => state.recordMetric);
  
  // Start monitoring on mount
  useEffect(() => {
    if (!isMonitoring) {
      startMonitoring();
    }
    
    return () => {
      // Don't stop monitoring on unmount - let it continue
    };
  }, []);
  
  // Auto-refresh
  useEffect(() => {
    const interval = setInterval(() => {
      // Record some performance metrics
      recordMetric({
        name: 'component_render_time',
        value: Math.random() * 50 + 10,
        unit: 'ms'
      });
      
      recordMetric({
        name: 'api_response_time',
        value: Math.random() * 200 + 100,
        unit: 'ms'
      });
    }, refreshInterval);
    
    return () => clearInterval(interval);
  }, [refreshInterval, recordMetric]);
  
  // Get current metrics
  const currentMetrics: PerformanceMetric[] = [
    {
      name: 'CPU Usage',
      value: resourceUsage[resourceUsage.length - 1]?.cpu || 0,
      unit: '%',
      status: resourceUsage[resourceUsage.length - 1]?.cpu > 90 ? 'critical' :
              resourceUsage[resourceUsage.length - 1]?.cpu > 70 ? 'warning' : 'normal',
      trend: resourceUsage.length > 1 && 
             resourceUsage[resourceUsage.length - 1]?.cpu > resourceUsage[resourceUsage.length - 2]?.cpu ? 'up' : 'down',
      change: resourceUsage.length > 1 ? 
              resourceUsage[resourceUsage.length - 1]?.cpu - resourceUsage[resourceUsage.length - 2]?.cpu : 0
    },
    {
      name: 'Memory Usage',
      value: resourceUsage[resourceUsage.length - 1]?.memory.percent || 0,
      unit: '%',
      status: resourceUsage[resourceUsage.length - 1]?.memory.percent > 90 ? 'critical' :
              resourceUsage[resourceUsage.length - 1]?.memory.percent > 80 ? 'warning' : 'normal',
      trend: 'stable',
      change: 0
    },
    {
      name: 'Network Latency',
      value: resourceUsage[resourceUsage.length - 1]?.network.latency || 0,
      unit: 'ms',
      status: resourceUsage[resourceUsage.length - 1]?.network.latency > 100 ? 'warning' : 'normal',
      trend: 'down',
      change: -5
    },
    {
      name: 'API Response Time',
      value: getAverageMetric('api_response_time', 5) || 150,
      unit: 'ms',
      status: getAverageMetric('api_response_time', 5) > 500 ? 'warning' : 'normal',
      trend: 'stable',
      change: 0
    },
    {
      name: 'Render Time',
      value: getAverageMetric('component_render_time', 5) || 25,
      unit: 'ms',
      status: getAverageMetric('component_render_time', 5) > 100 ? 'warning' : 'normal',
      trend: 'down',
      change: -10
    },
    {
      name: 'Error Rate',
      value: violations.filter(v => v.timestamp > new Date(Date.now() - 300000)).length,
      unit: 'errors/5m',
      status: violations.filter(v => v.timestamp > new Date(Date.now() - 300000)).length > 10 ? 'critical' :
              violations.filter(v => v.timestamp > new Date(Date.now() - 300000)).length > 5 ? 'warning' : 'normal',
      trend: 'up',
      change: 2
    }
  ];
  
  // Get overall system status
  const systemStatus = currentMetrics.some(m => m.status === 'critical') ? 'critical' :
                      currentMetrics.some(m => m.status === 'warning') ? 'warning' : 'normal';
  
  // Prepare chart data
  const cpuChartData = resourceUsage.slice(-30).map((usage, index) => ({
    time: format(usage.timestamp, 'HH:mm:ss'),
    cpu: usage.cpu,
    memory: usage.memory.percent,
    index
  }));
  
  const latencyChartData = resourceUsage.slice(-30).map((usage, index) => ({
    time: format(usage.timestamp, 'HH:mm:ss'),
    latency: usage.network.latency,
    index
  }));
  
  const performanceDistribution = [
    { name: 'Normal', value: currentMetrics.filter(m => m.status === 'normal').length, color: '#28a745' },
    { name: 'Warning', value: currentMetrics.filter(m => m.status === 'warning').length, color: '#ffc107' },
    { name: 'Critical', value: currentMetrics.filter(m => m.status === 'critical').length, color: '#dc3545' }
  ];
  
  // Get metric icon
  const getMetricIcon = (name: string, status: string) => {
    switch (name) {
      case 'CPU Usage':
        return <FiCpu />;
      case 'Memory Usage':
        return <FiHardDrive />;
      case 'Network Latency':
        return <FiActivity />;
      default:
        return <FiZap />;
    }
  };
  
  return (
    <Container>
      <Header>
        <Title>
          <FiActivity />
          Performance Monitor
          <StatusBadge status={systemStatus}>
            System {systemStatus}
          </StatusBadge>
        </Title>
        
        <Controls>
          <select
            value={refreshInterval}
            onChange={(e) => setRefreshInterval(Number(e.target.value))}
            style={{
              padding: '8px 12px',
              border: '1px solid #e0e0e0',
              borderRadius: 4,
              background: 'white',
              fontSize: 14
            }}
          >
            <option value={1000}>1 second</option>
            <option value={5000}>5 seconds</option>
            <option value={10000}>10 seconds</option>
            <option value={30000}>30 seconds</option>
          </select>
          
          <ControlButton onClick={() => setShowSettings(!showSettings)}>
            <FiSettings />
            Settings
          </ControlButton>
          
          <ControlButton onClick={() => window.location.reload()}>
            <FiRefreshCw />
            Refresh
          </ControlButton>
        </Controls>
      </Header>
      
      <Content>
        <MetricsGrid>
          <AnimatePresence>
            {currentMetrics.map((metric) => (
              <MetricCard
                key={metric.name}
                status={metric.status}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedMetric(metric.name)}
              >
                <MetricHeader>
                  <MetricName>{metric.name}</MetricName>
                  <MetricIcon status={metric.status}>
                    {getMetricIcon(metric.name, metric.status)}
                  </MetricIcon>
                </MetricHeader>
                
                <MetricValue>
                  {metric.value.toFixed(metric.unit === '%' ? 1 : 0)}{metric.unit}
                </MetricValue>
                
                <MetricTrend trend={metric.trend}>
                  {metric.trend === 'up' ? <FiTrendingUp /> : <FiTrendingDown />}
                  {Math.abs(metric.change).toFixed(1)} {metric.trend === 'up' ? 'increase' : 'decrease'}
                </MetricTrend>
              </MetricCard>
            ))}
          </AnimatePresence>
        </MetricsGrid>
        
        <ChartsSection>
          <ChartCard>
            <ChartHeader>
              <ChartTitle>CPU & Memory Usage</ChartTitle>
              <FiMaximize2 style={{ cursor: 'pointer', color: '#666' }} />
            </ChartHeader>
            
            <ChartContainer>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={cpuChartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="time" stroke="#999" fontSize={12} />
                  <YAxis stroke="#999" fontSize={12} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ 
                      background: 'white', 
                      border: '1px solid #e0e0e0',
                      borderRadius: 4 
                    }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="cpu" 
                    stroke="#0088FE" 
                    strokeWidth={2}
                    dot={false}
                    name="CPU %"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="memory" 
                    stroke="#00C49F" 
                    strokeWidth={2}
                    dot={false}
                    name="Memory %"
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </ChartCard>
          
          <ChartCard>
            <ChartHeader>
              <ChartTitle>Network Latency</ChartTitle>
              <FiMaximize2 style={{ cursor: 'pointer', color: '#666' }} />
            </ChartHeader>
            
            <ChartContainer>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={latencyChartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="time" stroke="#999" fontSize={12} />
                  <YAxis stroke="#999" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ 
                      background: 'white', 
                      border: '1px solid #e0e0e0',
                      borderRadius: 4 
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="latency"
                    stroke="#FFBB28"
                    fill="#FFBB28"
                    fillOpacity={0.3}
                    strokeWidth={2}
                    name="Latency (ms)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          </ChartCard>
          
          <ChartCard>
            <ChartHeader>
              <ChartTitle>Performance Distribution</ChartTitle>
            </ChartHeader>
            
            <ChartContainer>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={performanceDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${entry.name}: ${entry.value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {performanceDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </ChartCard>
        </ChartsSection>
        
        {violations.length > 0 && (
          <ViolationsSection>
            <ChartTitle>Recent Threshold Violations</ChartTitle>
            
            <ViolationsList>
              {violations.slice(-5).reverse().map((violation, index) => (
                <ViolationItem key={index} level={violation.level}>
                  <ViolationIcon color={violation.level === 'critical' ? '#721c24' : '#856404'}>
                    <FiAlertTriangle />
                  </ViolationIcon>
                  
                  <ViolationContent>
                    <ViolationMetric>{violation.metric}</ViolationMetric>
                    <ViolationDetails>
                      Value: {violation.value} exceeded {violation.level} threshold of {violation.threshold}
                    </ViolationDetails>
                  </ViolationContent>
                  
                  <ViolationTime>
                    {format(violation.timestamp, 'HH:mm:ss')}
                  </ViolationTime>
                </ViolationItem>
              ))}
            </ViolationsList>
          </ViolationsSection>
        )}
      </Content>
    </Container>
  );
};

export default PerformanceMonitor;