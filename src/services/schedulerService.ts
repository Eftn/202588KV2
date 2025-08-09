import { EventEmitter } from '../utils/EventEmitter';

// Schedule Types
export interface Schedule {
  id: string;
  name: string;
  type: ScheduleType;
  operation: OperationType;
  config: ScheduleConfig;
  active: boolean;
  lastRun?: string;
  nextRun?: string;
  stats?: ScheduleStats;
  createdAt: string;
  updatedAt: string;
}

export enum ScheduleType {
  ONCE = 'once',
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  CRON = 'cron',
  INTERVAL = 'interval'
}

export enum OperationType {
  IMPORT_CLAIMS = 'import_claims',
  IMPORT_APPEALS = 'import_appeals',
  IMPORT_PROVIDERS = 'import_providers',
  EXPORT_CLAIMS = 'export_claims',
  EXPORT_APPEALS = 'export_appeals',
  EXPORT_REPORTS = 'export_reports',
  EXPORT_ANALYTICS = 'export_analytics',
  BACKUP_DATA = 'backup_data',
  SYNC_DATA = 'sync_data',
  GENERATE_REPORT = 'generate_report'
}

export interface ScheduleConfig {
  // Time configuration
  time?: string; // HH:MM format
  dayOfWeek?: number; // 0-6 (Sunday-Saturday)
  dayOfMonth?: number; // 1-31
  cron?: string; // Cron expression
  interval?: number; // Interval in minutes
  timezone?: string;
  
  // Operation configuration
  source?: DataSource;
  destination?: DataDestination;
  format?: DataFormat;
  filters?: Record<string, any>;
  options?: Record<string, any>;
  
  // Notification configuration
  notifyOnSuccess?: boolean;
  notifyOnFailure?: boolean;
  notificationEmails?: string[];
  webhookUrl?: string;
}

export interface DataSource {
  type: 'file' | 'api' | 'database' | 'ftp' | 's3';
  path?: string;
  url?: string;
  credentials?: Record<string, string>;
  query?: string;
}

export interface DataDestination {
  type: 'file' | 'api' | 'database' | 'email' | 'ftp' | 's3';
  path?: string;
  url?: string;
  credentials?: Record<string, string>;
  recipients?: string[];
}

export enum DataFormat {
  CSV = 'csv',
  EXCEL = 'excel',
  JSON = 'json',
  XML = 'xml',
  PDF = 'pdf',
  SQL = 'sql'
}

export interface ScheduleStats {
  totalRuns: number;
  successfulRuns: number;
  failedRuns: number;
  averageDuration: number;
  lastStatus?: 'success' | 'failure';
  lastError?: string;
  lastDuration?: number;
  recordsProcessed?: number;
}

export interface ScheduleExecution {
  id: string;
  scheduleId: string;
  status: 'pending' | 'running' | 'success' | 'failure' | 'cancelled';
  startTime: string;
  endTime?: string;
  duration?: number;
  recordsProcessed?: number;
  error?: string;
  logs?: string[];
}

// Scheduler Service
export class SchedulerService extends EventEmitter {
  private schedules: Map<string, Schedule> = new Map();
  private executions: Map<string, ScheduleExecution> = new Map();
  private timers: Map<string, NodeJS.Timeout> = new Map();
  private running = false;
  
  constructor() {
    super();
    this.loadSchedules();
    this.start();
  }
  
  // Create schedule
  createSchedule(config: Omit<Schedule, 'id' | 'createdAt' | 'updatedAt'>): Schedule {
    const schedule: Schedule = {
      ...config,
      id: this.generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      stats: {
        totalRuns: 0,
        successfulRuns: 0,
        failedRuns: 0,
        averageDuration: 0
      }
    };
    
    // Calculate next run time
    schedule.nextRun = this.calculateNextRun(schedule);
    
    this.schedules.set(schedule.id, schedule);
    this.saveSchedules();
    
    if (schedule.active) {
      this.scheduleNext(schedule);
    }
    
    this.emit('schedule.created', schedule);
    return schedule;
  }
  
