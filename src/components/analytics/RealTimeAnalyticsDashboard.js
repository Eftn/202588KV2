import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, TrendingUp, PieChart, LineChart, Download } from 'lucide-react';
import { Line, Doughnut } from 'react-chartjs-2';
import { eventTracker } from '../../services/events/globalEventTracker';
import { wsServer } from '../../services/websocket/websocketServer';
import { elasticSearch } from '../../services/search/elasticSearch';
import { TrackedComponent } from '../wrappers/TrackedComponent';
// Styled Components
const DashboardContainer = styled.div `
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  padding: 24px;
  background: ${({ theme }) => theme.colors.background};
  min-height: 100vh;
`;
const Header = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;
const Title = styled.h1 `
  font-size: 28px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
`;
const Controls = styled.div `
  display: flex;
  gap: 12px;
`;
const ControlButton = styled.button `
  background: ${({ theme, $active }) => $active ? theme.colors.primary : theme.colors.surface};
  color: ${({ theme, $active }) => $active ? 'white' : theme.colors.text};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 8px 16px;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
`;
const MetricsGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;
const MetricCard = styled(motion.div) `
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  padding: 20px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  position: relative;
  overflow: hidden;
`;
const MetricHeader = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
`;
const MetricLabel = styled.div `
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const MetricValue = styled.div `
  font-size: 32px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 8px 0;
`;
const MetricChange = styled.div `
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 4px;
  color: ${({ theme, $trend }) => {
    switch ($trend) {
        case 'up': return theme.colors.success;
        case 'down': return theme.colors.error;
        default: return theme.colors.textSecondary;
    }
}};
`;
const ChartsGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 24px;
  margin-bottom: 24px;
`;
const ChartCard = styled(motion.div) `
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  border: 1px solid ${({ theme }) => theme.colors.border};
`;
const ChartHeader = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;
const ChartTitle = styled.h3 `
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
`;
const EventStreamContainer = styled.div `
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  max-height: 400px;
  overflow-y: auto;
`;
const EventItem = styled(motion.div) `
  padding: 12px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  &:last-child {
    border-bottom: none;
  }
`;
const EventInfo = styled.div `
  flex: 1;
`;
const EventType = styled.span `
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  background: ${({ theme, $type }) => {
    switch ($type) {
        case 'error': return theme.colors.error + '20';
        case 'success': return theme.colors.success + '20';
        case 'warning': return theme.colors.warning + '20';
        default: return theme.colors.primary + '20';
    }
}};
  color: ${({ theme, $type }) => {
    switch ($type) {
        case 'error': return theme.colors.error;
        case 'success': return theme.colors.success;
        case 'warning': return theme.colors.warning;
        default: return theme.colors.primary;
    }
}};
`;
const SparklineContainer = styled.div `
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 40px;
  opacity: 0.3;
