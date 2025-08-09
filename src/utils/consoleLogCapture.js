/**
 * Console Log Capture Utility
 * Captures console logs for debugging purposes
 */
class ConsoleLogCapture {
    constructor() {
        Object.defineProperty(this, "logs", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "maxLogs", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 500
        });
        Object.defineProperty(this, "originalConsole", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: {
                log: console.log,
                info: console.info,
                warn: console.warn,
                error: console.error,
                debug: console.debug
            }
        });
        this.interceptConsole();
    }
    interceptConsole() {
        // Intercept console methods
        console.log = (...args) => {
            this.capture('log', args);
            this.originalConsole.log(...args);
        };
        console.info = (...args) => {
            this.capture('info', args);
            this.originalConsole.info(...args);
        };
        console.warn = (...args) => {
            this.capture('warn', args);
            this.originalConsole.warn(...args);
        };
        console.error = (...args) => {
            this.capture('error', args);
            this.originalConsole.error(...args);
        };
        console.debug = (...args) => {
            this.capture('debug', args);
            this.originalConsole.debug(...args);
        };
    }
    capture(type, args) {
        const log = {
            type,
            timestamp: new Date().toISOString(),
            message: args.map(arg => {
                if (typeof arg === 'object') {
                    try {
                        return JSON.stringify(arg, null, 2);
                    }
                    catch {
                        return String(arg);
                    }
                }
                return String(arg);
            }).join(' '),
            args,
            stack: type === 'error' ? new Error().stack : undefined
        };
        this.logs.push(log);
        // Keep logs under max size
        if (this.logs.length > this.maxLogs) {
            this.logs.shift();
        }
        // Emit event for real-time updates
        window.dispatchEvent(new CustomEvent('console-log', { detail: log }));
    }
    getLogs() {
        return [...this.logs];
    }
    getLogsByType(type) {
        return this.logs.filter(log => log.type === type);
    }
    getErrors() {
        return this.logs.filter(log => log.type === 'error' || log.type === 'warn');
    }
    clearLogs() {
        this.logs = [];
    }
    exportLogs() {
        return JSON.stringify(this.logs, null, 2);
    }
    // Search logs
    searchLogs(query) {
        const lowerQuery = query.toLowerCase();
        return this.logs.filter(log => log.message.toLowerCase().includes(lowerQuery));
    }
    // Get logs from last N minutes
    getRecentLogs(minutes) {
        const cutoff = new Date(Date.now() - minutes * 60 * 1000);
        return this.logs.filter(log => new Date(log.timestamp) > cutoff);
    }
    // Get summary statistics
    getStats() {
        const stats = {
            total: this.logs.length,
            log: 0,
            info: 0,
            warn: 0,
            error: 0,
            debug: 0
        };
        this.logs.forEach(log => {
            stats[log.type]++;
        });
        return stats;
    }
}
// Export singleton instance
export const consoleCapture = new ConsoleLogCapture();
// Helper to format logs for display
export function formatConsoleLog(log) {
    const time = new Date(log.timestamp).toLocaleTimeString();
    const prefix = `[${time}] [${log.type.toUpperCase()}]`;
    return `${prefix} ${log.message}`;
}
