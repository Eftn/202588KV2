import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

export interface PerformanceMetric {
  name: string;
  value: number;
  unit: 'ms' | 'fps' | 'mb' | 'percent' | 'count';
  timestamp: Date;
  tags?: Record<string, string>;
}

export interface ResourceUsage {
  cpu: number; // percentage
  memory: {
    used: number; // MB
    total: number; // MB
    percent: number;
  };
  network: {
    bytesIn: number;
    bytesOut: number;
    latency: number; // ms
  };
  timestamp: Date;
}

export interface PerformanceProfile {
  id: string;
  name: string;
  startTime: Date;
  endTime?: Date;
  metrics: PerformanceMetric[];
  marks: Map<string, number>;
  measures: Array<{
    name: string;
    startMark: string;
    endMark: string;
    duration: number;
  }>;
}

export interface PerformanceThreshold {
  metric: string;
  warning: number;
  critical: number;
  unit: PerformanceMetric['unit'];
}

interface PerformanceState {
  // Metrics
  metrics: PerformanceMetric[];
  resourceUsage: ResourceUsage[];
  profiles: Map<string, PerformanceProfile>;
  
  // Monitoring
  isMonitoring: boolean;
  monitoringInterval: number; // ms
  thresholds: PerformanceThreshold[];
  violations: Array<{
    metric: string;
    value: number;
    threshold: number;
    level: 'warning' | 'critical';
    timestamp: Date;
  }>;
  
  // Settings
  retentionPeriod: number; // minutes
  samplingRate: number; // percentage
  enableProfiling: boolean;
  
  // Actions
  recordMetric: (metric: Omit<PerformanceMetric, 'timestamp'>) => void;
  recordResourceUsage: (usage: Omit<ResourceUsage, 'timestamp'>) => void;
  startProfiling: (name: string) => string;
  endProfiling: (profileId: string) => void;
  mark: (profileId: string, markName: string) => void;
  measure: (profileId: string, measureName: string, startMark: string, endMark: string) => void;
  setThreshold: (threshold: PerformanceThreshold) => void;
  checkThresholds: () => void;
  startMonitoring: () => void;
  stopMonitoring: () => void;
  clearOldData: () => void;
  getAverageMetric: (name: string, minutes?: number) => number | null;
  getResourceTrend: (minutes?: number) => ResourceUsage[];
}

// Performance monitoring utilities
const performanceObserver = typeof window !== 'undefined' && window.PerformanceObserver
  ? new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry) => {
        usePerformanceStore.getState().recordMetric({
          name: entry.name,
          value: entry.duration,
          unit: 'ms',
          tags: { entryType: entry.entryType }
        });
      });
    })
  : null;