`;
// Component
export const RealTimeAnalyticsDashboard = () => {
    const [metrics, setMetrics] = useState([]);
    const [eventStream, setEventStream] = useState([]);
    const [timeSeriesData, setTimeSeriesData] = useState(null);
    const [distributionData, setDistributionData] = useState(null);
    const [isLive, setIsLive] = useState(true);
    const [refreshInterval, setRefreshInterval] = useState(5000);
    const [selectedTimeRange, setSelectedTimeRange] = useState('1h');
    // Fetch initial data
    useEffect(() => {
        fetchMetrics();
        fetchTimeSeriesData();
        fetchDistributionData();
        fetchEventStream();
    }, [selectedTimeRange]);
    // Set up real-time updates
    useEffect(() => {
        if (!isLive)
            return;
        const interval = setInterval(() => {
            fetchMetrics();
            fetchTimeSeriesData();
            fetchEventStream();
        }, refreshInterval);
        // Subscribe to WebSocket events
        wsServer.on('analytics.update', (message) => {
            updateMetricsFromWebSocket(message.data);
        });
        return () => {
            clearInterval(interval);
            // In a real implementation, would have an unsubscribe method
            wsServer.off('analytics.update');
        };
    }, [isLive, refreshInterval, selectedTimeRange]);
    const fetchMetrics = async () => {
        try {
            // Get event stats
            const stats = eventTracker.getEventStats({
                startDate: getTimeRangeStart(selectedTimeRange)
            });
            // Get real-time metrics from ElasticSearch
            const esMetrics = await elasticSearch.search({
                index: 'events',
                query: {
                    range: {
                        timestamp: {
                            gte: getTimeRangeStart(selectedTimeRange)
                        }
                    }
                },
                aggs: {
                    unique_users: {
                        cardinality: { field: 'userId' }
                    },
                    event_rate: {
                        date_histogram: {
                            field: 'timestamp',
                            interval: '1m'
                        }
                    },
                    top_actions: {
                        terms: {
                            field: 'action',
                            size: 5
                        }
                    }
                }
            });
            const newMetrics = [
                {
                    id: 'total_events',
                    name: 'Total Events',
                    value: stats.totalEvents,
                    change: calculateChange(stats.totalEvents),
                    trend: 'up',
                    sparkline: generateSparkline(),
                    color: '#428bca'
                },
                {
                    id: 'active_users',
                    name: 'Active Users',
                    value: esMetrics.aggregations?.unique_users?.value || 0,
                    change: 12,
                    trend: 'up',
                    sparkline: generateSparkline(),
                    color: '#5cb85c'
                },
                {
                    id: 'avg_event_rate',
                    name: 'Events/Min',
                    value: stats.avgEventRate.toFixed(1),
                    change: -5,
                    trend: 'down',
                    sparkline: generateSparkline(),
                    color: '#f0ad4e'
                },
                {
                    id: 'error_rate',
                    name: 'Error Rate',
                    value: `${(stats.errorRate * 100).toFixed(1)}%`,
                    change: -2,
                    trend: 'down',
                    sparkline: generateSparkline(),
                    color: '#d9534f'
                }
            ];
            setMetrics(newMetrics);
        }
        catch (error) {
            console.error('Error fetching metrics:', error);
        }
    };
    const fetchTimeSeriesData = async () => {
        try {
            const result = await elasticSearch.search({
                index: 'events',
                query: {
                    range: {
                        timestamp: {
                            gte: getTimeRangeStart(selectedTimeRange)
                        }
                    }
                },
                aggs: {
                    events_over_time: {
                        date_histogram: {
                            field: 'timestamp',
                            interval: getInterval(selectedTimeRange)
                        },
                        aggs: {
                            by_type: {
                                terms: {
                                    field: 'type'
                                }
                            }
                        }
                    }
                }
            });
            const buckets = result.aggregations?.events_over_time?.buckets || [];
            const labels = buckets.map((b) => new Date(b.key).toLocaleTimeString());
            const datasets = [
                {
                    label: 'Total Events',
                    data: buckets.map((b) => b.doc_count),
                    borderColor: '#428bca',
                    backgroundColor: '#428bca20',
                    fill: true
                }
            ];
            setTimeSeriesData({ labels, datasets });
        }
        catch (error) {
            console.error('Error fetching time series data:', error);
        }
    };
    const fetchDistributionData = async () => {
        try {
            const result = await elasticSearch.search({
                index: 'events',
                query: {
                    range: {
                        timestamp: {
                            gte: getTimeRangeStart(selectedTimeRange)
                        }
                    }
                },
                aggs: {
                    by_category: {
                        terms: {
                            field: 'category',
                            size: 10
                        }
                    }
                }
            });
            const buckets = result.aggregations?.by_category?.buckets || [];
            const data = {
                labels: buckets.map((b) => b.key),
                datasets: [{
                        data: buckets.map((b) => b.doc_count),
                        backgroundColor: [
                            '#428bca',
                            '#5cb85c',
                            '#f0ad4e',
                            '#d9534f',
                            '#5bc0de',
                            '#777',
                            '#337ab7',
                            '#5cb85c',
                            '#f0ad4e',
                            '#d9534f'
                        ]
                    }]
            };
            setDistributionData(data);
        }
        catch (error) {
            console.error('Error fetching distribution data:', error);
        }
    };
    const fetchEventStream = async () => {
        const events = eventTracker.getEvents({
            startDate: new Date(Date.now() - 60000) // Last minute
        });
        const streamEvents = events
            .slice(-20)
            .reverse()
            .map(e => ({
            id: e.id,
            timestamp: e.timestamp,
            type: e.type,
            action: e.action,
            user: e.userId,
            metadata: e.metadata
        }));
        setEventStream(streamEvents);
    };
    const updateMetricsFromWebSocket = (data) => {
        // Update metrics based on WebSocket data
        setMetrics(prev => prev.map(metric => {
            if (data[metric.id]) {
                return {
                    ...metric,
                    value: data[metric.id],
                    change: calculateChange(data[metric.id])
                };
            }
            return metric;
        }));
        // Add new event to stream
        if (data.event) {
            setEventStream(prev => [data.event, ...prev.slice(0, 19)]);
        }
    };
    const getTimeRangeStart = (range) => {
        const now = new Date();
        switch (range) {
            case '5m': return new Date(now.getTime() - 5 * 60 * 1000);
            case '15m': return new Date(now.getTime() - 15 * 60 * 1000);
            case '1h': return new Date(now.getTime() - 60 * 60 * 1000);
            case '24h': return new Date(now.getTime() - 24 * 60 * 60 * 1000);
            default: return new Date(now.getTime() - 60 * 60 * 1000);
        }
    };
    const getInterval = (range) => {
        switch (range) {
            case '5m': return '10s';
            case '15m': return '30s';
            case '1h': return '1m';
            case '24h': return '1h';
            default: return '1m';
        }
    };
    const calculateChange = (value) => {
        // Simplified change calculation
        return Math.floor(Math.random() * 20) - 10;
    };
    const generateSparkline = () => {
        // Generate random sparkline data
        return Array.from({ length: 20 }, () => Math.random() * 100);
    };
    const handleExport = () => {
        const exportData = {
            metrics,
            timeRange: selectedTimeRange,
            timestamp: new Date().toISOString()
        };
        const blob = new Blob([JSON.stringify(exportData, null, 2)], {
            type: 'application/json'
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `analytics-${Date.now()}.json`;
        a.click();
    };
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            }
        },
        scales: {
            x: {
                grid: {
                    display: false
                }
            },
            y: {
                grid: {
                    color: 'rgba(0, 0, 0, 0.05)'
                }
            }
        }
    };
    return (_jsx(TrackedComponent, { config: {
            componentName: 'RealTimeAnalyticsDashboard',
            trackInteractions: true,
            trackPerformance: true
        }, children: _jsxs(DashboardContainer, { children: [_jsxs(Header, { children: [_jsx(Title, { children: "Real-Time Analytics" }), _jsxs(Controls, { children: [_jsx(ControlButton, { "$active": selectedTimeRange === '5m', onClick: () => setSelectedTimeRange('5m'), children: "5m" }), _jsx(ControlButton, { "$active": selectedTimeRange === '15m', onClick: () => setSelectedTimeRange('15m'), children: "15m" }), _jsx(ControlButton, { "$active": selectedTimeRange === '1h', onClick: () => setSelectedTimeRange('1h'), children: "1h" }), _jsx(ControlButton, { "$active": selectedTimeRange === '24h', onClick: () => setSelectedTimeRange('24h'), children: "24h" }), _jsxs(ControlButton, { "$active": isLive, onClick: () => setIsLive(!isLive), children: [_jsx(Activity, { size: 16 }), isLive ? 'Live' : 'Paused'] }), _jsxs(ControlButton, { onClick: handleExport, children: [_jsx(Download, { size: 16 }), "Export"] })] })] }), _jsx(MetricsGrid, { children: _jsx(AnimatePresence, { children: metrics.map((metric, index) => (_jsxs(MetricCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -20 }, transition: { delay: index * 0.1 }, children: [_jsxs(MetricHeader, { children: [_jsx(MetricLabel, { children: metric.name }), metric.trend && (_jsx(TrendingUp, { size: 20, style: {
                                                color: metric.color,
                                                transform: metric.trend === 'down' ? 'rotate(180deg)' : 'none'
                                            } }))] }), _jsx(MetricValue, { children: metric.value }), metric.change !== undefined && (_jsxs(MetricChange, { "$trend": metric.trend, children: [metric.change > 0 ? '+' : '', metric.change, "%"] })), metric.sparkline && (_jsx(SparklineContainer, { children: _jsx(Line, { data: {
                                            labels: metric.sparkline.map((_, i) => i),
                                            datasets: [{
                                                    data: metric.sparkline,
                                                    borderColor: metric.color,
                                                    borderWidth: 2,
                                                    fill: false,
                                                    pointRadius: 0
                                                }]
                                        }, options: {
                                            ...chartOptions,
                                            scales: {
                                                x: { display: false },
                                                y: { display: false }
                                            }
                                        }, height: 40 }) }))] }, metric.id))) }) }), _jsxs(ChartsGrid, { children: [_jsxs(ChartCard, { initial: { opacity: 0, scale: 0.95 }, animate: { opacity: 1, scale: 1 }, transition: { delay: 0.2 }, children: [_jsxs(ChartHeader, { children: [_jsx(ChartTitle, { children: "Event Timeline" }), _jsx(LineChart, { size: 20 })] }), timeSeriesData && (_jsx("div", { style: { height: 300 }, children: _jsx(Line, { data: timeSeriesData, options: chartOptions }) }))] }), _jsxs(ChartCard, { initial: { opacity: 0, scale: 0.95 }, animate: { opacity: 1, scale: 1 }, transition: { delay: 0.3 }, children: [_jsxs(ChartHeader, { children: [_jsx(ChartTitle, { children: "Event Distribution" }), _jsx(PieChart, { size: 20 })] }), distributionData && (_jsx("div", { style: { height: 300 }, children: _jsx(Doughnut, { data: distributionData, options: {
                                            ...chartOptions,
                                            plugins: {
                                                legend: {
                                                    display: true,
                                                    position: 'right'
                                                }
                                            }
                                        } }) }))] })] }), _jsxs(EventStreamContainer, { children: [_jsxs(ChartHeader, { children: [_jsx(ChartTitle, { children: "Live Event Stream" }), _jsx(Activity, { size: 20 })] }), _jsx(AnimatePresence, { children: eventStream.map((event, index) => (_jsx(EventItem, { initial: { opacity: 0, x: -20 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: 20 }, transition: { delay: index * 0.05 }, children: _jsxs(EventInfo, { children: [_jsxs("div", { style: { marginBottom: 4 }, children: [_jsx(EventType, { "$type": event.type, children: event.type }), _jsx("span", { style: { marginLeft: 8, fontWeight: 500 }, children: event.action })] }), _jsxs("div", { style: { fontSize: 12, color: '#666' }, children: [event.timestamp.toLocaleTimeString(), event.user && ` • User: ${event.user}`] })] }) }, event.id))) })] })] }) }));
};
// Export with performance tracking
export default React.memo(RealTimeAnalyticsDashboard);
