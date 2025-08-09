import { useEffect, useRef, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
class NavigationPerformanceMonitor {
    constructor() {
        Object.defineProperty(this, "metrics", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "navigationStartTime", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "previousPath", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: ''
        });
        Object.defineProperty(this, "currentNavigationType", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 'route'
        });
        Object.defineProperty(this, "listeners", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Set()
        });
    }
    startNavigation(type = 'route') {
        this.navigationStartTime = performance.now();
        this.currentNavigationType = type;
        console.log(`[NavigationPerformance] Navigation started - Type: ${type}, Time: ${this.navigationStartTime.toFixed(2)}ms`);
    }
    endNavigation(toPath) {
        if (!this.navigationStartTime) {
            console.warn('[NavigationPerformance] endNavigation called without startNavigation');
            return;
        }
        const navigationEnd = performance.now();
        const duration = navigationEnd - this.navigationStartTime;
        const metric = {
            navigationStart: this.navigationStartTime,
            navigationEnd,
            duration,
            fromPath: this.previousPath,
            toPath,
            navigationType: this.currentNavigationType,
            timestamp: Date.now()
        };
        this.metrics.push(metric);
        this.previousPath = toPath;
        this.navigationStartTime = null;
        // Log performance
        const performanceStatus = duration < 100 ? '✅ PASS' : '❌ FAIL';
        console.log(`[NavigationPerformance] ${performanceStatus} - Duration: ${duration.toFixed(2)}ms | Type: ${metric.navigationType} | ${metric.fromPath} → ${metric.toPath}`);
        // Notify listeners
        this.listeners.forEach(listener => listener(metric));
        // Log warning if exceeds 100ms
        if (duration >= 100) {
            console.warn(`[NavigationPerformance] Navigation exceeded 100ms threshold!`, {
                duration: `${duration.toFixed(2)}ms`,
                type: metric.navigationType,
                route: `${metric.fromPath} → ${metric.toPath}`
            });
        }
        return metric;
    }
    addListener(listener) {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }
    getMetrics() {
        return [...this.metrics];
    }
    generateReport() {
        if (this.metrics.length === 0) {
            return {
                metrics: [],
                averageDuration: 0,
                minDuration: 0,
                maxDuration: 0,
                sub100msCount: 0,
                totalNavigations: 0,
                performanceByType: {}
            };
        }
        const durations = this.metrics.map(m => m.duration);
        const sub100msCount = this.metrics.filter(m => m.duration < 100).length;
        // Group by navigation type
        const performanceByType = {};
        this.metrics.forEach(metric => {
            if (!performanceByType[metric.navigationType]) {
                performanceByType[metric.navigationType] = {
                    average: 0,
                    min: Infinity,
                    max: 0,
                    count: 0,
                    sub100msCount: 0
                };
            }
            const typeStats = performanceByType[metric.navigationType];
            typeStats.count++;
            typeStats.min = Math.min(typeStats.min, metric.duration);
            typeStats.max = Math.max(typeStats.max, metric.duration);
            if (metric.duration < 100) {
                typeStats.sub100msCount++;
            }
        });
        // Calculate averages
        Object.keys(performanceByType).forEach(type => {
            const typeMetrics = this.metrics.filter(m => m.navigationType === type);
            const sum = typeMetrics.reduce((acc, m) => acc + m.duration, 0);
            performanceByType[type].average = sum / typeMetrics.length;
        });
        return {
            metrics: this.metrics,
            averageDuration: durations.reduce((a, b) => a + b, 0) / durations.length,
            minDuration: Math.min(...durations),
            maxDuration: Math.max(...durations),
            sub100msCount,
            totalNavigations: this.metrics.length,
            performanceByType
        };
    }
    clearMetrics() {
        this.metrics = [];
    }
    logReport() {
        const report = this.generateReport();
        console.group('[NavigationPerformance] Performance Report');
        console.log(`Total Navigations: ${report.totalNavigations}`);
        console.log(`Average Duration: ${report.averageDuration.toFixed(2)}ms`);
        console.log(`Min Duration: ${report.minDuration.toFixed(2)}ms`);
        console.log(`Max Duration: ${report.maxDuration.toFixed(2)}ms`);
        console.log(`Sub-100ms Success Rate: ${((report.sub100msCount / report.totalNavigations) * 100).toFixed(1)}% (${report.sub100msCount}/${report.totalNavigations})`);
        console.group('Performance by Type:');
        Object.entries(report.performanceByType).forEach(([type, stats]) => {
            console.log(`${type}:`, {
                average: `${stats.average.toFixed(2)}ms`,
                min: `${stats.min.toFixed(2)}ms`,
                max: `${stats.max.toFixed(2)}ms`,
                count: stats.count,
                sub100msRate: `${((stats.sub100msCount / stats.count) * 100).toFixed(1)}%`
            });
        });
        console.groupEnd();
        console.groupEnd();
        return report;
    }
}
// Global instance
export const navigationPerformanceMonitor = new NavigationPerformanceMonitor();
// Hook for React components
export function useNavigationPerformance() {
    const location = useLocation();
    const isFirstRender = useRef(true);
    const previousLocation = useRef(location.pathname);
    useEffect(() => {
        // Skip first render
        if (isFirstRender.current) {
            isFirstRender.current = false;
            previousLocation.current = location.pathname;
            return;
        }
        // Start timing when location changes
        if (previousLocation.current !== location.pathname) {
            // End previous navigation if any
            navigationPerformanceMonitor.endNavigation(location.pathname);
            // Update previous location
            previousLocation.current = location.pathname;
        }
    }, [location]);
    const startNavigation = useCallback((type = 'route') => {
        navigationPerformanceMonitor.startNavigation(type);
    }, []);
    const endNavigation = useCallback((toPath) => {
        return navigationPerformanceMonitor.endNavigation(toPath);
    }, []);
    const getReport = useCallback(() => {
        return navigationPerformanceMonitor.generateReport();
    }, []);
    const logReport = useCallback(() => {
        return navigationPerformanceMonitor.logReport();
    }, []);
    return {
        startNavigation,
        endNavigation,
        getReport,
        logReport,
        monitor: navigationPerformanceMonitor
    };
}
// Utility to measure component render time
export function measureComponentRender(componentName) {
    const startTime = performance.now();
    return () => {
        const endTime = performance.now();
        const duration = endTime - startTime;
        if (duration > 50) {
            console.warn(`[ComponentPerformance] ${componentName} render took ${duration.toFixed(2)}ms`);
        }
        else {
            console.log(`[ComponentPerformance] ${componentName} render: ${duration.toFixed(2)}ms`);
        }
    };
}
