import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { FiCpu, FiHardDrive, FiActivity, FiZap, FiAlertTriangle, FiTrendingUp, FiTrendingDown, FiRefreshCw, FiSettings, FiMaximize2 } from 'react-icons/fi';
import { usePerformanceStore } from '../state/performanceStore';
import { useAnalyticsStore } from '../state/analyticsStore';
import { format } from 'date-fns';
// Styled Components
const Container = styled.div `
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f8f9fa;
  overflow: hidden;
`;
const Header = styled.div `
  padding: 20px;
  background: white;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;
const Title = styled.h2 `
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1a;
  display: flex;
  align-items: center;
  gap: 10px;
`;
const StatusBadge = styled.span `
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
const Controls = styled.div `
  display: flex;
  align-items: center;
  gap: 12px;
`;
const ControlButton = styled.button `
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
const Content = styled.div `
  flex: 1;
  overflow-y: auto;
  padding: 20px;
`;
const MetricsGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;
const MetricCard = styled(motion.div) `
  background: white;
  border-radius: 8px;
  padding: 16px;
  border: 2px solid ${props => props.status === 'critical' ? '#dc3545' :
    props.status === 'warning' ? '#ffc107' : '#e0e0e0'};
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
`;
const MetricHeader = styled.div `
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
`;
const MetricName = styled.h3 `
  margin: 0;
  font-size: 12px;
  font-weight: 500;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;
