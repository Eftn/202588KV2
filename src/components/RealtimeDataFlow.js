import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useRef, useMemo } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FiActivity, FiTrendingUp, FiAlertCircle, FiClock, FiRefreshCw, FiPause, FiPlay, FiFilter } from 'react-icons/fi';
import { useRealtimeStore, useRealtimeConnection, useRealtimeUpdates } from '../state/realtimeStore';
import { useRealtimeCoordinator } from '../services/realtime/realtimeCoordinator';
import { format } from 'date-fns';
// Styled Components
const Container = styled.div `
  display: flex;
  flex-direction: column;
  height: 100%;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
`;
const Header = styled.div `
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f8f9fa;
`;
const Title = styled.h2 `
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
  display: flex;
  align-items: center;
  gap: 8px;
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
  padding: 6px 12px;
  border: 1px solid ${props => props.active ? '#007bff' : '#e0e0e0'};
  background: ${props => props.active ? '#007bff' : 'white'};
  color: ${props => props.active ? 'white' : '#666'};
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: ${props => props.active ? '#0056b3' : '#f0f0f0'};
    border-color: ${props => props.active ? '#0056b3' : '#ccc'};
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
const StatusIndicator = styled.div `
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  
  ${props => {
    switch (props.status) {
        case 'connected':
            return `
          background: #d4edda;
          color: #155724;
        `;
        case 'disconnected':
            return `
          background: #f8d7da;
          color: #721c24;
        `;
        case 'reconnecting':
            return `
          background: #fff3cd;
          color: #856404;
        `;
        default:
            return `
          background: #e2e3e5;
          color: #383d41;
        `;
    }
}}
`;
const MetricsBar = styled.div `
  padding: 12px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  align-items: center;
  gap: 24px;
  overflow-x: auto;
`;
const MetricItem = styled.div `
  display: flex;
  flex-direction: column;
  min-width: 120px;
`;
const MetricLabel = styled.span `
  font-size: 11px;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;
const MetricValue = styled.span `
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1a;
  display: flex;
  align-items: baseline;
  gap: 4px;
`;
const MetricChange = styled.span `
  font-size: 12px;
  font-weight: 400;
  color: ${props => props.positive ? '#28a745' : '#dc3545'};
`;
const Content = styled.div `
  flex: 1;
  overflow: hidden;
  position: relative;
`;
const ScrollContainer = styled.div `
  height: 100%;
  overflow-y: auto;
  padding: 16px;
`;
const UpdateItem = styled(motion.div) `
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  padding: 12px 16px;
  margin-bottom: 8px;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transform: translateY(-1px);
  }
`;
const UpdateIcon = styled.div `
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  
  ${props => {
    switch (props.type) {
        case 'claim':
            return `
          background: #e3f2fd;
          color: #1976d2;
        `;
        case 'alert':
            return `
          background: #fff3e0;
          color: #f57c00;
        `;
        case 'metric':
            return `
          background: #e8f5e9;
          color: #388e3c;
        `;
        default:
            return `
          background: #f5f5f5;
          color: #666;
        `;
    }
}}
`;
const UpdateContent = styled.div `
  flex: 1;
  min-width: 0;
`;
const UpdateTitle = styled.h4 `
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;
const UpdateDescription = styled.p `
  margin: 0;
  font-size: 13px;
  color: #666;
  line-height: 1.4;
`;
const UpdateMeta = styled.div `
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 6px;
`;
const UpdateTime = styled.span `
  font-size: 11px;
  color: #999;
  display: flex;
  align-items: center;
  gap: 4px;
`;
const UpdatePriority = styled.span `
  font-size: 11px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 12px;
  
  ${props => {
    switch (props.priority) {
        case 'critical':
            return `
          background: #f8d7da;
          color: #721c24;
        `;
        case 'high':
            return `
          background: #fff3cd;
          color: #856404;
        `;
        case 'medium':
            return `
          background: #cce5ff;
          color: #004085;
        `;
        default:
            return `
          background: #e2e3e5;
          color: #383d41;
        `;
    }
}}
`;
const EmptyState = styled.div `
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #999;
  
  svg {
    font-size: 48px;
    margin-bottom: 16px;
    opacity: 0.5;
  }
  
  p {
    margin: 0;
    font-size: 16px;
  }
