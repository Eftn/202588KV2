import { auditLogger, AuditEventType } from './auditLogger';
import { persistenceManager } from '../persistence/persistenceWrapper';
import { encryptionService } from '../encryption/encryptionService';

export interface RetentionPolicy {
  id: string;
  name: string;
  description: string;
  dataType: DataType;
  retentionPeriod: RetentionPeriod;
  action: RetentionAction;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastExecuted?: Date;
  nextExecution?: Date;
}

export enum DataType {
  AUDIT_LOGS = 'AUDIT_LOGS',
  USER_DATA = 'USER_DATA',
  SESSION_DATA = 'SESSION_DATA',
  ANALYTICS_DATA = 'ANALYTICS_DATA',
  BACKUP_DATA = 'BACKUP_DATA',
  TEMPORARY_DATA = 'TEMPORARY_DATA',
  CLAIM_DATA = 'CLAIM_DATA',
  APPEAL_DATA = 'APPEAL_DATA',
  REPORT_DATA = 'REPORT_DATA',
  ENCRYPTION_KEYS = 'ENCRYPTION_KEYS'
}

export interface RetentionPeriod {
  value: number;
  unit: 'hours' | 'days' | 'weeks' | 'months' | 'years';
}

export enum RetentionAction {
  DELETE = 'DELETE',
  ARCHIVE = 'ARCHIVE',
  ANONYMIZE = 'ANONYMIZE',
  COMPRESS = 'COMPRESS'
}

interface DataRetentionMetrics {
  totalPolicies: number;
  activePolicies: number;
  dataProcessed: number;
  dataDeleted: number;
  dataArchived: number;
  dataAnonymized: number;
  lastExecutionTime: Date | null;
  nextScheduledExecution: Date | null;
}

export class DataRetentionService {
  private static instance: DataRetentionService;
  private policies: Map<string, RetentionPolicy> = new Map();
  private executionInterval: NodeJS.Timeout | null = null;
  private readonly STORAGE_KEY = 'data-retention-policies';
  private readonly EXECUTION_INTERVAL = 60 * 60 * 1000; // 1 hour
  private metrics: DataRetentionMetrics = {
    totalPolicies: 0,
    activePolicies: 0,
    dataProcessed: 0,
    dataDeleted: 0,
    dataArchived: 0,
    dataAnonymized: 0,
    lastExecutionTime: null,
    nextScheduledExecution: null
  };

  private constructor() {
    this.loadPolicies();
    this.initializeDefaultPolicies();
    this.startScheduler();
  }

  static getInstance(): DataRetentionService {
    if (!DataRetentionService.instance) {
      DataRetentionService.instance = new DataRetentionService();
    }
    return DataRetentionService.instance;
  }