  // Update schedule
  updateSchedule(id: string, updates: Partial<Schedule>): Schedule | null {
    const schedule = this.schedules.get(id);
    if (!schedule) return null;
    
    const updatedSchedule = {
      ...schedule,
      ...updates,
      id: schedule.id,
      createdAt: schedule.createdAt,
      updatedAt: new Date().toISOString()
    };
    
    // Recalculate next run if schedule config changed
    if (updates.type || updates.config) {
      updatedSchedule.nextRun = this.calculateNextRun(updatedSchedule);
    }
    
    this.schedules.set(id, updatedSchedule);
    this.saveSchedules();
    
    // Reschedule if active status changed
    if (updates.active !== undefined) {
      if (updates.active) {
        this.scheduleNext(updatedSchedule);
      } else {
        this.cancelSchedule(id);
      }
    }
    
    this.emit('schedule.updated', updatedSchedule);
    return updatedSchedule;
  }
  
  // Delete schedule
  deleteSchedule(id: string): boolean {
    const schedule = this.schedules.get(id);
    if (!schedule) return false;
    
    this.cancelSchedule(id);
    this.schedules.delete(id);
    this.saveSchedules();
    
    this.emit('schedule.deleted', schedule);
    return true;
  }
  
  // Get schedule
  getSchedule(id: string): Schedule | null {
    return this.schedules.get(id) || null;
  }
  
  // Get all schedules
  getAllSchedules(): Schedule[] {
    return Array.from(this.schedules.values());
  }
  
  // Get schedules by type
  getSchedulesByType(type: OperationType): Schedule[] {
    return Array.from(this.schedules.values()).filter(s => s.operation === type);
  }
  
  // Execute schedule manually
  async executeSchedule(id: string): Promise<ScheduleExecution> {
    const schedule = this.schedules.get(id);
    if (!schedule) {
      throw new Error('Schedule not found');
    }
    
    const execution: ScheduleExecution = {
      id: this.generateId(),
      scheduleId: id,
      status: 'running',
      startTime: new Date().toISOString()
    };
    
    this.executions.set(execution.id, execution);
    this.emit('execution.started', { schedule, execution });
    
    try {
      const result = await this.runOperation(schedule, execution);
      
      execution.status = 'success';
      execution.endTime = new Date().toISOString();
      execution.duration = Date.now() - new Date(execution.startTime).getTime();
      execution.recordsProcessed = result.recordsProcessed;
      
      this.updateScheduleStats(schedule, true, execution.duration, result.recordsProcessed);
      this.emit('execution.completed', { schedule, execution });
      
      if (schedule.config.notifyOnSuccess) {
        this.sendNotification(schedule, execution, 'success');
      }
    } catch (error) {
      execution.status = 'failure';
      execution.endTime = new Date().toISOString();
      execution.duration = Date.now() - new Date(execution.startTime).getTime();
      execution.error = error instanceof Error ? error.message : 'Unknown error';
      
      this.updateScheduleStats(schedule, false);
      this.emit('execution.failed', { schedule, execution, error });
      
      if (schedule.config.notifyOnFailure) {
        this.sendNotification(schedule, execution, 'failure');
      }
    }
    
    this.saveExecution(execution);
    return execution;
  }
  
  // Get execution history
  getExecutionHistory(scheduleId?: string, limit = 100): ScheduleExecution[] {
    const history = this.loadExecutionHistory();
    const filtered = scheduleId 
      ? history.filter(e => e.scheduleId === scheduleId)
      : history;
    
    return filtered.slice(-limit);
  }
  
  // Cancel running execution
  cancelExecution(executionId: string): boolean {
    const execution = this.executions.get(executionId);
    if (!execution || execution.status !== 'running') return false;
    
    execution.status = 'cancelled';
    execution.endTime = new Date().toISOString();
    execution.duration = Date.now() - new Date(execution.startTime).getTime();
    
    this.emit('execution.cancelled', execution);
    return true;
  }
  
