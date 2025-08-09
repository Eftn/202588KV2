/**
 * Logger utility for agent framework
 * Provides structured logging with different log levels
 */
export var LogLevel;
(function (LogLevel) {
    LogLevel[LogLevel["DEBUG"] = 0] = "DEBUG";
    LogLevel[LogLevel["INFO"] = 1] = "INFO";
    LogLevel[LogLevel["WARN"] = 2] = "WARN";
    LogLevel[LogLevel["ERROR"] = 3] = "ERROR";
    LogLevel[LogLevel["FATAL"] = 4] = "FATAL";
})(LogLevel || (LogLevel = {}));
/**
 * Logger class for structured logging
 */
export class Logger {
    constructor(context) {
        Object.defineProperty(this, "context", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: context
        });
    }
    /**
     * Set global log level
     * @param level - Log level to set
     */
    static setLogLevel(level) {
        Logger.logLevel = level;
    }
    /**
     * Add a log handler
     * @param handler - Handler function to process log entries
     */
    static addHandler(handler) {
        Logger.handlers.push(handler);
    }
    /**
     * Remove all log handlers
     */
    static clearHandlers() {
        Logger.handlers = [];
    }
    /**
     * Log debug message
     * @param message - Log message
     * @param data - Additional data
     */
    debug(message, data) {
        this.log(LogLevel.DEBUG, message, data);
    }
    /**
     * Log info message
     * @param message - Log message
     * @param data - Additional data
     */
    info(message, data) {
        this.log(LogLevel.INFO, message, data);
    }
    /**
     * Log warning message
     * @param message - Log message
     * @param data - Additional data
     */
    warn(message, data) {
        this.log(LogLevel.WARN, message, data);
    }
    /**
     * Log error message
     * @param message - Log message
     * @param error - Error object
     * @param data - Additional data
     */
    error(message, error, data) {
        if (error instanceof Error) {
            this.log(LogLevel.ERROR, message, data, error);
        }
        else {
            this.log(LogLevel.ERROR, message, { ...data, error });
        }
    }
    /**
     * Log fatal message
     * @param message - Log message
     * @param error - Error object
     * @param data - Additional data
     */
    fatal(message, error, data) {
        this.log(LogLevel.FATAL, message, data, error);
    }
    /**
     * Create a child logger with additional context
     * @param subContext - Additional context
     * @returns New logger instance
     */
    child(subContext) {
        return new Logger(`${this.context}:${subContext}`);
    }
    /**
     * Log a message
     * @param level - Log level
     * @param message - Log message
     * @param data - Additional data
     * @param error - Error object
     */
    log(level, message, data, error) {
        if (level < Logger.logLevel) {
            return;
        }
        const entry = {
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
            }
            catch (err) {
                console.error('Error in log handler:', err);
            }
        });
    }
    /**
     * Output log entry to console
     * @param entry - Log entry
     */
    consoleOutput(entry) {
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
    static formatJSON(entry) {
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
    static formatText(entry) {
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
Object.defineProperty(Logger, "logLevel", {
    enumerable: true,
    configurable: true,
    writable: true,
    value: LogLevel.INFO
});
Object.defineProperty(Logger, "handlers", {
    enumerable: true,
    configurable: true,
    writable: true,
    value: []
});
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
