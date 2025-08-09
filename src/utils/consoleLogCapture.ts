/**
 * Console Log Capture Utility
 * Captures console logs for debugging purposes
 */

export interface ConsoleLog {
    type: 'log' | 'info' | 'warn' | 'error' | 'debug';
    timestamp: string;
    message: string;
    args: any[];
    stack?: string;
}

class ConsoleLogCapture {
    private logs: ConsoleLog[] = [];
    private maxLogs = 500;
    private originalConsole = {
        log: console.log,
        info: console.info,
        warn: console.warn,
        error: console.error,
        debug: console.debug
    };

    constructor() {
        this.interceptConsole();
    }

    private interceptConsole() {
        // Intercept console methods
        console.log = (...args: any[]) => {
            this.capture('log', args);
            this.originalConsole.log(...args);
        };

        console.info = (...args: any[]) => {
            this.capture('info', args);
            this.originalConsole.info(...args);
        };

        console.warn = (...args: any[]) => {
            this.capture('warn', args);
            this.originalConsole.warn(...args);
        };

        console.error = (...args: any[]) => {
            this.capture('error', args);
            this.originalConsole.error(...args);
        };

        console.debug = (...args: any[]) => {
            this.capture('debug', args);
            this.originalConsole.debug(...args);
        };
    }

    private capture(type: ConsoleLog['type'], args: any[]) {
        const log: ConsoleLog = {
            type,
            timestamp: new Date().toISOString(),
            message: args.map(arg => {
                if (typeof arg === 'object') {
                    try {
                        return JSON.stringify(arg, null, 2);
                    } catch {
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

    getLogs(): ConsoleLog[] {
        return [...this.logs];
    }

    getLogsByType(type: ConsoleLog['type']): ConsoleLog[] {
        return this.logs.filter(log => log.type === type);
    }

    getErrors(): ConsoleLog[] {
        return this.logs.filter(log => log.type === 'error' || log.type === 'warn');
    }

    clearLogs() {
        this.logs = [];
    }

    exportLogs(): string {
        return JSON.stringify(this.logs, null, 2);
    }

    // Search logs
    searchLogs(query: string): ConsoleLog[] {
        const lowerQuery = query.toLowerCase();
        return this.logs.filter(log =>
            log.message.toLowerCase().includes(lowerQuery)
        );
    }

    // Get logs from last N minutes
    getRecentLogs(minutes: number): ConsoleLog[] {
        const cutoff = new Date(Date.now() - minutes * 60 * 1000);
        return this.logs.filter(log =>
            new Date(log.timestamp) > cutoff
        );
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
export function formatConsoleLog(log: ConsoleLog): string {
    const time = new Date(log.timestamp).toLocaleTimeString();
    const prefix = `[${time}] [${log.type.toUpperCase()}]`;
    return `${prefix} ${log.message}`;
}