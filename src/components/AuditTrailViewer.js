import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useMemo } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, User, Clock, Activity, Download, Search, ChevronDown, ChevronRight, AlertCircle, XCircle, Info, FileText, Database, Settings, Lock, RefreshCw, Calendar } from 'lucide-react';
import { format, parseISO, isWithinInterval, subDays } from 'date-fns';
// Styled components
const Container = styled.div `
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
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
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  align-items: center;
  gap: 12px;
`;
const Controls = styled.div `
  display: flex;
  gap: 12px;
`;
const Button = styled.button `
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  ${({ theme, $variant = 'secondary' }) => $variant === 'primary' ? `
    background: ${theme.colors.primary};
    color: white;
    border: none;
    
    &:hover {
      background: ${theme.colors.primaryDark};
      transform: translateY(-1px);
    }
  ` : `
    background: ${theme.colors.backgroundLight};
    color: ${theme.colors.text};
    border: 1px solid ${theme.colors.border};
    
    &:hover {
      background: ${theme.colors.border};
    }
  `}
`;
const FilterBar = styled.div `
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  flex-wrap: wrap;
`;
const SearchInput = styled.div `
  position: relative;
  flex: 1;
  min-width: 300px;
`;
const SearchIcon = styled(Search) `
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const Input = styled.input `
  width: 100%;
  padding: 8px 12px 8px 40px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  font-size: 14px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;
const FilterChip = styled.div `
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  ${({ theme, $active }) => $active ? `
    background: ${theme.colors.primary};
    color: white;
    border: 1px solid ${theme.colors.primary};
  ` : `
    background: ${theme.colors.backgroundLight};
    color: ${theme.colors.text};
    border: 1px solid ${theme.colors.border};
    
    &:hover {
      border-color: ${theme.colors.primary};
    }
  `}
`;
const EventList = styled.div `
  display: flex;
  flex-direction: column;
  gap: 12px;
`;
const EventCard = styled(motion.div) `
  background: ${({ theme }) => theme.colors.backgroundLight};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
`;
const EventHeader = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
`;
const EventInfo = styled.div `
  display: flex;
  align-items: center;
  gap: 12px;
`;
const CategoryIcon = styled.div `
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  
  ${({ theme, $category }) => {
    const colors = {
        auth: theme.colors.info,
        data: theme.colors.primary,
        system: theme.colors.warning,
        claim: theme.colors.success,
        appeal: theme.colors.accentCyan,
        config: theme.colors.text,
        security: theme.colors.error
    };
    return `
      background: ${colors[$category] || theme.colors.primary}20;
      color: ${colors[$category] || theme.colors.primary};
    `;
}}
`;
const EventDetails = styled.div `
  flex: 1;
`;
const EventTitle = styled.div `
  font-size: 16px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 4px;
`;
const EventMeta = styled.div `
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const MetaItem = styled.div `
  display: flex;
  align-items: center;
  gap: 4px;
`;
const SeverityBadge = styled.div `
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  
  ${({ theme, $severity }) => {
    const styles = {
        info: `
        background: ${theme.colors.info}20;
        color: ${theme.colors.info};
      `,
        warning: `
        background: ${theme.colors.warning}20;
        color: ${theme.colors.warning};
      `,
        error: `
        background: ${theme.colors.error}20;
        color: ${theme.colors.error};
      `,
        critical: `
        background: ${theme.colors.error};
        color: white;
      `
    };
    return styles[$severity] || styles.info;
}}
`;
const ExpandButton = styled.button `
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  padding: 4px;
  
  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;
const EventContent = styled(motion.div) `
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;
const DetailSection = styled.div `
  margin-bottom: 16px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;
const DetailTitle = styled.h4 `
  font-size: 14px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 8px;
`;
const DetailGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
`;
const DetailItem = styled.div `
  display: flex;
  flex-direction: column;
  gap: 4px;
`;
const DetailLabel = styled.span `
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const DetailValue = styled.span `
  font-size: 13px;
  color: ${({ theme }) => theme.colors.text};
  font-family: 'Monaco', 'Consolas', monospace;
`;
const ChangesList = styled.div `
  display: flex;
  flex-direction: column;
  gap: 8px;
`;
const ChangeItem = styled.div `
  display: grid;
  grid-template-columns: 150px 1fr 1fr;
  gap: 12px;
  padding: 8px;
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 4px;
  font-size: 13px;
`;
const ChangeField = styled.span `
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
`;
const OldValue = styled.span `
  color: ${({ theme }) => theme.colors.error};
  text-decoration: line-through;
