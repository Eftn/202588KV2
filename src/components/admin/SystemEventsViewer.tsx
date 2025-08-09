import React, { useState, useEffect, useMemo } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiFilter,
  FiSearch,
  FiCalendar,
  FiAlertCircle,
  FiInfo,
  FiCheckCircle,
  FiXCircle,
  FiActivity,
  FiLink,
  FiDownload,
  FiRefreshCw,
  FiMaximize2,
  FiMinimize2,
  FiClock,
  FiUser,
  FiServer,
  FiDatabase,
  FiShield,
  FiCpu
} from 'react-icons/fi';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title as ChartTitle,
  Tooltip,
  Legend,
  ChartOptions
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ChartTitle,
  Tooltip,
  Legend
);

const Container = styled.div`
  padding: 24px;
  background: ${props => props.theme.colors.background};
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  height: 100%;
  display: flex;
  flex-direction: column;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
`;

const Title = styled.h2`
  font-size: 24px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Controls = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
`;

const SearchBar = styled.div`
  position: relative;
  flex: 1;
  min-width: 300px;
`;

const SearchInput = styled.input`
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

const SearchIcon = styled(FiSearch)`
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #999;
`;

const FilterButton = styled.button<{ $active?: boolean }>`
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

const Button = styled.button`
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

const FiltersPanel = styled(motion.div)`
  background: white;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
`;

const FilterSection = styled.div`
  margin-bottom: 20px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const FilterTitle = styled.h3`
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 12px;
`;

const FilterOptions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const FilterChip = styled.button<{ $active: boolean }>`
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

const DateRangeInput = styled.input`
  padding: 8px 12px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 6px;
  font-size: 14px;
  
  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const EventsContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  background: white;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
`;

const EventItem = styled(motion.div)<{ $severity: string }>`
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

const EventHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
`;

const EventTitle = styled.div`
  font-size: 15px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: center;
  gap: 8px;
`;

const EventTime = styled.div`
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  display: flex;
  align-items: center;
  gap: 4px;
`;

const EventDetails = styled.div`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 8px;
`;

const EventMeta = styled.div`
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
`;

const MetaItem = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

const CorrelationPanel = styled(motion.div)`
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

const CorrelationHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const CorrelationTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: center;
  gap: 8px;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: ${props => props.theme.colors.textSecondary};
  
  &:hover {
    color: ${props => props.theme.colors.text};
  }
`;

const CorrelationSection = styled.div`
  margin-bottom: 24px;
`;

const CorrelationSubtitle = styled.h4`
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 12px;
`;

const RelatedEvent = styled.div`
  padding: 12px;
  background: #f9fafb;
  border-radius: 8px;
  margin-bottom: 8px;
  font-size: 14px;
`;

const TimelineChart = styled.div`
  height: 200px;
  margin-bottom: 20px;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 20px;
`;

const StatCard = styled.div`
  padding: 16px;
  background: #f9fafb;
  border-radius: 8px;
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 24px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;

const StatLabel = styled.div`
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
`;

interface SystemEvent {
  id: string;
  timestamp: string;
  severity: 'error' | 'warning' | 'info' | 'success';
  category: string;
  title: string;
  details: string;
  source: string;
  user?: string;
  correlationId?: string;
  metadata?: Record<string, any>;
}

interface SystemEventsViewerProps {
  onClose?: () => void;
}

