import { EventEmitter } from '../../utils/EventEmitter';

// Event types
export interface AggregatedEvent {
  id: string;
  type: string;
  data: any;
  timestamp: Date;
  count: number;
  metadata?: Record<string, any>;
}

export interface BatchStrategy {
  maxBatchSize: number;
  maxWaitTime: number; // ms
  groupBy?: (event: any) => string;
  shouldFlush?: (events: any[]) => boolean;
}

export interface AggregationRule {
  id: string;
  name: string;
  eventType: string | RegExp;
  aggregate: (events: any[]) => any;
  enabled: boolean;
}

export interface EventMetrics {
  totalEvents: number;
  eventsPerSecond: number;
  batchesProcessed: number;
  averageBatchSize: number;
  processingTime: number;
  queueSize: number;
}

// Default batch strategies
export const batchStrategies = {
  timeBased: (maxWaitTime: number): BatchStrategy => ({
    maxBatchSize: Infinity,
    maxWaitTime
  }),
  
  sizeBased: (maxBatchSize: number): BatchStrategy => ({
    maxBatchSize,
    maxWaitTime: Infinity
  }),
  
  hybrid: (maxBatchSize: number, maxWaitTime: number): BatchStrategy => ({
    maxBatchSize,
    maxWaitTime
  }),
  
  priority: (maxBatchSize: number, maxWaitTime: number): BatchStrategy => ({
    maxBatchSize,
    maxWaitTime,
    shouldFlush: (events) => events.some(e => e.priority === 'critical')
  }),
  
  grouped: (maxBatchSize: number, maxWaitTime: number, groupBy: (event: any) => string): BatchStrategy => ({
    maxBatchSize,
    maxWaitTime,
    groupBy
  })
};

export class EventAggregator extends EventEmitter {
  private eventQueue: Map<string, any[]> = new Map();
  private batchTimers: Map<string, NodeJS.Timeout> = new Map();
  private aggregationRules: Map<string, AggregationRule> = new Map();
  private strategy: BatchStrategy;
  private metrics: EventMetrics;
  private isProcessing: boolean = false;
  private isPaused: boolean = false;
  
  constructor(strategy: BatchStrategy = batchStrategies.hybrid(100, 1000)) {
    super();
    this.strategy = strategy;
    this.metrics = {
      totalEvents: 0,
      eventsPerSecond: 0,
      batchesProcessed: 0,
      averageBatchSize: 0,
      processingTime: 0,
      queueSize: 0
    };
    
    this.startMetricsCollection();
    this.registerDefaultRules();
  }
  
  // Add event to queue
  addEvent(event: any): void {
    if (this.isPaused) return;
    
    const groupKey = this.strategy.groupBy ? this.strategy.groupBy(event) : 'default';
    
    if (!this.eventQueue.has(groupKey)) {
      this.eventQueue.set(groupKey, []);
    }
    
    const queue = this.eventQueue.get(groupKey)!;
    queue.push({
      ...event,
      _timestamp: new Date(),
      _groupKey: groupKey
    });
    
    this.metrics.totalEvents++;
    this.metrics.queueSize = this.getQueueSize();
    
    // Check if we should flush
    if (this.shouldFlush(groupKey, queue)) {
      this.flushGroup(groupKey);
    } else {
      this.scheduleFlush(groupKey);
    }
  }
  
  // Add multiple events
  addEvents(events: any[]): void {
    events.forEach(event => this.addEvent(event));
  }
  
  // Register aggregation rule
  registerRule(rule: AggregationRule): void {
    this.aggregationRules.set(rule.id, rule);
  }
  
  // Remove aggregation rule
  removeRule(ruleId: string): void {
    this.aggregationRules.delete(ruleId);
  }
  
  // Set batch strategy
  setStrategy(strategy: BatchStrategy): void {
    this.strategy = strategy;
    
    // Clear existing timers
    this.batchTimers.forEach(timer => clearTimeout(timer));
    this.batchTimers.clear();
    
    // Reschedule all groups
    this.eventQueue.forEach((_, groupKey) => {
      this.scheduleFlush(groupKey);
    });
  }
  
  // Pause processing
  pause(): void {
    this.isPaused = true;
    this.batchTimers.forEach(timer => clearTimeout(timer));
    this.batchTimers.clear();
  }
  
  // Resume processing
  resume(): void {
    this.isPaused = false;
    this.eventQueue.forEach((_, groupKey) => {
      this.scheduleFlush(groupKey);
    });
  }
  
