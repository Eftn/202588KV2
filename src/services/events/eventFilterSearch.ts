import { elasticSearch } from '../search/elasticSearch';
import { eventTracker, TrackedEvent } from './globalEventTracker';
import { redisCache } from '../cache/redisCache';

interface EventFilter {
  id?: string;
  eventTypes?: string[];
  timeRange?: {
    start: Date | number;
    end: Date | number;
  };
  userId?: string;
  sessionId?: string;
  targetElements?: string[];
  dataFilters?: Record<string, any>;
  severity?: 'low' | 'medium' | 'high' | 'critical';
  status?: 'success' | 'error' | 'warning';
  searchText?: string;
}

interface EventSearchResult {
  events: TrackedEvent[];
  total: number;
  facets: {
    eventTypes: Record<string, number>;
    users: Record<string, number>;
    statuses: Record<string, number>;
    severities: Record<string, number>;
  };
  suggestions?: string[];
}

interface SavedFilter {
  id: string;
  name: string;
  description?: string;
  filter: EventFilter;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  isPublic: boolean;
  tags?: string[];
}

class EventFilterSearchService {
  private static instance: EventFilterSearchService;
  private savedFilters: Map<string, SavedFilter> = new Map();
  private searchHistory: string[] = [];
  private maxHistorySize = 100;

  private constructor() {
    this.loadSavedFilters();
  }

  static getInstance(): EventFilterSearchService {
    if (!EventFilterSearchService.instance) {
      EventFilterSearchService.instance = new EventFilterSearchService();
    }
    return EventFilterSearchService.instance;
  }

  /**
   * Search events with advanced filtering
   */
  async searchEvents(filter: EventFilter): Promise<EventSearchResult> {
    try {
      // Build ElasticSearch query
      const query = this.buildSearchQuery(filter);

      // Add to search history
      if (filter.searchText) {
        this.addToSearchHistory(filter.searchText);
      }

      // Execute search
      const searchResult = await elasticSearch.search({
        index: 'events',
        query,
        size: 100,
        aggs: {
          eventTypes: {
            terms: { field: 'type.keyword', size: 20 }
          },
          users: {
            terms: { field: 'userId.keyword', size: 20 }
          },
          statuses: {
            terms: { field: 'metadata.result.keyword', size: 10 }
          },
          severities: {
            terms: { field: 'metadata.severity.keyword', size: 10 }
          }
        },
        highlight: filter.searchText ? {
          fields: {
            'action': {},
            'label': {},
            'metadata.*': {}
          }
        } : undefined
      });

      // Process results
      const events = searchResult.hits.hits.map(hit => ({
        ...hit._source,
        _score: hit._score,
        _highlight: hit.highlight
      }));

      // Extract facets
      const facets = {
        eventTypes: this.extractFacet(searchResult.aggregations?.eventTypes),
        users: this.extractFacet(searchResult.aggregations?.users),
        statuses: this.extractFacet(searchResult.aggregations?.statuses),
        severities: this.extractFacet(searchResult.aggregations?.severities)
      };

      // Generate suggestions
      const suggestions = filter.searchText 
        ? await this.generateSuggestions(filter.searchText)
        : undefined;

      return {
        events,
        total: searchResult.hits.total.value,
        facets,
        suggestions
      };
    } catch (error) {
      console.error('Event search failed:', error);
      return {
        events: [],
        total: 0,
        facets: {
          eventTypes: {},
          users: {},
          statuses: {},
          severities: {}
        }
      };
    }
  }

  /**
   * Real-time event filtering
   */
  createRealtimeFilter(
    filter: EventFilter,
    onEvent: (event: TrackedEvent) => void
  ): () => void {
    // Create listener for real-time events
    const listenerId = eventTracker.addEventListener(
      (event) => {
        if (this.matchesFilter(event, filter)) {
          onEvent(event);
        }
      },
      undefined,
      { async: true }
    );

    // Return unsubscribe function
    return () => {
      eventTracker.removeEventListener(listenerId);
    };
  }

