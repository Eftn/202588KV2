import { useEffect } from 'react';
import { useQuery, useQueryClient, UseQueryOptions } from '@tanstack/react-query';
import { useDemoStore } from '../state/demoStore';
import personaDataService from '../services/personaDataService';

interface UsePersonaQueryOptions<TData = unknown> extends Omit<UseQueryOptions<TData>, 'queryKey' | 'queryFn'> {
    endpoint: string;
    params?: Record<string, any>;
    personaEnhanced?: boolean;
}

/**
 * Custom hook that wraps React Query's useQuery with persona-specific data enhancement
 * @param options Query options including endpoint and whether to enhance with persona data
 * @returns Query result with persona-enhanced data
 */
export function usePersonaQuery<TData = unknown>({
    endpoint,
    params = {},
    personaEnhanced = true,
    ...queryOptions
}: UsePersonaQueryOptions<TData>) {
    const currentPersona = useDemoStore(state => state.currentPersona);

    // Create a unique query key that includes the persona
    const queryKey = ['api', endpoint, params, currentPersona];

    const queryFn = async () => {
        // Get base URL from environment or default
        const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:3001';

        // Build query string from params
        const queryString = new URLSearchParams(params).toString();
        const url = `${baseUrl}${endpoint}${queryString ? `?${queryString}` : ''}`;

        // Add auth headers if available
        const token = localStorage.getItem('authToken');
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        // Make the API call
        const response = await fetch(url, { headers });

        if (!response.ok) {
            throw new Error(`API call failed: ${response.statusText}`);
        }

        let data = await response.json();

        // Enhance with persona-specific data if enabled
        if (personaEnhanced) {
            data = personaDataService.enhanceApiResponse(endpoint, data);
        }

        return data as TData;
    };

    return useQuery({
        queryKey,
        queryFn,
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
        ...queryOptions,
    });
}

/**
 * Preset hooks for common endpoints
 */
export const usePersonaClaimsQuery = (params?: Record<string, any>) => {
    return usePersonaQuery({
        endpoint: '/api/claims',
        params,
        personaEnhanced: true,
    });
};

export const usePersonaAppealsQuery = (params?: Record<string, any>) => {
    return usePersonaQuery({
        endpoint: '/api/appeals',
        params,
        personaEnhanced: true,
    });
};

export const usePersonaMetricsQuery = (params?: Record<string, any>) => {
    return usePersonaQuery({
        endpoint: '/api/analytics/metrics',
        params,
        personaEnhanced: true,
    });
};

export const usePersonaDashboardQuery = () => {
    return usePersonaQuery({
        endpoint: '/api/dashboard',
        personaEnhanced: true,
    });
};

/**
 * Hook to get preloaded persona data from cache or service
 */
export const usePersonaData = () => {
    const currentPersona = useDemoStore(state => state.currentPersona);

    return useQuery({
        queryKey: ['persona-data', currentPersona],
        queryFn: async () => {
            // Check cache first
            const cachedData = localStorage.getItem(`persona-data-${currentPersona}`);

            if (cachedData) {
                try {
                    const { timestamp, data } = JSON.parse(cachedData);
                    const cacheAge = Date.now() - new Date(timestamp).getTime();

                    // Return cached data if less than 1 hour old
                    if (cacheAge < 3600000) {
                        return data;
                    }
                } catch (e) {
                    console.error('Failed to parse cached persona data');
                }
            }

            // Load fresh data
            const data = await personaDataService.preloadPersonaData();

            // Cache the data
            localStorage.setItem(`persona-data-${currentPersona}`, JSON.stringify({
                timestamp: new Date().toISOString(),
                data
            }));

            return data;
        },
        staleTime: 30 * 60 * 1000, // 30 minutes
        gcTime: 60 * 60 * 1000, // 1 hour (formerly cacheTime)
    });
};

/**
 * Hook to invalidate persona-specific queries when persona changes
 */
export const usePersonaQueryInvalidation = () => {
    const currentPersona = useDemoStore(state => state.currentPersona);
    const queryClient = useQueryClient();

    useEffect(() => {
        // Invalidate all persona-specific queries when persona changes
        queryClient.invalidateQueries({ queryKey: ['api'] });
        queryClient.invalidateQueries({ queryKey: ['persona-data'] });
    }, [currentPersona, queryClient]);
};