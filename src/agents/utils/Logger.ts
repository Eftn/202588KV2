/**
 * Logger utility for agent framework
 * Provides structured logging with different log levels
 */

export enum LogLevel {
    DEBUG = 0,
    INFO = 1,
    WARN = 2,
    ERROR = 3,
    FATAL = 4
}

interface LogEntry {
    timestamp: Date;
    level: LogLevel;
    context: string;
    message: string;
    data?: any;
    error?: Error;
}

/**
 * Logger class for structured logging
 */
export class Logger {
    private static logLevel: LogLevel = LogLevel.INFO;
    private static handlers: Array<(entry: LogEntry) => void> = [];

    constructor(private context: string) { }

    /**
     * Set global log level
     * @param level - Log level to set
     */
    static setLogLevel(level: LogLevel): void {
        Logger.logLevel = level;
    }

    /**
     * Add a log handler
     * @param handler - Handler function to process log entries
     */
    static addHandler(handler: (entry: LogEntry) => void): void {
        Logger.handlers.push(handler);
    }

    /**
     * Remove all log handlers
     */
    static clearHandlers(): void {
        Logger.handlers = [];
    }

    /**
     * Log debug message
     * @param message - Log message
     * @param data - Additional data
     */
    debug(message: string, data?: any): void {
        this.log(LogLevel.DEBUG, message, data);
    }

    /**
     * Log info message
     * @param message - Log message
     * @param data - Additional data
     */
    info(message: string, data?: any): void {
        this.log(LogLevel.INFO, message, data);
    }

    /**
     * Log warning message
     * @param message - Log message
     * @param data - Additional data
     */
    warn(message: string, data?: any): void {
        this.log(LogLevel.WARN, message, data);
    }

    /**
     * Log error message
     * @param message - Log message
     * @param error - Error object
     * @param data - Additional data
     */
    error(message: string, error?: Error | any, data?: any): void {
        if (error instanceof Error) {
            this.log(LogLevel.ERROR, message, data, error);
        } else {
            this.log(LogLevel.ERROR, message, { ...data, error });
        }
    }

    /**
     * Log fatal message
     * @param message - Log message
     * @param error - Error object
     * @param data - Additional data
     */
    fatal(message: string, error?: Error, data?: any): void {
        this.log(LogLevel.FATAL, message, data, error);
    }

    /**
     * Create a child logger with additional context
     * @param subContext - Additional context
     * @returns New logger instance
     */
    child(subContext: string): Logger {
        return new Logger(`${this.context}:${subContext}`);
    }

    /**
     * Log a message
     * @param level - Log level
     * @param message - Log message
     * @param data - Additional data
     * @param error - Error object
     */
    private log(level: LogLevel, message: string, data?: any, error?: Error): void {
        if (level < Logger.logLevel) {
            return;
        }

        const entry: LogEntry = {
            timestamp: new Date(),
            level,
            context: this.context,
            message,
            data,
            error
        };

        // Console output
        this.consoleOutput(entry);

        // Call handlers
        Logger.handlers.forEach(handler => {
            try {
                handler(entry);
            } catch (err) {
                console.error('Error in log handler:', err);
            }
        });
    }

    /**
     * Output log entry to console
     * @param entry - Log entry
     */
    private consoleOutput(entry: LogEntry): void {
        const timestamp = entry.timestamp.toISOString();
        const levelName = LogLevel[entry.level];
        const prefix = `[${timestamp}] [${levelName}] [${entry.context}]`;

        switch (entry.level) {
            case LogLevel.DEBUG:
                console.debug(prefix, entry.message, entry.data || '');
                break;
            case LogLevel.INFO:
                console.info(prefix, entry.message, entry.data || '');
                break;
            case LogLevel.WARN:
                console.warn(prefix, entry.message, entry.data || '');
                break;
            case LogLevel.ERROR:
                console.error(prefix, entry.message, entry.error || entry.data || '');
                if (entry.error?.stack) {
                    console.error(entry.error.stack);
                }
                break;
            case LogLevel.FATAL:
                console.error(prefix, 'FATAL:', entry.message, entry.error || entry.data || '');
                if (entry.error?.stack) {
                    console.error(entry.error.stack);
                }
                break;
        }
    }

    /**
     * Format log entry as JSON
     * @param entry - Log entry
     * @returns JSON string
     */
    static formatJSON(entry: LogEntry): string {
        return JSON.stringify({
            timestamp: entry.timestamp.toISOString(),
            level: LogLevel[entry.level],
            context: entry.context,
            message: entry.message,
            data: entry.data,
            error: entry.error ? {
                name: entry.error.name,
                message: entry.error.message,
                stack: entry.error.stack
            } : undefined
        });
    }

    /**
     * Format log entry as text
     * @param entry - Log entry
     * @returns Formatted text
     */
    static formatText(entry: LogEntry): string {
        const parts = [
            entry.timestamp.toISOString(),
            `[${LogLevel[entry.level]}]`,
            `[${entry.context}]`,
            entry.message
        ];

        if (entry.data) {
            parts.push(JSON.stringify(entry.data));
        }

        if (entry.error) {
            parts.push(`Error: ${entry.error.message}`);
            if (entry.error.stack) {
                parts.push(`\n${entry.error.stack}`);
            }
        }

        return parts.join(' ');
    }
}

// Default console handler
Logger.addHandler((entry) => {
    // This is handled by consoleOutput method
});

// Example file handler (would write to file in production)
// Logger.addHandler((entry) => {
//   fs.appendFileSync('agent.log', Logger.formatText(entry) + '\n');
// });

// Example remote logging handler (would send to logging service)
// Logger.addHandler((entry) => {
//   if (entry.level >= LogLevel.ERROR) {
//     sendToLoggingService(entry);
//   }
// });