import { encryptionService } from '../encryption/encryptionService';
import { secureLocalStorage } from '../encryption/secureStorage';

export enum AuditEventType {
  // Authentication events
  LOGIN_SUCCESS = 'LOGIN_SUCCESS',
  LOGIN_FAILURE = 'LOGIN_FAILURE',
  LOGOUT = 'LOGOUT',
  SESSION_EXPIRED = 'SESSION_EXPIRED',
  PASSWORD_CHANGED = 'PASSWORD_CHANGED',
  MFA_ENABLED = 'MFA_ENABLED',
  MFA_DISABLED = 'MFA_DISABLED',
  
  // Data access events
  DATA_ACCESSED = 'DATA_ACCESSED',
  DATA_CREATED = 'DATA_CREATED',
  DATA_UPDATED = 'DATA_UPDATED',
  DATA_DELETED = 'DATA_DELETED',
  DATA_EXPORTED = 'DATA_EXPORTED',
  DATA_IMPORTED = 'DATA_IMPORTED',
  
  // Security events
  PERMISSION_GRANTED = 'PERMISSION_GRANTED',
  PERMISSION_DENIED = 'PERMISSION_DENIED',
  ROLE_CHANGED = 'ROLE_CHANGED',
  SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY',
  ENCRYPTION_KEY_ROTATED = 'ENCRYPTION_KEY_ROTATED',
  
  // Compliance events
  COMPLIANCE_CHECK = 'COMPLIANCE_CHECK',
  AUDIT_TRAIL_ACCESSED = 'AUDIT_TRAIL_ACCESSED',
  REPORT_GENERATED = 'REPORT_GENERATED',
  DATA_RETENTION_APPLIED = 'DATA_RETENTION_APPLIED',
  
  // System events
  SYSTEM_ERROR = 'SYSTEM_ERROR',
  CONFIGURATION_CHANGED = 'CONFIGURATION_CHANGED',
  SERVICE_STARTED = 'SERVICE_STARTED',
  SERVICE_STOPPED = 'SERVICE_STOPPED'
}

export enum AuditSeverity {
  INFO = 'INFO',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
  CRITICAL = 'CRITICAL'
}

interface AuditEvent {
  id: string;
  timestamp: number;
  type: AuditEventType;
  severity: AuditSeverity;
  userId?: string;
  userName?: string;
  userRole?: string;
  ipAddress?: string;
  userAgent?: string;
  resource?: string;
  action?: string;
  result: 'success' | 'failure';
  details?: Record<string, any>;
  metadata?: Record<string, any>;
  hash?: string;
}

interface AuditLogOptions {
  encrypt?: boolean;
  includeSystemInfo?: boolean;
  includePII?: boolean;
}

class AuditLogger {
  private readonly STORAGE_KEY = 'audit-logs';
  private readonly MAX_LOGS_IN_MEMORY = 1000;
  private readonly BATCH_SIZE = 100;
  private logs: AuditEvent[] = [];
  private listeners: ((event: AuditEvent) => void)[] = [];

  constructor() {
    // Initialize audit logger
    this.loadRecentLogs();
  }

