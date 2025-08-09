/**
 * Diagnostic Logger for tracking API behaviors and debugging issues
 */

interface LogEntry {
    timestamp: string;
    level: 'info' | 'warn' | 'error' | 'debug';
    category: string;
    action: string;
    details: any;
    stackTrace?: string;
}

class DiagnosticLogger {
    private logs: LogEntry[] = [];
    private maxLogs = 1000;
    private enabled = true;

    constructor() {
        // Enable diagnostic mode from localStorage or URL params
        const urlParams = new URLSearchParams(window.location.search);
        this.enabled = urlParams.get('debug') === 'true' ||
            localStorage.getItem('diagnosticMode') === 'true';

        if (this.enabled) {
            console.log('%c🔍 Diagnostic Mode Enabled', 'color: #00B4D8; font-weight: bold; font-size: 16px');
            this.setupGlobalErrorHandlers();
        }
    }

    private setupGlobalErrorHandlers() {
        // Catch unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            this.error('Global', 'Unhandled Promise Rejection', {
                reason: event.reason,
                promise: event.promise
            });
        });

        // Catch global errors
        window.addEventListener('error', (event) => {
            this.error('Global', 'Uncaught Error', {
                message: event.message,
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno,
                error: event.error
            });
        });
    }

    private log(level: LogEntry['level'], category: string, action: string, details: any) {
        if (!this.enabled) return;

        const entry: LogEntry = {
            timestamp: new Date().toISOString(),
            level,
            category,
            action,
            details,
            stackTrace: level === 'error' ? new Error().stack : undefined
        };

        this.logs.push(entry);

        // Keep logs under max size
        if (this.logs.length > this.maxLogs) {
            this.logs.shift();
        }

        // Console output with styling
        const styles = {
            info: 'color: #00B4D8',
            warn: 'color: #FFB000',
            error: 'color: #DC3545',
            debug: 'color: #6C757D'
        };

        console.log(
            `%c[${level.toUpperCase()}] ${category} - ${action}`,
            styles[level],
            details
        );

        // Store in sessionStorage for persistence
        try {
            sessionStorage.setItem('diagnosticLogs', JSON.stringify(this.logs));
        } catch (e) {
            // Storage might be full
        }
    }

    info(category: string, action: string, details?: any) {
        this.log('info', category, action, details);
    }

    warn(category: string, action: string, details?: any) {
        this.log('warn', category, action, details);
    }

    error(category: string, action: string, details?: any) {
        this.log('error', category, action, details);
    }

    debug(category: string, action: string, details?: any) {
        this.log('debug', category, action, details);
    }

    // API-specific logging methods
    apiCall(endpoint: string, method: string, params?: any) {
        this.info('API', `${method} ${endpoint}`, { params });
    }

    apiResponse(endpoint: string, status: number, data?: any) {
        const level = status >= 400 ? 'error' : 'info';
        this.log(level, 'API', `Response ${endpoint}`, { status, data });
    }

    apiError(endpoint: string, error: any) {
        this.error('API', `Error ${endpoint}`, {
            message: error.message,
            stack: error.stack,
            response: error.response
        });
    }

    // UI-specific logging methods
    uiAction(component: string, action: string, details?: any) {
        this.info('UI', `${component} - ${action}`, details);
    }

    uiRender(component: string, props?: any) {
        this.debug('UI', `Render ${component}`, props);
    }

    uiError(component: string, error: any) {
        this.error('UI', `Error in ${component}`, {
            message: error.message,
            stack: error.stack
        });
    }

    // State management logging
    stateChange(store: string, action: string, payload?: any) {
        this.debug('State', `${store} - ${action}`, payload);
    }

    // WebSocket logging
    wsEvent(event: string, data?: any) {
        this.info('WebSocket', event, data);
    }

    wsError(error: any) {
        this.error('WebSocket', 'Connection Error', error);
    }

    // Performance logging
    performance(metric: string, value: number, details?: any) {
        this.info('Performance', metric, { value, ...details });
    }

    // Get all logs
    getLogs(): LogEntry[] {
        return [...this.logs];
    }

    // Get logs by category
    getLogsByCategory(category: string): LogEntry[] {
        return this.logs.filter(log => log.category === category);
    }

    // Get logs by level
    getLogsByLevel(level: LogEntry['level']): LogEntry[] {
        return this.logs.filter(log => log.level === level);
    }

    // Export logs as JSON
    exportLogs(): string {
        return JSON.stringify(this.logs, null, 2);
    }

    // Clear all logs
    clearLogs() {
        this.logs = [];
        sessionStorage.removeItem('diagnosticLogs');
    }

    // Generate diagnostic report
    generateReport(): string {
        const report = {
            timestamp: new Date().toISOString(),
            totalLogs: this.logs.length,
            byLevel: {
                info: this.logs.filter(l => l.level === 'info').length,
                warn: this.logs.filter(l => l.level === 'warn').length,
                error: this.logs.filter(l => l.level === 'error').length,
                debug: this.logs.filter(l => l.level === 'debug').length
            },
            byCategory: this.logs.reduce((acc, log) => {
                acc[log.category] = (acc[log.category] || 0) + 1;
                return acc;
            }, {} as Record<string, number>),
            errors: this.logs.filter(l => l.level === 'error').map(l => ({
                timestamp: l.timestamp,
                category: l.category,
                action: l.action,
                message: l.details?.message || 'Unknown error'
            })),
            apiCalls: this.logs.filter(l => l.category === 'API').length,
            performance: this.logs.filter(l => l.category === 'Performance').map(l => ({
                metric: l.action,
                value: l.details?.value,
                timestamp: l.timestamp
            }))
        };

        return JSON.stringify(report, null, 2);
    }

    // Enable/disable diagnostic mode
    setEnabled(enabled: boolean) {
        this.enabled = enabled;
        localStorage.setItem('diagnosticMode', enabled.toString());

        if (enabled) {
            console.log('%c🔍 Diagnostic Mode Enabled', 'color: #00B4D8; font-weight: bold; font-size: 16px');
        } else {
            console.log('%c🔍 Diagnostic Mode Disabled', 'color: #6C757D; font-weight: bold; font-size: 16px');
        }
    }

    isEnabled(): boolean {
        return this.enabled;
    }
}

// Export singleton instance
export const diagnosticLogger = new DiagnosticLogger();

// Export type for use in other files
export type { LogEntry };