`;
const NewValue = styled.span `
  color: ${({ theme }) => theme.colors.success};
`;
const LoadMoreButton = styled(Button) `
  width: 100%;
  margin-top: 20px;
`;
const EmptyState = styled.div `
  text-align: center;
  padding: 60px 20px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const EmptyIcon = styled.div `
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
`;
// Helper functions
const getCategoryIcon = (category) => {
    const icons = {
        auth: _jsx(Lock, { size: 20 }),
        data: _jsx(Database, { size: 20 }),
        system: _jsx(Settings, { size: 20 }),
        claim: _jsx(FileText, { size: 20 }),
        appeal: _jsx(FileText, { size: 20 }),
        config: _jsx(Settings, { size: 20 }),
        security: _jsx(Shield, { size: 20 })
    };
    return icons[category] || _jsx(Activity, { size: 20 });
};
const getSeverityIcon = (severity) => {
    const icons = {
        info: _jsx(Info, { size: 16 }),
        warning: _jsx(AlertCircle, { size: 16 }),
        error: _jsx(XCircle, { size: 16 }),
        critical: _jsx(AlertCircle, { size: 16 })
    };
    return icons[severity] || _jsx(Info, { size: 16 });
};
// Mock data generator
const generateMockEvents = () => {
    const actions = {
        auth: ['Login', 'Logout', 'Password Change', 'MFA Enabled', 'Account Locked'],
        data: ['Export Data', 'Import Data', 'Delete Records', 'Bulk Update'],
        system: ['Configuration Change', 'Service Restart', 'Backup Created'],
        claim: ['Claim Created', 'Claim Updated', 'Claim Approved', 'Claim Denied'],
        appeal: ['Appeal Submitted', 'Appeal Reviewed', 'Appeal Approved'],
        config: ['Settings Updated', 'Role Modified', 'Permission Changed'],
        security: ['Suspicious Activity', 'Access Denied', 'IP Blocked']
    };
    const users = [
        { id: 'usr_1', name: 'John Smith', role: 'Admin' },
        { id: 'usr_2', name: 'Sarah Johnson', role: 'Manager' },
        { id: 'usr_3', name: 'Mike Davis', role: 'Analyst' },
        { id: 'usr_4', name: 'Emily Brown', role: 'Auditor' }
    ];
    const events = [];
    for (let i = 0; i < 50; i++) {
        const category = Object.keys(actions)[Math.floor(Math.random() * Object.keys(actions).length)];
        const user = users[Math.floor(Math.random() * users.length)];
        const severity = ['info', 'warning', 'error', 'critical'][Math.floor(Math.random() * 4)];
        events.push({
            id: `evt_${i}`,
            timestamp: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
            userId: user.id,
            userName: user.name,
            userRole: user.role,
            action: actions[category][Math.floor(Math.random() * actions[category].length)],
            category,
            severity,
            resource: `${category}_resource_${Math.floor(Math.random() * 100)}`,
            resourceId: `res_${Math.floor(Math.random() * 1000)}`,
            details: {
                browser: 'Chrome 120.0',
                os: 'Windows 10',
                location: 'New York, US'
            },
            ipAddress: `192.168.1.${Math.floor(Math.random() * 255)}`,
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            sessionId: `sess_${Math.floor(Math.random() * 10000)}`,
            changes: Math.random() > 0.5 ? [
                {
                    field: 'status',
                    oldValue: 'pending',
                    newValue: 'approved'
                },
                {
                    field: 'amount',
                    oldValue: '$1,234.56',
                    newValue: '$2,345.67'
                }
            ] : undefined,
            tags: ['compliance', 'audit']
        });
    }
    return events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};