  // Force flush all events
  async flushAll(): Promise<void> {
    const groups = Array.from(this.eventQueue.keys());
    await Promise.all(groups.map(group => this.flushGroup(group)));
  }
  
  // Get current metrics
  getMetrics(): EventMetrics {
    return { ...this.metrics };
  }
  
  // Get queue size
  getQueueSize(): number {
    let size = 0;
    this.eventQueue.forEach(queue => {
      size += queue.length;
    });
    return size;
  }
  
  // Clear all events
  clear(): void {
    this.eventQueue.clear();
    this.batchTimers.forEach(timer => clearTimeout(timer));
    this.batchTimers.clear();
    this.metrics.queueSize = 0;
  }
  
  // Private methods
  private shouldFlush(groupKey: string, queue: any[]): boolean {
    // Check custom flush condition
    if (this.strategy.shouldFlush && this.strategy.shouldFlush(queue)) {
      return true;
    }
    
    // Check batch size
    if (queue.length >= this.strategy.maxBatchSize) {
      return true;
    }
    
    return false;
  }
  
  private scheduleFlush(groupKey: string): void {
    // Clear existing timer
    const existingTimer = this.batchTimers.get(groupKey);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }
    
    // Don't schedule if infinite wait time
    if (this.strategy.maxWaitTime === Infinity) {
      return;
    }
    
    // Schedule new flush
    const timer = setTimeout(() => {
      this.flushGroup(groupKey);
    }, this.strategy.maxWaitTime);
    
    this.batchTimers.set(groupKey, timer);
  }
  
  private async flushGroup(groupKey: string): Promise<void> {
    if (this.isProcessing || this.isPaused) return;
    
    const queue = this.eventQueue.get(groupKey);
    if (!queue || queue.length === 0) return;
    
    this.isProcessing = true;
    const startTime = performance.now();
    
    // Clear timer
    const timer = this.batchTimers.get(groupKey);
    if (timer) {
      clearTimeout(timer);
      this.batchTimers.delete(groupKey);
    }
    
    // Get events and clear queue
    const events = [...queue];
    this.eventQueue.set(groupKey, []);
    
    try {
      // Apply aggregation rules
      const aggregatedEvents = this.applyAggregationRules(events);
      
      // Emit batch
      this.emit('batch', {
        groupKey,
        events: aggregatedEvents,
        originalCount: events.length,
        timestamp: new Date()
      });
      
      // Update metrics
      this.metrics.batchesProcessed++;
      this.metrics.averageBatchSize = 
        (this.metrics.averageBatchSize * (this.metrics.batchesProcessed - 1) + events.length) / 
        this.metrics.batchesProcessed;
      this.metrics.processingTime = performance.now() - startTime;
      this.metrics.queueSize = this.getQueueSize();
      
    } catch (error) {
      console.error('Error processing batch:', error);
      this.emit('error', error);
      
      // Re-queue events on error
      const currentQueue = this.eventQueue.get(groupKey) || [];
      this.eventQueue.set(groupKey, [...events, ...currentQueue]);
    } finally {
      this.isProcessing = false;
    }
  }
  
  private applyAggregationRules(events: any[]): any[] {
    const aggregated: any[] = [];
    const processed = new Set<number>();
    
    // Apply matching rules
    this.aggregationRules.forEach(rule => {
      if (!rule.enabled) return;
      
      const matchingEvents: any[] = [];
      const matchingIndices: number[] = [];
      
      events.forEach((event, index) => {
        if (processed.has(index)) return;
        
        const matches = rule.eventType instanceof RegExp
          ? rule.eventType.test(event.type || '')
          : rule.eventType === event.type;
        
        if (matches) {
          matchingEvents.push(event);
          matchingIndices.push(index);
        }
      });
      
      if (matchingEvents.length > 0) {
        const aggregatedEvent = rule.aggregate(matchingEvents);
        aggregated.push({
          ...aggregatedEvent,
          _aggregated: true,
          _count: matchingEvents.length,
          _rule: rule.id
        });
        
        matchingIndices.forEach(index => processed.add(index));
      }
    });
    
    // Add non-aggregated events
    events.forEach((event, index) => {
      if (!processed.has(index)) {
        aggregated.push(event);
      }
    });
    
    return aggregated;
  }
  
  private registerDefaultRules(): void {
    // Aggregate similar errors
    this.registerRule({
      id: 'aggregate_errors',
      name: 'Aggregate Similar Errors',
      eventType: /error/i,
      aggregate: (events) => {
        const errorGroups = new Map<string, any[]>();
        
        events.forEach(event => {
          const key = event.error?.message || event.message || 'Unknown error';
          if (!errorGroups.has(key)) {
            errorGroups.set(key, []);
          }
          errorGroups.get(key)!.push(event);
        });
        
        const mostCommon = Array.from(errorGroups.entries())
          .sort((a, b) => b[1].length - a[1].length)[0];
        
        return {
          type: 'aggregated_error',
          message: mostCommon[0],
          count: events.length,
          firstOccurrence: events[0]._timestamp,
          lastOccurrence: events[events.length - 1]._timestamp,
          samples: events.slice(0, 3)
        };
      },
      enabled: true
    });
    
    // Aggregate metrics
    this.registerRule({
      id: 'aggregate_metrics',
      name: 'Aggregate Metrics',
      eventType: /metric/i,
      aggregate: (events) => {
        const metricGroups = new Map<string, number[]>();
        
        events.forEach(event => {
          const name = event.name || event.metric || 'unknown';
          if (!metricGroups.has(name)) {
            metricGroups.set(name, []);
          }
          metricGroups.get(name)!.push(event.value || 0);
        });
        
        const aggregated: Record<string, any> = {};
        
        metricGroups.forEach((values, name) => {
          const sum = values.reduce((a, b) => a + b, 0);
          aggregated[name] = {
            count: values.length,
            sum,
            average: sum / values.length,
            min: Math.min(...values),
            max: Math.max(...values)
          };
        });
        
        return {
          type: 'aggregated_metrics',
          metrics: aggregated,
          period: {
            start: events[0]._timestamp,
            end: events[events.length - 1]._timestamp
          }
        };
      },
      enabled: true
    });
    
    // Aggregate status changes
    this.registerRule({
      id: 'aggregate_status_changes',
      name: 'Aggregate Status Changes',
      eventType: /status.*change/i,
      aggregate: (events) => {
        const transitions = new Map<string, number>();
        
        events.forEach(event => {
          const key = `${event.previousStatus || 'unknown'} → ${event.newStatus || 'unknown'}`;
          transitions.set(key, (transitions.get(key) || 0) + 1);
        });
        
        return {
          type: 'aggregated_status_changes',
          transitions: Object.fromEntries(transitions),
          totalChanges: events.length,
          entities: [...new Set(events.map(e => e.entityId || e.id))].length
        };
      },
      enabled: true
    });
  }
  
  private startMetricsCollection(): void {
    let lastEventCount = 0;
    
    setInterval(() => {
      const currentCount = this.metrics.totalEvents;
      this.metrics.eventsPerSecond = currentCount - lastEventCount;
      lastEventCount = currentCount;
    }, 1000);
  }
}

