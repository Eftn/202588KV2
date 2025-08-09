import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title as ChartTitle, Tooltip, Legend, Filler } from 'chart.js';
import { FiCpu, FiHardDrive, FiActivity, FiDatabase, FiTrendingUp, FiDownload } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ChartTitle, Tooltip, Legend, Filler);
const Container = styled.div `
  padding: 24px;
  background: ${props => props.theme.colors.background};
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;
const Header = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;
const Title = styled.h2 `
  font-size: 24px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: center;
  gap: 12px;
`;
const Controls = styled.div `
  display: flex;
  gap: 12px;
`;
const TimeRangeSelector = styled.select `
  padding: 8px 16px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  background: white;
  font-size: 14px;
  cursor: pointer;
  
  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;
const MetricSelector = styled.div `
  display: flex;
  gap: 8px;
`;
const MetricButton = styled.button `
  padding: 8px 16px;
  border: 1px solid ${props => props.$active ? props.theme.colors.primary : props.theme.colors.border};
  background: ${props => props.$active ? props.theme.colors.primary : 'white'};
  color: ${props => props.$active ? 'white' : props.theme.colors.text};
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${props => props.$active ? props.theme.colors.primary : '#f5f5f5'};
  }
`;
const ExportButton = styled.button `
  padding: 8px 16px;
  border: 1px solid ${props => props.theme.colors.border};
  background: white;
  color: ${props => props.theme.colors.text};
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s ease;
  
  &:hover {
    background: #f5f5f5;
  }
`;
const ChartContainer = styled.div `
  background: white;
  padding: 24px;
  border-radius: 12px;
  border: 1px solid ${props => props.theme.colors.border};
  margin-bottom: 24px;
  height: 400px;
`;
const StatsGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;
const StatCard = styled(motion.div) `
  background: white;
  padding: 20px;
  border-radius: 12px;
  border: 1px solid ${props => props.theme.colors.border};
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
`;
const StatHeader = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
`;
const StatTitle = styled.h3 `
  font-size: 14px;
  color: #666;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
`;
const StatValue = styled.div `
  font-size: 28px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
`;
const StatTrend = styled.div `
  font-size: 14px;
  color: ${props => props.$positive ? '#10b981' : '#ef4444'};
  display: flex;
  align-items: center;
  gap: 4px;
`;
const DetailPanel = styled(motion.div) `
  background: white;
  padding: 24px;
  border-radius: 12px;
  border: 1px solid ${props => props.theme.colors.border};
  margin-top: 24px;
`;
const DetailHeader = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;
const DetailTitle = styled.h3 `
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;
const DetailGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
`;
const DetailItem = styled.div `
  padding: 16px;
  background: #f9fafb;
  border-radius: 8px;
`;
const DetailLabel = styled.div `
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
`;
const DetailValue = styled.div `
  font-size: 20px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;
