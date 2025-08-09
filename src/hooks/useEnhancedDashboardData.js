/**
 * Enhanced Dashboard Data Hooks
 * Integrates with useAPIPreloader for caching and performance
 */
import { useEffect, useState } from 'react';
import { useAPIPreloader } from './useAPIPreloader';
// Default initial data to show immediately
const DEFAULT_METRICS = {
    totalSavings: 2500000,
    roi: 285,
    activeAgents: 12,
    todaysImpact: 125000,
    savingsGenerated: '+$125K generated today',
    claimsProcessed: 1847,
    claimsCount: '1,847 claims today',
    aiAccuracy: 96.5,
    performanceStatus: 'Above target'
};
const DEFAULT_ALERTS = [
    {
        id: 'default-1',
        severity: 'info',
        title: 'Loading real-time alerts...',
        description: 'Fetching latest system alerts',
        action: 'View',
        claims: 'Loading...'
    }
];
const DEFAULT_INSIGHTS = [
    {
        id: 'default-1',
        title: 'Revenue Recovery',
        metric: '$2.5M',
        description: 'Total savings this month',
        category: 'financial'
    },
    {
        id: 'default-2',
        title: 'Claims Processed',
        metric: '14.2K',
        description: 'Monthly volume',
        category: 'operational'
    },
    {
        id: 'default-3',
        title: 'AI Accuracy',
        metric: '96.5%',
        description: 'Model performance',
        category: 'performance'
    },
    {
        id: 'default-4',
        title: 'Processing Time',
        metric: '1.2s',
        description: 'Average per claim',
        category: 'efficiency'
    }
];
const DEFAULT_USE_CASES = [
    {
        id: 'default-1',
        title: 'Loading AI Use Cases...',
        description: 'Fetching available automation workflows',
        status: 'idle'
    }
];
// Enhanced hook for dashboard metrics with caching
export const useEnhancedDashboardMetrics = () => {
    const { preloadEndpoint, getCachedData, isPreloading } = useAPIPreloader();
    const [data, setData] = useState(DEFAULT_METRICS);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    useEffect(() => {
        const loadMetrics = async () => {
            try {
                // Check cache first
                const cached = await getCachedData('/api/dashboard/metrics');
                if (cached) {
                    setData(cached);
                    // Still fetch fresh data in background
                    preloadEndpoint('/api/dashboard/metrics', 'low', {
                        ttl: 60000 // 1 minute cache
                    }).then(fresh => {
                        if (fresh)
                            setData(fresh);
                    });
                }
                else {
                    // No cache, fetch with loading state
                    setIsLoading(true);
                    const metrics = await preloadEndpoint('/api/dashboard/metrics', 'high', {
                        ttl: 60000
                    });
                    setData(metrics || DEFAULT_METRICS);
                }
            }
            catch (err) {
                setError(err);
                console.error('Failed to load metrics:', err);
            }
            finally {
                setIsLoading(false);
            }
        };
        loadMetrics();
    }, [preloadEndpoint, getCachedData]);
    const refetch = async () => {
        setIsLoading(true);
        try {
            const metrics = await preloadEndpoint('/api/dashboard/metrics', 'high', {
                force: true,
                ttl: 60000
            });
            setData(metrics || DEFAULT_METRICS);
            setError(null);
        }
        catch (err) {
            setError(err);
        }
        finally {
            setIsLoading(false);
        }
    };
    return { data, isLoading: isLoading || isPreloading, error, refetch };
};
// Enhanced hook for dashboard alerts with caching
export const useEnhancedDashboardAlerts = () => {
    const { preloadEndpoint, getCachedData, isPreloading } = useAPIPreloader();
    const [data, setData] = useState(DEFAULT_ALERTS);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    useEffect(() => {
        const loadAlerts = async () => {
            try {
                const cached = await getCachedData('/api/dashboard/alerts');
                if (cached) {
                    setData(cached);
                    // Fetch fresh in background
                    preloadEndpoint('/api/dashboard/alerts', 'low', {
                        ttl: 30000 // 30 seconds cache for alerts
                    }).then(fresh => {
                        if (fresh)
                            setData(fresh);
                    });
                }
                else {
                    setIsLoading(true);
                    const alerts = await preloadEndpoint('/api/dashboard/alerts', 'high', {
                        ttl: 30000
                    });
                    setData(alerts || DEFAULT_ALERTS);
                }
            }
            catch (err) {
                setError(err);
            }
            finally {
                setIsLoading(false);
            }
        };
        loadAlerts();
    }, [preloadEndpoint, getCachedData]);
    const refetch = async () => {
        setIsLoading(true);
        try {
            const alerts = await preloadEndpoint('/api/dashboard/alerts', 'high', {
                force: true,
                ttl: 30000
            });
            setData(alerts || DEFAULT_ALERTS);
            setError(null);
        }
        catch (err) {
            setError(err);
        }
        finally {
            setIsLoading(false);
        }
    };
    return { data, isLoading: isLoading || isPreloading, error, refetch };
};
// Enhanced hook for dashboard insights with caching
export const useEnhancedDashboardInsights = () => {
    const { preloadEndpoint, getCachedData, isPreloading } = useAPIPreloader();
    const [data, setData] = useState(DEFAULT_INSIGHTS);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    useEffect(() => {
        const loadInsights = async () => {
            try {
                const cached = await getCachedData('/api/dashboard/insights');
                if (cached) {
                    setData(cached);
                    preloadEndpoint('/api/dashboard/insights', 'low', {
                        ttl: 120000 // 2 minutes cache
                    }).then(fresh => {
                        if (fresh)
                            setData(fresh);
                    });
                }
                else {
                    setIsLoading(true);
                    const insights = await preloadEndpoint('/api/dashboard/insights', 'medium', {
                        ttl: 120000
                    });
                    setData(insights || DEFAULT_INSIGHTS);
                }
            }
            catch (err) {
                setError(err);
            }
            finally {
                setIsLoading(false);
            }
        };
        loadInsights();
    }, [preloadEndpoint, getCachedData]);
    const refetch = async () => {
        setIsLoading(true);
        try {
            const insights = await preloadEndpoint('/api/dashboard/insights', 'high', {
                force: true,
                ttl: 120000
            });
            setData(insights || DEFAULT_INSIGHTS);
            setError(null);
        }
        catch (err) {
            setError(err);
        }
        finally {
            setIsLoading(false);
        }
    };
    return { data, isLoading: isLoading || isPreloading, error, refetch };
};
// Enhanced hook for AI use cases with caching
export const useEnhancedAIUseCases = () => {
    const { preloadEndpoint, getCachedData, isPreloading } = useAPIPreloader();
    const [data, setData] = useState(DEFAULT_USE_CASES);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    useEffect(() => {
        const loadUseCases = async () => {
            try {
                const cached = await getCachedData('/api/ai/use-cases');
                if (cached) {
                    setData(cached);
                }
                else {
                    setIsLoading(true);
                    const useCases = await preloadEndpoint('/api/ai/use-cases', 'medium', {
                        ttl: 300000 // 5 minutes cache
                    });
                    setData(useCases || DEFAULT_USE_CASES);
                }
            }
            catch (err) {
                setError(err);
            }
            finally {
                setIsLoading(false);
            }
        };
        loadUseCases();
    }, [preloadEndpoint, getCachedData]);
    return { data, isLoading: isLoading || isPreloading, error };
};
// Note: Preloading should be done within components using the hook
// This is just a placeholder for the API endpoints that would be preloaded
export const DASHBOARD_ENDPOINTS = {
    metrics: '/api/dashboard/metrics',
    alerts: '/api/dashboard/alerts',
    insights: '/api/dashboard/insights',
    useCases: '/api/ai/use-cases'
};
