import { eventTracker } from './globalEventTracker';
import { redisCache } from '../cache/redisCache';
import { elasticSearch } from '../search/elasticSearch';
class SessionRecordingService {
    constructor() {
        Object.defineProperty(this, "activeRecordings", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "recordingTimers", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "eventBuffer", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "defaultPrivacySettings", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: {
                maskSensitiveData: true,
                excludeSelectors: [
                    'input[type="password"]',
                    'input[type="credit-card"]',
                    '[data-sensitive="true"]',
                    '.private-data',
                    '#ssn-input'
                ],
                maskTextContent: false,
                maskInputValues: true,
                maskImages: false,
                allowedDomains: ['*'],
                sensitiveFields: ['password', 'ssn', 'creditCard', 'cvv', 'pin'],
                retentionDays: 30
            }
        });
        this.initializeEventListeners();
    }
    static getInstance() {
        if (!SessionRecordingService.instance) {
            SessionRecordingService.instance = new SessionRecordingService();
        }
        return SessionRecordingService.instance;
    }
    /**
     * Start recording a session
     */
    async startRecording(sessionId, userId, options = {}) {
        // Check if already recording
        if (this.activeRecordings.has(sessionId)) {
            throw new Error(`Session ${sessionId} is already being recorded`);
        }
        // Create recording
        const recording = {
            id: this.generateRecordingId(),
            sessionId,
            userId,
            startTime: new Date(),
            events: [],
            metadata: this.captureSessionMetadata(),
            privacySettings: {
                ...this.defaultPrivacySettings,
                ...options.privacySettings
            },
            status: 'recording'
        };
        this.activeRecordings.set(sessionId, recording);
        this.eventBuffer.set(sessionId, []);
        // Start event capture
        this.startEventCapture(sessionId, options);
        // Set real-time upload flag
        recording.metadata.realTimeUpload = options.realTimeUpload;
        // Start screenshot capture if enabled
        if (options.captureScreenshots) {
            this.startScreenshotCapture(sessionId, options.screenshotInterval || 5000);
        }
        // Save initial state
        await this.saveRecording(recording);
        return recording;
    }
    /**
     * Stop recording a session
     */
    async stopRecording(sessionId) {
        const recording = this.activeRecordings.get(sessionId);
        if (!recording)
            return null;
        // Update recording
        recording.endTime = new Date();
        recording.duration = recording.endTime.getTime() - recording.startTime.getTime();
        recording.status = 'completed';
        // Stop timers
        const timer = this.recordingTimers.get(sessionId);
        if (timer) {
            clearInterval(timer);
            this.recordingTimers.delete(sessionId);
        }
        // Flush event buffer
        const bufferedEvents = this.eventBuffer.get(sessionId) || [];
        recording.events.push(...bufferedEvents);
        this.eventBuffer.delete(sessionId);
        // Save final state
        await this.saveRecording(recording);
        // Clean up
        this.activeRecordings.delete(sessionId);
        // Apply retention policy
        this.scheduleRetention(recording);
        return recording;
    }
    /**
     * Pause recording
     */
    pauseRecording(sessionId) {
        const recording = this.activeRecordings.get(sessionId);
        if (!recording || recording.status !== 'recording')
            return false;
        recording.status = 'paused';
        // Stop screenshot timer
        const timer = this.recordingTimers.get(sessionId);
        if (timer) {
            clearInterval(timer);
            this.recordingTimers.delete(sessionId);
        }
        return true;
    }
    /**
     * Resume recording
     */
    resumeRecording(sessionId, options) {
        const recording = this.activeRecordings.get(sessionId);
        if (!recording || recording.status !== 'paused')
            return false;
        recording.status = 'recording';
        // Restart screenshot capture if needed
        if (options?.captureScreenshots) {
            this.startScreenshotCapture(sessionId, options.screenshotInterval || 5000);
        }
        return true;
    }
    /**
     * Get recording by session ID
     */
    async getRecording(sessionId) {
        // Check active recordings first
        const active = this.activeRecordings.get(sessionId);
        if (active)
            return active;
        // Check cache
        const cached = await redisCache.get(`recording:${sessionId}`);
        if (cached)
            return cached;
        // Search in ElasticSearch
        const result = await elasticSearch.search({
            index: 'session_recordings',
            query: {
                term: { 'sessionId.keyword': sessionId }
            },
            size: 1
        });
        if (result.hits.hits.length > 0) {
            return result.hits.hits[0]._source;
        }
        return null;
    }
    /**
     * Search recordings
     */
    async searchRecordings(filters) {
        const query = { bool: { must: [] } };
        if (filters.userId) {
            query.bool.must.push({
                term: { 'userId.keyword': filters.userId }
            });
        }
        if (filters.startDate || filters.endDate) {
            const range = {};
            if (filters.startDate)
                range.gte = filters.startDate;
            if (filters.endDate)
                range.lte = filters.endDate;
            query.bool.must.push({
                range: { startTime: range }
            });
        }
        if (filters.status) {
            query.bool.must.push({
                term: { 'status.keyword': filters.status }
            });
        }
        if (filters.minDuration || filters.maxDuration) {
            const range = {};
            if (filters.minDuration)
                range.gte = filters.minDuration;
            if (filters.maxDuration)
                range.lte = filters.maxDuration;
            query.bool.must.push({
                range: { duration: range }
            });
        }
        const result = await elasticSearch.search({
            index: 'session_recordings',
            query: query.bool.must.length > 0 ? query : { match_all: {} },
            size: 100,
            sort: [{ startTime: 'desc' }]
        });
        return result.hits.hits.map(hit => hit._source);
    }
    /**
     * Export recording
     */
    async exportRecording(sessionId, format) {
        const recording = await this.getRecording(sessionId);
        if (!recording)
            throw new Error('Recording not found');
        switch (format) {
            case 'json':
                return new Blob([JSON.stringify(recording, null, 2)], { type: 'application/json' });
            case 'video':
                // Convert events to video format (simplified)
                return this.convertToVideo(recording);
            case 'har':
                // Convert to HAR (HTTP Archive) format
                return this.convertToHAR(recording);
            default:
                throw new Error(`Unsupported format: ${format}`);
        }
    }
    /**
     * Delete recording
     */
    async deleteRecording(sessionId) {
        // Remove from active recordings
        this.activeRecordings.delete(sessionId);
        // Stop any timers
        const timer = this.recordingTimers.get(sessionId);
        if (timer) {
            clearInterval(timer);
            this.recordingTimers.delete(sessionId);
        }
        // Remove from cache
        await redisCache.delete(`recording:${sessionId}`);
        // Remove from ElasticSearch
        try {
            await elasticSearch.delete('session_recordings', sessionId);
            return true;
        }
        catch (error) {
            console.error('Failed to delete recording:', error);
            return false;
        }
    }
    /**
     * Apply privacy mask to event
     */
    applyPrivacyMask(event, settings) {
        if (!settings.maskSensitiveData)
            return event;
        const maskedEvent = { ...event };
        // Check if target matches excluded selectors
        if (event.target && settings.excludeSelectors.length > 0) {
            for (const selector of settings.excludeSelectors) {
                try {
                    const element = document.querySelector(event.target);
                    if (element?.matches(selector)) {
                        maskedEvent.data = { masked: true };
                        maskedEvent.privacyMasked = true;
                        return maskedEvent;
                    }
                }
                catch (e) {
                    // Invalid selector, skip
                }
            }
        }
        // Mask sensitive fields in data
        if (event.data && typeof event.data === 'object') {
            maskedEvent.data = this.maskSensitiveFields(event.data, settings);
        }
        // Mask input values
        if (settings.maskInputValues && event.type === 'input' && event.data?.value) {
            maskedEvent.data.value = '***';
        }
        return maskedEvent;
    }
    /**
     * Mask sensitive fields in object
     */
    maskSensitiveFields(obj, settings) {
        if (typeof obj !== 'object' || obj === null)
            return obj;
        const masked = Array.isArray(obj) ? [...obj] : { ...obj };
        for (const key in masked) {
            if (settings.sensitiveFields.some(field => key.toLowerCase().includes(field.toLowerCase()))) {
                masked[key] = '[REDACTED]';
            }
            else if (typeof masked[key] === 'object') {
                masked[key] = this.maskSensitiveFields(masked[key], settings);
            }
        }
        return masked;
    }
    /**
     * Start event capture
     */
    startEventCapture(sessionId, options) {
        const recording = this.activeRecordings.get(sessionId);
        if (!recording)
            return;
        // Listen to all events
        const listenerId = eventTracker.addEventListener((event) => {
            // Skip if recording is paused
            if (recording.status !== 'recording')
                return;
            // Convert to recorded event
            const recordedEvent = {
                timestamp: new Date(event.timestamp).getTime(),
                type: event.type,
                target: event.metadata?.component,
                data: {
                    action: event.action,
                    label: event.label,
                    value: event.value,
                    metadata: event.metadata
                }
            };
            // Apply privacy mask
            const maskedEvent = this.applyPrivacyMask(recordedEvent, recording.privacySettings);
            // Add to buffer
            const buffer = this.eventBuffer.get(sessionId) || [];
            buffer.push(maskedEvent);
            // Flush buffer if needed
            if (buffer.length >= (options.maxEventBuffer || 100)) {
                this.flushEventBuffer(sessionId);
            }
        }, { sessionId });
        // Store listener ID for cleanup
        recording.metadata.listenerId = listenerId;
    }
    /**
     * Start screenshot capture
     */
    startScreenshotCapture(sessionId, interval) {
        const timer = setInterval(async () => {
            const recording = this.activeRecordings.get(sessionId);
            if (!recording || recording.status !== 'recording') {
                clearInterval(timer);
                return;
            }
            try {
                const screenshot = await this.captureScreenshot();
                // Add screenshot event
                const event = {
                    timestamp: Date.now(),
                    type: 'screenshot',
                    data: { screenshot }
                };
                const buffer = this.eventBuffer.get(sessionId) || [];
                buffer.push(event);
            }
            catch (error) {
                console.error('Failed to capture screenshot:', error);
            }
        }, interval);
        this.recordingTimers.set(sessionId, timer);
    }
    /**
     * Capture screenshot (simplified)
     */
    async captureScreenshot() {
        // In a real implementation, this would use html2canvas or similar
        // For now, return a placeholder
        return 'data:image/png;base64,placeholder';
    }
    /**
     * Flush event buffer
     */
    async flushEventBuffer(sessionId) {
        const recording = this.activeRecordings.get(sessionId);
        const buffer = this.eventBuffer.get(sessionId);
        if (!recording || !buffer || buffer.length === 0)
            return;
        // Add buffered events to recording
        recording.events.push(...buffer);
        // Clear buffer
        this.eventBuffer.set(sessionId, []);
        // Save if real-time upload is enabled
        if (recording.metadata.realTimeUpload) {
            await this.saveRecording(recording);
        }
    }
    /**
     * Save recording
     */
    async saveRecording(recording) {
        // Save to cache
        await redisCache.set(`recording:${recording.sessionId}`, recording, { ttl: 86400 } // 24 hours
        );
        // Save to ElasticSearch
        await elasticSearch.index('session_recordings', recording, recording.id);
    }
    /**
     * Capture session metadata
     */
    captureSessionMetadata() {
        const ua = navigator.userAgent;
        return {
            userAgent: ua,
            viewport: {
                width: window.innerWidth,
                height: window.innerHeight
            },
            url: window.location.href,
            referrer: document.referrer,
            device: {
                type: this.detectDeviceType(),
                os: this.detectOS(ua),
                browser: this.detectBrowser(ua)
            }
        };
    }
    /**
     * Device detection helpers
     */
    detectDeviceType() {
        const ua = navigator.userAgent;
        if (/tablet|ipad/i.test(ua))
            return 'tablet';
        if (/mobile|android|iphone/i.test(ua))
            return 'mobile';
        return 'desktop';
    }
    detectOS(ua) {
        if (/windows/i.test(ua))
            return 'Windows';
        if (/mac/i.test(ua))
            return 'macOS';
        if (/linux/i.test(ua))
            return 'Linux';
        if (/android/i.test(ua))
            return 'Android';
        if (/ios|iphone|ipad/i.test(ua))
            return 'iOS';
        return 'Unknown';
    }
    detectBrowser(ua) {
        if (/chrome/i.test(ua))
            return 'Chrome';
        if (/firefox/i.test(ua))
            return 'Firefox';
        if (/safari/i.test(ua))
            return 'Safari';
        if (/edge/i.test(ua))
            return 'Edge';
        return 'Unknown';
    }
    /**
     * Convert to video format (placeholder)
     */
    async convertToVideo(recording) {
        // In production, would use a library to generate actual video
        const placeholder = {
            format: 'video',
            sessionId: recording.sessionId,
            duration: recording.duration,
            eventCount: recording.events.length
        };
        return new Blob([JSON.stringify(placeholder)], { type: 'video/webm' });
    }
    /**
     * Convert to HAR format
     */
    convertToHAR(recording) {
        const har = {
            log: {
                version: '1.2',
                creator: {
                    name: 'ClaimIQ Session Recorder',
                    version: '1.0'
                },
                pages: [{
                        startedDateTime: recording.startTime,
                        id: recording.sessionId,
                        title: recording.metadata.url,
                        pageTimings: {
                            onContentLoad: -1,
                            onLoad: -1
                        }
                    }],
                entries: recording.events
                    .filter(e => e.type === 'api')
                    .map(e => ({
                    startedDateTime: new Date(e.timestamp).toISOString(),
                    time: e.data.duration || 0,
                    request: {
                        method: e.data.method || 'GET',
                        url: e.data.endpoint || '',
                        httpVersion: 'HTTP/1.1',
                        headers: [],
                        queryString: [],
                        cookies: [],
                        headersSize: -1,
                        bodySize: -1
                    },
                    response: {
                        status: e.data.status || 200,
                        statusText: '',
                        httpVersion: 'HTTP/1.1',
                        headers: [],
                        cookies: [],
                        content: {
                            size: -1,
                            mimeType: 'application/json'
                        },
                        redirectURL: '',
                        headersSize: -1,
                        bodySize: -1
                    },
                    cache: {},
                    timings: {
                        blocked: -1,
                        dns: -1,
                        connect: -1,
                        send: -1,
                        wait: e.data.duration || 0,
                        receive: -1,
                        ssl: -1
                    }
                }))
            }
        };
        return new Blob([JSON.stringify(har, null, 2)], { type: 'application/json' });
    }
    /**
     * Schedule retention cleanup
     */
    scheduleRetention(recording) {
        const retentionMs = recording.privacySettings.retentionDays * 24 * 60 * 60 * 1000;
        setTimeout(async () => {
            await this.deleteRecording(recording.sessionId);
        }, retentionMs);
    }
    /**
     * Initialize event listeners
     */
    initializeEventListeners() {
        // Listen for page unload to stop recordings
        window.addEventListener('beforeunload', () => {
            for (const [sessionId, recording] of this.activeRecordings) {
                if (recording.status === 'recording') {
                    this.stopRecording(sessionId);
                }
            }
        });
    }
    /**
     * Generate recording ID
     */
    generateRecordingId() {
        return `rec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
}
// Export singleton instance
export const sessionRecording = SessionRecordingService.getInstance();
