/**
 * Logger implementation for the KokaviyahsGuard system
 */

import { ILogger } from './types';

/**
 * Log levels
 */
export enum LogLevel {
    DEBUG = 0,
    INFO = 1,
    WARN = 2,
    ERROR = 3
}

/**
 * Log entry interface
 */
export interface ILogEntry {
    timestamp: number;
    level: LogLevel;
    source: string;
    message: string;
    error?: Error;
    meta?: any;
}

/**
 * Logger configuration
 */
export interface ILoggerConfig {
    level: LogLevel;
    enableConsole: boolean;
    enableFile: boolean;
    maxLogSize: number;
    format: 'json' | 'text';
}

/**
 * Default logger implementation
 */
export class Logger implements ILogger {
    private config: ILoggerConfig;
    private source: string;
    private logs: ILogEntry[] = [];
    private listeners: ((entry: ILogEntry) => void)[] = [];

    constructor(source: string, config?: Partial<ILoggerConfig>) {
        this.source = source;
        // @ts-ignore - TODO: Fix property access

        this.config = {
            level: LogLevel.INFO,
            enableConsole: true,
            enableFile: false,
            maxLogSize: 10000,
            format: 'text',
            ...config
        };
    }

    /**
     * Debug log
     */
    debug(message: string, meta?: any): void {
        this.log(LogLevel.DEBUG, message, undefined, meta);
    }

    /**
     * Info log
     */
    info(message: string, meta?: any): void {
        this.log(LogLevel.INFO, message, undefined, meta);
    }

    /**
     * Warning log
     */
    warn(message: string, meta?: any): void {
        this.log(LogLevel.WARN, message, undefined, meta);
    }

    /**
     * Error log
     */
    error(message: string, error?: Error, meta?: any): void {
        this.log(LogLevel.ERROR, message, error, meta);
    }

    /**
     * Core logging method
     */
    private log(level: LogLevel, message: string, error?: Error, meta?: any): void {
        // Check if we should log this level
        if (level < this.config.level) return;

        const entry: ILogEntry = {
            timestamp: Date.now(),
            level,
            source: this.source,
            message,
            error,
            meta
        };

        // Store log entry
        this.logs.push(entry);

        // Trim logs if needed
        if (this.logs.length > this.config.maxLogSize) {
            this.logs = this.logs.slice(-this.config.maxLogSize);
        }

        // Output to console if enabled
        if (this.config.enableConsole) {
            this.outputToConsole(entry);
        }

        // Notify listeners
        this.listeners.forEach(listener => listener(entry));
    }

    /**
     * Output log entry to console
     */
    private outputToConsole(entry: ILogEntry): void {
        const timestamp = new Date(entry.timestamp).toISOString();
        const levelStr = LogLevel[entry.level];

        if (this.config.format === 'json') {
            const output = {
                timestamp,
                level: levelStr,
                source: entry.source,
                message: entry.message,
                ...(entry.error && {
                    error: {
                        name: entry.error.name,
                        message: entry.error.message,
                        stack: entry.error.stack
                    }
                }),
                ...(entry.meta && { meta: entry.meta })
            };

            switch (entry.level) {
                case LogLevel.DEBUG:
                    console.debug(JSON.stringify(output));
                    break;
                case LogLevel.INFO:
                    console.info(JSON.stringify(output));
                    break;
                case LogLevel.WARN:
                    console.warn(JSON.stringify(output));
                    break;
                case LogLevel.ERROR:
                    console.error(JSON.stringify(output));
                    break;
            }
        } else {
            const message = `[${timestamp}] [${levelStr}] [${entry.source}] ${entry.message}`;

            switch (entry.level) {
                case LogLevel.DEBUG:
                    console.debug(message, entry.meta);
                    break;
                case LogLevel.INFO:
                    console.info(message, entry.meta);
                    break;
                case LogLevel.WARN:
                    console.warn(message, entry.meta);
                    break;
                case LogLevel.ERROR:
                    console.error(message, entry.error, entry.meta);
                    break;
            }
        }
    }

    /**
     * Add a log listener
     */
    addListener(listener: (entry: ILogEntry) => void): void {
        this.listeners.push(listener);
    }

    /**
     * Remove a log listener
     */
    removeListener(listener: (entry: ILogEntry) => void): void {
        const index = this.listeners.indexOf(listener);
        if (index !== -1) {
            this.listeners.splice(index, 1);
        }
    }

    /**
     * Get all logs
     */
    getLogs(): ILogEntry[] {
        return [...this.logs];
    }

    /**
     * Get logs by level
     */
    getLogsByLevel(level: LogLevel): ILogEntry[] {
        return this.logs.filter(log => log.level === level);
    }

    /**
     * Clear all logs
     */
    clearLogs(): void {
        this.logs = [];
    }

    /**
     * Set log level
     */
    setLevel(level: LogLevel): void {
        // @ts-ignore - TODO: Fix property access

        this.config.level = level;
    }

    /**
     * Get current log level
     */
    getLevel(): LogLevel {
        return this.config.level;
    }
}

/**
 * Logger factory
 */
export class LoggerFactory {
    private static loggers: Map<string, Logger> = new Map();
    private static defaultConfig: Partial<ILoggerConfig> = {
        level: LogLevel.INFO,
        enableConsole: true,
        enableFile: false,
        maxLogSize: 10000,
        format: 'text'
    };

    /**
     * Create or get a logger
     */
    static getLogger(source: string, config?: Partial<ILoggerConfig>): Logger {
        const key = source;

        if (!this.loggers.has(key)) {
            const logger = new Logger(source, { ...this.defaultConfig, ...config });
            this.loggers.set(key, logger);
        }

        return this.loggers.get(key)!;
    }

    /**
     * Set default configuration
     */
    static setDefaultConfig(config: Partial<ILoggerConfig>): void {
        this.defaultConfig = { ...this.defaultConfig, ...config };
    }

    /**
     * Get all loggers
     */
    static getAllLoggers(): Map<string, Logger> {
        return new Map(this.loggers);
    }

    /**
     * Clear all loggers
     */
    static clearAll(): void {
        this.loggers.clear();
    }
}

/**
 * Global logger instance
 */
export const globalLogger = LoggerFactory.getLogger('KokaviyahsGuard');

/**
 * Utility function to format error for logging
 */
export function formatError(error: Error): object {
    return {
        name: error.name,
        message: error.message,
        stack: error.stack,
        ...(error as any)
    };
}

/**
 * Utility function to create a child logger
 */
export function createChildLogger(parent: Logger, childSource: string): Logger {
    const parentSource = (parent as any).source;
    return LoggerFactory.getLogger(`${parentSource}.${childSource}`);
}