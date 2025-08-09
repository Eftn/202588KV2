/**
 * Intelligent API Preloader Hook
 * Provides performance optimization, intelligent preloading, timeout handling,
 * persistent caching with IndexedDB, and comprehensive metrics
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { preloadingService, PreloadingConfig, UserRole } from '../services/preloadingService';
import { requestQueue, QueuedRequest } from '../utils/requestQueue';
import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { UserRole as AuthUserRole } from '../types/auth';

// IndexedDB schema
interface CacheDB extends DBSchema {
    apiCache: {
        key: string;
        value: {
            endpoint: string;
            data: any;
            timestamp: number;
            ttl: number;
            size: number;
        };
    };
    metrics: {
        key: string;
        value: {
            date: string;
            cacheHits: number;
            cacheMisses: number;
            avgResponseTime: number;
            totalRequests: number;
            failedRequests: number;
        };
    };
}

// Types
interface PreloaderMetrics {
    cacheHitRate: number;
    avgResponseTime: number;
    totalCacheSize: number;
    activeRequests: number;
    queueSize: number;
    totalPreloads: number;
    successfulPreloads: number;
    failedPreloads: number;
    timeouts: number;
}

interface PreloaderStatus {
    isPreloading: boolean;
    activeEndpoints: string[];
    queuedEndpoints: string[];
    cachedEndpoints: string[];
}

interface CacheStatus {
    size: number;
    hitRate: number;
    itemCount: number;
    oldestItem: Date | null;
    newestItem: Date | null;
}

interface PreloadOptions {
    priority?: QueuedRequest['priority'];
    ttl?: number;
    force?: boolean;
    timeout?: number;
}

// Constants
const DB_NAME = 'claimiq-api-cache';
const DB_VERSION = 1;
const MAX_CACHE_SIZE = 50 * 1024 * 1024; // 50MB
const DEFAULT_TIMEOUT = 5000; // 5 seconds
const DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes

// View to endpoint mapping for intelligent preloading
const VIEW_ENDPOINTS_MAP: Record<string, string[]> = {
    'executive-dashboard': [
        '/dashboard/executive/metrics',
        '/dashboard/alerts',
        '/dashboard/insights',
        '/dashboard/revenue-trends',
        '/dashboard/ai-summary',
        '/agents/use-cases'
    ],
    'claims-dashboard': [
        '/claims?status=pending',
        '/claims?priority=high',
        '/dashboard/priority-alerts',
        '/claims/statistics'
    ],
    'analytics': [
        '/analytics/heatmap/denial',
        '/analytics/performance?period=7d',
        '/dashboard/revenue-trends',
        '/analytics/trends'
    ],
    'agents': [
        '/agents/use-cases',
        '/agents/performance',
        '/agents/recommendations',
        '/agents/active'
    ],
    'reports': [
        '/reports/recent',
        '/reports/templates',
        '/reports/scheduled',
        '/analytics/summary'
    ]
};

// Navigation prediction patterns
const NAVIGATION_PATTERNS: Record<string, string[]> = {
    'executive-dashboard': ['analytics', 'agents', 'reports'],
    'claims-dashboard': ['claim-details', 'analytics', 'reports'],
    'analytics': ['executive-dashboard', 'reports', 'agents'],
    'agents': ['executive-dashboard', 'analytics', 'agent-details'],
    'reports': ['executive-dashboard', 'analytics', 'export']
};

export const useAPIPreloader = () => {
    const { user } = useAuth();
    const [metrics, setMetrics] = useState<PreloaderMetrics>({
        cacheHitRate: 0,
        avgResponseTime: 0,
        totalCacheSize: 0,
        activeRequests: 0,
        queueSize: 0,
        totalPreloads: 0,
        successfulPreloads: 0,
        failedPreloads: 0,
        timeouts: 0
    });
    const [status, setStatus] = useState<PreloaderStatus>({
        isPreloading: false,
        activeEndpoints: [],
        queuedEndpoints: [],
        cachedEndpoints: []
    });
    const [cacheStatus, setCacheStatus] = useState<CacheStatus>({
        size: 0,
        hitRate: 0,
        itemCount: 0,
        oldestItem: null,
        newestItem: null
    });

    const dbRef = useRef<IDBPDatabase<CacheDB> | null>(null);
    const activeRequestsRef = useRef<Map<string, AbortController>>(new Map());
    const metricsIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const idleCallbackRef = useRef<number | null>(null);
    const behaviorTrackingRef = useRef<Map<string, number>>(new Map());

    // Initialize IndexedDB
    useEffect(() => {
        const initDB = async () => {
            try {
                dbRef.current = await openDB<CacheDB>(DB_NAME, DB_VERSION, {
                    upgrade(db) {
                        // Create API cache store
                        if (!db.objectStoreNames.contains('apiCache')) {
                            db.createObjectStore('apiCache', { keyPath: 'endpoint' });
                        }
                        // Create metrics store
                        if (!db.objectStoreNames.contains('metrics')) {
                            db.createObjectStore('metrics', { keyPath: 'date' });
                        }
                    }
                });

                // Load initial cache status
                await updateCacheStatus();
            } catch (error) {
                console.error('[useAPIPreloader] Failed to initialize IndexedDB:', error);
            }
        };

        initDB();

        // Cleanup on unmount
        return () => {
            if (dbRef.current) {
                dbRef.current.close();
            }
            if (metricsIntervalRef.current) {
                clearInterval(metricsIntervalRef.current);
            }
            if (idleCallbackRef.current) {
                cancelIdleCallback(idleCallbackRef.current);
            }
            // Cancel all active requests
            activeRequestsRef.current.forEach(controller => controller.abort());
        };
    }, []);

    // Initialize preloading service with user role
    useEffect(() => {
        if (user) {
            const config: PreloadingConfig = {
                role: {
                    type: mapAuthRoleToPreloadingRole(user.role),
                    permissions: user.permissions || [],
                    priority: user.role === AuthUserRole.ADMIN || user.role === AuthUserRole.SUPERVISOR ? 'high' : 'medium'
                },
                currentView: getCurrentView(),
                enablePredictivePrefetching: true,
                enableBackgroundPreloading: true,
                maxConcurrentPreloads: 3,
                preloadingStrategies: []
            };

            preloadingService.initialize(config);
        }
    }, [user]);

    // Update metrics periodically
    useEffect(() => {
        const updateMetrics = async () => {
            const queueMetrics = requestQueue.getMetrics();
            const preloadingMetrics = preloadingService.getMetrics();
            const cacheSize = await calculateCacheSize();

            setMetrics({
                cacheHitRate: queueMetrics.cacheHitRate,
                avgResponseTime: queueMetrics.averageResponseTime,
                totalCacheSize: cacheSize,
                activeRequests: queueMetrics.activeRequests,
                queueSize: queueMetrics.queueSize,
                totalPreloads: preloadingMetrics.totalPreloads,
                successfulPreloads: preloadingMetrics.successfulPreloads,
                failedPreloads: preloadingMetrics.failedPreloads,
                timeouts: 0 // Will be tracked separately
            });
        };

        updateMetrics();
        metricsIntervalRef.current = setInterval(updateMetrics, 5000); // Update every 5 seconds

        return () => {
            if (metricsIntervalRef.current) {
                clearInterval(metricsIntervalRef.current);
            }
        };
    }, []);

    /**
     * Preload specific endpoint with timeout and fallback
     */
    const preloadEndpoint = useCallback(async (
        endpoint: string,
        priority: QueuedRequest['priority'] = 'medium',
        options: PreloadOptions = {}
    ): Promise<any> => {
        const {
            ttl = DEFAULT_TTL,
            force = false,
            timeout = DEFAULT_TIMEOUT
        } = options;

        try {
            // Check cache first unless forced
            if (!force) {
                const cachedData = await getCachedData(endpoint);
                if (cachedData) {
                    setMetrics(prev => ({
                        ...prev,
                        cacheHitRate: prev.cacheHitRate + 1
                    }));
                    return cachedData;
                }
            }

            // Create abort controller for timeout
            const abortController = new AbortController();
            activeRequestsRef.current.set(endpoint, abortController);

            // Set timeout
            const timeoutId = setTimeout(() => {
                abortController.abort();
                setMetrics(prev => ({ ...prev, timeouts: prev.timeouts + 1 }));
            }, timeout);

            // Update status
            setStatus(prev => ({
                ...prev,
                isPreloading: true,
                activeEndpoints: [...prev.activeEndpoints, endpoint]
            }));

            // Make request through queue
            const requestId = await new Promise<string>((resolve, reject) => {
                const id = requestQueue.enqueue({
                    endpoint,
                    method: 'GET',
                    priority,
                    ttl,
                    maxRetries: 2,
                    onSuccess: async (data) => {
                        clearTimeout(timeoutId);

                        // Cache the data
                        await cacheData(endpoint, data, ttl);

                        // Update behavior tracking
                        trackBehavior(endpoint);

                        // Update status
                        setStatus(prev => ({
                            ...prev,
                            activeEndpoints: prev.activeEndpoints.filter(e => e !== endpoint),
                            cachedEndpoints: [...prev.cachedEndpoints, endpoint]
                        }));

                        resolve(data);
                    },
                    onError: (error) => {
                        clearTimeout(timeoutId);

                        // Try to get cached data as fallback
                        getCachedData(endpoint, true).then(cachedData => {
                            if (cachedData) {
                                console.warn(`[useAPIPreloader] Using stale cache for ${endpoint} due to error:`, error);
                                resolve(cachedData);
                            } else {
                                reject(error);
                            }
                        });
                    },
                    abortController
                });

                return id;
            });

            return requestId;

        } catch (error) {
            console.error(`[useAPIPreloader] Failed to preload ${endpoint}:`, error);

            // Try cached data as final fallback
            const cachedData = await getCachedData(endpoint, true);
            if (cachedData) {
                return cachedData;
            }

            throw error;
        } finally {
            activeRequestsRef.current.delete(endpoint);
            setStatus(prev => ({
                ...prev,
                isPreloading: prev.activeEndpoints.length > 1,
                activeEndpoints: prev.activeEndpoints.filter(e => e !== endpoint)
            }));
        }
    }, []);

    /**
     * Preload all data needed for a specific view
     */
    const preloadForView = useCallback(async (viewName: string): Promise<void> => {
        const endpoints = VIEW_ENDPOINTS_MAP[viewName] || [];

        if (endpoints.length === 0) {
            console.warn(`[useAPIPreloader] No endpoints defined for view: ${viewName}`);
            return;
        }

        console.log(`[useAPIPreloader] Preloading ${endpoints.length} endpoints for view: ${viewName}`);

        // Preload endpoints in parallel with appropriate priorities
        const promises = endpoints.map((endpoint, index) => {
            const priority: QueuedRequest['priority'] =
                index < 3 ? 'high' : 'medium'; // First 3 endpoints get high priority

            return preloadEndpoint(endpoint, priority).catch(error => {
                console.error(`[useAPIPreloader] Failed to preload ${endpoint}:`, error);
                return null;
            });
        });

        await Promise.all(promises);

        // Predictively preload next likely views
        const nextViews = NAVIGATION_PATTERNS[viewName] || [];
        if (nextViews.length > 0) {
            preloadOnIdle(() => {
                const nextView = nextViews[0];
                const nextEndpoints = VIEW_ENDPOINTS_MAP[nextView] || [];
                nextEndpoints.slice(0, 2).forEach(endpoint => {
                    preloadEndpoint(endpoint, 'low', { ttl: 10 * 60 * 1000 }); // 10 min TTL for predictive
                });
            });
        }
    }, [preloadEndpoint]);

    /**
     * Preload on idle using requestIdleCallback
     */
    const preloadOnIdle = useCallback((callback: () => void): void => {
        if ('requestIdleCallback' in window) {
            idleCallbackRef.current = requestIdleCallback((deadline) => {
                if (deadline.timeRemaining() > 10) {
                    callback();
                }
            }, { timeout: 2000 });
        } else {
            // Fallback for browsers without requestIdleCallback
            setTimeout(callback, 100);
        }
    }, []);

    /**
     * Get cached data from IndexedDB
     */
    const getCachedData = useCallback(async (
        endpoint: string,
        includeStale: boolean = false
    ): Promise<any | null> => {
        if (!dbRef.current) return null;

        try {
            const cached = await dbRef.current.get('apiCache', endpoint);

            if (!cached) return null;

            const now = Date.now();
            const isExpired = now - cached.timestamp > cached.ttl;

            if (isExpired && !includeStale) {
                // Remove expired cache
                await dbRef.current.delete('apiCache', endpoint);
                return null;
            }

            return cached.data;
        } catch (error) {
            console.error('[useAPIPreloader] Error reading from cache:', error);
            return null;
        }
    }, []);

    /**
     * Cache data in IndexedDB
     */
    const cacheData = useCallback(async (
        endpoint: string,
        data: any,
        ttl: number = DEFAULT_TTL
    ): Promise<void> => {
        if (!dbRef.current) return;

        try {
            const size = new Blob([JSON.stringify(data)]).size;

            // Check cache size limit
            const currentSize = await calculateCacheSize();
            if (currentSize + size > MAX_CACHE_SIZE) {
                await evictOldestCacheItems(size);
            }

            await dbRef.current.put('apiCache', {
                endpoint,
                data,
                timestamp: Date.now(),
                ttl,
                size
            });

            await updateCacheStatus();
        } catch (error) {
            console.error('[useAPIPreloader] Error caching data:', error);
        }
    }, []);

    /**
     * Invalidate cached data for specific endpoints
     */
    const invalidateCache = useCallback(async (endpoints: string[]): Promise<void> => {
        if (!dbRef.current) return;

        try {
            const tx = dbRef.current.transaction('apiCache', 'readwrite');

            await Promise.all(
                endpoints.map(endpoint => tx.store.delete(endpoint))
            );

            await tx.done;
            await updateCacheStatus();

            console.log(`[useAPIPreloader] Invalidated cache for ${endpoints.length} endpoints`);
        } catch (error) {
            console.error('[useAPIPreloader] Error invalidating cache:', error);
        }
    }, []);

    /**
     * Calculate total cache size
     */
    const calculateCacheSize = useCallback(async (): Promise<number> => {
        if (!dbRef.current) return 0;

        try {
            const allItems = await dbRef.current.getAll('apiCache');
            return allItems.reduce((total, item) => total + (item.size || 0), 0);
        } catch (error) {
            console.error('[useAPIPreloader] Error calculating cache size:', error);
            return 0;
        }
    }, []);

    /**
     * Evict oldest cache items to make room
     */
    const evictOldestCacheItems = useCallback(async (bytesNeeded: number): Promise<void> => {
        if (!dbRef.current) return;

        try {
            const allItems = await dbRef.current.getAll('apiCache');

            // Sort by timestamp (oldest first)
            allItems.sort((a, b) => a.timestamp - b.timestamp);

            let bytesFreed = 0;
            const itemsToDelete: string[] = [];

            for (const item of allItems) {
                if (bytesFreed >= bytesNeeded) break;

                itemsToDelete.push(item.endpoint);
                bytesFreed += item.size || 0;
            }

            // Delete items
            const tx = dbRef.current.transaction('apiCache', 'readwrite');
            await Promise.all(
                itemsToDelete.map(endpoint => tx.store.delete(endpoint))
            );
            await tx.done;

            console.log(`[useAPIPreloader] Evicted ${itemsToDelete.length} cache items to free ${bytesFreed} bytes`);
        } catch (error) {
            console.error('[useAPIPreloader] Error evicting cache items:', error);
        }
    }, []);

    /**
     * Update cache status
     */
    const updateCacheStatus = useCallback(async (): Promise<void> => {
        if (!dbRef.current) return;

        try {
            const allItems = await dbRef.current.getAll('apiCache');

            if (allItems.length === 0) {
                setCacheStatus({
                    size: 0,
                    hitRate: 0,
                    itemCount: 0,
                    oldestItem: null,
                    newestItem: null
                });
                return;
            }

            const totalSize = allItems.reduce((sum, item) => sum + (item.size || 0), 0);
            const timestamps = allItems.map(item => item.timestamp);
            const oldestTimestamp = Math.min(...timestamps);
            const newestTimestamp = Math.max(...timestamps);

            setCacheStatus({
                size: totalSize,
                hitRate: metrics.cacheHitRate,
                itemCount: allItems.length,
                oldestItem: new Date(oldestTimestamp),
                newestItem: new Date(newestTimestamp)
            });

            setStatus(prev => ({
                ...prev,
                cachedEndpoints: allItems.map(item => item.endpoint)
            }));
        } catch (error) {
            console.error('[useAPIPreloader] Error updating cache status:', error);
        }
    }, [metrics.cacheHitRate]);

    /**
     * Track user behavior for predictive preloading
     */
    const trackBehavior = useCallback((endpoint: string): void => {
        const count = behaviorTrackingRef.current.get(endpoint) || 0;
        behaviorTrackingRef.current.set(endpoint, count + 1);

        // Update preloading service with behavior data
        if (user) {
            preloadingService.updateBehaviorPattern(
                endpoint,
                getCurrentView(),
                metrics.avgResponseTime
            );
        }
    }, [user, metrics.avgResponseTime]);

    /**
     * Get current view from URL or state
     */
    const getCurrentView = (): string => {
        // This would typically come from router or state management
        const path = window.location.pathname;
        const viewMap: Record<string, string> = {
            '/': 'executive-dashboard',
            '/dashboard': 'executive-dashboard',
            '/claims': 'claims-dashboard',
            '/analytics': 'analytics',
            '/agents': 'agents',
            '/reports': 'reports'
        };

        return viewMap[path] || 'executive-dashboard';
    };

    /**
     * Clear all cached data
     */
    const clearCache = useCallback(async (): Promise<void> => {
        if (!dbRef.current) return;

        try {
            await dbRef.current.clear('apiCache');
            await updateCacheStatus();
            console.log('[useAPIPreloader] Cache cleared');
        } catch (error) {
            console.error('[useAPIPreloader] Error clearing cache:', error);
        }
    }, [updateCacheStatus]);

    /**
     * Get queue status
     */
    const getQueueStatus = useCallback((): { size: number; active: number } => {
        const queueMetrics = requestQueue.getMetrics();
        return {
            size: queueMetrics.queueSize,
            active: queueMetrics.activeRequests
        };
    }, []);

    return {
        // Performance optimization methods
        preloadEndpoint,
        preloadForView,
        preloadOnIdle,
        getCachedData,
        invalidateCache,

        // Status and metrics
        isPreloading: status.isPreloading,
        metrics,
        queueStatus: getQueueStatus(),
        cacheStatus,

        // Additional utilities
        clearCache,
        status,

        // Direct access to services for advanced usage
        preloadingService,
        requestQueue
    };
};

/**
 * Helper function to map auth roles to preloading service roles
 */
function mapAuthRoleToPreloadingRole(authRole: AuthUserRole): UserRole['type'] {
    const roleMap: Record<AuthUserRole, UserRole['type']> = {
        [AuthUserRole.ADMIN]: 'admin',
        [AuthUserRole.SUPERVISOR]: 'manager',
        [AuthUserRole.AGENT]: 'claims_processor',
        [AuthUserRole.ANALYST]: 'analyst',
        [AuthUserRole.AUDITOR]: 'analyst',
        [AuthUserRole.VIEWER]: 'analyst'
    };

    return roleMap[authRole] || 'analyst';
}

// Export types for external use
export type {
    PreloaderMetrics,
    PreloaderStatus,
    CacheStatus,
    PreloadOptions
};