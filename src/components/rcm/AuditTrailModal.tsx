import React, { useState, useEffect, useMemo } from 'react';
import { useKokaviyahsGuard } from '../../hooks/useKokaviyahsGuard';
import { showToast } from '../ErrorHandling';

interface AuditEntry {
    id: string;
    timestamp: Date;
    user: string;
    action: string;
    details: string;
    agentId?: string;
    agentName?: string;
    result?: 'success' | 'failure' | 'pending';
    category?: 'claim' | 'system' | 'user' | 'agent';
    metadata?: Record<string, any>;
}

interface AuditTrailModalProps {
    isOpen: boolean;
    onClose: () => void;
    claimId?: string;
    title?: string;
}

export const AuditTrailModal: React.FC<AuditTrailModalProps> = ({
    isOpen,
    onClose,
    claimId,
    title = 'Audit Trail'
}) => {
    const [entries, setEntries] = useState<AuditEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState({
        dateFrom: '',
        dateTo: '',
        actionType: 'all',
        user: 'all',
        result: 'all'
    });
    const [searchTerm, setSearchTerm] = useState('');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
    
    const { sendAgentMessage } = useKokaviyahsGuard();

    useEffect(() => {
        if (isOpen) {
            fetchAuditEntries();
            // Set up real-time updates
            const interval = setInterval(fetchAuditEntries, 5000);
            return () => clearInterval(interval);
        }
    }, [isOpen, claimId]);

    const fetchAuditEntries = async () => {
        try {
            const response = await sendAgentMessage('audit-agent', {
                type: 'QUERY',
                payload: {
                    action: 'get_audit_trail',
                    claimId: claimId,
                    limit: 100
                }
            });

            if (response.success && response.data) {
                setEntries(response.data.entries || []);
            }
        } catch (error) {
            console.error('Failed to fetch audit entries:', error);
        } finally {
            setLoading(false);
        }
    };

    // Filter and sort entries
    const filteredEntries = useMemo(() => {
        let filtered = [...entries];

        // Apply search filter
        if (searchTerm) {
            filtered = filtered.filter(entry =>
                entry.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
                entry.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
                entry.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
                entry.agentName?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Apply date filter
        if (filter.dateFrom) {
            const fromDate = new Date(filter.dateFrom);
            filtered = filtered.filter(entry => new Date(entry.timestamp) >= fromDate);
        }
        if (filter.dateTo) {
            const toDate = new Date(filter.dateTo);
            toDate.setHours(23, 59, 59, 999);
            filtered = filtered.filter(entry => new Date(entry.timestamp) <= toDate);
        }

        // Apply action type filter
        if (filter.actionType !== 'all') {
            filtered = filtered.filter(entry => entry.category === filter.actionType);
        }

        // Apply user filter
        if (filter.user !== 'all') {
            filtered = filtered.filter(entry => entry.user === filter.user);
        }

        // Apply result filter
        if (filter.result !== 'all') {
            filtered = filtered.filter(entry => entry.result === filter.result);
        }

        // Sort by timestamp
        filtered.sort((a, b) => {
            const dateA = new Date(a.timestamp).getTime();
            const dateB = new Date(b.timestamp).getTime();
            return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
        });

        return filtered;
    }, [entries, searchTerm, filter, sortOrder]);

    // Get unique users for filter dropdown
    const uniqueUsers = useMemo(() => {
        const users = new Set(entries.map(entry => entry.user));
        return Array.from(users);
    }, [entries]);

    const formatTimestamp = (date: Date) => {
        return new Date(date).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    const getResultIcon = (result?: string) => {
        switch (result) {
            case 'success':
                return <span className="text-green-500">✓</span>;
            case 'failure':
                return <span className="text-red-500">✗</span>;
            case 'pending':
                return <span className="text-yellow-500">⏳</span>;
            default:
                return <span className="text-gray-400">•</span>;
        }
    };

    const getCategoryColor = (category?: string) => {
        switch (category) {
            case 'claim':
                return 'bg-blue-100 text-blue-800';
            case 'system':
                return 'bg-purple-100 text-purple-800';
            case 'user':
                return 'bg-green-100 text-green-800';
            case 'agent':
                return 'bg-orange-100 text-orange-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const handleExport = async (format: 'csv' | 'json') => {
        try {
            if (format === 'csv') {
                const headers = ['Timestamp', 'User', 'Action', 'Details', 'Agent', 'Result'];
                const rows = filteredEntries.map(entry => [
                    formatTimestamp(entry.timestamp),
                    entry.user,
                    entry.action,
                    entry.details,
                    entry.agentName || '',
                    entry.result || ''
                ]);

                const csvContent = [
                    headers.join(','),
                    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
                ].join('\n');

                const blob = new Blob([csvContent], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `audit-trail-${new Date().toISOString().split('T')[0]}.csv`;
                a.click();
                URL.revokeObjectURL(url);
            } else {
                const jsonContent = JSON.stringify(filteredEntries, null, 2);
                const blob = new Blob([jsonContent], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `audit-trail-${new Date().toISOString().split('T')[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
            }

            showToast({
                type: 'success',
                title: 'Export successful',
                message: `Audit trail exported as ${format.toUpperCase()}`
            });
        } catch (error) {
            showToast({
                type: 'error',
                title: 'Export failed',
                message: 'Unable to export audit trail'
            });
        }
    };

    const handleClearFilters = () => {
        setFilter({
            dateFrom: '',
            dateTo: '',
            actionType: 'all',
            user: 'all',
            result: 'all'
        });
        setSearchTerm('');
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white p-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl font-bold">{title}</h2>
                            {claimId && (
                                <p className="text-indigo-200 mt-1">Claim #{claimId}</p>
                            )}
                        </div>
                        <button
                            onClick={onClose}
                            className="text-white hover:text-gray-200 transition-colors"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <div className="p-4 border-b border-gray-200 bg-gray-50">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Search */}
                        <div className="lg:col-span-2">
                            <input
                                type="text"
                                placeholder="Search audit entries..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            />
                        </div>

                        {/* Date Range */}
                        <div className="flex space-x-2">
                            <input
                                type="date"
                                value={filter.dateFrom}
                                onChange={(e) => setFilter({ ...filter, dateFrom: e.target.value })}
                                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                placeholder="From"
                            />
                            <input
                                type="date"
                                value={filter.dateTo}
                                onChange={(e) => setFilter({ ...filter, dateTo: e.target.value })}
                                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                placeholder="To"
                            />
                        </div>

                        {/* Action Type Filter */}
                        <select
                            value={filter.actionType}
                            onChange={(e) => setFilter({ ...filter, actionType: e.target.value })}
                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        >
                            <option value="all">All Actions</option>
                            <option value="claim">Claim Actions</option>
                            <option value="system">System Actions</option>
                            <option value="user">User Actions</option>
                            <option value="agent">Agent Actions</option>
                        </select>

                        {/* User Filter */}
                        <select
                            value={filter.user}
                            onChange={(e) => setFilter({ ...filter, user: e.target.value })}
                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        >
                            <option value="all">All Users</option>
                            {uniqueUsers.map(user => (
                                <option key={user} value={user}>{user}</option>
                            ))}
                        </select>

                        {/* Result Filter */}
                        <select
                            value={filter.result}
                            onChange={(e) => setFilter({ ...filter, result: e.target.value })}
                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        >
                            <option value="all">All Results</option>
                            <option value="success">Success</option>
                            <option value="failure">Failure</option>
                            <option value="pending">Pending</option>
                        </select>

                        {/* Sort Order */}
                        <button
                            onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
                            className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center justify-center space-x-2"
                        >
                            <span>Sort</span>
                            <svg className={`w-4 h-4 transform ${sortOrder === 'asc' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>

                        {/* Clear Filters */}
                        <button
                            onClick={handleClearFilters}
                            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                        >
                            Clear Filters
                        </button>
                    </div>

                    {/* Export Buttons */}
                    <div className="mt-4 flex justify-end space-x-2">
                        <button
                            onClick={() => handleExport('csv')}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center space-x-2"
                        >
                            <span>📊</span>
                            <span>Export CSV</span>
                        </button>
                        <button
                            onClick={() => handleExport('json')}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                        >
                            <span>📄</span>
                            <span>Export JSON</span>
                        </button>
                    </div>
                </div>

                {/* Audit Entries */}
                <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 300px)' }}>
                    {loading ? (
                        <div className="text-center py-12">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                            <p className="mt-4 text-gray-600">Loading audit entries...</p>
                        </div>
                    ) : filteredEntries.length === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-gray-500">No audit entries found</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {filteredEntries.map((entry) => (
                                <div key={entry.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                                    <div className="flex items-start space-x-3">
                                        <div className="flex-shrink-0 mt-1">
                                            {getResultIcon(entry.result)}
                                        </div>
                                        
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center space-x-3">
                                                    <p className="text-sm font-semibold text-gray-900">
                                                        {entry.action}
                                                    </p>
                                                    {entry.category && (
                                                        <span className={`px-2 py-1 text-xs rounded-full ${getCategoryColor(entry.category)}`}>
                                                            {entry.category}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-gray-500">
                                                    {formatTimestamp(entry.timestamp)}
                                                </p>
                                            </div>
                                            
                                            <p className="text-sm text-gray-600 mb-2">
                                                {entry.details}
                                            </p>
                                            
                                            <div className="flex items-center space-x-4 text-xs text-gray-500">
                                                <span className="flex items-center space-x-1">
                                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                    </svg>
                                                    <span>{entry.user}</span>
                                                </span>
                                                {entry.agentName && (
                                                    <span className="flex items-center space-x-1">
                                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                                        </svg>
                                                        <span>{entry.agentName}</span>
                                                    </span>
                                                )}
                                            </div>

                                            {entry.metadata && Object.keys(entry.metadata).length > 0 && (
                                                <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                                                    <details className="cursor-pointer">
                                                        <summary className="font-medium text-gray-700">Additional Details</summary>
                                                        <pre className="mt-2 text-gray-600 overflow-x-auto">
                                                            {JSON.stringify(entry.metadata, null, 2)}
                                                        </pre>
                                                    </details>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="border-t border-gray-200 px-6 py-4 bg-gray-50">
                    <div className="flex justify-between items-center">
                        <p className="text-sm text-gray-600">
                            Showing {filteredEntries.length} of {entries.length} entries
                        </p>
                        <div className="flex items-center space-x-2">
                            <span className="inline-flex items-center px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                                <span className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></span>
                                Live Updates
                            </span>
                            <button
                                onClick={onClose}
                                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};