  // Private methods
  private async runOperation(schedule: Schedule, execution: ScheduleExecution): Promise<{ recordsProcessed: number }> {
    // Add to execution logs
    const log = (message: string) => {
      if (!execution.logs) execution.logs = [];
      execution.logs.push(`[${new Date().toISOString()}] ${message}`);
    };
    
    log(`Starting ${schedule.operation} operation`);
    
    switch (schedule.operation) {
      case OperationType.IMPORT_CLAIMS:
        return this.importClaims(schedule, log);
      case OperationType.EXPORT_CLAIMS:
        return this.exportClaims(schedule, log);
      case OperationType.EXPORT_REPORTS:
        return this.exportReports(schedule, log);
      case OperationType.GENERATE_REPORT:
        return this.generateReport(schedule, log);
      case OperationType.BACKUP_DATA:
        return this.backupData(schedule, log);
      default:
        throw new Error(`Unsupported operation: ${schedule.operation}`);
    }
  }
  
  private async importClaims(schedule: Schedule, log: (msg: string) => void): Promise<{ recordsProcessed: number }> {
    log('Fetching data from source...');
    
    // Simulate import process
    const mockData = this.generateMockClaimsData(100);
    log(`Found ${mockData.length} claims to import`);
    
    let processed = 0;
    for (const claim of mockData) {
      // Simulate processing
      await new Promise(resolve => setTimeout(resolve, 10));
      processed++;
      
      if (processed % 10 === 0) {
        log(`Processed ${processed}/${mockData.length} claims`);
      }
    }
    
    log('Import completed successfully');
    return { recordsProcessed: processed };
  }
  
  private async exportClaims(schedule: Schedule, log: (msg: string) => void): Promise<{ recordsProcessed: number }> {
    log('Gathering claims data...');
    
    // Simulate export process
    const claims = this.generateMockClaimsData(50);
    log(`Found ${claims.length} claims to export`);
    
    const format = schedule.config.format || DataFormat.CSV;
    log(`Exporting to ${format} format`);
    
    // Simulate file generation
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (schedule.config.destination?.type === 'email') {
      log(`Sending to ${schedule.config.destination.recipients?.join(', ')}`);
    } else {
      log(`Saved to ${schedule.config.destination?.path || 'default location'}`);
    }
    
    return { recordsProcessed: claims.length };
  }
  
