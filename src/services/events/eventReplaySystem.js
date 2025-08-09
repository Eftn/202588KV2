import { EventEmitter } from '../../utils/EventEmitter';
import { eventTracker } from './globalEventTracker';
import { elasticSearch } from '../search/elasticSearch';
import { redisCache } from '../cache/redisCache';
class EventReplaySystem extends EventEmitter {
    constructor() {
        super();
        Object.defineProperty(this, "currentReplay", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "replayTimer", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "isPaused", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "currentEventIndex", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "replayStartTime", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
    }
    /**
     * Load events for replay from ElasticSearch
     */
    async loadEvents(filters) {
        try {
            // Build query based on filters
            const query = { bool: { must: [] } };
            if (filters.eventTypes?.length) {
                query.bool.must.push({
                    terms: { 'type.keyword': filters.eventTypes }
                });
            }
            if (filters.timeRange) {
                query.bool.must.push({
                    range: {
                        timestamp: {
                            gte: filters.timeRange.start,
                            lte: filters.timeRange.end
                        }
                    }
                });
            }
            if (filters.userId) {
                query.bool.must.push({
                    term: { 'userId.keyword': filters.userId }
                });
            }
            if (filters.sessionId) {
                query.bool.must.push({
                    term: { 'sessionId.keyword': filters.sessionId }
                });
            }
            if (filters.targetElements?.length) {
                query.bool.must.push({
                    terms: { 'target.keyword': filters.targetElements }
                });
            }
            // Search events
            const results = await elasticSearch.search({
                index: 'events',
                query: query.bool.must.length ? query : { match_all: {} },
                sort: [{ timestamp: 'asc' }],
                size: 10000 // Max events to replay
            });
            return results.hits.hits.map((hit) => ({
                id: hit._id,
                ...hit._source
            }));
        }
        catch (error) {
            console.error('Failed to load events for replay:', error);
            return [];
        }
    }
    /**
     * Start replaying events
     */
    async startReplay(filters, options = {
        speed: 1,
        skipInactivity: true,
        maxInactivityGap: 5000
    }) {
        // Stop any current replay
        this.stopReplay();
        // Load events
        const events = await this.loadEvents(filters);
        if (!events.length) {
            console.warn('No events found for replay');
            return;
        }
        // Create replay session
        this.currentReplay = {
            id: this.generateId(),
            events,
            startTime: events[0].timestamp,
            endTime: events[events.length - 1].timestamp,
            duration: events[events.length - 1].timestamp - events[0].timestamp,
            userId: filters.userId,
            filters
        };
        // Cache replay session
        await redisCache.set(`replay:${this.currentReplay.id}`, JSON.stringify(this.currentReplay), { ttl: 3600 } // 1 hour TTL
        );
        // Start replay
        this.currentEventIndex = 0;
        this.isPaused = false;
        this.replayStartTime = Date.now();
        this.emit('replayStarted', {
            sessionId: this.currentReplay.id,
            eventCount: events.length,
            duration: this.currentReplay.duration
        });
        // Process events
        this.processNextEvent(options);
    }
    /**
     * Process the next event in the replay
     */
    processNextEvent(options) {
        if (!this.currentReplay || this.isPaused)
            return;
        const events = this.currentReplay.events;
        if (this.currentEventIndex >= events.length) {
            this.completeReplay(options);
            return;
        }
        const currentEvent = events[this.currentEventIndex];
        const nextEvent = events[this.currentEventIndex + 1];
        // Emit current event
        this.emitReplayEvent(currentEvent, options);
        // Calculate delay to next event
        if (nextEvent) {
            let delay = nextEvent.timestamp - currentEvent.timestamp;
            // Skip long inactivity periods
            if (options.skipInactivity && delay > options.maxInactivityGap) {
                delay = options.maxInactivityGap;
            }
            // Apply speed multiplier
            delay = delay / options.speed;
            // Schedule next event
            this.replayTimer = setTimeout(() => {
                this.currentEventIndex++;
                this.processNextEvent(options);
            }, delay);
        }
        else {
            this.currentEventIndex++;
            this.processNextEvent(options);
        }
    }
    /**
     * Emit a replay event
     */
    emitReplayEvent(event, options) {
        // Calculate progress
        const progress = this.currentReplay
            ? (this.currentEventIndex / this.currentReplay.events.length) * 100
            : 0;
        // Emit event
        this.emit('replayEvent', event);
        // Call callbacks
        if (options.onEvent) {
            options.onEvent(event);
        }
        if (options.onProgress) {
            options.onProgress(progress);
        }
        // Recreate the event in the global event tracker
        this.recreateEvent(event);
    }
    /**
     * Recreate an event in the system
     */
    recreateEvent(event) {
        // Emit to global event tracker with replay flag
        eventTracker.track('replayEvent', {
            type: 'custom',
            category: 'system',
            value: {
                ...event,
                isReplay: true,
                replayTimestamp: Date.now()
            }
        });
        // Simulate DOM events for UI events
        if (event.type.startsWith('ui.') && event.target) {
            this.simulateDOMEvent(event);
        }
    }
    /**
     * Simulate DOM events
     */
    simulateDOMEvent(event) {
        try {
            const element = document.querySelector(event.target);
            if (!element)
                return;
            switch (event.type) {
                case 'ui.click':
                    element.dispatchEvent(new MouseEvent('click', {
                        bubbles: true,
                        cancelable: true,
                        ...event.data
                    }));
                    break;
                case 'ui.input':
                    if (element instanceof HTMLInputElement) {
                        element.value = event.data.value;
                        element.dispatchEvent(new Event('input', { bubbles: true }));
                    }
                    break;
                case 'ui.scroll':
                    if (element === document.body || element === document.documentElement) {
                        window.scrollTo(event.data.x, event.data.y);
                    }
                    else {
                        element.scrollTop = event.data.scrollTop;
                        element.scrollLeft = event.data.scrollLeft;
                    }
                    break;
                case 'ui.hover':
                    element.dispatchEvent(new MouseEvent('mouseenter', {
                        bubbles: true,
                        cancelable: true
                    }));
                    break;
            }
            // Add visual indicator
            this.addReplayIndicator(element);
        }
        catch (error) {
            console.error('Failed to simulate DOM event:', error);
        }
    }
    /**
     * Add visual indicator for replayed events
     */
    addReplayIndicator(element) {
        const indicator = document.createElement('div');
        indicator.className = 'replay-indicator';
        indicator.style.cssText = `
      position: absolute;
      border: 2px solid #ff6b6b;
      background: rgba(255, 107, 107, 0.1);
      pointer-events: none;
      transition: opacity 0.5s;
      z-index: 10000;
    `;
        const rect = element.getBoundingClientRect();
        indicator.style.top = `${rect.top + window.scrollY}px`;
        indicator.style.left = `${rect.left + window.scrollX}px`;
        indicator.style.width = `${rect.width}px`;
        indicator.style.height = `${rect.height}px`;
        document.body.appendChild(indicator);
        // Fade out and remove
        setTimeout(() => {
            indicator.style.opacity = '0';
            setTimeout(() => indicator.remove(), 500);
        }, 1000);
    }
    /**
     * Pause replay
     */
    pauseReplay() {
        if (!this.currentReplay || this.isPaused)
            return;
        this.isPaused = true;
        if (this.replayTimer) {
            clearTimeout(this.replayTimer);
            this.replayTimer = null;
        }
        this.emit('replayPaused', {
            sessionId: this.currentReplay.id,
            currentIndex: this.currentEventIndex
        });
    }
    /**
     * Resume replay
     */
    resumeReplay(options) {
        if (!this.currentReplay || !this.isPaused)
            return;
        this.isPaused = false;
        this.emit('replayResumed', {
            sessionId: this.currentReplay.id,
            currentIndex: this.currentEventIndex
        });
        this.processNextEvent(options);
    }
    /**
     * Stop replay
     */
    stopReplay() {
        if (this.replayTimer) {
            clearTimeout(this.replayTimer);
            this.replayTimer = null;
        }
        if (this.currentReplay) {
            this.emit('replayStopped', {
                sessionId: this.currentReplay.id,
                eventsProcessed: this.currentEventIndex
            });
        }
        this.currentReplay = null;
        this.currentEventIndex = 0;
        this.isPaused = false;
    }
    /**
     * Complete replay
     */
    completeReplay(options) {
        if (!this.currentReplay)
            return;
        const duration = Date.now() - this.replayStartTime;
        this.emit('replayCompleted', {
            sessionId: this.currentReplay.id,
            eventsProcessed: this.currentEventIndex,
            duration
        });
        if (options.onComplete) {
            options.onComplete();
        }
        this.stopReplay();
    }
    /**
     * Seek to specific time in replay
     */
    seekTo(timestamp, options) {
        if (!this.currentReplay)
            return;
        // Find event index at timestamp
        const eventIndex = this.currentReplay.events.findIndex(event => event.timestamp >= timestamp);
        if (eventIndex === -1)
            return;
        // Update current index
        this.currentEventIndex = eventIndex;
        // Resume if paused
        if (this.isPaused) {
            this.resumeReplay(options);
        }
    }
    /**
     * Get replay progress
     */
    getProgress() {
        if (!this.currentReplay)
            return 0;
        return (this.currentEventIndex / this.currentReplay.events.length) * 100;
    }
    /**
     * Get current replay session
     */
    getCurrentReplay() {
        return this.currentReplay;
    }
    /**
     * Export replay session
     */
    async exportReplay(sessionId, format = 'json') {
        try {
            // Get session from cache
            const cached = await redisCache.get(`replay:${sessionId}`);
            if (!cached)
                throw new Error('Replay session not found');
            const session = JSON.parse(cached);
            if (format === 'json') {
                return JSON.stringify(session, null, 2);
            }
            else {
                // Convert to CSV
                const headers = ['timestamp', 'type', 'target', 'userId', 'sessionId', 'data'];
                const rows = session.events.map(event => [
                    event.timestamp,
                    event.type,
                    event.target || '',
                    event.userId || '',
                    event.sessionId || '',
                    JSON.stringify(event.data)
                ]);
                return [
                    headers.join(','),
                    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
                ].join('\n');
            }
        }
        catch (error) {
            console.error('Failed to export replay:', error);
            throw error;
        }
    }
    /**
     * Generate unique ID
     */
    generateId() {
        return `replay_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
}
// Export singleton instance
export const eventReplaySystem = new EventReplaySystem();
