import { z } from 'zod';
// Common validation schemas
export const commonSchemas = {
    claim: z.object({
        id: z.string(),
        patientName: z.string(),
        amount: z.number().positive(),
        status: z.enum(['pending', 'approved', 'denied', 'in_review', 'appealed']),
        priority: z.enum(['low', 'medium', 'high', 'critical'])
    }),
    metric: z.object({
        name: z.string(),
        value: z.number(),
        timestamp: z.date().or(z.string().transform(s => new Date(s))),
        tags: z.record(z.string(), z.string()).optional()
    }),
    alert: z.object({
        type: z.string(),
        severity: z.enum(['low', 'medium', 'high', 'critical']),
        message: z.string(),
        timestamp: z.date().or(z.string().transform(s => new Date(s)))
    })
};
export class DataTransformer {
    constructor() {
        Object.defineProperty(this, "transformations", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "enrichments", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "cache", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "cacheTimeout", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 60000
        }); // 1 minute
        this.registerDefaultTransformations();
    }
    // Register a transformation rule
    registerTransformation(rule) {
        this.transformations.set(rule.id, rule);
    }
    // Register data enrichment
    registerEnrichment(dataType, enrichment) {
        const enrichments = this.enrichments.get(dataType) || [];
        enrichments.push(enrichment);
        this.enrichments.set(dataType, enrichments);
    }
    // Transform data
    async transform(data, transformationType) {
        const startTime = performance.now();
        const rulesApplied = [];
        try {
            // Find applicable transformation rules
            const rules = Array.from(this.transformations.values())
                .filter(rule => rule.source === transformationType && rule.enabled);
            let transformedData = data;
            let validationPassed = true;
            // Apply transformations
            for (const rule of rules) {
                // Validate input if schema provided
                if (rule.validation) {
                    const validationResult = rule.validation.safeParse(transformedData);
                    if (!validationResult.success) {
                        validationPassed = false;
                        return {
                            success: false,
                            error: `Validation failed: ${validationResult.error.message}`,
                            metadata: {
                                transformationTime: performance.now() - startTime,
                                rulesApplied,
                                validationPassed
                            }
                        };
                    }
                }
                // Apply transformation
                transformedData = rule.transform(transformedData);
                rulesApplied.push(rule.id);
                // Apply static enrichment
                if (rule.enrichment) {
                    transformedData = { ...transformedData, ...rule.enrichment };
                }
            }
            // Apply dynamic enrichments
            const enrichments = this.enrichments.get(transformationType) || [];
            for (const enrichment of enrichments) {
                transformedData = await this.applyEnrichment(transformedData, enrichment);
            }
            return {
                success: true,
                data: transformedData,
                metadata: {
                    transformationTime: performance.now() - startTime,
                    rulesApplied,
                    validationPassed
                }
            };
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown transformation error',
                metadata: {
                    transformationTime: performance.now() - startTime,
                    rulesApplied,
                    validationPassed: false
                }
            };
        }
    }
    // Batch transform
    async batchTransform(dataArray, transformationType) {
        return Promise.all(dataArray.map(data => this.transform(data, transformationType)));
    }
    // Apply enrichment to data
    async applyEnrichment(data, enrichment) {
        let value;
        switch (enrichment.source) {
            case 'static':
                value = enrichment.value;
                break;
            case 'lookup':
                if (enrichment.lookupFn) {
                    // Check cache first
                    const cacheKey = `${enrichment.field}_${JSON.stringify(data)}`;
                    const cached = this.cache.get(cacheKey);
                    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
                        value = cached.data;
                    }
                    else {
                        value = await enrichment.lookupFn(data);
                        this.cache.set(cacheKey, { data: value, timestamp: Date.now() });
                    }
                }
                break;
            case 'compute':
                if (enrichment.computeFn) {
                    value = enrichment.computeFn(data);
                }
                break;
        }
        return {
            ...data,
            [enrichment.field]: value
        };
    }
    // Register default transformations
    registerDefaultTransformations() {
        // WebSocket message to internal format
        this.registerTransformation({
            id: 'ws_to_internal',
            name: 'WebSocket to Internal Format',
            source: 'websocket',
            target: 'internal',
            transform: (data) => ({
                ...data,
                receivedAt: new Date(),
                processed: false
            }),
            enabled: true
        });
        // Claim normalization
        this.registerTransformation({
            id: 'normalize_claim',
            name: 'Normalize Claim Data',
            source: 'claim',
            target: 'normalized_claim',
            transform: (claim) => ({
                ...claim,
                amount: typeof claim.amount === 'string' ? parseFloat(claim.amount) : claim.amount,
                submittedDate: new Date(claim.submittedDate),
                dateOfService: new Date(claim.dateOfService),
                normalizedPatientName: claim.patientName.toUpperCase(),
                amountInCents: Math.round(claim.amount * 100)
            }),
            validation: commonSchemas.claim,
            enabled: true
        });
        // Metric aggregation
        this.registerTransformation({
            id: 'aggregate_metrics',
            name: 'Aggregate Metrics',
            source: 'raw_metrics',
            target: 'aggregated_metrics',
            transform: (metrics) => {
                const aggregated = {};
                metrics.forEach(metric => {
                    if (!aggregated[metric.name]) {
                        aggregated[metric.name] = {
                            name: metric.name,
                            values: [],
                            sum: 0,
                            count: 0,
                            min: Infinity,
                            max: -Infinity
                        };
                    }
                    const agg = aggregated[metric.name];
                    agg.values.push(metric.value);
                    agg.sum += metric.value;
                    agg.count += 1;
                    agg.min = Math.min(agg.min, metric.value);
                    agg.max = Math.max(agg.max, metric.value);
                    agg.average = agg.sum / agg.count;
                });
                return Object.values(aggregated);
            },
            enabled: true
        });
        // Alert formatting
        this.registerTransformation({
            id: 'format_alert',
            name: 'Format Alert for Display',
            source: 'raw_alert',
            target: 'formatted_alert',
            transform: (alert) => ({
                ...alert,
                formattedMessage: `[${alert.severity.toUpperCase()}] ${alert.message}`,
                icon: this.getAlertIcon(alert.severity),
                color: this.getAlertColor(alert.severity),
                timestamp: new Date(alert.timestamp),
                humanReadableTime: this.formatRelativeTime(new Date(alert.timestamp))
            }),
            validation: commonSchemas.alert,
            enabled: true
        });
    }
    // Helper methods
    getAlertIcon(severity) {
        const icons = {
            low: 'ℹ️',
            medium: '⚠️',
            high: '🔴',
            critical: '🚨'
        };
        return icons[severity] || '📢';
    }
    getAlertColor(severity) {
        const colors = {
            low: '#3b82f6',
            medium: '#f59e0b',
            high: '#ef4444',
            critical: '#991b1b'
        };
        return colors[severity] || '#6b7280';
    }
    formatRelativeTime(date) {
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffSecs = Math.floor(diffMs / 1000);
        const diffMins = Math.floor(diffSecs / 60);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);
        if (diffSecs < 60)
            return 'just now';
        if (diffMins < 60)
            return `${diffMins}m ago`;
        if (diffHours < 24)
            return `${diffHours}h ago`;
        return `${diffDays}d ago`;
    }
    // Clear cache
    clearCache() {
        this.cache.clear();
    }
    // Get transformation statistics
    getStatistics() {
        return {
            totalTransformations: this.transformations.size,
            enabledTransformations: Array.from(this.transformations.values())
                .filter(t => t.enabled).length,
            totalEnrichments: Array.from(this.enrichments.values())
                .reduce((sum, arr) => sum + arr.length, 0),
            cacheSize: this.cache.size
        };
    }
}
// Singleton instance
export const dataTransformer = new DataTransformer();
// Convenience functions
export const transformData = (data, type) => {
    return dataTransformer.transform(data, type);
};
export const batchTransformData = (dataArray, type) => {
    return dataTransformer.batchTransform(dataArray, type);
};
// React hook for data transformation
export const useDataTransformer = () => {
    const [isTransforming, setIsTransforming] = React.useState(false);
    const [error, setError] = React.useState(null);
    const transform = React.useCallback(async (data, type) => {
        setIsTransforming(true);
        setError(null);
        try {
            const result = await transformData(data, type);
            if (result.success && result.data) {
                return result.data;
            }
            else {
                setError(result.error || 'Transformation failed');
                return null;
            }
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error');
            return null;
        }
        finally {
            setIsTransforming(false);
        }
    }, []);
    return {
        transform,
        isTransforming,
        error,
        clearError: () => setError(null)
    };
};
// Export React and zod
import * as React from 'react';
export { z } from 'zod';