  private async exportReports(schedule: Schedule, log: (msg: string) => void): Promise<{ recordsProcessed: number }> {
    log('Generating reports...');
    
    const reports = [
      'Daily Claims Summary',
      'Appeal Success Rate',
      'Agent Performance',
      'Denial Analysis'
    ];
    
    for (const report of reports) {
      log(`Generating ${report}...`);
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    log('All reports generated successfully');
    return { recordsProcessed: reports.length };
  }
  
  private async generateReport(schedule: Schedule, log: (msg: string) => void): Promise<{ recordsProcessed: number }> {
    const reportType = schedule.config.options?.reportType || 'summary';
    log(`Generating ${reportType} report...`);
    
    // Simulate report generation
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    log('Report generated successfully');
    return { recordsProcessed: 1 };
  }
  
  private async backupData(schedule: Schedule, log: (msg: string) => void): Promise<{ recordsProcessed: number }> {
    log('Starting data backup...');
    
    const tables = ['claims', 'appeals', 'providers', 'agents', 'rules'];
    let totalRecords = 0;
    
    for (const table of tables) {
      const records = Math.floor(Math.random() * 1000) + 100;
      log(`Backing up ${table}: ${records} records`);
      await new Promise(resolve => setTimeout(resolve, 300));
      totalRecords += records;
    }
    
    log(`Backup completed: ${totalRecords} total records`);
    return { recordsProcessed: totalRecords };
  }
  
  private generateMockClaimsData(count: number): any[] {
    return Array.from({ length: count }, (_, i) => ({
      id: `CLM-${Date.now()}-${i}`,
      patientName: `Patient ${i}`,
      amount: Math.floor(Math.random() * 10000) + 1000,
      status: ['pending', 'approved', 'denied'][Math.floor(Math.random() * 3)],
      date: new Date().toISOString()
    }));
  }
  
  private calculateNextRun(schedule: Schedule): string {
    const now = new Date();
    
    switch (schedule.type) {
      case ScheduleType.ONCE:
        return schedule.config.time || now.toISOString();
        
      case ScheduleType.DAILY:
        const dailyTime = schedule.config.time || '00:00';
        const [hours, minutes] = dailyTime.split(':').map(Number);
        const next = new Date(now);
        next.setHours(hours, minutes, 0, 0);
        if (next <= now) {
          next.setDate(next.getDate() + 1);
        }
        return next.toISOString();
        
      case ScheduleType.WEEKLY:
        const weeklyTime = schedule.config.time || '00:00';
        const dayOfWeek = schedule.config.dayOfWeek || 0;
        const [whours, wminutes] = weeklyTime.split(':').map(Number);
        const nextWeekly = new Date(now);
        nextWeekly.setHours(whours, wminutes, 0, 0);
        
        const daysUntilTarget = (dayOfWeek - now.getDay() + 7) % 7;
        if (daysUntilTarget === 0 && nextWeekly <= now) {
          nextWeekly.setDate(nextWeekly.getDate() + 7);
        } else {
          nextWeekly.setDate(nextWeekly.getDate() + daysUntilTarget);
        }
        return nextWeekly.toISOString();
        
      case ScheduleType.MONTHLY:
        const monthlyTime = schedule.config.time || '00:00';
        const dayOfMonth = schedule.config.dayOfMonth || 1;
        const [mhours, mminutes] = monthlyTime.split(':').map(Number);
        const nextMonthly = new Date(now);
        nextMonthly.setDate(dayOfMonth);
        nextMonthly.setHours(mhours, mminutes, 0, 0);
        
        if (nextMonthly <= now) {
          nextMonthly.setMonth(nextMonthly.getMonth() + 1);
        }
        return nextMonthly.toISOString();
        
      case ScheduleType.INTERVAL:
        const interval = schedule.config.interval || 60; // Default 60 minutes
        const nextInterval = new Date(now.getTime() + interval * 60 * 1000);
        return nextInterval.toISOString();
        
      case ScheduleType.CRON:
        // Simple cron parser (in production, use a proper cron library)
        return new Date(now.getTime() + 60 * 60 * 1000).toISOString(); // 1 hour from now
        
      default:
        return now.toISOString();
    }
  }
  
  private scheduleNext(schedule: Schedule): void {
    if (!schedule.active || !schedule.nextRun) return;
    
    // Cancel existing timer
    this.cancelSchedule(schedule.id);
    
    const now = new Date();
    const nextRun = new Date(schedule.nextRun);
    const delay = Math.max(0, nextRun.getTime() - now.getTime());
    
    const timer = setTimeout(async () => {
      await this.executeSchedule(schedule.id);
      
      // Update last run and calculate next run
      schedule.lastRun = new Date().toISOString();
      schedule.nextRun = this.calculateNextRun(schedule);
      this.saveSchedules();
      
      // Schedule next execution
      if (schedule.type !== ScheduleType.ONCE) {
        this.scheduleNext(schedule);
      }
    }, delay);
    
    this.timers.set(schedule.id, timer);
  }
  
  private cancelSchedule(id: string): void {
    const timer = this.timers.get(id);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
  }
  
  private updateScheduleStats(schedule: Schedule, success: boolean, duration?: number, recordsProcessed?: number): void {
    if (!schedule.stats) return;
    
    schedule.stats.totalRuns++;
    if (success) {
      schedule.stats.successfulRuns++;
      schedule.stats.lastStatus = 'success';
    } else {
      schedule.stats.failedRuns++;
      schedule.stats.lastStatus = 'failure';
    }
    
    if (duration) {
      const prevAvg = schedule.stats.averageDuration;
      const prevCount = schedule.stats.totalRuns - 1;
      schedule.stats.averageDuration = (prevAvg * prevCount + duration) / schedule.stats.totalRuns;
      schedule.stats.lastDuration = duration;
    }
    
    if (recordsProcessed !== undefined) {
      schedule.stats.recordsProcessed = recordsProcessed;
    }
    
    schedule.lastRun = new Date().toISOString();
    this.saveSchedules();
  }
  
  private sendNotification(schedule: Schedule, execution: ScheduleExecution, type: 'success' | 'failure'): void {
    const message = type === 'success'
      ? `Schedule "${schedule.name}" completed successfully`
      : `Schedule "${schedule.name}" failed: ${execution.error}`;
    
    // Send webhook notification
    if (schedule.config.webhookUrl) {
      fetch(schedule.config.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schedule,
          execution,
          type,
          message
        })
      }).catch(error => {
        console.error('Failed to send webhook notification:', error);
      });
    }
    
    // In production, also send email notifications
    this.emit('notification.sent', { schedule, execution, type, message });
  }
  
  private start(): void {
    if (this.running) return;
    
    this.running = true;
    
    // Schedule all active schedules
    this.schedules.forEach(schedule => {
      if (schedule.active) {
        this.scheduleNext(schedule);
      }
    });
  }
  
  private stop(): void {
    this.running = false;
    
    // Cancel all timers
    this.timers.forEach(timer => clearTimeout(timer));
    this.timers.clear();
  }
  
  private generateId(): string {
    return `sch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  private loadSchedules(): void {
    try {
      const stored = localStorage.getItem('claimiq_schedules');
      if (stored) {
        const schedules = JSON.parse(stored) as Schedule[];
        schedules.forEach(schedule => {
          this.schedules.set(schedule.id, schedule);
        });
      }
    } catch (error) {
      console.error('Failed to load schedules:', error);
    }
  }
  
  private saveSchedules(): void {
    try {
      const schedules = Array.from(this.schedules.values());
      localStorage.setItem('claimiq_schedules', JSON.stringify(schedules));
    } catch (error) {
      console.error('Failed to save schedules:', error);
    }
  }
  
  private loadExecutionHistory(): ScheduleExecution[] {
    try {
      const stored = localStorage.getItem('claimiq_schedule_executions');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to load execution history:', error);
      return [];
    }
  }
  
  private saveExecution(execution: ScheduleExecution): void {
    try {
      const history = this.loadExecutionHistory();
      history.push(execution);
      
      // Keep only last 1000 executions
      const trimmed = history.slice(-1000);
      localStorage.setItem('claimiq_schedule_executions', JSON.stringify(trimmed));
    } catch (error) {
      console.error('Failed to save execution:', error);
    }
  }
  
  // Cleanup
  destroy(): void {
    this.stop();
    this.removeAllListeners();
  }
}

// Singleton instance
let schedulerInstance: SchedulerService | null = null;

export const getSchedulerService = (): SchedulerService => {
  if (!schedulerInstance) {
    schedulerInstance = new SchedulerService();
  }
  return schedulerInstance;
};

// React Hook
export const useScheduler = () => {
  const [schedules, setSchedules] = React.useState<Schedule[]>([]);
  const service = getSchedulerService();
  
  React.useEffect(() => {
    const loadSchedules = () => {
      setSchedules(service.getAllSchedules());
    };
    
    loadSchedules();
    
    const handleUpdate = () => loadSchedules();
    service.on('schedule.created', handleUpdate);
    service.on('schedule.updated', handleUpdate);
    service.on('schedule.deleted', handleUpdate);
    
    return () => {
      service.off('schedule.created', handleUpdate);
      service.off('schedule.updated', handleUpdate);
      service.off('schedule.deleted', handleUpdate);
    };
  }, [service]);
  
  return {
    schedules,
    createSchedule: service.createSchedule.bind(service),
    updateSchedule: service.updateSchedule.bind(service),
    deleteSchedule: service.deleteSchedule.bind(service),
    executeSchedule: service.executeSchedule.bind(service),
    getExecutionHistory: service.getExecutionHistory.bind(service)
  };
};

// Import React
import * as React from 'react';