import { useState, useEffect, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import io from 'socket.io-client';
import type { Socket } from 'socket.io-client';
import { httpClient } from '../services/api';

export interface AuditLog {
    id: string;
    type: 'success' | 'warning' | 'error' | 'info';
    action: string;
    userId: string;
    userName: string;
    timestamp: string;
    details: string;
    metadata: {
        ip: string;
        location: string;
        device: string;
        sessionId: string;
        endpoint?: string;
        method?: string;
        statusCode?: number;
    };
}

interface AuditLogsResponse {
    logs: AuditLog[];
    total: number;
    page: number;
    pageSize: number;
}

export const useAuditLogs = (filters?: {
    type?: string[];
    search?: string;
    startDate?: string;
    endDate?: string;
}) => {
    const [socket, setSocket] = useState<typeof Socket | null>(null);
    const [realtimeLogs, setRealtimeLogs] = useState<AuditLog[]>([]);
    const queryClient = useQueryClient();

    // Fetch initial logs
    const { data, isLoading, error, refetch } = useQuery<AuditLogsResponse>({
        queryKey: ['audit-logs', filters],
        queryFn: async () => {
            try {
                const params = new URLSearchParams();
                if (filters?.type?.length) {
                    params.append('types', filters.type.join(','));
                }
                if (filters?.search) {
                    params.append('search', filters.search);
                }
                if (filters?.startDate) {
                    params.append('startDate', filters.startDate);
                }
                if (filters?.endDate) {
                    params.append('endDate', filters.endDate);
                }

                const response = await httpClient.get<AuditLogsResponse>(
                    `/audit/logs?${params.toString()}`
                );
                return response;
            } catch (error) {
                // Return mock data if API is unavailable
                return generateMockAuditLogs();
            }
        },
        refetchInterval: 30000, // Refetch every 30 seconds
    });

    // Setup WebSocket connection for real-time updates
    useEffect(() => {
        const socketUrl = import.meta.env.VITE_WS_URL || 'http://localhost:3001';
        const newSocket = io(socketUrl, {
            transports: ['websocket'],
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
        });

        newSocket.on('connect', () => {
            console.log('Connected to audit log stream');
            newSocket.emit('subscribe', { channel: 'audit-logs' });
        });

        newSocket.on('audit-log', (log: AuditLog) => {
            setRealtimeLogs(prev => [log, ...prev].slice(0, 100)); // Keep last 100 logs

            // Update query cache
            queryClient.setQueryData(['audit-logs', filters], (old: AuditLogsResponse | undefined) => {
                if (!old) return old;
                return {
                    ...old,
                    logs: [log, ...old.logs].slice(0, old.pageSize),
                    total: old.total + 1,
                };
            });
        });

        newSocket.on('disconnect', () => {
            console.log('Disconnected from audit log stream');
        });

        setSocket(newSocket);

        return () => {
            newSocket.disconnect();
        };
    }, [filters, queryClient]);

    // Combine API logs with realtime logs
    const allLogs = [...realtimeLogs, ...(data?.logs || [])];
    const uniqueLogs = Array.from(new Map(allLogs.map(log => [log.id, log])).values());

    const exportLogs = useCallback(async () => {
        try {
            const response = await fetch('/api/audit/export', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
            });

            if (!response.ok) throw new Error('Export failed');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `audit-logs-${new Date().toISOString()}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Failed to export audit logs:', error);
        }
    }, []);

    return {
        logs: uniqueLogs,
        isLoading,
        error,
        refetch,
        exportLogs,
        isConnected: socket?.connected || false,
    };
};

// Generate mock audit logs for fallback
function generateMockAuditLogs(): AuditLogsResponse {
    const actions = [
        { type: 'success', action: 'Claim Approved', details: 'Claim #CLM-2024-0892 approved after AI review' },
        { type: 'warning', action: 'High Risk Access', details: 'Accessed sensitive patient data outside normal hours' },
        { type: 'error', action: 'Authentication Failed', details: 'Multiple failed login attempts detected' },
        { type: 'info', action: 'Report Generated', details: 'Monthly compliance report exported to PDF' },
        { type: 'success', action: 'Appeal Submitted', details: 'Appeal letter generated and submitted for claim #CLM-2024-0756' },
        { type: 'warning', action: 'Permission Changed', details: 'User role elevated to Administrator' },
        { type: 'info', action: 'Data Export', details: 'Exported 1,247 claim records to Excel' },
        { type: 'success', action: 'Compliance Check', details: 'All systems passed HIPAA compliance audit' },
    ];

    const users = [
        { id: 'user-1', name: 'John Smith' },
        { id: 'user-2', name: 'Sarah Johnson' },
        { id: 'user-3', name: 'Mike Williams' },
        { id: 'user-4', name: 'Emily Davis' },
        { id: 'system', name: 'System' },
    ];

    const logs = Array.from({ length: 20 }, (_, i) => {
        const actionData = actions[Math.floor(Math.random() * actions.length)];
        const user = users[Math.floor(Math.random() * users.length)];

        return {
            id: `log-${Date.now()}-${i}`,
            type: actionData.type as any,
            action: actionData.action,
            userId: user.id,
            userName: user.name,
            timestamp: new Date(Date.now() - Math.random() * 3600000).toISOString(),
            details: actionData.details,
            metadata: {
                ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
                location: 'New York, NY',
                device: 'Chrome on Windows',
                sessionId: `sess-${Math.random().toString(36).substr(2, 9)}`,
                endpoint: '/api/claims',
                method: 'POST',
                statusCode: 200,
            },
        };
    }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return {
        logs,
        total: logs.length,
        page: 1,
        pageSize: 50,
    };
}