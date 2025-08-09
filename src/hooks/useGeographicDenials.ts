import { useQuery } from '@tanstack/react-query';
import api from '../services/api';

interface DenialReason {
    reason: string;
    count: number;
    percentage: number;
}

interface StateData {
    id: string;
    name: string;
    denialRate: number;
    revenue: number;
    trend: number;
    severity: 'high' | 'medium' | 'low';
    deniedClaims: number;
    totalClaims: number;
    topDenialReasons: DenialReason[];
}

interface GeographicDenialsResponse {
    period: string;
    states: StateData[];
    summary: {
        totalStates: number;
        avgDenialRate: number;
        totalDeniedRevenue: number;
        highRiskStates: number;
    };
    generated: string;
}

export const useGeographicDenials = (period: string = '30d') => {
    return useQuery<GeographicDenialsResponse>({
        queryKey: ['geographic-denials', period],
        queryFn: async () => {
            const queryParams = new URLSearchParams({ period }).toString();
            return api.get(`/analytics/geographic-denials?${queryParams}`);
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
    });
};