  /**
   * Save a filter for reuse
   */
  async saveFilter(
    name: string,
    filter: EventFilter,
    options: {
      description?: string;
      isPublic?: boolean;
      tags?: string[];
      userId: string;
    }
  ): Promise<SavedFilter> {
    const savedFilter: SavedFilter = {
      id: this.generateId(),
      name,
      description: options.description,
      filter,
      createdAt: new Date(),
      updatedAt: new Date(),
      userId: options.userId,
      isPublic: options.isPublic || false,
      tags: options.tags
    };

    this.savedFilters.set(savedFilter.id, savedFilter);

    // Cache in Redis
    await redisCache.set(
      `saved_filter:${savedFilter.id}`,
      savedFilter,
      { ttl: 86400 } // 24 hours
    );

    return savedFilter;
  }

  /**
   * Get saved filters
   */
  async getSavedFilters(userId?: string): Promise<SavedFilter[]> {
    const filters = Array.from(this.savedFilters.values());

    if (userId) {
      return filters.filter(f => f.isPublic || f.userId === userId);
    }

    return filters.filter(f => f.isPublic);
  }

  /**
   * Delete saved filter
   */
  async deleteSavedFilter(filterId: string, userId: string): Promise<boolean> {
    const filter = this.savedFilters.get(filterId);
    
    if (!filter || (filter.userId !== userId && !filter.isPublic)) {
      return false;
    }

    this.savedFilters.delete(filterId);
    await redisCache.delete(`saved_filter:${filterId}`);
    
    return true;
  }

  /**
   * Get search suggestions
   */
  async getSuggestions(prefix: string): Promise<string[]> {
    // Get from search history
    const historySuggestions = this.searchHistory
      .filter(term => term.toLowerCase().startsWith(prefix.toLowerCase()))
      .slice(0, 5);

    // Get from common event actions
    const commonActions = await this.getCommonEventActions();
    const actionSuggestions = commonActions
      .filter(action => action.toLowerCase().includes(prefix.toLowerCase()))
      .slice(0, 5);

    // Combine and deduplicate
    const suggestions = [...new Set([...historySuggestions, ...actionSuggestions])];
    
    return suggestions.slice(0, 10);
  }

  /**
   * Export filtered events
   */
  async exportEvents(
    filter: EventFilter,
    format: 'json' | 'csv' | 'excel',
    options: {
      includeMetadata?: boolean;
      fields?: string[];
    } = {}
  ): Promise<Blob> {
    // Get all matching events
    const result = await this.searchEvents(filter);
    const events = result.events;

    switch (format) {
      case 'json':
        return new Blob(
          [JSON.stringify(events, null, 2)],
          { type: 'application/json' }
        );

      case 'csv':
        const csv = this.convertToCSV(events, options.fields);
        return new Blob([csv], { type: 'text/csv' });

      case 'excel':
        // Would use a library like xlsx in production
        const excelData = this.convertToExcel(events, options.fields);
        return new Blob([excelData], { 
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
        });

      default:
        throw new Error(`Unsupported format: ${format}`);
    }
  }