  private async loadPolicies(): Promise<void> {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const policies: RetentionPolicy[] = JSON.parse(stored);
        policies.forEach(policy => {
          this.policies.set(policy.id, {
            ...policy,
            createdAt: new Date(policy.createdAt),
            updatedAt: new Date(policy.updatedAt),
            lastExecuted: policy.lastExecuted ? new Date(policy.lastExecuted) : undefined,
            nextExecution: policy.nextExecution ? new Date(policy.nextExecution) : undefined
          });
        });
        this.updateMetrics();
      }
    } catch (error) {
      console.error('Failed to load retention policies:', error);
    }
  }

  private initializeDefaultPolicies(): void {
    const defaultPolicies: Omit<RetentionPolicy, 'id' | 'createdAt' | 'updatedAt'>[] = [
      {
        name: 'Audit Log Retention',
        description: 'Retain audit logs for compliance requirements',
        dataType: DataType.AUDIT_LOGS,
        retentionPeriod: { value: 7, unit: 'years' },
        action: RetentionAction.ARCHIVE,
        enabled: true
      },
      {
        name: 'Session Data Cleanup',
        description: 'Remove expired session data',
        dataType: DataType.SESSION_DATA,
        retentionPeriod: { value: 30, unit: 'days' },
        action: RetentionAction.DELETE,
        enabled: true
      },
      {
        name: 'Temporary Data Cleanup',
        description: 'Clean up temporary files and cache',
        dataType: DataType.TEMPORARY_DATA,
        retentionPeriod: { value: 7, unit: 'days' },
        action: RetentionAction.DELETE,
        enabled: true
      },
      {
        name: 'Analytics Data Anonymization',
        description: 'Anonymize analytics data after retention period',
        dataType: DataType.ANALYTICS_DATA,
        retentionPeriod: { value: 2, unit: 'years' },
        action: RetentionAction.ANONYMIZE,
        enabled: true
      },
      {
        name: 'Backup Data Rotation',
        description: 'Rotate old backup files',
        dataType: DataType.BACKUP_DATA,
        retentionPeriod: { value: 90, unit: 'days' },
        action: RetentionAction.DELETE,
        enabled: true
      },
      {
        name: 'Claim Data Archival',
        description: 'Archive processed claim data',
        dataType: DataType.CLAIM_DATA,
        retentionPeriod: { value: 5, unit: 'years' },
        action: RetentionAction.ARCHIVE,
        enabled: true
      },
      {
        name: 'Appeal Data Retention',
        description: 'Retain appeal data for legal requirements',
        dataType: DataType.APPEAL_DATA,
        retentionPeriod: { value: 10, unit: 'years' },
        action: RetentionAction.ARCHIVE,
        enabled: true
      },
      {
        name: 'Report Data Compression',
        description: 'Compress old reports to save storage',
        dataType: DataType.REPORT_DATA,
        retentionPeriod: { value: 1, unit: 'years' },
        action: RetentionAction.COMPRESS,
        enabled: true
      },
      {
        name: 'Encryption Key Rotation',
        description: 'Archive old encryption keys',
        dataType: DataType.ENCRYPTION_KEYS,
        retentionPeriod: { value: 2, unit: 'years' },
        action: RetentionAction.ARCHIVE,
        enabled: false // Disabled by default for safety
      }
    ];

    defaultPolicies.forEach(policy => {
      const id = this.generatePolicyId();
      const now = new Date();
      const fullPolicy: RetentionPolicy = {
        ...policy,
        id,
        createdAt: now,
        updatedAt: now,
        nextExecution: this.calculateNextExecution(policy.retentionPeriod)
      };
      
      if (!this.policies.has(id)) {
        this.policies.set(id, fullPolicy);
      }
    });

    this.savePolicies();
  }

  private startScheduler(): void {
    // Calculate next execution time
    const now = new Date();
    this.metrics.nextScheduledExecution = new Date(now.getTime() + this.EXECUTION_INTERVAL);

    // Start the scheduler
    this.executionInterval = setInterval(() => {
      this.executePolicies();
    }, this.EXECUTION_INTERVAL);

    // Execute immediately on startup
    this.executePolicies();
  }

  async createPolicy(policy: Omit<RetentionPolicy, 'id' | 'createdAt' | 'updatedAt'>): Promise<RetentionPolicy> {
    const id = this.generatePolicyId();
    const now = new Date();
    const newPolicy: RetentionPolicy = {
      ...policy,
      id,
      createdAt: now,
      updatedAt: now,
      nextExecution: this.calculateNextExecution(policy.retentionPeriod)
    };

    this.policies.set(id, newPolicy);
    await this.savePolicies();

    await auditLogger.log(
      AuditEventType.CONFIGURATION_CHANGED,
      'success',
      {
        action: 'retention_policy_created',
        policyId: id,
        policyName: policy.name,
        dataType: policy.dataType,
        retentionPeriod: policy.retentionPeriod,
        retentionAction: policy.action
      }
    );

    return newPolicy;
  }

  async updatePolicy(id: string, updates: Partial<RetentionPolicy>): Promise<RetentionPolicy | null> {
    const policy = this.policies.get(id);
    if (!policy) return null;

    const updatedPolicy: RetentionPolicy = {
      ...policy,
      ...updates,
      id: policy.id, // Ensure ID cannot be changed
      createdAt: policy.createdAt, // Ensure creation date cannot be changed
      updatedAt: new Date()
    };

    if (updates.retentionPeriod) {
      updatedPolicy.nextExecution = this.calculateNextExecution(updates.retentionPeriod);
    }

    this.policies.set(id, updatedPolicy);
    await this.savePolicies();

    await auditLogger.log(
      AuditEventType.CONFIGURATION_CHANGED,
      'success',
      {
        action: 'retention_policy_updated',
        policyId: id,
        policyName: updatedPolicy.name,
        updates
      }
    );

    return updatedPolicy;
  }

  async deletePolicy(id: string): Promise<boolean> {
    const policy = this.policies.get(id);
    if (!policy) return false;

    this.policies.delete(id);
    await this.savePolicies();

    await auditLogger.log(
      AuditEventType.CONFIGURATION_CHANGED,
      'success',
      {
        action: 'retention_policy_deleted',
        policyId: id,
        policyName: policy.name
      }
    );

    return true;
  }

  getPolicy(id: string): RetentionPolicy | undefined {
    return this.policies.get(id);
  }

  getAllPolicies(): RetentionPolicy[] {
    return Array.from(this.policies.values());
  }

  getPoliciesByDataType(dataType: DataType): RetentionPolicy[] {
    return Array.from(this.policies.values()).filter(
      policy => policy.dataType === dataType
    );
  }

  getActivePolicies(): RetentionPolicy[] {
    return Array.from(this.policies.values()).filter(
      policy => policy.enabled
    );
  }

  private async executePolicies(): Promise<void> {
    const now = new Date();
    const activePolicies = this.getActivePolicies();

    for (const policy of activePolicies) {
      if (this.shouldExecutePolicy(policy)) {
        try {
          await this.executePolicy(policy);
          
          // Update policy execution time
          policy.lastExecuted = now;
          policy.nextExecution = this.calculateNextExecution(policy.retentionPeriod);
          this.policies.set(policy.id, policy);
        } catch (error) {
          console.error(`Failed to execute retention policy ${policy.name}:`, error);
          await auditLogger.log(
            AuditEventType.SYSTEM_ERROR,
            'failure',
            {
              action: 'retention_policy_execution_failed',
              policyId: policy.id,
              policyName: policy.name,
              error: error instanceof Error ? error.message : 'Unknown error'
            }
          );
        }
      }
    }

    this.metrics.lastExecutionTime = now;
    this.metrics.nextScheduledExecution = new Date(now.getTime() + this.EXECUTION_INTERVAL);
    await this.savePolicies();
    this.updateMetrics();
  }

  private shouldExecutePolicy(policy: RetentionPolicy): boolean {
    if (!policy.enabled) return false;
    if (!policy.nextExecution) return true;
    return new Date() >= policy.nextExecution;
  }

  private async executePolicy(policy: RetentionPolicy): Promise<void> {
    const cutoffDate = this.calculateCutoffDate(policy.retentionPeriod);
    let processedCount = 0;

    switch (policy.dataType) {
      case DataType.AUDIT_LOGS:
        processedCount = await this.processAuditLogs(policy, cutoffDate);
        break;
      case DataType.SESSION_DATA:
        processedCount = await this.processSessionData(policy, cutoffDate);
        break;
      case DataType.TEMPORARY_DATA:
        processedCount = await this.processTemporaryData(policy, cutoffDate);
        break;
      case DataType.ANALYTICS_DATA:
        processedCount = await this.processAnalyticsData(policy, cutoffDate);
        break;
      case DataType.BACKUP_DATA:
        processedCount = await this.processBackupData(policy, cutoffDate);
        break;
      case DataType.CLAIM_DATA:
        processedCount = await this.processClaimData(policy, cutoffDate);
        break;
      case DataType.APPEAL_DATA:
        processedCount = await this.processAppealData(policy, cutoffDate);
        break;
      case DataType.REPORT_DATA:
        processedCount = await this.processReportData(policy, cutoffDate);
        break;
      case DataType.ENCRYPTION_KEYS:
        processedCount = await this.processEncryptionKeys(policy, cutoffDate);
        break;
    }

    // Update metrics
    this.metrics.dataProcessed += processedCount;
    switch (policy.action) {
      case RetentionAction.DELETE:
        this.metrics.dataDeleted += processedCount;
        break;
      case RetentionAction.ARCHIVE:
        this.metrics.dataArchived += processedCount;
        break;
      case RetentionAction.ANONYMIZE:
        this.metrics.dataAnonymized += processedCount;
        break;
    }

    await auditLogger.log(
      AuditEventType.DATA_DELETED,
      'success',
      {
        action: 'retention_policy_executed',
        policyId: policy.id,
        policyName: policy.name,
        dataType: policy.dataType,
        retentionAction: policy.action,
        itemsProcessed: processedCount,
        cutoffDate
      }
    );
  }

  private async processAuditLogs(policy: RetentionPolicy, cutoffDate: Date): Promise<number> {
    // Get old audit logs
    const oldLogs = await auditLogger.query({
      endDate: cutoffDate
    });

    if (policy.action === RetentionAction.ARCHIVE) {
      // Archive old logs (in a real implementation, this would move to cold storage)
      const archiveData = {
        logs: oldLogs,
        archivedAt: new Date(),
        policy: policy.name
      };
      
      // Encrypt and store archive
      const encrypted = await encryptionService.encrypt(JSON.stringify(archiveData));
      await persistenceManager.saveSnapshot(
        `audit-archive-${Date.now()}`,
        encrypted,
        { storeId: `audit-archive-${Date.now()}`, encryptState: false }
      );
    }

    // For audit logs, we typically don't delete but archive
    return oldLogs.length;
  }

  private async processSessionData(policy: RetentionPolicy, cutoffDate: Date): Promise<number> {
    // In a real implementation, this would clean up expired sessions
    // For now, return a simulated count
    return 0;
  }

  private async processTemporaryData(policy: RetentionPolicy, cutoffDate: Date): Promise<number> {
    // Clean up temporary data from IndexedDB
    let cleaned = 0;
    
    // Clean up temporary data from localStorage
    const keys = Object.keys(localStorage);
    
    for (const key of keys) {
      if (key.startsWith('temp-') || key.startsWith('cache-')) {
        try {
          const data = localStorage.getItem(key);
          if (data) {
            const parsed = JSON.parse(data);
            if (parsed._timestamp && new Date(parsed._timestamp) < cutoffDate) {
              localStorage.removeItem(key);
              cleaned++;
            }
          }
        } catch (e) {
          // Skip invalid entries
        }
      }
    }

    return cleaned;
  }

  private async processAnalyticsData(policy: RetentionPolicy, cutoffDate: Date): Promise<number> {
    // Anonymize old analytics data
    if (policy.action === RetentionAction.ANONYMIZE) {
      // In a real implementation, this would anonymize user-specific data
      // while preserving aggregate statistics
      return 0;
    }
    return 0;
  }

  private async processBackupData(policy: RetentionPolicy, cutoffDate: Date): Promise<number> {
    // Clean up old backup files from persistence snapshots
    let cleaned = 0;
    
    // Get all backup-related snapshots
    const backupStoreIds = ['encrypted-backup', 'state-backup', 'audit-backup'];
    
    for (const storeId of backupStoreIds) {
      try {
        const snapshots = await persistenceManager.getSnapshots(storeId);
        const oldSnapshots = snapshots.filter(s => new Date(s.timestamp) < cutoffDate);
        
        if (oldSnapshots.length > 0) {
          // Clear old snapshots
          await persistenceManager.clearSnapshots(storeId);
          cleaned += oldSnapshots.length;
        }
      } catch (e) {
        // Store might not exist
      }
    }

    return cleaned;
  }

  private async processClaimData(policy: RetentionPolicy, cutoffDate: Date): Promise<number> {
    // Archive old claim data
    if (policy.action === RetentionAction.ARCHIVE) {
      // In a real implementation, this would move claim data to archive storage
      return 0;
    }
    return 0;
  }

  private async processAppealData(policy: RetentionPolicy, cutoffDate: Date): Promise<number> {
    // Archive old appeal data
    if (policy.action === RetentionAction.ARCHIVE) {
      // In a real implementation, this would move appeal data to archive storage
      return 0;
    }
    return 0;
  }

  private async processReportData(policy: RetentionPolicy, cutoffDate: Date): Promise<number> {
    // Compress old reports
    if (policy.action === RetentionAction.COMPRESS) {
      // In a real implementation, this would compress report files
      return 0;
    }
    return 0;
  }

  private async processEncryptionKeys(policy: RetentionPolicy, cutoffDate: Date): Promise<number> {
    // Archive old encryption keys (never delete for security reasons)
    if (policy.action === RetentionAction.ARCHIVE) {
      // In a real implementation, this would securely archive old keys
      return 0;
    }
    return 0;
  }

  private calculateCutoffDate(retentionPeriod: RetentionPeriod): Date {
    const now = new Date();
    const { value, unit } = retentionPeriod;

    switch (unit) {
      case 'hours':
        return new Date(now.getTime() - value * 60 * 60 * 1000);
      case 'days':
        return new Date(now.getTime() - value * 24 * 60 * 60 * 1000);
      case 'weeks':
        return new Date(now.getTime() - value * 7 * 24 * 60 * 60 * 1000);
      case 'months':
        now.setMonth(now.getMonth() - value);
        return now;
      case 'years':
        now.setFullYear(now.getFullYear() - value);
        return now;
    }
  }

  private calculateNextExecution(retentionPeriod: RetentionPeriod): Date {
    // Execute daily for short retention periods, weekly for longer ones
    const now = new Date();
    const { value, unit } = retentionPeriod;

    if (unit === 'hours' || (unit === 'days' && value <= 7)) {
      // Execute daily
      return new Date(now.getTime() + 24 * 60 * 60 * 1000);
    } else if (unit === 'days' || unit === 'weeks' || (unit === 'months' && value <= 3)) {
      // Execute weekly
      return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    } else {
      // Execute monthly
      now.setMonth(now.getMonth() + 1);
      return now;
    }
  }

  private async savePolicies(): Promise<void> {
    try {
      const policies = Array.from(this.policies.values());
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(policies));
    } catch (error) {
      console.error('Failed to save retention policies:', error);
    }
  }

  private updateMetrics(): void {
    const policies = Array.from(this.policies.values());
    this.metrics.totalPolicies = policies.length;
    this.metrics.activePolicies = policies.filter(p => p.enabled).length;
  }

  getMetrics(): DataRetentionMetrics {
    return { ...this.metrics };
  }

  private generatePolicyId(): string {
    return `policy-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }

  stop(): void {
    if (this.executionInterval) {
      clearInterval(this.executionInterval);
      this.executionInterval = null;
    }
  }

  // Manual execution for testing or immediate cleanup
  async executeNow(policyId?: string): Promise<void> {
    if (policyId) {
      const policy = this.policies.get(policyId);
      if (policy && policy.enabled) {
        await this.executePolicy(policy);
      }
    } else {
      await this.executePolicies();
    }
  }

  // Export policies for backup
  exportPolicies(): RetentionPolicy[] {
    return Array.from(this.policies.values());
  }

  // Import policies from backup
  async importPolicies(policies: RetentionPolicy[]): Promise<void> {
    for (const policy of policies) {
      this.policies.set(policy.id, policy);
    }
    await this.savePolicies();
    this.updateMetrics();
  }
}

// Export singleton instance
export const dataRetentionService = DataRetentionService.getInstance();