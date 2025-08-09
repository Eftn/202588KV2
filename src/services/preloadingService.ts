/**
 * API Preloading Service with Role-Based Strategies
 * Implements intelligent preloading, predictive prefetching, and cache management
 */

import { requestQueue, QueuedRequest } from '../utils/requestQueue';
import api from './api';

// TypeScript interfaces for preloading configuration
export interface PreloadingConfig {
    role: UserRole;
    currentView: string;
    userBehaviorPattern?: UserBehaviorPattern;
    enablePredictivePrefetching: boolean;
    enableBackgroundPreloading: boolean;
    maxConcurrentPreloads: number;
    preloadingStrategies: PreloadingStrategy[];
}

export interface UserRole {
    type: 'executive' | 'claims_processor' | 'analyst' | 'manager' | 'admin';
    permissions: string[];
    priority: 'high' | 'medium' | 'low';
}

export interface UserBehaviorPattern {
    frequentlyAccessedEndpoints: string[];
    timeBasedPatterns: TimeBasedPattern[];
    navigationPatterns: NavigationPattern[];
    lastActivity: Date;
}

export interface TimeBasedPattern {
    timeOfDay: 'morning' | 'afternoon' | 'evening';
    dayOfWeek: string;
    endpoints: string[];
    frequency: number;
}

export interface NavigationPattern {
    fromView: string;
    toView: string;
    probability: number;
    avgTimeSpent: number;
}

export interface PreloadingStrategy {
    name: string;
    condition: (config: PreloadingConfig) => boolean;
    endpoints: PreloadEndpoint[];
    priority: 'critical' | 'high' | 'medium' | 'low';
    ttl?: number;
}

export interface PreloadEndpoint {
    endpoint: string;
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    data?: any;
    condition?: (config: PreloadingConfig) => boolean;
    dependencies?: string[]; // Other endpoints that should be loaded first
}

export interface PreloadingMetrics {
    totalPreloads: number;
    successfulPreloads: number;
    failedPreloads: number;
    cacheHitRate: number;
    averagePreloadTime: number;
    bandwidthSaved: number;
    userExperienceImprovement: number;
}

export interface PreloadingResult {
    success: boolean;
    endpoint: string;
    cached: boolean;
    loadTime: number;
    error?: Error;
}

class PreloadingService {
    private config: PreloadingConfig | null = null;
    private metrics: PreloadingMetrics = {
        totalPreloads: 0,
        successfulPreloads: 0,
        failedPreloads: 0,
        cacheHitRate: 0,
        averagePreloadTime: 0,
        bandwidthSaved: 0,
        userExperienceImprovement: 0
    };
    private preloadTimes: number[] = [];
    private behaviorTracker = new Map<string, number>();
    private isPreloading = false;

    // Role-based preloading strategies
    private strategies: PreloadingStrategy[] = [
        // Executive Dashboard Strategy
        {
            name: 'executive_dashboard_critical',
            condition: (config) => config.role.type === 'executive' && config.currentView === 'dashboard',
            priority: 'critical',
            ttl: 60000, // 1 minute
            endpoints: [
                { endpoint: '/dashboard/executive/metrics', method: 'GET' },
                { endpoint: '/dashboard/alerts', method: 'GET' },
                { endpoint: '/dashboard/insights', method: 'GET' }
            ]
        },
        {
            name: 'executive_dashboard_secondary',
            condition: (config) => config.role.type === 'executive',
            priority: 'high',
            ttl: 300000, // 5 minutes
            endpoints: [
                { endpoint: '/dashboard/revenue-trends', method: 'GET' },
                { endpoint: '/dashboard/ai-summary', method: 'GET' },
                { endpoint: '/agents/use-cases', method: 'GET' }
            ]
        },
        // Claims Processor Strategy
        {
            name: 'claims_processor_primary',
            condition: (config) => config.role.type === 'claims_processor',
            priority: 'critical',
            ttl: 30000, // 30 seconds
            endpoints: [
                { endpoint: '/claims', method: 'GET', data: { status: 'pending' } },
                { endpoint: '/claims', method: 'GET', data: { priority: 'high' } },
                { endpoint: '/dashboard/priority-alerts', method: 'GET' }
            ]
        },
        // Analytics Strategy
        {
            name: 'analytics_preload',
            condition: (config) => config.currentView.includes('analytics') || config.role.type === 'analyst',
            priority: 'high',
            ttl: 180000, // 3 minutes
            endpoints: [
                { endpoint: '/analytics/heatmap/denial', method: 'GET' },
                { endpoint: '/analytics/performance', method: 'GET', data: { period: '7d' } },
                { endpoint: '/dashboard/revenue-trends', method: 'GET' }
            ]
        },
        // Predictive Navigation Strategy
        {
            name: 'predictive_navigation',
            condition: (config) => config.enablePredictivePrefetching && !!config.userBehaviorPattern,
            priority: 'medium',
            ttl: 120000, // 2 minutes
            endpoints: [] // Dynamically populated based on behavior patterns
        }
    ];

