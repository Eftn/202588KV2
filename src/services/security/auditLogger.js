import { encryptionService } from '../encryption/encryptionService';
import { secureLocalStorage } from '../encryption/secureStorage';
export var AuditEventType;
(function (AuditEventType) {
    // Authentication events
    AuditEventType["LOGIN_SUCCESS"] = "LOGIN_SUCCESS";
    AuditEventType["LOGIN_FAILURE"] = "LOGIN_FAILURE";
    AuditEventType["LOGOUT"] = "LOGOUT";
    AuditEventType["SESSION_EXPIRED"] = "SESSION_EXPIRED";
    AuditEventType["PASSWORD_CHANGED"] = "PASSWORD_CHANGED";
    AuditEventType["MFA_ENABLED"] = "MFA_ENABLED";
    AuditEventType["MFA_DISABLED"] = "MFA_DISABLED";
    // Data access events
    AuditEventType["DATA_ACCESSED"] = "DATA_ACCESSED";
    AuditEventType["DATA_CREATED"] = "DATA_CREATED";
    AuditEventType["DATA_UPDATED"] = "DATA_UPDATED";
    AuditEventType["DATA_DELETED"] = "DATA_DELETED";
    AuditEventType["DATA_EXPORTED"] = "DATA_EXPORTED";
    AuditEventType["DATA_IMPORTED"] = "DATA_IMPORTED";
    // Security events
    AuditEventType["PERMISSION_GRANTED"] = "PERMISSION_GRANTED";
    AuditEventType["PERMISSION_DENIED"] = "PERMISSION_DENIED";
    AuditEventType["ROLE_CHANGED"] = "ROLE_CHANGED";
    AuditEventType["SUSPICIOUS_ACTIVITY"] = "SUSPICIOUS_ACTIVITY";
    AuditEventType["ENCRYPTION_KEY_ROTATED"] = "ENCRYPTION_KEY_ROTATED";
    // Compliance events
    AuditEventType["COMPLIANCE_CHECK"] = "COMPLIANCE_CHECK";
    AuditEventType["AUDIT_TRAIL_ACCESSED"] = "AUDIT_TRAIL_ACCESSED";
    AuditEventType["REPORT_GENERATED"] = "REPORT_GENERATED";
    AuditEventType["DATA_RETENTION_APPLIED"] = "DATA_RETENTION_APPLIED";
    // System events
    AuditEventType["SYSTEM_ERROR"] = "SYSTEM_ERROR";
    AuditEventType["CONFIGURATION_CHANGED"] = "CONFIGURATION_CHANGED";
    AuditEventType["SERVICE_STARTED"] = "SERVICE_STARTED";
    AuditEventType["SERVICE_STOPPED"] = "SERVICE_STOPPED";
})(AuditEventType || (AuditEventType = {}));
export var AuditSeverity;
(function (AuditSeverity) {
    AuditSeverity["INFO"] = "INFO";
    AuditSeverity["WARNING"] = "WARNING";
    AuditSeverity["ERROR"] = "ERROR";
    AuditSeverity["CRITICAL"] = "CRITICAL";
})(AuditSeverity || (AuditSeverity = {}));
class AuditLogger {
    constructor() {
        Object.defineProperty(this, "STORAGE_KEY", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 'audit-logs'
        });
        Object.defineProperty(this, "MAX_LOGS_IN_MEMORY", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 1000
        });
        Object.defineProperty(this, "BATCH_SIZE", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 100
        });
        Object.defineProperty(this, "logs", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "listeners", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        // Initialize audit logger
        this.loadRecentLogs();
    }
    // Log an audit event
    async log(type, result, details, options = {}) {
        const event = {
            id: this.generateEventId(),
            timestamp: Date.now(),
            type,
            severity: this.determineSeverity(type, result),
            result,
            details: options.includePII ? details : this.sanitizeDetails(details),
            metadata: options.includeSystemInfo ? this.getSystemMetadata() : undefined
        };
        // Add user context
        const userContext = this.getUserContext();
        if (userContext) {
            event.userId = userContext.userId;
            event.userName = options.includePII ? userContext.userName : 'REDACTED';
            event.userRole = userContext.userRole;
        }
        // Add request context
        const requestContext = this.getRequestContext();
        if (requestContext) {
            event.ipAddress = requestContext.ipAddress;
            event.userAgent = requestContext.userAgent;
        }
        // Generate hash for integrity
        event.hash = await this.generateEventHash(event);
        // Store the event
        await this.storeEvent(event, options.encrypt !== false);
        // Notify listeners
        this.notifyListeners(event);
        // Check for suspicious patterns
        this.checkForSuspiciousActivity(event);
    }
    // Log with specific severity
    async logInfo(type, details) {
        await this.log(type, 'success', details);
    }
    async logWarning(type, details) {
        await this.log(type, 'failure', details);
    }
    async logError(type, details) {
        await this.log(type, 'failure', { ...details, severity: AuditSeverity.ERROR });
    }
    async logCritical(type, details) {
        await this.log(type, 'failure', { ...details, severity: AuditSeverity.CRITICAL });
    }
    // Store audit event
    async storeEvent(event, encrypt) {
        this.logs.push(event);
        // Keep only recent logs in memory
        if (this.logs.length > this.MAX_LOGS_IN_MEMORY) {
            this.logs = this.logs.slice(-this.MAX_LOGS_IN_MEMORY);
        }
        // Persist to storage
        await this.persistLogs(encrypt);
    }
    // Persist logs to storage
    async persistLogs(encrypt) {
        const logsToStore = this.logs.slice(-this.BATCH_SIZE);
        await secureLocalStorage.setItem(this.STORAGE_KEY, logsToStore, { encrypt, ttl: 90 * 24 * 60 * 60 * 1000 } // 90 days retention
        );
    }
    // Load recent logs from storage
    async loadRecentLogs() {
        const storedLogs = await secureLocalStorage.getItem(this.STORAGE_KEY);
        if (storedLogs) {
            this.logs = storedLogs;
        }
    }
    // Query audit logs
    async query(filters) {
        let results = [...this.logs];
        // Apply filters
        if (filters.startDate) {
            results = results.filter(log => log.timestamp >= filters.startDate.getTime());
        }
        if (filters.endDate) {
            results = results.filter(log => log.timestamp <= filters.endDate.getTime());
        }
        if (filters.type) {
            const types = Array.isArray(filters.type) ? filters.type : [filters.type];
            results = results.filter(log => types.includes(log.type));
        }
        if (filters.severity) {
            const severities = Array.isArray(filters.severity) ? filters.severity : [filters.severity];
            results = results.filter(log => severities.includes(log.severity));
        }
        if (filters.userId) {
            results = results.filter(log => log.userId === filters.userId);
        }
        if (filters.result) {
            results = results.filter(log => log.result === filters.result);
        }
        // Sort by timestamp descending
        results.sort((a, b) => b.timestamp - a.timestamp);
        // Apply limit
        if (filters.limit) {
            results = results.slice(0, filters.limit);
        }
        return results;
    }
    // Generate compliance report
    async generateComplianceReport(startDate, endDate) {
        const logs = await this.query({ startDate, endDate });
        const summary = {};
        const userActivity = {};
        let errors = 0;
        let warnings = 0;
        for (const log of logs) {
            // Count by event type
            summary[log.type] = (summary[log.type] || 0) + 1;
            // Count by user
            if (log.userId) {
                userActivity[log.userId] = (userActivity[log.userId] || 0) + 1;
            }
            // Count errors and warnings
            if (log.severity === AuditSeverity.ERROR)
                errors++;
            if (log.severity === AuditSeverity.WARNING)
                warnings++;
        }
        // Get critical events
        const criticalEvents = logs.filter(log => log.severity === AuditSeverity.CRITICAL);
        // Calculate uptime (simplified)
        const systemStartEvents = logs.filter(log => log.type === AuditEventType.SERVICE_STARTED);
        const systemStopEvents = logs.filter(log => log.type === AuditEventType.SERVICE_STOPPED);
        const uptime = systemStartEvents.length > systemStopEvents.length ? 100 : 0;
        return {
            summary,
            criticalEvents,
            userActivity,
            systemHealth: {
                errors,
                warnings,
                uptime
            }
        };
    }
    // Subscribe to audit events
    subscribe(listener) {
        this.listeners.push(listener);
        // Return unsubscribe function
        return () => {
            const index = this.listeners.indexOf(listener);
            if (index > -1) {
                this.listeners.splice(index, 1);
            }
        };
    }
    // Notify all listeners
    notifyListeners(event) {
        this.listeners.forEach(listener => {
            try {
                listener(event);
            }
            catch (error) {
                console.error('Audit listener error:', error);
            }
        });
    }
    // Check for suspicious activity patterns
    checkForSuspiciousActivity(event) {
        // Check for multiple failed login attempts
        if (event.type === AuditEventType.LOGIN_FAILURE) {
            this.checkFailedLoginAttempts(event.userId || event.ipAddress || '');
        }
        // Check for unusual data access patterns
        if (event.type === AuditEventType.DATA_ACCESSED) {
            this.checkDataAccessPatterns(event.userId || '');
        }
        // Check for permission escalation attempts
        if (event.type === AuditEventType.PERMISSION_DENIED) {
            this.checkPermissionEscalation(event.userId || '');
        }
    }
    async checkFailedLoginAttempts(identifier) {
        const recentFailures = await this.query({
            type: AuditEventType.LOGIN_FAILURE,
            startDate: new Date(Date.now() - 15 * 60 * 1000), // Last 15 minutes
            result: 'failure'
        });
        const userFailures = recentFailures.filter(log => log.userId === identifier || log.ipAddress === identifier);
        if (userFailures.length >= 5) {
            await this.log(AuditEventType.SUSPICIOUS_ACTIVITY, 'failure', {
                reason: 'Multiple failed login attempts',
                identifier,
                attempts: userFailures.length
            });
        }
    }
    async checkDataAccessPatterns(userId) {
        const recentAccess = await this.query({
            type: AuditEventType.DATA_ACCESSED,
            userId,
            startDate: new Date(Date.now() - 60 * 60 * 1000) // Last hour
        });
        if (recentAccess.length > 100) {
            await this.log(AuditEventType.SUSPICIOUS_ACTIVITY, 'failure', {
                reason: 'Unusual data access volume',
                userId,
                accessCount: recentAccess.length
            });
        }
    }
    async checkPermissionEscalation(userId) {
        const recentDenials = await this.query({
            type: AuditEventType.PERMISSION_DENIED,
            userId,
            startDate: new Date(Date.now() - 30 * 60 * 1000) // Last 30 minutes
        });
        if (recentDenials.length >= 10) {
            await this.log(AuditEventType.SUSPICIOUS_ACTIVITY, 'failure', {
                reason: 'Possible permission escalation attempt',
                userId,
                denialCount: recentDenials.length
            });
        }
    }
    // Helper methods
    generateEventId() {
        return `audit-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    }
    determineSeverity(type, result) {
        if (result === 'failure') {
            if (type === AuditEventType.LOGIN_FAILURE || type === AuditEventType.PERMISSION_DENIED) {
                return AuditSeverity.WARNING;
            }
            if (type === AuditEventType.SYSTEM_ERROR || type === AuditEventType.SUSPICIOUS_ACTIVITY) {
                return AuditSeverity.ERROR;
            }
        }
        return AuditSeverity.INFO;
    }
    sanitizeDetails(details) {
        if (!details)
            return undefined;
        const sanitized = { ...details };
        const piiFields = ['ssn', 'creditCard', 'email', 'phone', 'dateOfBirth', 'address'];
        for (const field of piiFields) {
            if (field in sanitized) {
                sanitized[field] = 'REDACTED';
            }
        }
        return sanitized;
    }
    getUserContext() {
        // This should be integrated with your authentication system
        const user = localStorage.getItem('currentUser');
        if (user) {
            try {
                return JSON.parse(user);
            }
            catch {
                return null;
            }
        }
        return null;
    }
    getRequestContext() {
        // In a real implementation, this would come from the server
        return {
            ipAddress: 'CLIENT_IP',
            userAgent: navigator.userAgent
        };
    }
    getSystemMetadata() {
        return {
            timestamp: new Date().toISOString(),
            environment: import.meta.env.MODE,
            version: import.meta.env.VITE_APP_VERSION || '1.0.0',
            browser: navigator.userAgent,
            platform: navigator.platform,
            language: navigator.language
        };
    }
    async generateEventHash(event) {
        const eventString = JSON.stringify({
            id: event.id,
            timestamp: event.timestamp,
            type: event.type,
            userId: event.userId,
            result: event.result
        });
        return encryptionService.hash(eventString);
    }
    // Export audit logs
    async exportLogs(format, filters) {
        const logs = filters ? await this.query(filters) : this.logs;
        if (format === 'json') {
            return JSON.stringify(logs, null, 2);
        }
        // CSV format
        const headers = ['ID', 'Timestamp', 'Type', 'Severity', 'User ID', 'Result', 'Details'];
        const rows = logs.map(log => [
            log.id,
            new Date(log.timestamp).toISOString(),
            log.type,
            log.severity,
            log.userId || '',
            log.result,
            JSON.stringify(log.details || {})
        ]);
        return [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');
    }
}
// Export singleton instance
export const auditLogger = new AuditLogger();
