import React, { useState, useEffect, useMemo } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar
} from 'recharts';
import { 
  FiTrendingUp, 
  FiTrendingDown, 
  FiActivity,
  FiAlertCircle,
  FiRefreshCw,
  FiMaximize2,
  FiMinimize2
} from 'react-icons/fi';
import { useAnalyticsStore, selectMetricHistory } from '../state/analyticsStore';
import { useRealtimeStore } from '../state/realtimeStore';
import { usePerformanceStore } from '../state/performanceStore';
import { format } from 'date-fns';

// Types
interface MetricCardData {
  id: string;
  title: string;
  value: number | string;
  change?: number;
  trend?: 'up' | 'down' | 'neutral';
  unit?: string;
  color?: string;
  icon?: React.ReactNode;
}

interface ChartConfig {
  type: 'line' | 'area' | 'bar' | 'pie' | 'radial';
  dataKey: string;
  title: string;
  color?: string;
  unit?: string;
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

const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const RefreshButton = styled(motion.button)`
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
  
  svg {
    transition: transform 0.3s;
  }
  
  &:active svg {
    transform: rotate(180deg);
  }
`;

const Content = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;

const MetricCard = styled(motion.div)`
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border: 1px solid #e0e0e0;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
  }
`;

const MetricHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
`;

const MetricTitle = styled.h3`
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const MetricIcon = styled.div<{ color?: string }>`
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${props => props.color ? `${props.color}20` : '#f0f0f0'};
  color: ${props => props.color || '#666'};
`;

const MetricValue = styled.div`
  font-size: 28px;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 8px;
`;

const MetricChange = styled.div<{ positive?: boolean }>`
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  color: ${props => props.positive ? '#28a745' : '#dc3545'};
  
  svg {
    font-size: 16px;
  }
`;

const ChartsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 20px;
`;

const ChartCard = styled(motion.div)<{ expanded?: boolean }>`
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border: 1px solid #e0e0e0;
  
  ${props => props.expanded && `
    position: fixed;
    top: 20px;
    left: 20px;
    right: 20px;
    bottom: 20px;
    z-index: 1000;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  `}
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

const ChartControls = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ExpandButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid #e0e0e0;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: #f0f0f0;
  }
`;

const ChartContainer = styled.div`
  height: 300px;
  width: 100%;
`;

const NoDataMessage = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #999;
  font-size: 14px;
`;

// Chart colors
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