// Singleton instance
export const eventAggregator = new EventAggregator();

// Convenience functions
export const aggregateEvents = (events: any[], strategy?: BatchStrategy): Promise<any[]> => {
  return new Promise((resolve) => {
    const aggregator = new EventAggregator(strategy);
    
    aggregator.once('batch', (batch) => {
      resolve(batch.events);
    });
    
    aggregator.addEvents(events);
    aggregator.flushAll();
  });
};

// React hook for event aggregation
export const useEventAggregator = (strategy?: BatchStrategy) => {
  const [aggregator] = React.useState(() => new EventAggregator(strategy));
  const [metrics, setMetrics] = React.useState<EventMetrics>(aggregator.getMetrics());
  const [batches, setBatches] = React.useState<any[]>([]);
  
  React.useEffect(() => {
    const handleBatch = (batch: any) => {
      setBatches(prev => [...prev, batch]);
      setMetrics(aggregator.getMetrics());
    };
    
    aggregator.on('batch', handleBatch);
    
    const metricsInterval = setInterval(() => {
      setMetrics(aggregator.getMetrics());
    }, 1000);
    
    return () => {
      aggregator.off('batch', handleBatch);
      clearInterval(metricsInterval);
      aggregator.clear();
    };
  }, [aggregator]);
  
  return {
    addEvent: aggregator.addEvent.bind(aggregator),
    addEvents: aggregator.addEvents.bind(aggregator),
    flush: aggregator.flushAll.bind(aggregator),
    pause: aggregator.pause.bind(aggregator),
    resume: aggregator.resume.bind(aggregator),
    clear: aggregator.clear.bind(aggregator),
    metrics,
    batches
  };
};

// Export React
import * as React from 'react';