const ResourceUsageHistory = ({ onClose }) => {
    const [timeRange, setTimeRange] = useState('24h');
    const [selectedMetric, setSelectedMetric] = useState('all');
    const [selectedResource, setSelectedResource] = useState(null);
    const [data, setData] = useState([]);
    // Generate mock historical data
    useEffect(() => {
        const generateData = () => {
            const points = timeRange === '1h' ? 60 : timeRange === '24h' ? 24 : timeRange === '7d' ? 7 * 24 : 30 * 24;
            const interval = timeRange === '1h' ? 1 : timeRange === '24h' ? 60 : timeRange === '7d' ? 60 : 60;
            const newData = [];
            const now = new Date();
            for (let i = points - 1; i >= 0; i--) {
                const timestamp = new Date(now.getTime() - i * interval * 60 * 1000);
                newData.push({
                    timestamp: timestamp.toISOString(),
                    cpu: 30 + Math.random() * 40 + (i < points / 2 ? 0 : 10),
                    memory: 40 + Math.random() * 30 + (i < points / 2 ? 0 : 15),
                    disk: 60 + Math.random() * 20,
                    network: 20 + Math.random() * 60
                });
            }
            setData(newData);
        };
        generateData();
        const interval = setInterval(generateData, 5000);
        return () => clearInterval(interval);
    }, [timeRange]);
    const getChartData = () => {
        const labels = data.map(d => {
            const date = new Date(d.timestamp);
            if (timeRange === '1h')
                return date.toLocaleTimeString();
            if (timeRange === '24h')
                return date.getHours() + ':00';
            return date.toLocaleDateString();
        });
        const datasets = [];
        if (selectedMetric === 'all' || selectedMetric === 'cpu') {
            datasets.push({
                label: 'CPU Usage',
                data: data.map(d => d.cpu),
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                tension: 0.4,
                fill: true
            });
        }
        if (selectedMetric === 'all' || selectedMetric === 'memory') {
            datasets.push({
                label: 'Memory Usage',
                data: data.map(d => d.memory),
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                fill: true
            });
        }
        if (selectedMetric === 'all' || selectedMetric === 'disk') {
            datasets.push({
                label: 'Disk Usage',
                data: data.map(d => d.disk),
                borderColor: '#f59e0b',
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                tension: 0.4,
                fill: true
            });
        }
        if (selectedMetric === 'all' || selectedMetric === 'network') {
            datasets.push({
                label: 'Network I/O',
                data: data.map(d => d.network),
                borderColor: '#8b5cf6',
                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                tension: 0.4,
                fill: true
            });
        }
        return { labels, datasets };
    };
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: false,
            },
            tooltip: {
                mode: 'index',
                intersect: false,
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                max: 100,
                ticks: {
                    callback: function (value) {
                        return value + '%';
                    }
                }
            }
        },
        interaction: {
            mode: 'nearest',
            axis: 'x',
            intersect: false
        }
    };
    const calculateStats = (metric) => {
        if (data.length === 0)
            return { current: 0, average: 0, peak: 0, trend: 0 };
        const values = data.map(d => d[metric]);
        const current = values[values.length - 1];
        const average = values.reduce((a, b) => a + b, 0) / values.length;
        const peak = Math.max(...values);
        const trend = current - values[Math.max(0, values.length - 10)];
        return { current, average, peak, trend };
    };
    const exportData = () => {
        const csv = [
            ['Timestamp', 'CPU %', 'Memory %', 'Disk %', 'Network MB/s'],
            ...data.map(d => [
                d.timestamp,
                d.cpu.toFixed(2),
                d.memory.toFixed(2),
                d.disk.toFixed(2),
                d.network.toFixed(2)
            ])
        ].map(row => row.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `resource-usage-${timeRange}-${new Date().toISOString()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };
    const cpuStats = calculateStats('cpu');
    const memoryStats = calculateStats('memory');
    const diskStats = calculateStats('disk');
    const networkStats = calculateStats('network');
    return (_jsxs(Container, { children: [_jsxs(Header, { children: [_jsxs(Title, { children: [_jsx(FiActivity, {}), "Resource Usage History"] }), _jsxs(Controls, { children: [_jsxs(TimeRangeSelector, { value: timeRange, onChange: (e) => setTimeRange(e.target.value), children: [_jsx("option", { value: "1h", children: "Last Hour" }), _jsx("option", { value: "24h", children: "Last 24 Hours" }), _jsx("option", { value: "7d", children: "Last 7 Days" }), _jsx("option", { value: "30d", children: "Last 30 Days" })] }), _jsxs(MetricSelector, { children: [_jsx(MetricButton, { "$active": selectedMetric === 'all', onClick: () => setSelectedMetric('all'), children: "All Metrics" }), _jsxs(MetricButton, { "$active": selectedMetric === 'cpu', onClick: () => setSelectedMetric('cpu'), children: [_jsx(FiCpu, {}), " CPU"] }), _jsxs(MetricButton, { "$active": selectedMetric === 'memory', onClick: () => setSelectedMetric('memory'), children: [_jsx(FiDatabase, {}), " Memory"] }), _jsxs(MetricButton, { "$active": selectedMetric === 'disk', onClick: () => setSelectedMetric('disk'), children: [_jsx(FiHardDrive, {}), " Disk"] }), _jsxs(MetricButton, { "$active": selectedMetric === 'network', onClick: () => setSelectedMetric('network'), children: [_jsx(FiActivity, {}), " Network"] })] }), _jsxs(ExportButton, { onClick: exportData, children: [_jsx(FiDownload, {}), " Export"] })] })] }), _jsxs(StatsGrid, { children: [_jsxs(StatCard, { whileHover: { scale: 1.02 }, onClick: () => setSelectedResource(selectedResource === 'cpu' ? null : 'cpu'), children: [_jsxs(StatHeader, { children: [_jsxs(StatTitle, { children: [_jsx(FiCpu, {}), " CPU Usage"] }), _jsxs(StatTrend, { "$positive": cpuStats.trend < 0, children: [_jsx(FiTrendingUp, {}), Math.abs(cpuStats.trend).toFixed(1), "%"] })] }), _jsxs(StatValue, { children: [cpuStats.current.toFixed(1), "%"] }), _jsxs("div", { style: { fontSize: '14px', color: '#666' }, children: ["Avg: ", cpuStats.average.toFixed(1), "% | Peak: ", cpuStats.peak.toFixed(1), "%"] })] }), _jsxs(StatCard, { whileHover: { scale: 1.02 }, onClick: () => setSelectedResource(selectedResource === 'memory' ? null : 'memory'), children: [_jsxs(StatHeader, { children: [_jsxs(StatTitle, { children: [_jsx(FiDatabase, {}), " Memory Usage"] }), _jsxs(StatTrend, { "$positive": memoryStats.trend < 0, children: [_jsx(FiTrendingUp, {}), Math.abs(memoryStats.trend).toFixed(1), "%"] })] }), _jsxs(StatValue, { children: [memoryStats.current.toFixed(1), "%"] }), _jsxs("div", { style: { fontSize: '14px', color: '#666' }, children: ["Avg: ", memoryStats.average.toFixed(1), "% | Peak: ", memoryStats.peak.toFixed(1), "%"] })] }), _jsxs(StatCard, { whileHover: { scale: 1.02 }, onClick: () => setSelectedResource(selectedResource === 'disk' ? null : 'disk'), children: [_jsxs(StatHeader, { children: [_jsxs(StatTitle, { children: [_jsx(FiHardDrive, {}), " Disk Usage"] }), _jsxs(StatTrend, { "$positive": diskStats.trend < 0, children: [_jsx(FiTrendingUp, {}), Math.abs(diskStats.trend).toFixed(1), "%"] })] }), _jsxs(StatValue, { children: [diskStats.current.toFixed(1), "%"] }), _jsxs("div", { style: { fontSize: '14px', color: '#666' }, children: ["Avg: ", diskStats.average.toFixed(1), "% | Peak: ", diskStats.peak.toFixed(1), "%"] })] }), _jsxs(StatCard, { whileHover: { scale: 1.02 }, onClick: () => setSelectedResource(selectedResource === 'network' ? null : 'network'), children: [_jsxs(StatHeader, { children: [_jsxs(StatTitle, { children: [_jsx(FiActivity, {}), " Network I/O"] }), _jsxs(StatTrend, { "$positive": networkStats.trend < 0, children: [_jsx(FiTrendingUp, {}), Math.abs(networkStats.trend).toFixed(1), " MB/s"] })] }), _jsxs(StatValue, { children: [networkStats.current.toFixed(1), " MB/s"] }), _jsxs("div", { style: { fontSize: '14px', color: '#666' }, children: ["Avg: ", networkStats.average.toFixed(1), " | Peak: ", networkStats.peak.toFixed(1), " MB/s"] })] })] }), _jsx(ChartContainer, { children: _jsx(Line, { data: getChartData(), options: chartOptions }) }), _jsx(AnimatePresence, { children: selectedResource && (_jsxs(DetailPanel, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -20 }, children: [_jsxs(DetailHeader, { children: [_jsxs(DetailTitle, { children: [selectedResource === 'cpu' && 'CPU Usage Details', selectedResource === 'memory' && 'Memory Usage Details', selectedResource === 'disk' && 'Disk Usage Details', selectedResource === 'network' && 'Network I/O Details'] }), _jsx("button", { onClick: () => setSelectedResource(null), style: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px' }, children: "\u00D7" })] }), _jsxs(DetailGrid, { children: [_jsxs(DetailItem, { children: [_jsx(DetailLabel, { children: "Current Usage" }), _jsxs(DetailValue, { children: [selectedResource === 'cpu' && `${cpuStats.current.toFixed(1)}%`, selectedResource === 'memory' && `${memoryStats.current.toFixed(1)}%`, selectedResource === 'disk' && `${diskStats.current.toFixed(1)}%`, selectedResource === 'network' && `${networkStats.current.toFixed(1)} MB/s`] })] }), _jsxs(DetailItem, { children: [_jsxs(DetailLabel, { children: ["Average (", timeRange, ")"] }), _jsxs(DetailValue, { children: [selectedResource === 'cpu' && `${cpuStats.average.toFixed(1)}%`, selectedResource === 'memory' && `${memoryStats.average.toFixed(1)}%`, selectedResource === 'disk' && `${diskStats.average.toFixed(1)}%`, selectedResource === 'network' && `${networkStats.average.toFixed(1)} MB/s`] })] }), _jsxs(DetailItem, { children: [_jsx(DetailLabel, { children: "Peak Usage" }), _jsxs(DetailValue, { children: [selectedResource === 'cpu' && `${cpuStats.peak.toFixed(1)}%`, selectedResource === 'memory' && `${memoryStats.peak.toFixed(1)}%`, selectedResource === 'disk' && `${diskStats.peak.toFixed(1)}%`, selectedResource === 'network' && `${networkStats.peak.toFixed(1)} MB/s`] })] }), _jsxs(DetailItem, { children: [_jsx(DetailLabel, { children: "Trend" }), _jsxs(DetailValue, { style: { color: selectedResource === 'network' ? (networkStats.trend < 0 ? '#10b981' : '#ef4444') : (eval(`${selectedResource}Stats`).trend < 0 ? '#10b981' : '#ef4444') }, children: [selectedResource === 'cpu' && `${cpuStats.trend > 0 ? '+' : ''}${cpuStats.trend.toFixed(1)}%`, selectedResource === 'memory' && `${memoryStats.trend > 0 ? '+' : ''}${memoryStats.trend.toFixed(1)}%`, selectedResource === 'disk' && `${diskStats.trend > 0 ? '+' : ''}${diskStats.trend.toFixed(1)}%`, selectedResource === 'network' && `${networkStats.trend > 0 ? '+' : ''}${networkStats.trend.toFixed(1)} MB/s`] })] })] })] })) })] }));
};
export default ResourceUsageHistory;
