import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

// Helper hook for data fetching without React Query
function useDataFetch<T>(
    fetchFn: () => Promise<T>,
    dependencies: any[] = []
) {
    const [data, setData] = useState<T | undefined>(undefined);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const refetch = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await fetchFn();
            setData(result);
        } catch (err) {
            setError(err as Error);
        } finally {
            setIsLoading(false);
        }
    }, [fetchFn]);

    useEffect(() => {
        refetch();
    }, dependencies);

    return { data, isLoading, error, refetch };
}

// Dashboard Queries
export const useExecutiveMetrics = () => {
    return useDataFetch(async () => {
        console.log('[useExecutiveMetrics] Fetching executive metrics...');
        try {
            const data = await api.dashboard.getExecutiveMetrics();
            console.log('[useExecutiveMetrics] Data received:', data);
            return data;
        } catch (error) {
            console.error('[useExecutiveMetrics] Error:', error);
            throw error;
        }
    });
};

export const useAlerts = () => {
    return useDataFetch(() => api.dashboard.getAlerts());
};

export const useInsights = () => {
    return useDataFetch(() => api.dashboard.getInsights());
};

// Claims Queries
export const useClaims = (filters?: any) => {
    return useDataFetch(() => api.appeals.getAppeals(filters), [filters]);
};

export const useClaim = (id: string) => {
    const [data, setData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        if (!id) return;
        
        const fetchData = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const result = await api.appeals.getAppeals({ id });
                setData(result);
            } catch (err) {
                setError(err as Error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [id]);

    return { data, isLoading, error };
};

// Appeals Queries
export const useAppeals = (filters?: any) => {
    return useDataFetch(() => api.appeals.getAppeals(filters), [filters]);
};

export const useAppeal = (id: string) => {
    const [data, setData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        if (!id) return;
        
        const fetchData = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const result = await api.appeals.getAppeals({ id });
                setData(result);
            } catch (err) {
                setError(err as Error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [id]);

    return { data, isLoading, error };
};

// Analytics Queries
export const useHeatmapData = (type: string, period?: string) => {
    return useDataFetch(async () => {
        console.log('[useHeatmapData] Fetching heatmap data for type:', type);
        try {
            const data = await api.analytics.getHeatmapData(type);
            console.log('[useHeatmapData] Data received:', data);
            return data;
        } catch (error) {
            console.error('[useHeatmapData] Error:', error);
            throw error;
        }
    }, [type, period]);
};

export const usePerformanceMetrics = (period?: string) => {
    return useDataFetch(async () => {
        console.log('[usePerformanceMetrics] Fetching performance metrics for period:', period);
        try {
            const data = await api.analytics.getPerformanceMetrics(period);
            console.log('[usePerformanceMetrics] Data received:', data);
            return data;
        } catch (error) {
            console.error('[usePerformanceMetrics] Error:', error);
            throw error;
        }
    }, [period]);
};

// AI Agents Queries
export const useAgents = () => {
    return useDataFetch(async () => {
        // For now, return mock data until backend is connected
        return [
            {
                id: '1',
                name: 'ClaimIQ Score Generator',
                type: 'ML_PREDICTOR',
                status: 'IDLE',
                successRate: 94.5,
                totalRuns: 1247,
                lastRunAt: new Date().toISOString(),
            },
            {
                id: '2',
                name: 'Denial Pattern Analyzer',
                type: 'FRAUD_DETECTOR',
                status: 'RUNNING',
                successRate: 91.2,
                totalRuns: 892,
                lastRunAt: new Date().toISOString(),
            },
            {
                id: '3',
                name: 'Appeal Success Predictor',
                type: 'APPEAL_ANALYZER',
                status: 'IDLE',
                successRate: 88.7,
                totalRuns: 654,
                lastRunAt: new Date().toISOString(),
            },
            {
                id: '4',
                name: 'Documentation Validator',
                type: 'RULE_ENGINE',
                status: 'IDLE',
                successRate: 96.3,
                totalRuns: 2103,
                lastRunAt: new Date().toISOString(),
            },
            {
                id: '5',
                name: 'Compliance Monitor',
                type: 'COMPLIANCE',
                status: 'RUNNING',
                successRate: 99.1,
                totalRuns: 3421,
                lastRunAt: new Date().toISOString(),
            },
            {
                id: '6',
                name: 'Revenue Impact Analyzer',
                type: 'FINANCIAL',
                status: 'MAINTENANCE',
                successRate: 92.8,
                totalRuns: 987,
                lastRunAt: new Date().toISOString(),
            }
        ];
    });
};

// Mutations - Simple implementation without React Query
export const useCreateClaim = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const mutate = async (data: any) => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await api.appeals.createAppeal(data);
            return result;
        } catch (err) {
            setError(err as Error);
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    return { mutate, isLoading, error };
};

export const useUpdateClaim = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const mutate = async ({ id, data }: { id: string; data: any }) => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await api.appeals.updateAppeal(id, data);
            return result;
        } catch (err) {
            setError(err as Error);
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    return { mutate, isLoading, error };
};

export const useCreateAppeal = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const mutate = async (data: any) => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await api.appeals.createAppeal(data);
            return result;
        } catch (err) {
            setError(err as Error);
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    return { mutate, isLoading, error };
};

export const useUpdateAppeal = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const mutate = async ({ id, data }: { id: string; data: any }) => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await api.appeals.updateAppeal(id, data);
            return result;
        } catch (err) {
            setError(err as Error);
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    return { mutate, isLoading, error };
};

// Real-time subscriptions
export const useRealtimeUpdates = (channel: string, callback: (data: any) => void) => {
    // This would connect to WebSocket in real implementation
    // For now, just simulate updates
    return {
        subscribe: () => {
            console.log(`Subscribing to ${channel}`);
        },
        unsubscribe: () => {
            console.log(`Unsubscribing from ${channel}`);
        },
    };
};