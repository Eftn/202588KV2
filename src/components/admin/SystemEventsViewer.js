import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useMemo } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FiFilter, FiSearch, FiAlertCircle, FiInfo, FiCheckCircle, FiXCircle, FiActivity, FiLink, FiDownload, FiRefreshCw, FiMaximize2, FiMinimize2, FiClock, FiUser, FiServer, FiDatabase, FiShield, FiCpu } from 'react-icons/fi';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title as ChartTitle, Tooltip, Legend } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ChartTitle, Tooltip, Legend);
const Container = styled.div `
  padding: 24px;
  background: ${props => props.theme.colors.background};
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  height: 100%;
  display: flex;
  flex-direction: column;
`;
const Header = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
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
  flex-wrap: wrap;
`;
const SearchBar = styled.div `
  position: relative;
  flex: 1;
  min-width: 300px;
`;
const SearchInput = styled.input `
  width: 100%;
  padding: 10px 16px 10px 40px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  background: white;
  font-size: 14px;
  
  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;
const SearchIcon = styled(FiSearch) `
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #999;
`;
const FilterButton = styled.button `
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
const Button = styled.button `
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
const FiltersPanel = styled(motion.div) `
  background: white;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
`;
const FilterSection = styled.div `
  margin-bottom: 20px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;
const FilterTitle = styled.h3 `
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 12px;
`;
const FilterOptions = styled.div `
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;
const FilterChip = styled.button `
  padding: 6px 12px;
  border: 1px solid ${props => props.$active ? props.theme.colors.primary : props.theme.colors.border};
  background: ${props => props.$active ? props.theme.colors.primary + '20' : 'white'};
  color: ${props => props.$active ? props.theme.colors.primary : props.theme.colors.text};
  border-radius: 20px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${props => props.$active ? props.theme.colors.primary + '30' : '#f5f5f5'};
  }
`;
const DateRangeInput = styled.input `
  padding: 8px 12px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 6px;
  font-size: 14px;
  
  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;
const EventsContainer = styled.div `
  flex: 1;
  overflow-y: auto;
  background: white;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
`;
const EventItem = styled(motion.div) `
  padding: 16px 20px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: #f9fafb;
  }
  
  &:last-child {
    border-bottom: none;
  }
  
  ${props => props.$severity === 'error' && `
    border-left: 4px solid #ef4444;
  `}
  
  ${props => props.$severity === 'warning' && `
    border-left: 4px solid #f59e0b;
  `}
  
  ${props => props.$severity === 'info' && `
    border-left: 4px solid #3b82f6;
  `}
  
  ${props => props.$severity === 'success' && `
    border-left: 4px solid #10b981;
  `}
`;
const EventHeader = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
`;
const EventTitle = styled.div `
  font-size: 15px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: center;
  gap: 8px;
`;
const EventTime = styled.div `
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  display: flex;
  align-items: center;
  gap: 4px;
`;
const EventDetails = styled.div `
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 8px;
`;
const EventMeta = styled.div `
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
`;
const MetaItem = styled.div `
  display: flex;
  align-items: center;
  gap: 4px;
`;
const CorrelationPanel = styled(motion.div) `
  position: fixed;
  right: 20px;
  top: 80px;
  bottom: 20px;
  width: 400px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  padding: 24px;
  overflow-y: auto;
  z-index: 100;
`;
const CorrelationHeader = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;
const CorrelationTitle = styled.h3 `
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: center;
  gap: 8px;
`;
const CloseButton = styled.button `
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: ${props => props.theme.colors.textSecondary};
  
  &:hover {
    color: ${props => props.theme.colors.text};
  }
`;
const CorrelationSection = styled.div `
  margin-bottom: 24px;
`;
const CorrelationSubtitle = styled.h4 `
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 12px;
`;
const RelatedEvent = styled.div `
  padding: 12px;
  background: #f9fafb;
  border-radius: 8px;
  margin-bottom: 8px;
  font-size: 14px;
`;
const TimelineChart = styled.div `
  height: 200px;
  margin-bottom: 20px;
`;
const StatsGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 20px;
`;
const StatCard = styled.div `
  padding: 16px;
  background: #f9fafb;
  border-radius: 8px;
  text-align: center;
`;
const StatValue = styled.div `
  font-size: 24px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;
