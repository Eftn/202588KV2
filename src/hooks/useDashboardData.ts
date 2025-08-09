import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, useCallback } from 'react';
import api from '../services/api';

// Types
interface DashboardMetrics {
    totalSavings: number;
    roi: number;
    activeAgents: number;
    todaysImpact: number;
    claimsProcessed: number;
    aiAccuracy: number;
    savingsGenerated: string;
    claimsCount: string;
    performanceStatus: string;
}

interface Alert {
    id: number;
    severity: 'critical' | 'warning' | 'info';
    title: string;
    description: string;
    action: string;
    claims: string;
    timestamp: string;
}

interface Insight {
    id: number;
    title: string;
    icon: string;
    color: string;
    metric: string;
    description: string;
    action: string;
}

interface RevenueTrend {
    period: string;
    data: Array<{
        date: string;
        revenue: number;
        claims: number;
        denials: number;
        appeals: number;
    }>;
    summary: {
        totalRevenue: number;
        avgDailyRevenue: number;
        trend: number;
        projection: number;
    };
}

interface AISummary {
    lastUpdated: string;
    overallHealth: number;
    activeModels: number;
    totalPredictions: number;
    accuracyTrend: number;
    insights: Array<{
        type: 'success' | 'warning' | 'info';
        message: string;
        impact: string;
    }>;
    modelPerformance: Array<{
        id: string;
        name: string;
        accuracy: number;
        processingSpeed: number;
        status: string;
        trend: number;
    }>;
}

// Cache configuration
const CACHE_CONFIG = {
    metrics: {
        staleTime: 60 * 1000, // 1 minute
        cacheTime: 5 * 60 * 1000, // 5 minutes
        refetchInterval: 60 * 1000, // 1 minute
    },
    alerts: {
        staleTime: 30 * 1000, // 30 seconds
        cacheTime: 2 * 60 * 1000, // 2 minutes
        refetchInterval: 30 * 1000, // 30 seconds
    },
    insights: {
        staleTime: 5 * 60 * 1000, // 5 minutes
        cacheTime: 10 * 60 * 1000, // 10 minutes
        refetchInterval: false as const, // No automatic refetch
    },
    revenueTrends: {
        staleTime: 5 * 60 * 1000, // 5 minutes
        cacheTime: 15 * 60 * 1000, // 15 minutes
        refetchInterval: false as const,
    },
    aiSummary: {
        staleTime: 2 * 60 * 1000, // 2 minutes
        cacheTime: 5 * 60 * 1000, // 5 minutes
        refetchInterval: 2 * 60 * 1000, // 2 minutes
    },
};

// Custom hook for executive metrics
export const useDashboardMetrics = () => {
    return useQuery<DashboardMetrics>({
        queryKey: ['dashboard', 'metrics'],
        queryFn: async () => {
            try {
                const data = await api.dashboard.getExecutiveMetrics();
                return data;
            } catch (error) {
                console.error('[useDashboardMetrics] Error fetching metrics:', error);
                throw error;
            }
        },
        staleTime: CACHE_CONFIG.metrics.staleTime,
        gcTime: CACHE_CONFIG.metrics.cacheTime,
        refetchInterval: CACHE_CONFIG.metrics.refetchInterval,
        retry: 3,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    });
};

// Custom hook for alerts
export const useDashboardAlerts = () => {
    return useQuery<Alert[]>({
        queryKey: ['dashboard', 'alerts'],
        queryFn: () => api.dashboard.getAlerts(),
        staleTime: CACHE_CONFIG.alerts.staleTime,
        gcTime: CACHE_CONFIG.alerts.cacheTime,
        refetchInterval: CACHE_CONFIG.alerts.refetchInterval,
        retry: 2,
        retryDelay: 1000,
    });
};

// Custom hook for insights
export const useDashboardInsights = () => {
    return useQuery<Insight[]>({
        queryKey: ['dashboard', 'insights'],
        queryFn: () => api.dashboard.getInsights(),
        staleTime: CACHE_CONFIG.insights.staleTime,
        gcTime: CACHE_CONFIG.insights.cacheTime,
        refetchInterval: CACHE_CONFIG.insights.refetchInterval,
        retry: 2,
        retryDelay: 1000,
    });
};

// Custom hook for revenue trends
export const useRevenueTrends = (period: string = '30d') => {
    return useQuery<RevenueTrend>({
        queryKey: ['dashboard', 'revenue-trends', period],
        queryFn: () => api.dashboard.getRevenueTrends(),
        staleTime: CACHE_CONFIG.revenueTrends.staleTime,
        gcTime: CACHE_CONFIG.revenueTrends.cacheTime,
        refetchInterval: CACHE_CONFIG.revenueTrends.refetchInterval,
        retry: 2,
        retryDelay: 1000,
    });
};

