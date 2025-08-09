import { z } from 'zod';

// Transformation types
export type TransformFunction<TInput = any, TOutput = any> = (data: TInput) => TOutput;
export type ValidationSchema = z.ZodSchema<any>;

export interface TransformationRule {
  id: string;
  name: string;
  source: string;
  target: string;
  transform: TransformFunction;
  validation?: ValidationSchema;
  enrichment?: Record<string, any>;
  enabled: boolean;
}

export interface TransformationResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  metadata?: {
    transformationTime: number;
    rulesApplied: string[];
    validationPassed: boolean;
  };
}

export interface DataEnrichment {
  field: string;
  source: 'static' | 'lookup' | 'compute';
  value?: any;
  lookupFn?: (data: any) => Promise<any>;
  computeFn?: (data: any) => any;
}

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
  private transformations: Map<string, TransformationRule> = new Map();
  private enrichments: Map<string, DataEnrichment[]> = new Map();
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private cacheTimeout: number = 60000; // 1 minute
  
  constructor() {
    this.registerDefaultTransformations();
  }
  
  // Register a transformation rule
  registerTransformation(rule: TransformationRule): void {
    this.transformations.set(rule.id, rule);
  }
  
  // Register data enrichment
  registerEnrichment(dataType: string, enrichment: DataEnrichment): void {
    const enrichments = this.enrichments.get(dataType) || [];
    enrichments.push(enrichment);
    this.enrichments.set(dataType, enrichments);
  }
  
  // Transform data
  async transform<TInput = any, TOutput = any>(
    data: TInput,
    transformationType: string
  ): Promise<TransformationResult<TOutput>> {
    const startTime = performance.now();
    const rulesApplied: string[] = [];
    
    try {
      // Find applicable transformation rules
      const rules = Array.from(this.transformations.values())
        .filter(rule => rule.source === transformationType && rule.enabled);
      
      let transformedData: any = data;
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
        data: transformedData as TOutput,
        metadata: {
          transformationTime: performance.now() - startTime,
          rulesApplied,
          validationPassed
        }
      };
    } catch (error) {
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
  async batchTransform<TInput = any, TOutput = any>(
    dataArray: TInput[],
    transformationType: string
  ): Promise<TransformationResult<TOutput>[]> {
    return Promise.all(
      dataArray.map(data => this.transform<TInput, TOutput>(data, transformationType))
    );
  }
  
  // Apply enrichment to data
  private async applyEnrichment(data: any, enrichment: DataEnrichment): Promise<any> {
    let value: any;
    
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
          } else {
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
  private registerDefaultTransformations(): void {
    // WebSocket message to internal format
    this.registerTransformation({
      id: 'ws_to_internal',
      name: 'WebSocket to Internal Format',
      source: 'websocket',
      target: 'internal',
      transform: (data: any) => ({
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
      transform: (claim: any) => ({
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
      transform: (metrics: any[]) => {
        const aggregated: Record<string, any> = {};
        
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
      transform: (alert: any) => ({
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
  private getAlertIcon(severity: string): string {
    const icons: Record<string, string> = {
      low: 'ℹ️',
      medium: '⚠️',
      high: '🔴',
      critical: '🚨'
    };
    return icons[severity] || '📢';
  }
  
  private getAlertColor(severity: string): string {
    const colors: Record<string, string> = {
      low: '#3b82f6',
      medium: '#f59e0b',
      high: '#ef4444',
      critical: '#991b1b'
    };
    return colors[severity] || '#6b7280';
  }
  
  private formatRelativeTime(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffSecs < 60) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  }
  
  // Clear cache
  clearCache(): void {
    this.cache.clear();
  }
  
  // Get transformation statistics
  getStatistics(): {
    totalTransformations: number;
    enabledTransformations: number;
    totalEnrichments: number;
    cacheSize: number;
  } {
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
export const transformData = <TInput = any, TOutput = any>(
  data: TInput,
  type: string
): Promise<TransformationResult<TOutput>> => {
  return dataTransformer.transform<TInput, TOutput>(data, type);
};

export const batchTransformData = <TInput = any, TOutput = any>(
  dataArray: TInput[],
  type: string
): Promise<TransformationResult<TOutput>[]> => {
  return dataTransformer.batchTransform<TInput, TOutput>(dataArray, type);
};

// React hook for data transformation
export const useDataTransformer = () => {
  const [isTransforming, setIsTransforming] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  
  const transform = React.useCallback(async <TInput = any, TOutput = any>(
    data: TInput,
    type: string
  ): Promise<TOutput | null> => {
    setIsTransforming(true);
    setError(null);
    
    try {
      const result = await transformData<TInput, TOutput>(data, type);
      
      if (result.success && result.data) {
        return result.data;
      } else {
        setError(result.error || 'Transformation failed');
        return null;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      return null;
    } finally {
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