const StatLabel = styled.div `
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
`;
const SystemEventsViewer = ({ onClose }) => {
    const [events, setEvents] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [autoRefresh, setAutoRefresh] = useState(true);
    // Filter states
    const [severityFilter, setSeverityFilter] = useState([]);
    const [categoryFilter, setCategoryFilter] = useState([]);
    const [sourceFilter, setSourceFilter] = useState([]);
    const [dateRange, setDateRange] = useState({ start: '', end: '' });
    // Generate mock events
    useEffect(() => {
        const generateEvents = () => {
            const categories = ['System', 'Security', 'Database', 'API', 'User', 'Agent'];
            const sources = ['Web Server', 'Database', 'API Gateway', 'Auth Service', 'Agent Service'];
            const severities = ['error', 'warning', 'info', 'success'];
            const newEvents = [];
            const baseTime = Date.now();
            for (let i = 0; i < 50; i++) {
                const severity = severities[Math.floor(Math.random() * severities.length)];
                const category = categories[Math.floor(Math.random() * categories.length)];
                const source = sources[Math.floor(Math.random() * sources.length)];
                newEvents.push({
                    id: `event-${i}`,
                    timestamp: new Date(baseTime - i * 5 * 60 * 1000).toISOString(),
                    severity,
                    category,
                    source,
                    title: generateEventTitle(category, severity),
                    details: generateEventDetails(category, severity),
                    user: Math.random() > 0.5 ? `user${Math.floor(Math.random() * 10)}@example.com` : undefined,
                    correlationId: Math.random() > 0.7 ? `corr-${Math.floor(Math.random() * 10)}` : undefined,
                    metadata: {
                        ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
                        duration: Math.floor(Math.random() * 1000) + 'ms',
                        affectedItems: Math.floor(Math.random() * 100)
                    }
                });
            }
            setEvents(newEvents);
        };
        generateEvents();
        if (autoRefresh) {
            const interval = setInterval(() => {
                // Add a new event at the beginning
                setEvents(prev => {
                    const newEvent = generateNewEvent(prev.length);
                    return [newEvent, ...prev.slice(0, 49)];
                });
            }, 5000);
            return () => clearInterval(interval);
        }
    }, [autoRefresh]);
    const generateEventTitle = (category, severity) => {
        const titles = {
            System: ['Service Started', 'Service Stopped', 'Configuration Updated', 'Backup Completed'],
            Security: ['Login Attempt', 'Permission Changed', 'Security Scan', 'Access Denied'],
            Database: ['Query Executed', 'Connection Pool Updated', 'Backup Started', 'Index Created'],
            API: ['Request Processed', 'Rate Limit Exceeded', 'Endpoint Updated', 'Cache Cleared'],
            User: ['User Created', 'Password Changed', 'Profile Updated', 'Session Started'],
            Agent: ['Agent Started', 'Model Updated', 'Processing Complete', 'Training Started']
        };
        const categoryTitles = titles[category] || ['Event Occurred'];
        return categoryTitles[Math.floor(Math.random() * categoryTitles.length)];
    };
    const generateEventDetails = (category, severity) => {
        const details = {
            System: ['System process completed successfully', 'Service configuration has been updated', 'Scheduled maintenance completed'],
            Security: ['Security check performed on system resources', 'User authentication processed', 'Access control rules applied'],
            Database: ['Database operation completed', 'Query optimization performed', 'Data integrity check passed'],
            API: ['API request handled successfully', 'Service endpoint responded', 'Cache operation completed'],
            User: ['User action processed', 'Account settings updated', 'User session managed'],
            Agent: ['AI agent operation completed', 'Model inference performed', 'Agent configuration updated']
        };
        const categoryDetails = details[category] || ['Operation completed'];
        return categoryDetails[Math.floor(Math.random() * categoryDetails.length)];
    };
    const generateNewEvent = (index) => {
        const categories = ['System', 'Security', 'Database', 'API', 'User', 'Agent'];
        const sources = ['Web Server', 'Database', 'API Gateway', 'Auth Service', 'Agent Service'];
        const severities = ['error', 'warning', 'info', 'success'];
        const severity = severities[Math.floor(Math.random() * severities.length)];
        const category = categories[Math.floor(Math.random() * categories.length)];
        const source = sources[Math.floor(Math.random() * sources.length)];
        return {
            id: `event-new-${Date.now()}`,
            timestamp: new Date().toISOString(),
            severity,
            category,
            source,
            title: generateEventTitle(category, severity),
            details: generateEventDetails(category, severity),
            user: Math.random() > 0.5 ? `user${Math.floor(Math.random() * 10)}@example.com` : undefined,
            correlationId: Math.random() > 0.7 ? `corr-${Math.floor(Math.random() * 10)}` : undefined,
            metadata: {
                ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
                duration: Math.floor(Math.random() * 1000) + 'ms',
                affectedItems: Math.floor(Math.random() * 100)
            }
        };
    };
    // Filter events
    const filteredEvents = useMemo(() => {
        return events.filter(event => {
            // Search filter
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                if (!event.title.toLowerCase().includes(query) &&
                    !event.details.toLowerCase().includes(query) &&
                    !event.category.toLowerCase().includes(query) &&
                    !event.source.toLowerCase().includes(query)) {
                    return false;
                }
            }
            // Severity filter
            if (severityFilter.length > 0 && !severityFilter.includes(event.severity)) {
                return false;
            }
            // Category filter
            if (categoryFilter.length > 0 && !categoryFilter.includes(event.category)) {
                return false;
            }
            // Source filter
            if (sourceFilter.length > 0 && !sourceFilter.includes(event.source)) {
                return false;
            }
            // Date range filter
            if (dateRange.start || dateRange.end) {
                const eventDate = new Date(event.timestamp);
                if (dateRange.start && eventDate < new Date(dateRange.start))
                    return false;
                if (dateRange.end && eventDate > new Date(dateRange.end))
                    return false;
            }
            return true;
        });
    }, [events, searchQuery, severityFilter, categoryFilter, sourceFilter, dateRange]);
    // Get correlated events
    const getCorrelatedEvents = (event) => {
        if (!event.correlationId)
            return [];
        return events.filter(e => e.correlationId === event.correlationId && e.id !== event.id);
    };
    // Get event statistics
    const getEventStats = () => {
        const stats = {
            total: filteredEvents.length,
            error: filteredEvents.filter(e => e.severity === 'error').length,
            warning: filteredEvents.filter(e => e.severity === 'warning').length,
            info: filteredEvents.filter(e => e.severity === 'info').length,
            success: filteredEvents.filter(e => e.severity === 'success').length
        };
        return stats;
    };
    const stats = getEventStats();
    // Toggle filter
    const toggleFilter = (filterType, value) => {
        switch (filterType) {
            case 'severity':
                setSeverityFilter(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);
                break;
            case 'category':
                setCategoryFilter(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);
                break;
            case 'source':
                setSourceFilter(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);
                break;
        }
    };
    // Export events
    const exportEvents = () => {
        const csv = [
            ['Timestamp', 'Severity', 'Category', 'Source', 'Title', 'Details', 'User', 'Correlation ID'],
            ...filteredEvents.map(event => [
                event.timestamp,
                event.severity,
                event.category,
                event.source,
                event.title,
                event.details,
                event.user || '',
                event.correlationId || ''
            ])
        ].map(row => row.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `system-events-${new Date().toISOString()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };
    // Get severity icon
    const getSeverityIcon = (severity) => {
        switch (severity) {
            case 'error': return _jsx(FiXCircle, { style: { color: '#ef4444' } });
            case 'warning': return _jsx(FiAlertCircle, { style: { color: '#f59e0b' } });
            case 'info': return _jsx(FiInfo, { style: { color: '#3b82f6' } });
            case 'success': return _jsx(FiCheckCircle, { style: { color: '#10b981' } });
            default: return _jsx(FiInfo, {});
        }
    };
    // Get category icon
    const getCategoryIcon = (category) => {
        switch (category) {
            case 'System': return _jsx(FiServer, {});
            case 'Security': return _jsx(FiShield, {});
            case 'Database': return _jsx(FiDatabase, {});
            case 'API': return _jsx(FiActivity, {});
            case 'User': return _jsx(FiUser, {});
            case 'Agent': return _jsx(FiCpu, {});
            default: return _jsx(FiActivity, {});
        }
    };
    // Format timestamp
    const formatTimestamp = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const minutes = Math.floor(diff / 60000);
        if (minutes < 1)
            return 'Just now';
        if (minutes < 60)
            return `${minutes}m ago`;
        if (minutes < 1440)
            return `${Math.floor(minutes / 60)}h ago`;
        return date.toLocaleString();
    };
    return (_jsxs(Container, { style: {
            position: isFullscreen ? 'fixed' : 'relative',
            top: isFullscreen ? 0 : 'auto',
            left: isFullscreen ? 0 : 'auto',
            right: isFullscreen ? 0 : 'auto',
            bottom: isFullscreen ? 0 : 'auto',
            zIndex: isFullscreen ? 1000 : 'auto',
            margin: isFullscreen ? 0 : 'auto'
        }, children: [_jsxs(Header, { children: [_jsxs(Title, { children: [_jsx(FiActivity, {}), "System Events"] }), _jsxs(Controls, { children: [_jsxs(SearchBar, { children: [_jsx(SearchIcon, {}), _jsx(SearchInput, { placeholder: "Search events...", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value) })] }), _jsxs(FilterButton, { "$active": showFilters, onClick: () => setShowFilters(!showFilters), children: [_jsx(FiFilter, {}), "Filters ", (severityFilter.length + categoryFilter.length + sourceFilter.length) > 0 &&
                                        `(${severityFilter.length + categoryFilter.length + sourceFilter.length})`] }), _jsxs(Button, { onClick: () => setAutoRefresh(!autoRefresh), children: [_jsx(FiRefreshCw, { style: { animation: autoRefresh ? 'spin 2s linear infinite' : 'none' } }), autoRefresh ? 'Auto' : 'Manual'] }), _jsxs(Button, { onClick: exportEvents, children: [_jsx(FiDownload, {}), "Export"] }), _jsx(Button, { onClick: () => setIsFullscreen(!isFullscreen), children: isFullscreen ? _jsx(FiMinimize2, {}) : _jsx(FiMaximize2, {}) })] })] }), _jsx(AnimatePresence, { children: showFilters && (_jsxs(FiltersPanel, { initial: { opacity: 0, height: 0 }, animate: { opacity: 1, height: 'auto' }, exit: { opacity: 0, height: 0 }, children: [_jsxs(FilterSection, { children: [_jsx(FilterTitle, { children: "Severity" }), _jsx(FilterOptions, { children: ['error', 'warning', 'info', 'success'].map(severity => (_jsxs(FilterChip, { "$active": severityFilter.includes(severity), onClick: () => toggleFilter('severity', severity), children: [getSeverityIcon(severity), " ", severity] }, severity))) })] }), _jsxs(FilterSection, { children: [_jsx(FilterTitle, { children: "Category" }), _jsx(FilterOptions, { children: ['System', 'Security', 'Database', 'API', 'User', 'Agent'].map(category => (_jsxs(FilterChip, { "$active": categoryFilter.includes(category), onClick: () => toggleFilter('category', category), children: [getCategoryIcon(category), " ", category] }, category))) })] }), _jsxs(FilterSection, { children: [_jsx(FilterTitle, { children: "Date Range" }), _jsxs("div", { style: { display: 'flex', gap: '12px', alignItems: 'center' }, children: [_jsx(DateRangeInput, { type: "datetime-local", value: dateRange.start, onChange: (e) => setDateRange({ ...dateRange, start: e.target.value }) }), _jsx("span", { children: "to" }), _jsx(DateRangeInput, { type: "datetime-local", value: dateRange.end, onChange: (e) => setDateRange({ ...dateRange, end: e.target.value }) }), _jsx(Button, { onClick: () => setDateRange({ start: '', end: '' }), children: "Clear" })] })] }), _jsxs("div", { style: { display: 'flex', gap: '12px', marginTop: '16px' }, children: [_jsxs("div", { style: { flex: 1, padding: '12px', background: '#f9fafb', borderRadius: '8px' }, children: [_jsx(StatValue, { children: stats.total }), _jsx(StatLabel, { children: "Total Events" })] }), _jsxs("div", { style: { flex: 1, padding: '12px', background: '#fef2f2', borderRadius: '8px' }, children: [_jsx(StatValue, { style: { color: '#ef4444' }, children: stats.error }), _jsx(StatLabel, { children: "Errors" })] }), _jsxs("div", { style: { flex: 1, padding: '12px', background: '#fffbeb', borderRadius: '8px' }, children: [_jsx(StatValue, { style: { color: '#f59e0b' }, children: stats.warning }), _jsx(StatLabel, { children: "Warnings" })] }), _jsxs("div", { style: { flex: 1, padding: '12px', background: '#eff6ff', borderRadius: '8px' }, children: [_jsx(StatValue, { style: { color: '#3b82f6' }, children: stats.info }), _jsx(StatLabel, { children: "Info" })] }), _jsxs("div", { style: { flex: 1, padding: '12px', background: '#f0fdf4', borderRadius: '8px' }, children: [_jsx(StatValue, { style: { color: '#10b981' }, children: stats.success }), _jsx(StatLabel, { children: "Success" })] })] })] })) }), _jsx(EventsContainer, { children: _jsx(AnimatePresence, { children: filteredEvents.map((event, index) => (_jsxs(EventItem, { "$severity": event.severity, onClick: () => setSelectedEvent(event), initial: { opacity: 0, x: -20 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: 20 }, transition: { delay: index * 0.02 }, children: [_jsxs(EventHeader, { children: [_jsxs(EventTitle, { children: [getSeverityIcon(event.severity), event.title] }), _jsxs(EventTime, { children: [_jsx(FiClock, {}), formatTimestamp(event.timestamp)] })] }), _jsx(EventDetails, { children: event.details }), _jsxs(EventMeta, { children: [_jsxs(MetaItem, { children: [getCategoryIcon(event.category), event.category] }), _jsxs(MetaItem, { children: [_jsx(FiServer, {}), event.source] }), event.user && (_jsxs(MetaItem, { children: [_jsx(FiUser, {}), event.user] })), event.correlationId && (_jsxs(MetaItem, { children: [_jsx(FiLink, {}), "Correlated"] }))] })] }, event.id))) }) }), _jsx(AnimatePresence, { children: selectedEvent && (_jsxs(CorrelationPanel, { initial: { opacity: 0, x: 400 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: 400 }, children: [_jsxs(CorrelationHeader, { children: [_jsxs(CorrelationTitle, { children: [_jsx(FiLink, {}), "Event Analysis"] }), _jsx(CloseButton, { onClick: () => setSelectedEvent(null), children: "\u00D7" })] }), _jsxs(CorrelationSection, { children: [_jsx(CorrelationSubtitle, { children: "Event Details" }), _jsxs(RelatedEvent, { children: [_jsxs("div", { children: [_jsx("strong", { children: "ID:" }), " ", selectedEvent.id] }), _jsxs("div", { children: [_jsx("strong", { children: "Time:" }), " ", new Date(selectedEvent.timestamp).toLocaleString()] }), _jsxs("div", { children: [_jsx("strong", { children: "Category:" }), " ", selectedEvent.category] }), _jsxs("div", { children: [_jsx("strong", { children: "Source:" }), " ", selectedEvent.source] }), selectedEvent.user && _jsxs("div", { children: [_jsx("strong", { children: "User:" }), " ", selectedEvent.user] }), selectedEvent.metadata && (_jsxs(_Fragment, { children: [_jsxs("div", { children: [_jsx("strong", { children: "IP:" }), " ", selectedEvent.metadata.ip] }), _jsxs("div", { children: [_jsx("strong", { children: "Duration:" }), " ", selectedEvent.metadata.duration] }), _jsxs("div", { children: [_jsx("strong", { children: "Affected Items:" }), " ", selectedEvent.metadata.affectedItems] })] }))] })] }), selectedEvent.correlationId && getCorrelatedEvents(selectedEvent).length > 0 && (_jsxs(CorrelationSection, { children: [_jsxs(CorrelationSubtitle, { children: ["Correlated Events (", getCorrelatedEvents(selectedEvent).length, ")"] }), getCorrelatedEvents(selectedEvent).map(event => (_jsxs(RelatedEvent, { children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }, children: [getSeverityIcon(event.severity), _jsx("strong", { children: event.title })] }), _jsxs("div", { style: { fontSize: '13px', color: '#666' }, children: [formatTimestamp(event.timestamp), " - ", event.source] })] }, event.id)))] })), _jsxs(CorrelationSection, { children: [_jsx(CorrelationSubtitle, { children: "Event Timeline" }), _jsx(TimelineChart, { children: _jsx(Line, { data: {
                                            labels: ['5m ago', '4m ago', '3m ago', '2m ago', '1m ago', 'Now'],
                                            datasets: [{
                                                    label: 'Related Events',
                                                    data: [2, 3, 1, 4, 2, 5],
                                                    borderColor: '#3b82f6',
                                                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                                                    tension: 0.4
                                                }]
                                        }, options: {
                                            responsive: true,
                                            maintainAspectRatio: false,
                                            plugins: {
                                                legend: { display: false }
                                            },
                                            scales: {
                                                y: { beginAtZero: true }
                                            }
                                        } }) })] }), _jsxs(CorrelationSection, { children: [_jsx(CorrelationSubtitle, { children: "Impact Analysis" }), _jsxs(StatsGrid, { children: [_jsxs(StatCard, { children: [_jsx(StatValue, { children: selectedEvent.metadata?.affectedItems || Math.floor(Math.random() * 100) }), _jsx(StatLabel, { children: "Affected Items" })] }), _jsxs(StatCard, { children: [_jsx(StatValue, { children: getCorrelatedEvents(selectedEvent).length }), _jsx(StatLabel, { children: "Related Events" })] }), _jsxs(StatCard, { children: [_jsx(StatValue, { children: selectedEvent.metadata?.duration || '0ms' }), _jsx(StatLabel, { children: "Duration" })] }), _jsxs(StatCard, { children: [_jsx(StatValue, { style: { fontSize: '18px' }, children: selectedEvent.severity.toUpperCase() }), _jsx(StatLabel, { children: "Severity" })] })] })] })] })) }), _jsx("style", { children: `
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      ` })] }));
};
export default SystemEventsViewer;