export const AuditTrailViewer = () => {
    const [events, setEvents] = useState([]);
    const [expandedEvents, setExpandedEvents] = useState(new Set());
    const [filters, setFilters] = useState({
        dateRange: 'week',
        categories: [],
        severities: [],
        users: [],
        searchQuery: ''
    });
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const pageSize = 20;
    // Load mock data
    useEffect(() => {
        setLoading(true);
        setTimeout(() => {
            setEvents(generateMockEvents());
            setLoading(false);
        }, 500);
    }, []);
    // Filter events
    const filteredEvents = useMemo(() => {
        return events.filter(event => {
            // Date range filter
            const eventDate = parseISO(event.timestamp);
            let dateMatch = true;
            if (filters.dateRange === 'today') {
                dateMatch = isWithinInterval(eventDate, {
                    start: new Date().setHours(0, 0, 0, 0),
                    end: new Date()
                });
            }
            else if (filters.dateRange === 'week') {
                dateMatch = isWithinInterval(eventDate, {
                    start: subDays(new Date(), 7),
                    end: new Date()
                });
            }
            else if (filters.dateRange === 'month') {
                dateMatch = isWithinInterval(eventDate, {
                    start: subDays(new Date(), 30),
                    end: new Date()
                });
            }
            // Category filter
            const categoryMatch = filters.categories.length === 0 ||
                filters.categories.includes(event.category);
            // Severity filter
            const severityMatch = filters.severities.length === 0 ||
                filters.severities.includes(event.severity);
            // User filter
            const userMatch = filters.users.length === 0 ||
                filters.users.includes(event.userId);
            // Search filter
            const searchMatch = filters.searchQuery === '' ||
                event.action.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
                event.userName.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
                event.resource.toLowerCase().includes(filters.searchQuery.toLowerCase());
            return dateMatch && categoryMatch && severityMatch && userMatch && searchMatch;
        });
    }, [events, filters]);
    // Paginated events
    const paginatedEvents = filteredEvents.slice(0, page * pageSize);
    const hasMore = paginatedEvents.length < filteredEvents.length;
    const toggleEventExpansion = (eventId) => {
        setExpandedEvents(prev => {
            const newSet = new Set(prev);
            if (newSet.has(eventId)) {
                newSet.delete(eventId);
            }
            else {
                newSet.add(eventId);
            }
            return newSet;
        });
    };
    const handleExport = () => {
        const csv = [
            ['Timestamp', 'User', 'Action', 'Category', 'Severity', 'Resource', 'IP Address'],
            ...filteredEvents.map(event => [
                event.timestamp,
                event.userName,
                event.action,
                event.category,
                event.severity,
                event.resource,
                event.ipAddress
            ])
        ].map(row => row.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit-trail-${format(new Date(), 'yyyy-MM-dd')}.csv`;
        a.click();
    };
    return (_jsxs(Container, { children: [_jsxs(Header, { children: [_jsxs(Title, { children: [_jsx(Shield, { size: 24 }), "Audit Trail"] }), _jsxs(Controls, { children: [_jsxs(Button, { onClick: () => setEvents(generateMockEvents()), children: [_jsx(RefreshCw, { size: 16 }), "Refresh"] }), _jsxs(Button, { "$variant": "primary", onClick: handleExport, children: [_jsx(Download, { size: 16 }), "Export"] })] })] }), _jsxs(FilterBar, { children: [_jsxs(SearchInput, { children: [_jsx(SearchIcon, { size: 18 }), _jsx(Input, { type: "text", placeholder: "Search events...", value: filters.searchQuery, onChange: (e) => setFilters(prev => ({ ...prev, searchQuery: e.target.value })) })] }), _jsxs(FilterChip, { "$active": filters.dateRange === 'today', onClick: () => setFilters(prev => ({ ...prev, dateRange: 'today' })), children: [_jsx(Calendar, { size: 14 }), "Today"] }), _jsxs(FilterChip, { "$active": filters.dateRange === 'week', onClick: () => setFilters(prev => ({ ...prev, dateRange: 'week' })), children: [_jsx(Calendar, { size: 14 }), "Last 7 Days"] }), _jsxs(FilterChip, { "$active": filters.dateRange === 'month', onClick: () => setFilters(prev => ({ ...prev, dateRange: 'month' })), children: [_jsx(Calendar, { size: 14 }), "Last 30 Days"] }), _jsxs(FilterChip, { "$active": filters.severities.includes('critical'), onClick: () => setFilters(prev => ({
                            ...prev,
                            severities: prev.severities.includes('critical')
                                ? prev.severities.filter(s => s !== 'critical')
                                : [...prev.severities, 'critical']
                        })), children: [_jsx(AlertCircle, { size: 14 }), "Critical Only"] })] }), loading ? (_jsxs(EmptyState, { children: [_jsx(RefreshCw, { size: 48, className: "animate-spin" }), _jsx("div", { children: "Loading audit events..." })] })) : paginatedEvents.length === 0 ? (_jsxs(EmptyState, { children: [_jsx(EmptyIcon, { children: _jsx(Shield, { size: 48 }) }), _jsx("div", { children: "No audit events found" }), _jsx("div", { style: { fontSize: '14px', marginTop: '8px' }, children: "Try adjusting your filters or search criteria" })] })) : (_jsxs(_Fragment, { children: [_jsx(EventList, { children: _jsx(AnimatePresence, { children: paginatedEvents.map((event) => (_jsxs(EventCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -20 }, transition: { duration: 0.2 }, children: [_jsxs(EventHeader, { children: [_jsxs(EventInfo, { children: [_jsx(CategoryIcon, { "$category": event.category, children: getCategoryIcon(event.category) }), _jsxs(EventDetails, { children: [_jsx(EventTitle, { children: event.action }), _jsxs(EventMeta, { children: [_jsxs(MetaItem, { children: [_jsx(User, { size: 14 }), event.userName, " (", event.userRole, ")"] }), _jsxs(MetaItem, { children: [_jsx(Clock, { size: 14 }), format(parseISO(event.timestamp), 'MMM d, yyyy h:mm a')] }), _jsx(MetaItem, { children: event.resource })] })] })] }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: '8px' }, children: [_jsxs(SeverityBadge, { "$severity": event.severity, children: [getSeverityIcon(event.severity), event.severity.toUpperCase()] }), _jsx(ExpandButton, { onClick: () => toggleEventExpansion(event.id), children: expandedEvents.has(event.id) ? (_jsx(ChevronDown, { size: 20 })) : (_jsx(ChevronRight, { size: 20 })) })] })] }), _jsx(AnimatePresence, { children: expandedEvents.has(event.id) && (_jsxs(EventContent, { initial: { height: 0, opacity: 0 }, animate: { height: 'auto', opacity: 1 }, exit: { height: 0, opacity: 0 }, transition: { duration: 0.2 }, children: [_jsxs(DetailSection, { children: [_jsx(DetailTitle, { children: "Event Details" }), _jsxs(DetailGrid, { children: [_jsxs(DetailItem, { children: [_jsx(DetailLabel, { children: "Event ID" }), _jsx(DetailValue, { children: event.id })] }), _jsxs(DetailItem, { children: [_jsx(DetailLabel, { children: "Session ID" }), _jsx(DetailValue, { children: event.sessionId })] }), _jsxs(DetailItem, { children: [_jsx(DetailLabel, { children: "IP Address" }), _jsx(DetailValue, { children: event.ipAddress })] }), _jsxs(DetailItem, { children: [_jsx(DetailLabel, { children: "Resource ID" }), _jsx(DetailValue, { children: event.resourceId })] })] })] }), event.changes && event.changes.length > 0 && (_jsxs(DetailSection, { children: [_jsx(DetailTitle, { children: "Changes Made" }), _jsx(ChangesList, { children: event.changes.map((change, index) => (_jsxs(ChangeItem, { children: [_jsx(ChangeField, { children: change.field }), _jsx(OldValue, { children: change.oldValue }), _jsx(NewValue, { children: change.newValue })] }, index))) })] })), _jsxs(DetailSection, { children: [_jsx(DetailTitle, { children: "Additional Information" }), _jsxs(DetailGrid, { children: [_jsxs(DetailItem, { children: [_jsx(DetailLabel, { children: "Browser" }), _jsx(DetailValue, { children: event.details.browser })] }), _jsxs(DetailItem, { children: [_jsx(DetailLabel, { children: "Operating System" }), _jsx(DetailValue, { children: event.details.os })] }), _jsxs(DetailItem, { children: [_jsx(DetailLabel, { children: "Location" }), _jsx(DetailValue, { children: event.details.location })] }), _jsxs(DetailItem, { children: [_jsx(DetailLabel, { children: "Tags" }), _jsx(DetailValue, { children: event.tags?.join(', ') || 'None' })] })] })] })] })) })] }, event.id))) }) }), hasMore && (_jsx(LoadMoreButton, { onClick: () => setPage(prev => prev + 1), children: "Load More Events" }))] }))] }));
};
// Export with role-based access control
export const AuditTrailViewerWithRBAC = ({ requiredRole = 'auditor' }) => {
    const userRole = localStorage.getItem('userRole') || 'viewer';
    const allowedRoles = ['admin', 'auditor', 'compliance'];
    if (!allowedRoles.includes(userRole) && userRole !== requiredRole) {
        return (_jsx(Container, { children: _jsxs(EmptyState, { children: [_jsx(EmptyIcon, { children: _jsx(Lock, { size: 48 }) }), _jsx("div", { children: "Access Denied" }), _jsx("div", { style: { fontSize: '14px', marginTop: '8px' }, children: "You don't have permission to view audit trails" })] }) }));
    }
    return _jsx(AuditTrailViewer, {});
};