    /**
     * Initialize preloading service with user configuration
     */
    initialize(config: PreloadingConfig): void {
        this.config = config;
        console.log('[PreloadingService] Initialized with config:', config);

        // Start preloading based on current context
        this.startPreloading();

        // Set up behavior tracking
        this.setupBehaviorTracking();
    }

    /**
     * Start preloading based on current configuration
     */
    async startPreloading(): Promise<PreloadingResult[]> {
        if (!this.config || this.isPreloading) {
            return [];
        }

        this.isPreloading = true;
        const results: PreloadingResult[] = [];

        try {
            // Get applicable strategies
            const applicableStrategies = this.getApplicableStrategies();

            // Sort strategies by priority
            applicableStrategies.sort((a, b) => {
                const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
                return priorityOrder[a.priority] - priorityOrder[b.priority];
            });

            // Execute preloading strategies
            for (const strategy of applicableStrategies) {
                const strategyResults = await this.executeStrategy(strategy);
                results.push(...strategyResults);
            }

            // Update metrics
            this.updateMetrics(results);

        } catch (error) {
            console.error('[PreloadingService] Error during preloading:', error);
        } finally {
            this.isPreloading = false;
        }

        return results;
    }

    /**
     * Preload specific endpoints with custom priority
     */
    async preloadEndpoints(
        endpoints: PreloadEndpoint[],
        priority: QueuedRequest['priority'] = 'medium'
    ): Promise<PreloadingResult[]> {
        const results: PreloadingResult[] = [];

        for (const endpoint of endpoints) {
            const result = await this.preloadSingleEndpoint(endpoint, priority);
            results.push(result);
        }

        return results;
    }

    /**
     * Predictive prefetching based on user behavior
     */
    async predictivePrefetch(): Promise<PreloadingResult[]> {
        if (!this.config?.enablePredictivePrefetching || !this.config.userBehaviorPattern) {
            return [];
        }

        const predictions = this.generatePredictions();
        const endpoints = predictions.map(prediction => ({
            endpoint: prediction.endpoint,
            method: 'GET' as const,
            condition: () => prediction.probability > 0.3
        }));

        return this.preloadEndpoints(endpoints, 'low');
    }

    /**
     * Update user behavior patterns
     */
    updateBehaviorPattern(
        endpoint: string,
        view: string,
        responseTime: number
    ): void {
        if (!this.config) return;

        // Track endpoint frequency
        const currentCount = this.behaviorTracker.get(endpoint) || 0;
        this.behaviorTracker.set(endpoint, currentCount + 1);

        // Update behavior pattern
        if (this.config.userBehaviorPattern) {
            // Update frequently accessed endpoints
            const frequentEndpoints = Array.from(this.behaviorTracker.entries())
                .sort(([, a], [, b]) => b - a)
                .slice(0, 10)
                .map(([endpoint]) => endpoint);

            this.config.userBehaviorPattern.frequentlyAccessedEndpoints = frequentEndpoints;
            this.config.userBehaviorPattern.lastActivity = new Date();
        }

        // Trigger predictive prefetching if enabled
        if (this.config.enablePredictivePrefetching) {
            setTimeout(() => this.predictivePrefetch(), 100);
        }
    }