const MetricIcon = styled.div `
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${props => props.status === 'critical' ? '#f8d7da' :
    props.status === 'warning' ? '#fff3cd' : '#d1ecf1'};
  color: ${props => props.status === 'critical' ? '#721c24' :
    props.status === 'warning' ? '#856404' : '#0c5460'};
`;
const MetricValue = styled.div `
  font-size: 24px;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 4px;
`;
const MetricTrend = styled.div `
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: ${props => props.trend === 'up' ? '#dc3545' : '#28a745'};
  
  svg {
    font-size: 14px;
  }
`;
const ChartsSection = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
`;
const ChartCard = styled.div `
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border: 1px solid #e0e0e0;
`;
const ChartHeader = styled.div `
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;
const ChartTitle = styled.h3 `
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
`;
const ChartContainer = styled.div `
  height: 300px;
  width: 100%;
`;
const ViolationsSection = styled.div `
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border: 1px solid #e0e0e0;
`;
const ViolationsList = styled.div `
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 16px;
`;
const ViolationItem = styled.div `
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 6px;
  background: ${props => props.level === 'critical' ? '#f8d7da' : '#fff3cd'};
  border: 1px solid ${props => props.level === 'critical' ? '#f5c6cb' : '#ffeeba'};
`;
const ViolationIcon = styled.div `
  font-size: 20px;
  color: ${props => props.color || '#856404'};
`;
const ViolationContent = styled.div `
  flex: 1;
`;
const ViolationMetric = styled.h4 `
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
`;
const ViolationDetails = styled.p `
  margin: 0;
  font-size: 13px;
  color: #666;
`;
const ViolationTime = styled.span `
  font-size: 12px;
  color: #999;
`;
// Component
export const PerformanceMonitor = () => {
    const [refreshInterval, setRefreshInterval] = useState(5000);
    const [showSettings, setShowSettings] = useState(false);
    const [selectedMetric, setSelectedMetric] = useState(null);
    const { metrics, resourceUsage, violations, isMonitoring, startMonitoring, stopMonitoring, getAverageMetric, recordMetric } = usePerformanceStore();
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
    const currentMetrics = [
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
    const getMetricIcon = (name, status) => {
        switch (name) {
            case 'CPU Usage':
                return _jsx(FiCpu, {});
            case 'Memory Usage':
                return _jsx(FiHardDrive, {});
            case 'Network Latency':
                return _jsx(FiActivity, {});
            default:
                return _jsx(FiZap, {});
        }
    };
    return (_jsxs(Container, { children: [_jsxs(Header, { children: [_jsxs(Title, { children: [_jsx(FiActivity, {}), "Performance Monitor", _jsxs(StatusBadge, { status: systemStatus, children: ["System ", systemStatus] })] }), _jsxs(Controls, { children: [_jsxs("select", { value: refreshInterval, onChange: (e) => setRefreshInterval(Number(e.target.value)), style: {
                                    padding: '8px 12px',
                                    border: '1px solid #e0e0e0',
                                    borderRadius: 4,
                                    background: 'white',
                                    fontSize: 14
                                }, children: [_jsx("option", { value: 1000, children: "1 second" }), _jsx("option", { value: 5000, children: "5 seconds" }), _jsx("option", { value: 10000, children: "10 seconds" }), _jsx("option", { value: 30000, children: "30 seconds" })] }), _jsxs(ControlButton, { onClick: () => setShowSettings(!showSettings), children: [_jsx(FiSettings, {}), "Settings"] }), _jsxs(ControlButton, { onClick: () => window.location.reload(), children: [_jsx(FiRefreshCw, {}), "Refresh"] })] })] }), _jsxs(Content, { children: [_jsx(MetricsGrid, { children: _jsx(AnimatePresence, { children: currentMetrics.map((metric) => (_jsxs(MetricCard, { status: metric.status, initial: { opacity: 0, scale: 0.95 }, animate: { opacity: 1, scale: 1 }, whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, onClick: () => setSelectedMetric(metric.name), children: [_jsxs(MetricHeader, { children: [_jsx(MetricName, { children: metric.name }), _jsx(MetricIcon, { status: metric.status, children: getMetricIcon(metric.name, metric.status) })] }), _jsxs(MetricValue, { children: [metric.value.toFixed(metric.unit === '%' ? 1 : 0), metric.unit] }), _jsxs(MetricTrend, { trend: metric.trend, children: [metric.trend === 'up' ? _jsx(FiTrendingUp, {}) : _jsx(FiTrendingDown, {}), Math.abs(metric.change).toFixed(1), " ", metric.trend === 'up' ? 'increase' : 'decrease'] })] }, metric.name))) }) }), _jsxs(ChartsSection, { children: [_jsxs(ChartCard, { children: [_jsxs(ChartHeader, { children: [_jsx(ChartTitle, { children: "CPU & Memory Usage" }), _jsx(FiMaximize2, { style: { cursor: 'pointer', color: '#666' } })] }), _jsx(ChartContainer, { children: _jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(LineChart, { data: cpuChartData, margin: { top: 5, right: 30, left: 20, bottom: 5 }, children: [_jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "#f0f0f0" }), _jsx(XAxis, { dataKey: "time", stroke: "#999", fontSize: 12 }), _jsx(YAxis, { stroke: "#999", fontSize: 12, domain: [0, 100] }), _jsx(Tooltip, { contentStyle: {
                                                            background: 'white',
                                                            border: '1px solid #e0e0e0',
                                                            borderRadius: 4
                                                        } }), _jsx(Legend, {}), _jsx(Line, { type: "monotone", dataKey: "cpu", stroke: "#0088FE", strokeWidth: 2, dot: false, name: "CPU %" }), _jsx(Line, { type: "monotone", dataKey: "memory", stroke: "#00C49F", strokeWidth: 2, dot: false, name: "Memory %" })] }) }) })] }), _jsxs(ChartCard, { children: [_jsxs(ChartHeader, { children: [_jsx(ChartTitle, { children: "Network Latency" }), _jsx(FiMaximize2, { style: { cursor: 'pointer', color: '#666' } })] }), _jsx(ChartContainer, { children: _jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(AreaChart, { data: latencyChartData, margin: { top: 5, right: 30, left: 20, bottom: 5 }, children: [_jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "#f0f0f0" }), _jsx(XAxis, { dataKey: "time", stroke: "#999", fontSize: 12 }), _jsx(YAxis, { stroke: "#999", fontSize: 12 }), _jsx(Tooltip, { contentStyle: {
                                                            background: 'white',
                                                            border: '1px solid #e0e0e0',
                                                            borderRadius: 4
                                                        } }), _jsx(Area, { type: "monotone", dataKey: "latency", stroke: "#FFBB28", fill: "#FFBB28", fillOpacity: 0.3, strokeWidth: 2, name: "Latency (ms)" })] }) }) })] }), _jsxs(ChartCard, { children: [_jsx(ChartHeader, { children: _jsx(ChartTitle, { children: "Performance Distribution" }) }), _jsx(ChartContainer, { children: _jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(PieChart, { children: [_jsx(Pie, { data: performanceDistribution, cx: "50%", cy: "50%", labelLine: false, label: (entry) => `${entry.name}: ${entry.value}`, outerRadius: 80, fill: "#8884d8", dataKey: "value", children: performanceDistribution.map((entry, index) => (_jsx(Cell, { fill: entry.color }, `cell-${index}`))) }), _jsx(Tooltip, {})] }) }) })] })] }), violations.length > 0 && (_jsxs(ViolationsSection, { children: [_jsx(ChartTitle, { children: "Recent Threshold Violations" }), _jsx(ViolationsList, { children: violations.slice(-5).reverse().map((violation, index) => (_jsxs(ViolationItem, { level: violation.level, children: [_jsx(ViolationIcon, { color: violation.level === 'critical' ? '#721c24' : '#856404', children: _jsx(FiAlertTriangle, {}) }), _jsxs(ViolationContent, { children: [_jsx(ViolationMetric, { children: violation.metric }), _jsxs(ViolationDetails, { children: ["Value: ", violation.value, " exceeded ", violation.level, " threshold of ", violation.threshold] })] }), _jsx(ViolationTime, { children: format(violation.timestamp, 'HH:mm:ss') })] }, index))) })] }))] })] }));
};
export default PerformanceMonitor;