  /**
   * Get event statistics for a filter
   */
  async getEventStats(filter: EventFilter): Promise<{
    totalEvents: number;
    eventsPerHour: number[];
    topEvents: Array<{ action: string; count: number }>;
    errorRate: number;
    avgResponseTime?: number;
  }> {
    const result = await this.searchEvents(filter);
    const events = result.events;

    // Calculate hourly distribution
    const hourlyEvents = new Array(24).fill(0);
    events.forEach(event => {
      const hour = new Date(event.timestamp).getHours();
      hourlyEvents[hour]++;
    });

    // Calculate top events
    const actionCounts = new Map<string, number>();
    events.forEach(event => {
      actionCounts.set(event.action, (actionCounts.get(event.action) || 0) + 1);
    });

    const topEvents = Array.from(actionCounts.entries())
      .map(([action, count]) => ({ action, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Calculate error rate
    const errorCount = events.filter(e => 
      e.metadata?.result === 'failure' || e.type === 'error'
    ).length;
    const errorRate = events.length > 0 ? errorCount / events.length : 0;

    // Calculate average response time for API events
    const apiEvents = events.filter(e => e.type === 'api' && e.metadata?.duration);
    const avgResponseTime = apiEvents.length > 0
      ? apiEvents.reduce((sum, e) => sum + (e.metadata?.duration || 0), 0) / apiEvents.length
      : undefined;

    return {
      totalEvents: result.total,
      eventsPerHour: hourlyEvents,
      topEvents,
      errorRate,
      avgResponseTime
    };
  }

  /**
   * Private helper methods
   */
  private buildSearchQuery(filter: EventFilter): any {
    const must: any[] = [];
    const should: any[] = [];
    const mustNot: any[] = [];

    // Event types filter
    if (filter.eventTypes?.length) {
      must.push({
        terms: { 'type.keyword': filter.eventTypes }
      });
    }

    // Time range filter
    if (filter.timeRange) {
      must.push({
        range: {
          timestamp: {
            gte: filter.timeRange.start,
            lte: filter.timeRange.end
          }
        }
      });
    }

    // User filter
    if (filter.userId) {
      must.push({
        term: { 'userId.keyword': filter.userId }
      });
    }

    // Session filter
    if (filter.sessionId) {
      must.push({
        term: { 'sessionId.keyword': filter.sessionId }
      });
    }

    // Target elements filter
    if (filter.targetElements?.length) {
      must.push({
        terms: { 'metadata.component.keyword': filter.targetElements }
      });
    }

    // Status filter
    if (filter.status) {
      must.push({
        term: { 'metadata.result.keyword': filter.status }
      });
    }

    // Severity filter
    if (filter.severity) {
      must.push({
        term: { 'metadata.severity.keyword': filter.severity }
      });
    }

    // Full text search
    if (filter.searchText) {
      should.push(
        { match: { action: filter.searchText } },
        { match: { label: filter.searchText } },
        { match: { 'metadata.errorMessage': filter.searchText } }
      );
    }

    // Data filters
    if (filter.dataFilters) {
      Object.entries(filter.dataFilters).forEach(([key, value]) => {
        must.push({
          term: { [`metadata.${key}.keyword`]: value }
        });
      });
    }

    // Build final query
    const query: any = { bool: {} };
    
    if (must.length > 0) query.bool.must = must;
    if (should.length > 0) {
      query.bool.should = should;
      query.bool.minimum_should_match = 1;
    }
    if (mustNot.length > 0) query.bool.must_not = mustNot;

    return Object.keys(query.bool).length > 0 ? query : { match_all: {} };
  }

  private matchesFilter(event: TrackedEvent, filter: EventFilter): boolean {
    // Check event types
    if (filter.eventTypes?.length && !filter.eventTypes.includes(event.type)) {
      return false;
    }

    // Check time range
    if (filter.timeRange) {
      const eventTime = new Date(event.timestamp).getTime();
      const startTime = new Date(filter.timeRange.start).getTime();
      const endTime = new Date(filter.timeRange.end).getTime();
      
      if (eventTime < startTime || eventTime > endTime) {
        return false;
      }
    }

    // Check user
    if (filter.userId && event.userId !== filter.userId) {
      return false;
    }

    // Check session
    if (filter.sessionId && event.sessionId !== filter.sessionId) {
      return false;
    }

    // Check search text
    if (filter.searchText) {
      const searchLower = filter.searchText.toLowerCase();
      const matches = 
        event.action.toLowerCase().includes(searchLower) ||
        (event.label?.toLowerCase().includes(searchLower) || false) ||
        JSON.stringify(event.metadata).toLowerCase().includes(searchLower);
      
      if (!matches) return false;
    }

    return true;
  }

  private extractFacet(aggregation: any): Record<string, number> {
    if (!aggregation?.buckets) return {};

    const facet: Record<string, number> = {};
    aggregation.buckets.forEach((bucket: any) => {
      facet[bucket.key] = bucket.doc_count;
    });

    return facet;
  }

  private async generateSuggestions(searchText: string): Promise<string[]> {
    // Get suggestions from ElasticSearch
    try {
      const suggestions = await elasticSearch.search({
        index: 'events',
        query: {
          prefix: {
            action: searchText
          }
        },
        size: 0,
        aggs: {
          suggestions: {
            terms: {
              field: 'action.keyword',
              size: 10
            }
          }
        }
      });

      return suggestions.aggregations?.suggestions?.buckets?.map(
        (b: any) => b.key
      ) || [];
    } catch (error) {
      console.error('Failed to generate suggestions:', error);
      return [];
    }
  }

  private addToSearchHistory(term: string): void {
    // Remove if already exists
    const index = this.searchHistory.indexOf(term);
    if (index > -1) {
      this.searchHistory.splice(index, 1);
    }

    // Add to beginning
    this.searchHistory.unshift(term);

    // Trim to max size
    if (this.searchHistory.length > this.maxHistorySize) {
      this.searchHistory = this.searchHistory.slice(0, this.maxHistorySize);
    }

    // Save to cache
    redisCache.set('search_history', this.searchHistory, { ttl: 86400 });
  }

  private async getCommonEventActions(): Promise<string[]> {
    // Get from cache first
    const cached = await redisCache.get<string[]>('common_event_actions');
    if (cached) return cached;

    // Calculate from recent events
    try {
      const result = await elasticSearch.search({
        index: 'events',
        query: {
          range: {
            timestamp: {
              gte: 'now-7d'
            }
          }
        },
        size: 0,
        aggs: {
          actions: {
            terms: {
              field: 'action.keyword',
              size: 50
            }
          }
        }
      });

      const actions = result.aggregations?.actions?.buckets?.map(
        (b: any) => b.key
      ) || [];

      // Cache for 1 hour
      await redisCache.set('common_event_actions', actions, { ttl: 3600 });

      return actions;
    } catch (error) {
      console.error('Failed to get common actions:', error);
      return [];
    }
  }

  private async loadSavedFilters(): Promise<void> {
    // Load from Redis
    const keys = await redisCache.keys('saved_filter:*');
    
    for (const key of keys) {
      const filter = await redisCache.get<SavedFilter>(key);
      if (filter) {
        this.savedFilters.set(filter.id, filter);
      }
    }
  }

  private convertToCSV(events: TrackedEvent[], fields?: string[]): string {
    const headers = fields || [
      'timestamp', 'type', 'category', 'action', 'label', 
      'userId', 'sessionId', 'result', 'duration'
    ];

    const rows = events.map(event => {
      return headers.map(header => {
        switch (header) {
          case 'timestamp':
            return new Date(event.timestamp).toISOString();
          case 'result':
            return event.metadata?.result || '';
          case 'duration':
            return event.metadata?.duration || '';
          default:
            return event[header as keyof TrackedEvent] || '';
        }
      }).map(value => `"${String(value).replace(/"/g, '""')}"`).join(',');
    });

    return [headers.join(','), ...rows].join('\n');
  }

  private convertToExcel(events: TrackedEvent[], fields?: string[]): ArrayBuffer {
    // Simplified Excel generation - in production would use a library
    const csv = this.convertToCSV(events, fields);
    return new TextEncoder().encode(csv).buffer;
  }

  private generateId(): string {
    return `filter_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Export singleton instance
export const eventFilterSearch = EventFilterSearchService.getInstance();

// Export types
export type { EventFilter, EventSearchResult, SavedFilter };