export const usePerformanceStore = create<PerformanceState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    metrics: [],
    resourceUsage: [],
    profiles: new Map(),
    isMonitoring: false,
    monitoringInterval: 5000,
    thresholds: [
      { metric: 'page_load', warning: 3000, critical: 5000, unit: 'ms' },
      { metric: 'api_response', warning: 1000, critical: 2000, unit: 'ms' },
      { metric: 'render_time', warning: 16, critical: 33, unit: 'ms' },
      { metric: 'memory_usage', warning: 80, critical: 90, unit: 'percent' },
      { metric: 'cpu_usage', warning: 70, critical: 90, unit: 'percent' }
    ],
    violations: [],
    retentionPeriod: 60,
    samplingRate: 100,
    enableProfiling: true,
    
    // Actions
    recordMetric: (metric) => set((state) => {
      // Apply sampling
      if (Math.random() * 100 > state.samplingRate) return state;
      
      const newMetric: PerformanceMetric = {
        ...metric,
        timestamp: new Date()
      };
      
      const metrics = [...state.metrics, newMetric];
      
      // Check thresholds
      const threshold = state.thresholds.find(t => t.metric === metric.name);
      if (threshold && metric.unit === threshold.unit) {
        if (metric.value >= threshold.critical) {
          state.violations.push({
            metric: metric.name,
            value: metric.value,
            threshold: threshold.critical,
            level: 'critical',
            timestamp: new Date()
          });
        } else if (metric.value >= threshold.warning) {
          state.violations.push({
            metric: metric.name,
            value: metric.value,
            threshold: threshold.warning,
            level: 'warning',
            timestamp: new Date()
          });
        }
      }
      
      // Trim old data
      const cutoff = new Date();
      cutoff.setMinutes(cutoff.getMinutes() - state.retentionPeriod);
      
      return {
        metrics: metrics.filter(m => m.timestamp > cutoff),
        violations: state.violations.filter(v => v.timestamp > cutoff).slice(-100)
      };
    }),
    
    recordResourceUsage: (usage) => set((state) => {
      const newUsage: ResourceUsage = {
        ...usage,
        timestamp: new Date()
      };
      
      const resourceUsage = [...state.resourceUsage, newUsage];
      
      // Check resource thresholds
      get().recordMetric({
        name: 'cpu_usage',
        value: usage.cpu,
        unit: 'percent'
      });
      
      get().recordMetric({
        name: 'memory_usage',
        value: usage.memory.percent,
        unit: 'percent'
      });
      
      // Trim old data
      const cutoff = new Date();
      cutoff.setMinutes(cutoff.getMinutes() - state.retentionPeriod);
      
      return {
        resourceUsage: resourceUsage.filter(r => r.timestamp > cutoff)
      };
    }),
    
    startProfiling: (name) => {
      const profileId = `profile_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const profile: PerformanceProfile = {
        id: profileId,
        name,
        startTime: new Date(),
        metrics: [],
        marks: new Map(),
        measures: []
      };
      
      set((state) => {
        const profiles = new Map(state.profiles);
        profiles.set(profileId, profile);
        return { profiles };
      });
      
      // Record start mark
      if (typeof performance !== 'undefined') {
        performance.mark(`${profileId}_start`);
      }
      
      return profileId;
    },
    
    endProfiling: (profileId) => set((state) => {
      const profiles = new Map(state.profiles);
      const profile = profiles.get(profileId);
      
      if (profile) {
        profile.endTime = new Date();
        
        // Record end mark and measure
        if (typeof performance !== 'undefined') {
          performance.mark(`${profileId}_end`);
          performance.measure(
            `${profileId}_total`,
            `${profileId}_start`,
            `${profileId}_end`
          );
          
          const measure = performance.getEntriesByName(`${profileId}_total`)[0];
          if (measure) {
            get().recordMetric({
              name: `profile_${profile.name}`,
              value: measure.duration,
              unit: 'ms',
              tags: { profileId }
            });
          }
        }
        
        profiles.set(profileId, profile);
      }
      
      return { profiles };
    }),
    
    mark: (profileId, markName) => set((state) => {
      const profiles = new Map(state.profiles);
      const profile = profiles.get(profileId);
      
      if (profile) {
        profile.marks.set(markName, performance.now());
        
        if (typeof performance !== 'undefined') {
          performance.mark(`${profileId}_${markName}`);
        }
        
        profiles.set(profileId, profile);
      }
      
      return { profiles };
    }),
    
    measure: (profileId, measureName, startMark, endMark) => set((state) => {
      const profiles = new Map(state.profiles);
      const profile = profiles.get(profileId);
      
      if (profile) {
        const startTime = profile.marks.get(startMark);
        const endTime = profile.marks.get(endMark);
        
        if (startTime !== undefined && endTime !== undefined) {
          const duration = endTime - startTime;
          
          profile.measures.push({
            name: measureName,
            startMark,
            endMark,
            duration
          });
          
          if (typeof performance !== 'undefined') {
            performance.measure(
              `${profileId}_${measureName}`,
              `${profileId}_${startMark}`,
              `${profileId}_${endMark}`
            );
          }
          
          get().recordMetric({
            name: measureName,
            value: duration,
            unit: 'ms',
            tags: { profileId }
          });
          
          profiles.set(profileId, profile);
        }
      }
      
      return { profiles };
    }),
    
    setThreshold: (threshold) => set((state) => ({
      thresholds: [
        ...state.thresholds.filter(t => t.metric !== threshold.metric),
        threshold
      ]
    })),
    
    checkThresholds: () => {
      const state = get();
      state.metrics.forEach(metric => {
        const threshold = state.thresholds.find(t => t.metric === metric.name);
        if (threshold && metric.unit === threshold.unit) {
          if (metric.value >= threshold.critical) {
            console.error(`Performance critical: ${metric.name} = ${metric.value}${metric.unit}`);
          } else if (metric.value >= threshold.warning) {
            console.warn(`Performance warning: ${metric.name} = ${metric.value}${metric.unit}`);
          }
        }
      });
    },
    
    startMonitoring: () => {
      set({ isMonitoring: true });
      
      // Start performance observer
      if (performanceObserver) {
        performanceObserver.observe({ 
          entryTypes: ['navigation', 'resource', 'measure', 'mark'] 
        });
      }
      
      // Monitor resource usage
      const monitorInterval = setInterval(() => {
        if (!get().isMonitoring) {
          clearInterval(monitorInterval);
          return;
        }
        
        // Simulate resource usage (in real app, would get from system)
        get().recordResourceUsage({
          cpu: Math.random() * 100,
          memory: {
            used: Math.random() * 4096,
            total: 8192,
            percent: Math.random() * 100
          },
          network: {
            bytesIn: Math.random() * 1000000,
            bytesOut: Math.random() * 500000,
            latency: Math.random() * 100
          }
        });
        
        get().checkThresholds();
      }, get().monitoringInterval);
    },
    
    stopMonitoring: () => {
      set({ isMonitoring: false });
      
      if (performanceObserver) {
        performanceObserver.disconnect();
      }
    },
    
    clearOldData: () => set((state) => {
      const cutoff = new Date();
      cutoff.setMinutes(cutoff.getMinutes() - state.retentionPeriod);
      
      return {
        metrics: state.metrics.filter(m => m.timestamp > cutoff),
        resourceUsage: state.resourceUsage.filter(r => r.timestamp > cutoff),
        violations: state.violations.filter(v => v.timestamp > cutoff)
      };
    }),
    
    getAverageMetric: (name, minutes = 5) => {
      const state = get();
      const cutoff = new Date();
      cutoff.setMinutes(cutoff.getMinutes() - minutes);
      
      const relevantMetrics = state.metrics.filter(
        m => m.name === name && m.timestamp > cutoff
      );
      
      if (relevantMetrics.length === 0) return null;
      
      const sum = relevantMetrics.reduce((acc, m) => acc + m.value, 0);
      return sum / relevantMetrics.length;
    },
    
    getResourceTrend: (minutes = 30) => {
      const state = get();
      const cutoff = new Date();
      cutoff.setMinutes(cutoff.getMinutes() - minutes);
      
      return state.resourceUsage.filter(r => r.timestamp > cutoff);
    }
  }))
);

// Helper functions
export const measurePerformance = async <T>(
  name: string,
  fn: () => Promise<T> | T
): Promise<T> => {
  const start = performance.now();
  
  try {
    const result = await fn();
    const duration = performance.now() - start;
    
    usePerformanceStore.getState().recordMetric({
      name,
      value: duration,
      unit: 'ms'
    });
    
    return result;
  } catch (error) {
    const duration = performance.now() - start;
    
    usePerformanceStore.getState().recordMetric({
      name,
      value: duration,
      unit: 'ms',
      tags: { error: 'true' }
    });
    
    throw error;
  }
};

// React hook for performance profiling
export const usePerformanceProfile = (name: string) => {
  const { startProfiling, endProfiling, mark, measure } = usePerformanceStore();
  const [profileId, setProfileId] = React.useState<string | null>(null);
  
  React.useEffect(() => {
    const id = startProfiling(name);
    setProfileId(id);
    
    return () => {
      endProfiling(id);
    };
  }, [name, startProfiling, endProfiling]);
  
  return {
    mark: (markName: string) => profileId && mark(profileId, markName),
    measure: (measureName: string, startMark: string, endMark: string) =>
      profileId && measure(profileId, measureName, startMark, endMark)
  };
};

// Export React for the hook
import * as React from 'react';