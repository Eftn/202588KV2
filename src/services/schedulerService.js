import { EventEmitter } from '../utils/EventEmitter';
export var ScheduleType;
(function (ScheduleType) {
    ScheduleType["ONCE"] = "once";
    ScheduleType["DAILY"] = "daily";
    ScheduleType["WEEKLY"] = "weekly";
    ScheduleType["MONTHLY"] = "monthly";
    ScheduleType["CRON"] = "cron";
    ScheduleType["INTERVAL"] = "interval";
})(ScheduleType || (ScheduleType = {}));
export var OperationType;
(function (OperationType) {
    OperationType["IMPORT_CLAIMS"] = "import_claims";
    OperationType["IMPORT_APPEALS"] = "import_appeals";
    OperationType["IMPORT_PROVIDERS"] = "import_providers";
    OperationType["EXPORT_CLAIMS"] = "export_claims";
    OperationType["EXPORT_APPEALS"] = "export_appeals";
    OperationType["EXPORT_REPORTS"] = "export_reports";
    OperationType["EXPORT_ANALYTICS"] = "export_analytics";
    OperationType["BACKUP_DATA"] = "backup_data";
    OperationType["SYNC_DATA"] = "sync_data";
    OperationType["GENERATE_REPORT"] = "generate_report";
})(OperationType || (OperationType = {}));
export var DataFormat;
(function (DataFormat) {
    DataFormat["CSV"] = "csv";
    DataFormat["EXCEL"] = "excel";
    DataFormat["JSON"] = "json";
    DataFormat["XML"] = "xml";
    DataFormat["PDF"] = "pdf";
    DataFormat["SQL"] = "sql";
})(DataFormat || (DataFormat = {}));
// Scheduler Service
export class SchedulerService extends EventEmitter {
    constructor() {
        super();
        Object.defineProperty(this, "schedules", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "executions", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "timers", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "running", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        this.loadSchedules();
        this.start();
    }
    // Create schedule
    createSchedule(config) {
        const schedule = {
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
    updateSchedule(id, updates) {
        const schedule = this.schedules.get(id);
        if (!schedule)
            return null;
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
            }
            else {
                this.cancelSchedule(id);
            }
        }
        this.emit('schedule.updated', updatedSchedule);
        return updatedSchedule;
    }
    // Delete schedule
    deleteSchedule(id) {
        const schedule = this.schedules.get(id);
        if (!schedule)
            return false;
        this.cancelSchedule(id);
        this.schedules.delete(id);
        this.saveSchedules();
        this.emit('schedule.deleted', schedule);
        return true;
    }
    // Get schedule
    getSchedule(id) {
        return this.schedules.get(id) || null;
    }
    // Get all schedules
    getAllSchedules() {
        return Array.from(this.schedules.values());
    }
    // Get schedules by type
    getSchedulesByType(type) {
        return Array.from(this.schedules.values()).filter(s => s.operation === type);
    }
    // Execute schedule manually
    async executeSchedule(id) {
        const schedule = this.schedules.get(id);
        if (!schedule) {
            throw new Error('Schedule not found');
        }
        const execution = {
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
        }
        catch (error) {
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
    getExecutionHistory(scheduleId, limit = 100) {
        const history = this.loadExecutionHistory();
        const filtered = scheduleId
            ? history.filter(e => e.scheduleId === scheduleId)
            : history;
        return filtered.slice(-limit);
    }
    // Cancel running execution
    cancelExecution(executionId) {
        const execution = this.executions.get(executionId);
        if (!execution || execution.status !== 'running')
            return false;
        execution.status = 'cancelled';
        execution.endTime = new Date().toISOString();
        execution.duration = Date.now() - new Date(execution.startTime).getTime();
        this.emit('execution.cancelled', execution);
        return true;
    }
    // Private methods
    async runOperation(schedule, execution) {
        // Add to execution logs
        const log = (message) => {
            if (!execution.logs)
                execution.logs = [];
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
    async importClaims(schedule, log) {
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
    async exportClaims(schedule, log) {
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
        }
        else {
            log(`Saved to ${schedule.config.destination?.path || 'default location'}`);
        }
        return { recordsProcessed: claims.length };
    }
    async exportReports(schedule, log) {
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
    async generateReport(schedule, log) {
        const reportType = schedule.config.options?.reportType || 'summary';
        log(`Generating ${reportType} report...`);
        // Simulate report generation
        await new Promise(resolve => setTimeout(resolve, 1000));
        log('Report generated successfully');
        return { recordsProcessed: 1 };
    }
    async backupData(schedule, log) {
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
    generateMockClaimsData(count) {
        return Array.from({ length: count }, (_, i) => ({
            id: `CLM-${Date.now()}-${i}`,
            patientName: `Patient ${i}`,
            amount: Math.floor(Math.random() * 10000) + 1000,
            status: ['pending', 'approved', 'denied'][Math.floor(Math.random() * 3)],
            date: new Date().toISOString()
        }));
    }
    calculateNextRun(schedule) {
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
                }
                else {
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
    scheduleNext(schedule) {
        if (!schedule.active || !schedule.nextRun)
            return;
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
    cancelSchedule(id) {
        const timer = this.timers.get(id);
        if (timer) {
            clearTimeout(timer);
            this.timers.delete(id);
        }
    }
    updateScheduleStats(schedule, success, duration, recordsProcessed) {
        if (!schedule.stats)
            return;
        schedule.stats.totalRuns++;
        if (success) {
            schedule.stats.successfulRuns++;
            schedule.stats.lastStatus = 'success';
        }
        else {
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
    sendNotification(schedule, execution, type) {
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
    start() {
        if (this.running)
            return;
        this.running = true;
        // Schedule all active schedules
        this.schedules.forEach(schedule => {
            if (schedule.active) {
                this.scheduleNext(schedule);
            }
        });
    }
    stop() {
        this.running = false;
        // Cancel all timers
        this.timers.forEach(timer => clearTimeout(timer));
        this.timers.clear();
    }
    generateId() {
        return `sch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    loadSchedules() {
        try {
            const stored = localStorage.getItem('claimiq_schedules');
            if (stored) {
                const schedules = JSON.parse(stored);
                schedules.forEach(schedule => {
                    this.schedules.set(schedule.id, schedule);
                });
            }
        }
        catch (error) {
            console.error('Failed to load schedules:', error);
        }
    }
    saveSchedules() {
        try {
            const schedules = Array.from(this.schedules.values());
            localStorage.setItem('claimiq_schedules', JSON.stringify(schedules));
        }
        catch (error) {
            console.error('Failed to save schedules:', error);
        }
    }
    loadExecutionHistory() {
        try {
            const stored = localStorage.getItem('claimiq_schedule_executions');
            return stored ? JSON.parse(stored) : [];
        }
        catch (error) {
            console.error('Failed to load execution history:', error);
            return [];
        }
    }
    saveExecution(execution) {
        try {
            const history = this.loadExecutionHistory();
            history.push(execution);
            // Keep only last 1000 executions
            const trimmed = history.slice(-1000);
            localStorage.setItem('claimiq_schedule_executions', JSON.stringify(trimmed));
        }
        catch (error) {
            console.error('Failed to save execution:', error);
        }
    }
    // Cleanup
    destroy() {
        this.stop();
        this.removeAllListeners();
    }
}
// Singleton instance
let schedulerInstance = null;
export const getSchedulerService = () => {
    if (!schedulerInstance) {
        schedulerInstance = new SchedulerService();
    }
    return schedulerInstance;
};
// React Hook
export const useScheduler = () => {
    const [schedules, setSchedules] = React.useState([]);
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
