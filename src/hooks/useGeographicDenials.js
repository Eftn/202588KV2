import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
export const useGeographicDenials = (period = '30d') => {
    return useQuery({
        queryKey: ['geographic-denials', period],
        queryFn: async () => {
            const queryParams = new URLSearchParams({ period }).toString();
            return api.get(`/analytics/geographic-denials?${queryParams}`);
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
    });
};