  // Log an audit event
  async log(
    type: AuditEventType,
    result: 'success' | 'failure',
    details?: Record<string, any>,
    options: AuditLogOptions = {}
  ): Promise<void> {
    const event: AuditEvent = {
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
  async logInfo(type: AuditEventType, details?: Record<string, any>): Promise<void> {
    await this.log(type, 'success', details);
  }

  async logWarning(type: AuditEventType, details?: Record<string, any>): Promise<void> {
    await this.log(type, 'failure', details);
  }

  async logError(type: AuditEventType, details?: Record<string, any>): Promise<void> {
    await this.log(type, 'failure', { ...details, severity: AuditSeverity.ERROR });
  }

  async logCritical(type: AuditEventType, details?: Record<string, any>): Promise<void> {
    await this.log(type, 'failure', { ...details, severity: AuditSeverity.CRITICAL });
  }

  // Store audit event
  private async storeEvent(event: AuditEvent, encrypt: boolean): Promise<void> {
    this.logs.push(event);

    // Keep only recent logs in memory
    if (this.logs.length > this.MAX_LOGS_IN_MEMORY) {
      this.logs = this.logs.slice(-this.MAX_LOGS_IN_MEMORY);
    }

    // Persist to storage
    await this.persistLogs(encrypt);
  }

  // Persist logs to storage
  private async persistLogs(encrypt: boolean): Promise<void> {
    const logsToStore = this.logs.slice(-this.BATCH_SIZE);
    
    await secureLocalStorage.setItem(
      this.STORAGE_KEY,
      logsToStore,
      { encrypt, ttl: 90 * 24 * 60 * 60 * 1000 } // 90 days retention
    );
  }

  // Load recent logs from storage
  private async loadRecentLogs(): Promise<void> {
    const storedLogs = await secureLocalStorage.getItem<AuditEvent[]>(this.STORAGE_KEY);
    if (storedLogs) {
      this.logs = storedLogs;
    }
  }

  // Query audit logs
  async query(filters: {
    startDate?: Date;
    endDate?: Date;
    type?: AuditEventType | AuditEventType[];
    severity?: AuditSeverity | AuditSeverity[];
    userId?: string;
    result?: 'success' | 'failure';
    limit?: number;
  }): Promise<AuditEvent[]> {
    let results = [...this.logs];

    // Apply filters
    if (filters.startDate) {
      results = results.filter(log => log.timestamp >= filters.startDate!.getTime());
    }

    if (filters.endDate) {
      results = results.filter(log => log.timestamp <= filters.endDate!.getTime());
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
  async generateComplianceReport(startDate: Date, endDate: Date): Promise<{
    summary: Record<string, number>;
    criticalEvents: AuditEvent[];
    userActivity: Record<string, number>;
    systemHealth: {
      errors: number;
      warnings: number;
      uptime: number;
    };
  }> {
    const logs = await this.query({ startDate, endDate });

    const summary: Record<string, number> = {};
    const userActivity: Record<string, number> = {};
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
      if (log.severity === AuditSeverity.ERROR) errors++;
      if (log.severity === AuditSeverity.WARNING) warnings++;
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
  subscribe(listener: (event: AuditEvent) => void): () => void {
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
  private notifyListeners(event: AuditEvent): void {
    this.listeners.forEach(listener => {
      try {
        listener(event);
      } catch (error) {
        console.error('Audit listener error:', error);
      }
    });
  }

  // Check for suspicious activity patterns
  private checkForSuspiciousActivity(event: AuditEvent): void {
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

  private async checkFailedLoginAttempts(identifier: string): Promise<void> {
    const recentFailures = await this.query({
      type: AuditEventType.LOGIN_FAILURE,
      startDate: new Date(Date.now() - 15 * 60 * 1000), // Last 15 minutes
      result: 'failure'
    });

    const userFailures = recentFailures.filter(
      log => log.userId === identifier || log.ipAddress === identifier
    );

    if (userFailures.length >= 5) {
      await this.log(
        AuditEventType.SUSPICIOUS_ACTIVITY,
        'failure',
        {
          reason: 'Multiple failed login attempts',
          identifier,
          attempts: userFailures.length
        }
      );
    }
  }

  private async checkDataAccessPatterns(userId: string): Promise<void> {
    const recentAccess = await this.query({
      type: AuditEventType.DATA_ACCESSED,
      userId,
      startDate: new Date(Date.now() - 60 * 60 * 1000) // Last hour
    });

    if (recentAccess.length > 100) {
      await this.log(
        AuditEventType.SUSPICIOUS_ACTIVITY,
        'failure',
        {
          reason: 'Unusual data access volume',
          userId,
          accessCount: recentAccess.length
        }
      );
    }
  }

  private async checkPermissionEscalation(userId: string): Promise<void> {
    const recentDenials = await this.query({
      type: AuditEventType.PERMISSION_DENIED,
      userId,
      startDate: new Date(Date.now() - 30 * 60 * 1000) // Last 30 minutes
    });

    if (recentDenials.length >= 10) {
      await this.log(
        AuditEventType.SUSPICIOUS_ACTIVITY,
        'failure',
        {
          reason: 'Possible permission escalation attempt',
          userId,
          denialCount: recentDenials.length
        }
      );
    }
  }

  // Helper methods
  private generateEventId(): string {
    return `audit-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }

  private determineSeverity(type: AuditEventType, result: 'success' | 'failure'): AuditSeverity {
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

  private sanitizeDetails(details?: Record<string, any>): Record<string, any> | undefined {
    if (!details) return undefined;

    const sanitized = { ...details };
    const piiFields = ['ssn', 'creditCard', 'email', 'phone', 'dateOfBirth', 'address'];

    for (const field of piiFields) {
      if (field in sanitized) {
        sanitized[field] = 'REDACTED';
      }
    }

    return sanitized;
  }

  private getUserContext(): { userId: string; userName: string; userRole: string } | null {
    // This should be integrated with your authentication system
    const user = localStorage.getItem('currentUser');
    if (user) {
      try {
        return JSON.parse(user);
      } catch {
        return null;
      }
    }
    return null;
  }

  private getRequestContext(): { ipAddress: string; userAgent: string } | null {
    // In a real implementation, this would come from the server
    return {
      ipAddress: 'CLIENT_IP',
      userAgent: navigator.userAgent
    };
  }

  private getSystemMetadata(): Record<string, any> {
    return {
      timestamp: new Date().toISOString(),
      environment: import.meta.env.MODE,
      version: import.meta.env.VITE_APP_VERSION || '1.0.0',
      browser: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language
    };
  }

  private async generateEventHash(event: AuditEvent): Promise<string> {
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
  async exportLogs(format: 'json' | 'csv', filters?: Parameters<typeof this.query>[0]): Promise<string> {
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

// Export types
export type { AuditEvent, AuditLogOptions };