// Custom hook for priority alerts
export const usePriorityAlerts = () => {
    return useQuery({
        queryKey: ['dashboard', 'priority-alerts'],
        queryFn: () => api.dashboard.getPriorityAlerts(),
        staleTime: CACHE_CONFIG.alerts.staleTime,
        gcTime: CACHE_CONFIG.alerts.cacheTime,
        refetchInterval: CACHE_CONFIG.alerts.refetchInterval,
        retry: 2,
        retryDelay: 1000,
    });
};

// Custom hook for AI summary
export const useAISummary = () => {
    return useQuery<AISummary>({
        queryKey: ['dashboard', 'ai-summary'],
        queryFn: () => api.dashboard.getAISummary(),
        staleTime: CACHE_CONFIG.aiSummary.staleTime,
        gcTime: CACHE_CONFIG.aiSummary.cacheTime,
        refetchInterval: CACHE_CONFIG.aiSummary.refetchInterval,
        retry: 2,
        retryDelay: 1000,
    });
};

// Custom hook for AI use cases
export const useAIUseCases = () => {
    return useQuery({
        queryKey: ['agents', 'use-cases'],
        queryFn: () => api.agents.getUseCases(),
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes
        retry: 2,
        retryDelay: 1000,
    });
};

// Combined dashboard data hook with error recovery
export const useDashboardData = () => {
    const queryClient = useQueryClient();

    const metrics = useDashboardMetrics();
    const alerts = useDashboardAlerts();
    const insights = useDashboardInsights();
    const revenueTrends = useRevenueTrends();
    const priorityAlerts = usePriorityAlerts();
    const aiSummary = useAISummary();
    const aiUseCases = useAIUseCases();

    // Refresh all dashboard data
    const refreshDashboard = useCallback(async () => {
        await Promise.all([
            queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
            queryClient.invalidateQueries({ queryKey: ['agents', 'use-cases'] }),
        ]);
    }, [queryClient]);

    // Check if any critical data is missing
    const hasCriticalError =
        metrics.isError && !metrics.data ||
        alerts.isError && !alerts.data;

    // Overall loading state
    const isLoading =
        metrics.isLoading ||
        alerts.isLoading ||
        insights.isLoading;

    // Aggregate errors
    const errors = [
        metrics.error,
        alerts.error,
        insights.error,
        revenueTrends.error,
        priorityAlerts.error,
        aiSummary.error,
        aiUseCases.error,
    ].filter(Boolean);

    return {
        // Individual data and states
        metrics: metrics.data,
        alerts: alerts.data,
        insights: insights.data,
        revenueTrends: revenueTrends.data,
        priorityAlerts: priorityAlerts.data,
        aiSummary: aiSummary.data,
        aiUseCases: aiUseCases.data,

        // Loading states
        isLoading,
        isMetricsLoading: metrics.isLoading,
        isAlertsLoading: alerts.isLoading,
        isInsightsLoading: insights.isLoading,
        isRevenueTrendsLoading: revenueTrends.isLoading,
        isPriorityAlertsLoading: priorityAlerts.isLoading,
        isAISummaryLoading: aiSummary.isLoading,
        isAIUseCasesLoading: aiUseCases.isLoading,

        // Error states
        hasCriticalError,
        errors,
        metricsError: metrics.error,
        alertsError: alerts.error,
        insightsError: insights.error,

        // Refetch functions
        refetchMetrics: metrics.refetch,
        refetchAlerts: alerts.refetch,
        refetchInsights: insights.refetch,
        refetchRevenueTrends: revenueTrends.refetch,
        refetchPriorityAlerts: priorityAlerts.refetch,
        refetchAISummary: aiSummary.refetch,
        refetchAIUseCases: aiUseCases.refetch,
        refreshDashboard,

        // Fetching states (background refetch)
        isFetchingMetrics: metrics.isFetching,
        isFetchingAlerts: alerts.isFetching,
        isFetchingInsights: insights.isFetching,
    };
};

// Hook for prefetching dashboard data
export const usePrefetchDashboard = () => {
    const queryClient = useQueryClient();

    const prefetchDashboard = useCallback(async () => {
        await Promise.all([
            queryClient.prefetchQuery({
                queryKey: ['dashboard', 'metrics'],
                queryFn: () => api.dashboard.getExecutiveMetrics(),
                staleTime: CACHE_CONFIG.metrics.staleTime,
            }),
            queryClient.prefetchQuery({
                queryKey: ['dashboard', 'alerts'],
                queryFn: () => api.dashboard.getAlerts(),
                staleTime: CACHE_CONFIG.alerts.staleTime,
            }),
            queryClient.prefetchQuery({
                queryKey: ['dashboard', 'insights'],
                queryFn: () => api.dashboard.getInsights(),
                staleTime: CACHE_CONFIG.insights.staleTime,
            }),
        ]);
    }, [queryClient]);

    return { prefetchDashboard };
};