// Component
export const LiveMetricsDashboard: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [expandedChart, setExpandedChart] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<'5m' | '15m' | '30m' | '1h'>('15m');
  
  // Get data from stores
  const liveMetrics = useRealtimeStore(state => state.liveMetrics);
  const recordMetric = useAnalyticsStore(state => state.recordMetric);
  const getMetricHistory = useAnalyticsStore(state => state.getMetricHistory);
  const calculateTrend = useAnalyticsStore(state => state.calculateTrend);
  const resourceUsage = usePerformanceStore(state => state.getResourceTrend(30));
  
  // Metric cards data
  const metricCards: MetricCardData[] = useMemo(() => [
    {
      id: 'total_claims',
      title: 'Total Claims',
      value: liveMetrics.claimsPerMinute * 60 * 24, // Daily estimate
      change: 12.5,
      trend: 'up',
      unit: 'claims',
      color: '#0088FE',
      icon: <FiActivity />
    },
    {
      id: 'approval_rate',
      title: 'Approval Rate',
      value: `${liveMetrics.approvalRate.toFixed(1)}%`,
      change: liveMetrics.approvalRate > 70 ? 2.3 : -1.5,
      trend: liveMetrics.approvalRate > 70 ? 'up' : 'down',
      color: '#00C49F',
      icon: <FiTrendingUp />
    },
    {
      id: 'avg_processing',
      title: 'Avg Processing Time',
      value: `${liveMetrics.avgProcessingTime.toFixed(1)}h`,
      change: -0.5,
      trend: 'up',
      unit: 'hours',
      color: '#FFBB28',
      icon: <FiActivity />
    },
    {
      id: 'queue_length',
      title: 'Queue Length',
      value: liveMetrics.queueLength,
      change: liveMetrics.queueLength > 100 ? 15 : -5,
      trend: liveMetrics.queueLength > 100 ? 'down' : 'up',
      unit: 'items',
      color: '#FF8042',
      icon: <FiAlertCircle />
    },
    {
      id: 'denial_rate',
      title: 'Denial Rate',
      value: `${liveMetrics.denialRate.toFixed(1)}%`,
      change: -1.2,
      trend: 'up',
      color: '#8884D8',
      icon: <FiTrendingDown />
    },
    {
      id: 'active_agents',
      title: 'Active Agents',
      value: liveMetrics.activeAgents,
      change: 3,
      trend: 'up',
      unit: 'agents',
      color: '#82CA9D',
      icon: <FiActivity />
    }
  ], [liveMetrics]);
  
  // Get historical data for charts
  const getChartData = (metric: string, minutes: number) => {
    const history = getMetricHistory(metric, minutes / 60);
    return history.map((point, index) => ({
      time: format(point.timestamp, 'HH:mm'),
      value: point.value,
      index
    }));
  };
  
  // Chart configurations
  const charts: ChartConfig[] = [
    {
      type: 'area',
      dataKey: 'claims_created',
      title: 'Claims Volume Over Time',
      color: '#0088FE',
      unit: 'claims'
    },
    {
      type: 'line',
      dataKey: 'approval_rate',
      title: 'Approval Rate Trend',
      color: '#00C49F',
      unit: '%'
    },
    {
      type: 'bar',
      dataKey: 'queue_length',
      title: 'Queue Length Distribution',
      color: '#FFBB28',
      unit: 'items'
    },
    {
      type: 'area',
      dataKey: 'processing_time',
      title: 'Processing Time Analysis',
      color: '#FF8042',
      unit: 'hours'
    }
  ];
  
  // Refresh data
  const handleRefresh = () => {
    setRefreshing(true);
    
    // Simulate data refresh
    setTimeout(() => {
      // Record some sample metrics
      recordMetric('claims_created', Math.floor(Math.random() * 100));
      recordMetric('approval_rate', 70 + Math.random() * 20);
      recordMetric('queue_length', Math.floor(Math.random() * 200));
      recordMetric('processing_time', 2 + Math.random() * 3);
      
      setRefreshing(false);
    }, 1000);
  };
  
  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(handleRefresh, 30000);
    return () => clearInterval(interval);
  }, []);
  
  // Render chart based on type
  const renderChart = (config: ChartConfig, data: any[]) => {
    if (data.length === 0) {
      return <NoDataMessage>No data available</NoDataMessage>;
    }
    
    const commonProps = {
      data,
      margin: { top: 5, right: 30, left: 20, bottom: 5 }
    };
    
    switch (config.type) {
      case 'area':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart {...commonProps}>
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
                dataKey="value"
                stroke={config.color}
                fill={config.color}
                fillOpacity={0.2}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        );
        
      case 'line':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart {...commonProps}>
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
              <Line
                type="monotone"
                dataKey="value"
                stroke={config.color}
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        );
        
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart {...commonProps}>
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
              <Bar dataKey="value" fill={config.color} />
            </BarChart>
          </ResponsiveContainer>
        );
        
      default:
        return null;
    }
  };
  
  const timeRangeMinutes = {
    '5m': 5,
    '15m': 15,
    '30m': 30,
    '1h': 60
  };
  
  return (
    <Container>
      <Header>
        <Title>
          <FiActivity />
          Live Metrics Dashboard
        </Title>
        
        <Controls>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            style={{
              padding: '8px 12px',
              border: '1px solid #e0e0e0',
              borderRadius: 4,
              background: 'white',
              fontSize: 14
            }}
          >
            <option value="5m">Last 5 minutes</option>
            <option value="15m">Last 15 minutes</option>
            <option value="30m">Last 30 minutes</option>
            <option value="1h">Last hour</option>
          </select>
          
          <RefreshButton
            onClick={handleRefresh}
            animate={{ rotate: refreshing ? 360 : 0 }}
            transition={{ duration: 1, repeat: refreshing ? Infinity : 0 }}
          >
            <FiRefreshCw />
            Refresh
          </RefreshButton>
        </Controls>
      </Header>
      
      <Content>
        <MetricsGrid>
          <AnimatePresence>
            {metricCards.map((metric) => (
              <MetricCard
                key={metric.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <MetricHeader>
                  <MetricTitle>{metric.title}</MetricTitle>
                  <MetricIcon color={metric.color}>
                    {metric.icon}
                  </MetricIcon>
                </MetricHeader>
                
                <MetricValue>{metric.value}</MetricValue>
                
                {metric.change && (
                  <MetricChange positive={metric.trend === 'up'}>
                    {metric.trend === 'up' ? <FiTrendingUp /> : <FiTrendingDown />}
                    {Math.abs(metric.change)}% from last period
                  </MetricChange>
                )}
              </MetricCard>
            ))}
          </AnimatePresence>
        </MetricsGrid>
        
        <ChartsGrid>
          {charts.map((chart) => {
            const isExpanded = expandedChart === chart.dataKey;
            const data = getChartData(chart.dataKey, timeRangeMinutes[timeRange]);
            
            return (
              <ChartCard
                key={chart.dataKey}
                expanded={isExpanded}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                layout
              >
                <ChartHeader>
                  <ChartTitle>{chart.title}</ChartTitle>
                  <ChartControls>
                    <ExpandButton
                      onClick={() => setExpandedChart(isExpanded ? null : chart.dataKey)}
                    >
                      {isExpanded ? <FiMinimize2 /> : <FiMaximize2 />}
                    </ExpandButton>
                  </ChartControls>
                </ChartHeader>
                
                <ChartContainer style={{ height: isExpanded ? 'calc(100vh - 200px)' : 300 }}>
                  {renderChart(chart, data)}
                </ChartContainer>
              </ChartCard>
            );
          })}
        </ChartsGrid>
      </Content>
    </Container>
  );
};

export default LiveMetricsDashboard;