    /**
     * Invalidate cache for specific endpoints
     */
    invalidateCache(endpoints: string[]): void {
        // This would integrate with the request queue's cache invalidation
        endpoints.forEach(endpoint => {
            console.log(`[PreloadingService] Invalidating cache for: ${endpoint}`);
            // Implementation would depend on the cache structure
        });
    }

    /**
     * Get current preloading metrics
     */
    getMetrics(): PreloadingMetrics {
        return { ...this.metrics };
    }

    /**
     * Private helper methods
     */
    private getApplicableStrategies(): PreloadingStrategy[] {
        if (!this.config) return [];

        return this.strategies.filter(strategy => {
            try {
                return strategy.condition(this.config!);
            } catch (error) {
                console.warn(`[PreloadingService] Error evaluating strategy ${strategy.name}:`, error);
                return false;
            }
        });
    }

    private async executeStrategy(strategy: PreloadingStrategy): Promise<PreloadingResult[]> {
        console.log(`[PreloadingService] Executing strategy: ${strategy.name}`);
        const results: PreloadingResult[] = [];

        // Handle predictive navigation strategy specially
        if (strategy.name === 'predictive_navigation') {
            const predictiveEndpoints = this.generatePredictiveEndpoints();
            strategy.endpoints = predictiveEndpoints;
        }

        // Process endpoints with dependency resolution
        const sortedEndpoints = this.resolveDependencies(strategy.endpoints);

        for (const endpoint of sortedEndpoints) {
            // Check endpoint-specific conditions
            if (endpoint.condition && !endpoint.condition(this.config!)) {
                continue;
            }

            const result = await this.preloadSingleEndpoint(endpoint, strategy.priority, strategy.ttl);
            results.push(result);

            // Respect concurrency limits
            if (results.length >= (this.config?.maxConcurrentPreloads || 3)) {
                break;
            }
        }

        return results;
    }

    private async preloadSingleEndpoint(
        endpoint: PreloadEndpoint,
        priority: QueuedRequest['priority'],
        ttl?: number
    ): Promise<PreloadingResult> {
        const startTime = Date.now();
        this.metrics.totalPreloads++;

        try {
            const requestId = requestQueue.enqueue({
                endpoint: endpoint.endpoint,
                method: endpoint.method,
                data: endpoint.data,
                priority,
                maxRetries: 2,
                ttl,
                onSuccess: (data) => {
                    const loadTime = Date.now() - startTime;
                    this.preloadTimes.push(loadTime);
                    this.metrics.successfulPreloads++;
                    console.log(`[PreloadingService] Successfully preloaded: ${endpoint.endpoint} (${loadTime}ms)`);
                },
                onError: (error) => {
                    this.metrics.failedPreloads++;
                    console.error(`[PreloadingService] Failed to preload: ${endpoint.endpoint}`, error);
                }
            });

            return {
                success: true,
                endpoint: endpoint.endpoint,
                cached: false,
                loadTime: Date.now() - startTime
            };

        } catch (error) {
            this.metrics.failedPreloads++;
            return {
                success: false,
                endpoint: endpoint.endpoint,
                cached: false,
                loadTime: Date.now() - startTime,
                error: error as Error
            };
        }
    }

    private resolveDependencies(endpoints: PreloadEndpoint[]): PreloadEndpoint[] {
        // Simple dependency resolution - in a real implementation, this would be more sophisticated
        const resolved: PreloadEndpoint[] = [];
        const remaining = [...endpoints];

        while (remaining.length > 0) {
            const canResolve = remaining.filter(endpoint =>
                !endpoint.dependencies ||
                endpoint.dependencies.every(dep =>
                    resolved.some(r => r.endpoint === dep)
                )
            );

            if (canResolve.length === 0) {
                // Circular dependency or unresolvable - add remaining as-is
                resolved.push(...remaining);
                break;
            }

            resolved.push(...canResolve);
            canResolve.forEach(endpoint => {
                const index = remaining.indexOf(endpoint);
                if (index > -1) remaining.splice(index, 1);
            });
        }

        return resolved;
    }