`;
const FilterPanel = styled(motion.div) `
  position: absolute;
  top: 0;
  right: 0;
  width: 300px;
  height: 100%;
  background: white;
  border-left: 1px solid #e0e0e0;
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.1);
  padding: 20px;
  overflow-y: auto;
  z-index: 10;
`;
// Component
export const RealtimeDataFlow = () => {
    const [isPaused, setIsPaused] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState({
        types: [],
        priority: [],
        timeRange: 'all'
    });
    const scrollContainerRef = useRef(null);
    const { connectionStatus } = useRealtimeConnection();
    const liveMetrics = useRealtimeStore(state => state.liveMetrics);
    const updates = useRealtimeUpdates();
    const { start, stop, status } = useRealtimeCoordinator();
    // Start coordinator on mount
    useEffect(() => {
        start({
            enableWebSocket: true,
            enableMockData: true,
            transformData: true,
            aggregateEvents: true,
            performanceTracking: true
        });
        return () => {
            stop();
        };
    }, []);
    // Filter updates
    const filteredUpdates = useMemo(() => {
        let filtered = [...updates];
        // Filter by type
        if (filters.types.length > 0) {
            filtered = filtered.filter(update => filters.types.includes(update.type));
        }
        // Filter by priority
        if (filters.priority.length > 0) {
            filtered = filtered.filter(update => update.metadata?.priority && filters.priority.includes(update.metadata.priority));
        }
        // Filter by time range
        if (filters.timeRange !== 'all') {
            const now = new Date();
            const timeRanges = {
                '1h': 60 * 60 * 1000,
                '30m': 30 * 60 * 1000,
                '15m': 15 * 60 * 1000,
                '5m': 5 * 60 * 1000
            };
            const cutoff = new Date(now.getTime() - timeRanges[filters.timeRange]);
            filtered = filtered.filter(update => update.timestamp > cutoff);
        }
        return filtered;
    }, [updates, filters]);
    // Simple virtual scrolling implementation
    const [visibleRange, setVisibleRange] = useState({ start: 0, end: 50 });
    useEffect(() => {
        const handleScroll = () => {
            if (!scrollContainerRef.current)
                return;
            const { scrollTop, clientHeight } = scrollContainerRef.current;
            const itemHeight = 100;
            const start = Math.floor(scrollTop / itemHeight);
            const end = Math.ceil((scrollTop + clientHeight) / itemHeight);
            setVisibleRange({
                start: Math.max(0, start - 5),
                end: Math.min(filteredUpdates.length, end + 5)
            });
        };
        const container = scrollContainerRef.current;
        container?.addEventListener('scroll', handleScroll);
        handleScroll();
        return () => container?.removeEventListener('scroll', handleScroll);
    }, [filteredUpdates.length]);
    const visibleUpdates = filteredUpdates.slice(visibleRange.start, visibleRange.end);
    // Format time
    const formatTime = (date) => {
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        if (diff < 60000)
            return 'just now';
        if (diff < 3600000)
            return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000)
            return `${Math.floor(diff / 3600000)}h ago`;
        return format(date, 'MMM d, h:mm a');
    };
    // Get icon for update type
    const getUpdateIcon = (type) => {
        switch (type) {
            case 'claim':
                return _jsx(FiActivity, {});
            case 'alert':
                return _jsx(FiAlertCircle, {});
            case 'metric':
                return _jsx(FiTrendingUp, {});
            default:
                return _jsx(FiActivity, {});
        }
    };
    // Get update title and description
    const getUpdateInfo = (update) => {
        const { type, action, data } = update;
        switch (type) {
            case 'claim':
                if (action === 'created') {
                    return {
                        title: `New Claim: ${data.id}`,
                        description: `${data.patientName} - $${data.amount.toLocaleString()} - ${data.procedure}`
                    };
                }
                if (action === 'updated') {
                    return {
                        title: `Claim Updated: ${data.claimId}`,
                        description: `Status changed to ${data.updates.status || 'unknown'}`
                    };
                }
                break;
            case 'alert':
                return {
                    title: data.title || 'System Alert',
                    description: data.description || data.message || 'New alert received'
                };
            case 'metric':
                return {
                    title: 'Metrics Updated',
                    description: `Performance metrics have been updated`
                };
            default:
                return {
                    title: `${type} Event`,
                    description: `${action} action performed`
                };
        }
        return { title: 'Unknown Event', description: '' };
    };
    return (_jsxs(Container, { children: [_jsxs(Header, { children: [_jsxs(Title, { children: [_jsx(FiActivity, {}), "Real-time Data Flow"] }), _jsxs(Controls, { children: [_jsxs(StatusIndicator, { status: connectionStatus, children: [_jsx("div", { style: {
                                            width: 8,
                                            height: 8,
                                            borderRadius: '50%',
                                            background: connectionStatus === 'connected' ? '#28a745' : '#dc3545',
                                            animation: connectionStatus === 'connected' ? 'pulse 2s infinite' : 'none'
                                        } }), connectionStatus] }), _jsxs(ControlButton, { active: !isPaused, onClick: () => setIsPaused(!isPaused), children: [isPaused ? _jsx(FiPlay, {}) : _jsx(FiPause, {}), isPaused ? 'Resume' : 'Pause'] }), _jsxs(ControlButton, { onClick: () => window.location.reload(), children: [_jsx(FiRefreshCw, {}), "Refresh"] }), _jsxs(ControlButton, { active: showFilters, onClick: () => setShowFilters(!showFilters), children: [_jsx(FiFilter, {}), "Filters"] })] })] }), _jsxs(MetricsBar, { children: [_jsxs(MetricItem, { children: [_jsx(MetricLabel, { children: "Claims/Min" }), _jsxs(MetricValue, { children: [liveMetrics.claimsPerMinute, _jsx(MetricChange, { positive: liveMetrics.claimsPerMinute > 0, children: liveMetrics.claimsPerMinute > 0 ? '↑' : '→' })] })] }), _jsxs(MetricItem, { children: [_jsx(MetricLabel, { children: "Avg Processing" }), _jsxs(MetricValue, { children: [liveMetrics.avgProcessingTime.toFixed(1), "h"] })] }), _jsxs(MetricItem, { children: [_jsx(MetricLabel, { children: "Queue Length" }), _jsx(MetricValue, { children: liveMetrics.queueLength })] }), _jsxs(MetricItem, { children: [_jsx(MetricLabel, { children: "Approval Rate" }), _jsxs(MetricValue, { children: [liveMetrics.approvalRate.toFixed(1), "%", _jsx(MetricChange, { positive: liveMetrics.approvalRate > 70, children: liveMetrics.approvalRate > 70 ? '↑' : '↓' })] })] }), _jsxs(MetricItem, { children: [_jsx(MetricLabel, { children: "Active Agents" }), _jsx(MetricValue, { children: liveMetrics.activeAgents })] }), _jsxs(MetricItem, { children: [_jsx(MetricLabel, { children: "Events/Sec" }), _jsx(MetricValue, { children: status.eventMetrics?.eventsPerSecond || 0 })] })] }), _jsxs(Content, { children: [_jsx(ScrollContainer, { ref: scrollContainerRef, children: filteredUpdates.length === 0 ? (_jsxs(EmptyState, { children: [_jsx(FiActivity, {}), _jsx("p", { children: "No real-time updates yet" })] })) : (_jsxs("div", { style: { position: 'relative' }, children: [_jsx("div", { style: { height: visibleRange.start * 100 } }), _jsx(AnimatePresence, { children: visibleUpdates.map((update, index) => {
                                        const { title, description } = getUpdateInfo(update);
                                        return (_jsxs(UpdateItem, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, x: -20 }, children: [_jsx(UpdateIcon, { type: update.type, children: getUpdateIcon(update.type) }), _jsxs(UpdateContent, { children: [_jsx(UpdateTitle, { children: title }), _jsx(UpdateDescription, { children: description }), _jsxs(UpdateMeta, { children: [_jsxs(UpdateTime, { children: [_jsx(FiClock, { size: 10 }), formatTime(update.timestamp)] }), update.metadata?.priority && (_jsx(UpdatePriority, { priority: update.metadata.priority, children: update.metadata.priority }))] })] })] }, update.id));
                                    }) }), _jsx("div", { style: { height: (filteredUpdates.length - visibleRange.end) * 100 } })] })) }), _jsx(AnimatePresence, { children: showFilters && (_jsxs(FilterPanel, { initial: { x: 300 }, animate: { x: 0 }, exit: { x: 300 }, transition: { type: 'spring', damping: 20 }, children: [_jsx("h3", { children: "Filters" }), _jsxs("div", { style: { marginBottom: 20 }, children: [_jsx("h4", { children: "Event Type" }), ['claim', 'alert', 'metric', 'appeal', 'agent'].map(type => (_jsxs("label", { style: { display: 'block', marginBottom: 8 }, children: [_jsx("input", { type: "checkbox", checked: filters.types.includes(type), onChange: (e) => {
                                                        if (e.target.checked) {
                                                            setFilters(prev => ({
                                                                ...prev,
                                                                types: [...prev.types, type]
                                                            }));
                                                        }
                                                        else {
                                                            setFilters(prev => ({
                                                                ...prev,
                                                                types: prev.types.filter(t => t !== type)
                                                            }));
                                                        }
                                                    } }), _jsx("span", { style: { marginLeft: 8 }, children: type })] }, type)))] }), _jsxs("div", { style: { marginBottom: 20 }, children: [_jsx("h4", { children: "Priority" }), ['critical', 'high', 'medium', 'low'].map(priority => (_jsxs("label", { style: { display: 'block', marginBottom: 8 }, children: [_jsx("input", { type: "checkbox", checked: filters.priority.includes(priority), onChange: (e) => {
                                                        if (e.target.checked) {
                                                            setFilters(prev => ({
                                                                ...prev,
                                                                priority: [...prev.priority, priority]
                                                            }));
                                                        }
                                                        else {
                                                            setFilters(prev => ({
                                                                ...prev,
                                                                priority: prev.priority.filter(p => p !== priority)
                                                            }));
                                                        }
                                                    } }), _jsx("span", { style: { marginLeft: 8 }, children: priority })] }, priority)))] }), _jsxs("div", { children: [_jsx("h4", { children: "Time Range" }), _jsxs("select", { value: filters.timeRange, onChange: (e) => setFilters(prev => ({
                                                ...prev,
                                                timeRange: e.target.value
                                            })), style: { width: '100%', padding: 8 }, children: [_jsx("option", { value: "all", children: "All Time" }), _jsx("option", { value: "5m", children: "Last 5 Minutes" }), _jsx("option", { value: "15m", children: "Last 15 Minutes" }), _jsx("option", { value: "30m", children: "Last 30 Minutes" }), _jsx("option", { value: "1h", children: "Last Hour" })] })] }), _jsx("button", { onClick: () => setFilters({ types: [], priority: [], timeRange: 'all' }), style: {
                                        marginTop: 20,
                                        padding: '8px 16px',
                                        width: '100%',
                                        background: '#dc3545',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: 4,
                                        cursor: 'pointer'
                                    }, children: "Clear Filters" })] })) })] }), _jsx("style", { children: `
        @keyframes pulse {
          0% {
            box-shadow: 0 0 0 0 rgba(40, 167, 69, 0.4);
          }
          70% {
            box-shadow: 0 0 0 10px rgba(40, 167, 69, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(40, 167, 69, 0);
          }
        }
      ` })] }));
};
export default RealtimeDataFlow;