const SystemEventsViewer: React.FC<SystemEventsViewerProps> = ({ onClose }) => {
  const [events, setEvents] = useState<SystemEvent[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<SystemEvent | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  
  // Filter states
  const [severityFilter, setSeverityFilter] = useState<string[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string[]>([]);
  const [sourceFilter, setSourceFilter] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  // Generate mock events
  useEffect(() => {
    const generateEvents = () => {
      const categories = ['System', 'Security', 'Database', 'API', 'User', 'Agent'];
      const sources = ['Web Server', 'Database', 'API Gateway', 'Auth Service', 'Agent Service'];
      const severities: SystemEvent['severity'][] = ['error', 'warning', 'info', 'success'];
      
      const newEvents: SystemEvent[] = [];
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

  const generateEventTitle = (category: string, severity: string): string => {
    const titles: Record<string, string[]> = {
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

  const generateEventDetails = (category: string, severity: string): string => {
    const details: Record<string, string[]> = {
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

  const generateNewEvent = (index: number): SystemEvent => {
    const categories = ['System', 'Security', 'Database', 'API', 'User', 'Agent'];
    const sources = ['Web Server', 'Database', 'API Gateway', 'Auth Service', 'Agent Service'];
    const severities: SystemEvent['severity'][] = ['error', 'warning', 'info', 'success'];
    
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
        if (dateRange.start && eventDate < new Date(dateRange.start)) return false;
        if (dateRange.end && eventDate > new Date(dateRange.end)) return false;
      }
      
      return true;
    });
  }, [events, searchQuery, severityFilter, categoryFilter, sourceFilter, dateRange]);

  // Get correlated events
  const getCorrelatedEvents = (event: SystemEvent): SystemEvent[] => {
    if (!event.correlationId) return [];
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
  const toggleFilter = (filterType: 'severity' | 'category' | 'source', value: string) => {
    switch (filterType) {
      case 'severity':
        setSeverityFilter(prev =>
          prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]
        );
        break;
      case 'category':
        setCategoryFilter(prev =>
          prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]
        );
        break;
      case 'source':
        setSourceFilter(prev =>
          prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]
        );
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
  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'error': return <FiXCircle style={{ color: '#ef4444' }} />;
      case 'warning': return <FiAlertCircle style={{ color: '#f59e0b' }} />;
      case 'info': return <FiInfo style={{ color: '#3b82f6' }} />;
      case 'success': return <FiCheckCircle style={{ color: '#10b981' }} />;
      default: return <FiInfo />;
    }
  };

  // Get category icon
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'System': return <FiServer />;
      case 'Security': return <FiShield />;
      case 'Database': return <FiDatabase />;
      case 'API': return <FiActivity />;
      case 'User': return <FiUser />;
      case 'Agent': return <FiCpu />;
      default: return <FiActivity />;
    }
  };

  // Format timestamp
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
    
    return date.toLocaleString();
  };

  return (
    <Container style={{ 
      position: isFullscreen ? 'fixed' : 'relative',
      top: isFullscreen ? 0 : 'auto',
      left: isFullscreen ? 0 : 'auto',
      right: isFullscreen ? 0 : 'auto',
      bottom: isFullscreen ? 0 : 'auto',
      zIndex: isFullscreen ? 1000 : 'auto',
      margin: isFullscreen ? 0 : 'auto'
    }}>
      <Header>
        <Title>
          <FiActivity />
          System Events
        </Title>
        <Controls>
          <SearchBar>
            <SearchIcon />
            <SearchInput
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </SearchBar>
          <FilterButton
            $active={showFilters}
            onClick={() => setShowFilters(!showFilters)}
          >
            <FiFilter />
            Filters {(severityFilter.length + categoryFilter.length + sourceFilter.length) > 0 && 
              `(${severityFilter.length + categoryFilter.length + sourceFilter.length})`}
          </FilterButton>
          <Button onClick={() => setAutoRefresh(!autoRefresh)}>
            <FiRefreshCw style={{ animation: autoRefresh ? 'spin 2s linear infinite' : 'none' }} />
            {autoRefresh ? 'Auto' : 'Manual'}
          </Button>
          <Button onClick={exportEvents}>
            <FiDownload />
            Export
          </Button>
          <Button onClick={() => setIsFullscreen(!isFullscreen)}>
            {isFullscreen ? <FiMinimize2 /> : <FiMaximize2 />}
          </Button>
        </Controls>
      </Header>

      <AnimatePresence>
        {showFilters && (
          <FiltersPanel
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <FilterSection>
              <FilterTitle>Severity</FilterTitle>
              <FilterOptions>
                {['error', 'warning', 'info', 'success'].map(severity => (
                  <FilterChip
                    key={severity}
                    $active={severityFilter.includes(severity)}
                    onClick={() => toggleFilter('severity', severity)}
                  >
                    {getSeverityIcon(severity)} {severity}
                  </FilterChip>
                ))}
              </FilterOptions>
            </FilterSection>

            <FilterSection>
              <FilterTitle>Category</FilterTitle>
              <FilterOptions>
                {['System', 'Security', 'Database', 'API', 'User', 'Agent'].map(category => (
                  <FilterChip
                    key={category}
                    $active={categoryFilter.includes(category)}
                    onClick={() => toggleFilter('category', category)}
                  >
                    {getCategoryIcon(category)} {category}
                  </FilterChip>
                ))}
              </FilterOptions>
            </FilterSection>

            <FilterSection>
              <FilterTitle>Date Range</FilterTitle>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <DateRangeInput
                  type="datetime-local"
                  value={dateRange.start}
                  onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                />
                <span>to</span>
                <DateRangeInput
                  type="datetime-local"
                  value={dateRange.end}
                  onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                />
                <Button onClick={() => setDateRange({ start: '', end: '' })}>
                  Clear
                </Button>
              </div>
            </FilterSection>

            <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
              <div style={{ flex: 1, padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
                <StatValue>{stats.total}</StatValue>
                <StatLabel>Total Events</StatLabel>
              </div>
              <div style={{ flex: 1, padding: '12px', background: '#fef2f2', borderRadius: '8px' }}>
                <StatValue style={{ color: '#ef4444' }}>{stats.error}</StatValue>
                <StatLabel>Errors</StatLabel>
              </div>
              <div style={{ flex: 1, padding: '12px', background: '#fffbeb', borderRadius: '8px' }}>
                <StatValue style={{ color: '#f59e0b' }}>{stats.warning}</StatValue>
                <StatLabel>Warnings</StatLabel>
              </div>
              <div style={{ flex: 1, padding: '12px', background: '#eff6ff', borderRadius: '8px' }}>
                <StatValue style={{ color: '#3b82f6' }}>{stats.info}</StatValue>
                <StatLabel>Info</StatLabel>
              </div>
              <div style={{ flex: 1, padding: '12px', background: '#f0fdf4', borderRadius: '8px' }}>
                <StatValue style={{ color: '#10b981' }}>{stats.success}</StatValue>
                <StatLabel>Success</StatLabel>
              </div>
            </div>
          </FiltersPanel>
        )}
      </AnimatePresence>

      <EventsContainer>
        <AnimatePresence>
          {filteredEvents.map((event, index) => (
            <EventItem
              key={event.id}
              $severity={event.severity}
              onClick={() => setSelectedEvent(event)}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: index * 0.02 }}
            >
              <EventHeader>
                <EventTitle>
                  {getSeverityIcon(event.severity)}
                  {event.title}
                </EventTitle>
                <EventTime>
                  <FiClock />
                  {formatTimestamp(event.timestamp)}
                </EventTime>
              </EventHeader>
              <EventDetails>{event.details}</EventDetails>
              <EventMeta>
                <MetaItem>
                  {getCategoryIcon(event.category)}
                  {event.category}
                </MetaItem>
                <MetaItem>
                  <FiServer />
                  {event.source}
                </MetaItem>
                {event.user && (
                  <MetaItem>
                    <FiUser />
                    {event.user}
                  </MetaItem>
                )}
                {event.correlationId && (
                  <MetaItem>
                    <FiLink />
                    Correlated
                  </MetaItem>
                )}
              </EventMeta>
            </EventItem>
          ))}
        </AnimatePresence>
      </EventsContainer>

      <AnimatePresence>
        {selectedEvent && (
          <CorrelationPanel
            initial={{ opacity: 0, x: 400 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 400 }}
          >
            <CorrelationHeader>
              <CorrelationTitle>
                <FiLink />
                Event Analysis
              </CorrelationTitle>
              <CloseButton onClick={() => setSelectedEvent(null)}>×</CloseButton>
            </CorrelationHeader>

            <CorrelationSection>
              <CorrelationSubtitle>Event Details</CorrelationSubtitle>
              <RelatedEvent>
                <div><strong>ID:</strong> {selectedEvent.id}</div>
                <div><strong>Time:</strong> {new Date(selectedEvent.timestamp).toLocaleString()}</div>
                <div><strong>Category:</strong> {selectedEvent.category}</div>
                <div><strong>Source:</strong> {selectedEvent.source}</div>
                {selectedEvent.user && <div><strong>User:</strong> {selectedEvent.user}</div>}
                {selectedEvent.metadata && (
                  <>
                    <div><strong>IP:</strong> {selectedEvent.metadata.ip}</div>
                    <div><strong>Duration:</strong> {selectedEvent.metadata.duration}</div>
                    <div><strong>Affected Items:</strong> {selectedEvent.metadata.affectedItems}</div>
                  </>
                )}
              </RelatedEvent>
            </CorrelationSection>

            {selectedEvent.correlationId && getCorrelatedEvents(selectedEvent).length > 0 && (
              <CorrelationSection>
                <CorrelationSubtitle>Correlated Events ({getCorrelatedEvents(selectedEvent).length})</CorrelationSubtitle>
                {getCorrelatedEvents(selectedEvent).map(event => (
                  <RelatedEvent key={event.id}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      {getSeverityIcon(event.severity)}
                      <strong>{event.title}</strong>
                    </div>
                    <div style={{ fontSize: '13px', color: '#666' }}>
                      {formatTimestamp(event.timestamp)} - {event.source}
                    </div>
                  </RelatedEvent>
                ))}
              </CorrelationSection>
            )}

            <CorrelationSection>
              <CorrelationSubtitle>Event Timeline</CorrelationSubtitle>
              <TimelineChart>
                <Line
                  data={{
                    labels: ['5m ago', '4m ago', '3m ago', '2m ago', '1m ago', 'Now'],
                    datasets: [{
                      label: 'Related Events',
                      data: [2, 3, 1, 4, 2, 5],
                      borderColor: '#3b82f6',
                      backgroundColor: 'rgba(59, 130, 246, 0.1)',
                      tension: 0.4
                    }]
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { display: false }
                    },
                    scales: {
                      y: { beginAtZero: true }
                    }
                  }}
                />
              </TimelineChart>
            </CorrelationSection>

            <CorrelationSection>
              <CorrelationSubtitle>Impact Analysis</CorrelationSubtitle>
              <StatsGrid>
                <StatCard>
                  <StatValue>
                    {selectedEvent.metadata?.affectedItems || Math.floor(Math.random() * 100)}
                  </StatValue>
                  <StatLabel>Affected Items</StatLabel>
                </StatCard>
                <StatCard>
                  <StatValue>
                    {getCorrelatedEvents(selectedEvent).length}
                  </StatValue>
                  <StatLabel>Related Events</StatLabel>
                </StatCard>
                <StatCard>
                  <StatValue>
                    {selectedEvent.metadata?.duration || '0ms'}
                  </StatValue>
                  <StatLabel>Duration</StatLabel>
                </StatCard>
                <StatCard>
                  <StatValue style={{ fontSize: '18px' }}>
                    {selectedEvent.severity.toUpperCase()}
                  </StatValue>
                  <StatLabel>Severity</StatLabel>
                </StatCard>
              </StatsGrid>
            </CorrelationSection>
          </CorrelationPanel>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </Container>
  );
};

export default SystemEventsViewer;