    private generatePredictions(): Array<{ endpoint: string; probability: number }> {
        if (!this.config?.userBehaviorPattern) return [];

        const predictions: Array<{ endpoint: string; probability: number }> = [];
        const { frequentlyAccessedEndpoints, navigationPatterns, timeBasedPatterns } = this.config.userBehaviorPattern;

        // Predict based on frequently accessed endpoints
        frequentlyAccessedEndpoints.forEach(endpoint => {
            const frequency = this.behaviorTracker.get(endpoint) || 0;
            const probability = Math.min(frequency / 100, 0.9); // Cap at 90%
            predictions.push({ endpoint, probability });
        });

        // Predict based on navigation patterns
        navigationPatterns
            .filter(pattern => pattern.fromView === this.config!.currentView)
            .forEach(pattern => {
                // This would map navigation patterns to likely API endpoints
                // For now, we'll use a simplified approach
                predictions.push({
                    endpoint: `/dashboard/${pattern.toView.toLowerCase()}`,
                    probability: pattern.probability
                });
            });

        return predictions.sort((a, b) => b.probability - a.probability);
    }

    private generatePredictiveEndpoints(): PreloadEndpoint[] {
        const predictions = this.generatePredictions();
        return predictions
            .filter(p => p.probability > 0.3)
            .slice(0, 5) // Limit to top 5 predictions
            .map(p => ({
                endpoint: p.endpoint,
                method: 'GET' as const
            }));
    }

    private setupBehaviorTracking(): void {
        // Set up event listeners for user behavior tracking
        if (typeof window !== 'undefined') {
            // Track page visibility changes
            document.addEventListener('visibilitychange', () => {
                if (document.visibilityState === 'visible' && this.config?.enableBackgroundPreloading) {
                    this.startPreloading();
                }
            });

            // Track user interactions
            ['click', 'keydown', 'scroll'].forEach(eventType => {
                document.addEventListener(eventType, () => {
                    // Update last activity
                    if (this.config?.userBehaviorPattern) {
                        this.config.userBehaviorPattern.lastActivity = new Date();
                    }
                }, { passive: true });
            });
        }
    }

    private updateMetrics(results: PreloadingResult[]): void {
        const successful = results.filter(r => r.success).length;
        const failed = results.filter(r => !r.success).length;
        const cached = results.filter(r => r.cached).length;

        this.metrics.successfulPreloads += successful;
        this.metrics.failedPreloads += failed;
        this.metrics.cacheHitRate = cached / results.length * 100;

        // Update average preload time
        if (this.preloadTimes.length > 0) {
            this.metrics.averagePreloadTime =
                this.preloadTimes.reduce((sum, time) => sum + time, 0) / this.preloadTimes.length;
        }

        // Calculate bandwidth saved (simplified)
        this.metrics.bandwidthSaved += cached * 1024; // Assume 1KB saved per cached request

        // Calculate user experience improvement (simplified)
        this.metrics.userExperienceImprovement =
            (this.metrics.successfulPreloads / this.metrics.totalPreloads) * 100;
    }
}

// Export singleton instance
export const preloadingService = new PreloadingService();

// Export factory function for testing
export const createPreloadingService = () => new PreloadingService();

// Export utility functions
export const createUserRole = (
    type: UserRole['type'],
    permissions: string[] = [],
    priority: UserRole['priority'] = 'medium'
): UserRole => ({
    type,
    permissions,
    priority
});

export const createPreloadingConfig = (
    role: UserRole,
    currentView: string,
    options: Partial<PreloadingConfig> = {}
): PreloadingConfig => ({
    role,
    currentView,
    enablePredictivePrefetching: true,
    enableBackgroundPreloading: true,
    maxConcurrentPreloads: 3,
    preloadingStrategies: [],
    ...options
});