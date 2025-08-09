import { auditLogger, AuditEventType } from '../security/auditLogger';
import { encryptionService } from '../encryption/encryptionService';
import { createSecureWebSocket } from '../websocket/secureWebSocket';
class EventInterceptor {
    constructor(config = {}) {
        Object.defineProperty(this, "config", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "handlers", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "eventBuffer", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "flushTimer", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "originalHandlers", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "isIntercepting", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "eventCounter", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "webSocket", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        this.config = {
            enableLogging: true,
            enableRemoteSync: false,
            enablePersistence: true,
            bufferSize: 1000,
            flushInterval: 5000,
            encryptSensitive: true,
            privacyMode: false,
            ...config
        };
    }
    // Start intercepting events
    start() {
        if (this.isIntercepting)
            return;
        this.isIntercepting = true;
        this.interceptDOMEvents();
        this.interceptConsole();
        this.interceptFetch();
        this.interceptHistory();
        this.interceptErrors();
        this.startFlushTimer();
        this.emit({
            type: 'interceptor:started',
            category: 'system',
            source: 'EventInterceptor'
        });
    }
    // Stop intercepting events
    stop() {
        if (!this.isIntercepting)
            return;
        this.isIntercepting = false;
        this.restoreOriginalHandlers();
        this.stopFlushTimer();
        this.flushEvents();
        this.emit({
            type: 'interceptor:stopped',
            category: 'system',
            source: 'EventInterceptor'
        });
    }
    // Register event handler
    on(handler) {
        const handlerId = this.generateHandlerId();
        const eventHandler = {
            ...handler,
            id: handlerId
        };
        this.handlers.set(handlerId, eventHandler);
        return handlerId;
    }
    // Remove event handler
    off(handlerId) {
        this.handlers.delete(handlerId);
    }
    // Emit custom event
    emit(event) {
        const interceptedEvent = {
            ...event,
            id: this.generateEventId(),
            timestamp: Date.now(),
            propagate: event.propagate !== false
        };
        this.processEvent(interceptedEvent);
    }
    // Query events
    query(filter) {
        return this.eventBuffer.filter(event => this.matchesFilter(event, filter));
    }
    // Clear event buffer
    clear() {
        this.eventBuffer = [];
    }
    // Get event statistics
    getStats() {
        const stats = {
            totalEvents: this.eventCounter,
            bufferedEvents: this.eventBuffer.length,
            eventsByCategory: {},
            eventsByType: {},
            handlersCount: this.handlers.size
        };
        this.eventBuffer.forEach(event => {
            stats.eventsByCategory[event.category] = (stats.eventsByCategory[event.category] || 0) + 1;
            stats.eventsByType[event.type] = (stats.eventsByType[event.type] || 0) + 1;
        });
        return stats;
    }
    // Private methods
    interceptDOMEvents() {
        const events = ['click', 'dblclick', 'mousedown', 'mouseup', 'mousemove',
            'keydown', 'keyup', 'keypress', 'focus', 'blur', 'change',
            'submit', 'scroll', 'resize'];
        events.forEach(eventType => {
            const originalHandler = document.addEventListener;
            this.originalHandlers.set(`dom:${eventType}`, originalHandler);
            document.addEventListener(eventType, (e) => {
                if (!this.isIntercepting)
                    return;
                const target = e.target;
                const event = {
                    type: `dom:${eventType}`,
                    category: 'user',
                    source: 'DOM',
                    target: this.getElementSelector(target),
                    data: {
                        x: e.clientX,
                        y: e.clientY,
                        key: e.key,
                        value: target.value
                    },
                    metadata: {
                        url: window.location.href,
                        timestamp: Date.now()
                    }
                };
                // Check for sensitive data
                if (this.containsSensitiveData(event.data)) {
                    event.sensitive = true;
                    if (this.config.privacyMode) {
                        event.data = this.sanitizeData(event.data);
                    }
                }
                this.emit(event);
            }, true);
        });
    }
    interceptConsole() {
        const methods = ['log', 'info', 'warn', 'error', 'debug'];
        methods.forEach(method => {
            const original = console[method];
            this.originalHandlers.set(`console:${method}`, original);
            console[method] = (...args) => {
                if (!this.isIntercepting) {
                    return original.apply(console, args);
                }
                this.emit({
                    type: `console:${method}`,
                    category: 'system',
                    source: 'Console',
                    data: args,
                    metadata: {
                        stackTrace: new Error().stack
                    }
                });
                return original.apply(console, args);
            };
        });
    }
    interceptFetch() {
        const originalFetch = window.fetch;
        this.originalHandlers.set('fetch', originalFetch);
        window.fetch = async (...args) => {
            const [input, init] = args;
            const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
            const method = init?.method || 'GET';
            const startTime = Date.now();
            try {
                const response = await originalFetch.apply(window, args);
                this.emit({
                    type: 'api:request',
                    category: 'api',
                    source: 'Fetch',
                    data: {
                        url,
                        method,
                        status: response.status,
                        duration: Date.now() - startTime,
                        ok: response.ok
                    }
                });
                return response;
            }
            catch (error) {
                this.emit({
                    type: 'api:error',
                    category: 'error',
                    source: 'Fetch',
                    data: {
                        url,
                        method,
                        error: error instanceof Error ? error.message : 'Unknown error',
                        duration: Date.now() - startTime
                    }
                });
                throw error;
            }
        };
    }
    interceptHistory() {
        const methods = ['pushState', 'replaceState'];
        methods.forEach(method => {
            const original = history[method];
            this.originalHandlers.set(`history:${method}`, original);
            history[method] = (...args) => {
                if (!this.isIntercepting) {
                    return original.apply(history, args);
                }
                const [state, title, url] = args;
                this.emit({
                    type: `navigation:${method}`,
                    category: 'navigation',
                    source: 'History',
                    data: { state, title, url },
                    metadata: {
                        previousUrl: window.location.href
                    }
                });
                return original.apply(history, args);
            };
        });
        // Intercept popstate
        window.addEventListener('popstate', (e) => {
            if (!this.isIntercepting)
                return;
            this.emit({
                type: 'navigation:popstate',
                category: 'navigation',
                source: 'History',
                data: { state: e.state },
                metadata: {
                    url: window.location.href
                }
            });
        });
    }
    interceptErrors() {
        window.addEventListener('error', (e) => {
            if (!this.isIntercepting)
                return;
            this.emit({
                type: 'error:uncaught',
                category: 'error',
                source: 'Window',
                data: {
                    message: e.message,
                    filename: e.filename,
                    lineno: e.lineno,
                    colno: e.colno,
                    error: e.error?.stack
                }
            });
        });
        window.addEventListener('unhandledrejection', (e) => {
            if (!this.isIntercepting)
                return;
            this.emit({
                type: 'error:unhandledRejection',
                category: 'error',
                source: 'Promise',
                data: {
                    reason: e.reason,
                    promise: e.promise
                }
            });
        });
    }
    processEvent(event) {
        this.eventCounter++;
        // Add to buffer
        this.eventBuffer.push(event);
        if (this.eventBuffer.length > this.config.bufferSize) {
            this.eventBuffer.shift();
        }
        // Process handlers
        const sortedHandlers = Array.from(this.handlers.values())
            .sort((a, b) => (b.priority || 0) - (a.priority || 0));
        for (const handler of sortedHandlers) {
            if (this.matchesFilter(event, handler.filter)) {
                try {
                    if (handler.async) {
                        handler.handler(event);
                    }
                    else {
                        Promise.resolve(handler.handler(event)).catch(error => {
                            console.error('Event handler error:', error);
                        });
                    }
                    if (handler.once) {
                        this.handlers.delete(handler.id);
                    }
                }
                catch (error) {
                    console.error('Event handler error:', error);
                }
            }
        }
        // Log if enabled
        if (this.config.enableLogging && event.category !== 'system') {
            this.logEvent(event);
        }
        // Remote sync if enabled
        if (this.config.enableRemoteSync) {
            this.syncEvent(event);
        }
    }
    matchesFilter(event, filter) {
        if (!filter)
            return true;
        if (filter.types && !filter.types.includes(event.type)) {
            return false;
        }
        if (filter.categories && !filter.categories.includes(event.category)) {
            return false;
        }
        if (filter.sources && !filter.sources.includes(event.source)) {
            return false;
        }
        if (filter.minTimestamp && event.timestamp < filter.minTimestamp) {
            return false;
        }
        if (filter.maxTimestamp && event.timestamp > filter.maxTimestamp) {
            return false;
        }
        if (filter.metadata) {
            for (const [key, value] of Object.entries(filter.metadata)) {
                if (event.metadata?.[key] !== value) {
                    return false;
                }
            }
        }
        return true;
    }
    async logEvent(event) {
        const eventType = event.category === 'error'
            ? AuditEventType.SYSTEM_ERROR
            : AuditEventType.DATA_ACCESSED;
        await auditLogger.log(eventType, event.category === 'error' ? 'failure' : 'success', {
            eventId: event.id,
            eventType: event.type,
            source: event.source,
            target: event.target
        });
    }
    async syncEvent(event) {
        try {
            // Encrypt sensitive events
            let eventData = event;
            if (event.sensitive && this.config.encryptSensitive) {
                const encrypted = await encryptionService.encrypt(JSON.stringify(event.data));
                eventData = {
                    ...event,
                    data: encrypted,
                    encrypted: true
                };
            }
            // Send via WebSocket if available
            if (!this.webSocket) {
                this.webSocket = createSecureWebSocket({
                    url: 'ws://localhost:3001',
                    namespace: '/events'
                });
            }
            if (this.webSocket && this.webSocket.isConnected()) {
                await this.webSocket.send('event:sync', eventData);
            }
        }
        catch (error) {
            console.error('Failed to sync event:', error);
        }
    }
    flushEvents() {
        if (this.config.enablePersistence && this.eventBuffer.length > 0) {
            try {
                const key = `event-buffer-${Date.now()}`;
                localStorage.setItem(key, JSON.stringify(this.eventBuffer));
                // Clean up old buffers
                const keys = Object.keys(localStorage).filter(k => k.startsWith('event-buffer-'));
                if (keys.length > 10) {
                    keys.sort().slice(0, -10).forEach(k => localStorage.removeItem(k));
                }
            }
            catch (error) {
                console.error('Failed to persist events:', error);
            }
        }
    }
    startFlushTimer() {
        if (this.flushTimer)
            return;
        this.flushTimer = setInterval(() => {
            this.flushEvents();
        }, this.config.flushInterval);
    }
    stopFlushTimer() {
        if (this.flushTimer) {
            clearInterval(this.flushTimer);
            this.flushTimer = null;
        }
    }
    restoreOriginalHandlers() {
        // Restore console methods
        ['log', 'info', 'warn', 'error', 'debug'].forEach(method => {
            const original = this.originalHandlers.get(`console:${method}`);
            if (original) {
                console[method] = original;
            }
        });
        // Restore fetch
        const originalFetch = this.originalHandlers.get('fetch');
        if (originalFetch) {
            window.fetch = originalFetch;
        }
        // Restore history methods
        ['pushState', 'replaceState'].forEach(method => {
            const original = this.originalHandlers.get(`history:${method}`);
            if (original) {
                history[method] = original;
            }
        });
        this.originalHandlers.clear();
    }
    getElementSelector(element) {
        if (element.id) {
            return `#${element.id}`;
        }
        if (element.className) {
            return `.${element.className.split(' ').join('.')}`;
        }
        return element.tagName.toLowerCase();
    }
    containsSensitiveData(data) {
        if (!data)
            return false;
        const sensitivePatterns = [
            /\b\d{3}-\d{2}-\d{4}\b/, // SSN
            /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/, // Credit card
            /password/i,
            /secret/i,
            /token/i,
            /api[_-]?key/i
        ];
        const dataStr = JSON.stringify(data);
        return sensitivePatterns.some(pattern => pattern.test(dataStr));
    }
    sanitizeData(data) {
        if (!data)
            return data;
        const sanitized = JSON.parse(JSON.stringify(data));
        const sensitiveKeys = ['password', 'secret', 'token', 'apiKey', 'api_key'];
        const sanitizeObject = (obj) => {
            for (const key in obj) {
                if (sensitiveKeys.some(k => key.toLowerCase().includes(k))) {
                    obj[key] = '[REDACTED]';
                }
                else if (typeof obj[key] === 'object') {
                    sanitizeObject(obj[key]);
                }
            }
        };
        if (typeof sanitized === 'object') {
            sanitizeObject(sanitized);
        }
        return sanitized;
    }
    generateEventId() {
        return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    generateHandlerId() {
        return `hdl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
}
// Create singleton instance
export const eventInterceptor = new EventInterceptor();
