// @ts-nocheck
/**
 * Notification Manager Agent
 * 
 * Responsible for:
 * - Managing notifications and alerts
 * - Supporting multiple notification channels
 * - Handling notification templates and scheduling
 * - Managing user subscriptions and preferences
 */

import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
import { IAgentCapability, IAgentMessage, IExecutionContext, IExecutionResult, AgentLayer, AgentStatus } from '../../core/types';
import { MessagePriority } from '../../core/types';
import {
    NotificationType,
    NotificationChannel,
    INotification,
    INotificationTemplate,
    INotificationSubscription,
    IDeliveryReport,
    FeedbackMessageType,
    ISendNotificationMessage
} from './types';
import { v4 as uuidv4 } from 'uuid';

interface INotificationStats {
    totalSent: number;
    totalFailed: number;
    byChannel: Record<NotificationChannel, number>;
    byType: Record<NotificationType, number>;
    deliveryRate: number;
    averageDeliveryTime: number;
}

interface IChannelHandler {
    send: (notification: INotification) => Promise<IDeliveryReport>;
    validate: (recipient: string) => boolean;
    getStatus: () => 'active' | 'inactive' | 'error';
}

interface INotificationQueue {
    immediate: INotification[];
    scheduled: { notification: INotification; scheduledFor: Date }[];
}

export class NotificationManagerAgent extends BaseAgent {
    // Notification templates
    private templates: Map<string, INotificationTemplate> = new Map();

    // User subscriptions
    private subscriptions: Map<string, INotificationSubscription[]> = new Map();

    // Channel handlers
    private channelHandlers: Map<NotificationChannel, IChannelHandler> = new Map();

    // Notification queue
    private queue: INotificationQueue = {
        immediate: [],
        scheduled: []
    };

    // Delivery reports
    private deliveryReports: Map<string, IDeliveryReport> = new Map();
    private maxReportsHistory = 1000;

    // Rate limiting
    private rateLimits: Map<string, { count: number; resetTime: Date }> = new Map();

    // Statistics
    private stats: INotificationStats = {
        totalSent: 0,
        totalFailed: 0,
        byChannel: {
            [NotificationChannel.EMAIL]: 0,
            [NotificationChannel.SMS]: 0,
            [NotificationChannel.PUSH]: 0,
            [NotificationChannel.WEBHOOK]: 0,
            [NotificationChannel.IN_APP]: 0,
            [NotificationChannel.CONSOLE]: 0
        },
        byType: {
            [NotificationType.INFO]: 0,
            [NotificationType.SUCCESS]: 0,
            [NotificationType.WARNING]: 0,
            [NotificationType.ERROR]: 0,
            [NotificationType.ALERT]: 0,
            [NotificationType.SYSTEM]: 0
        },
        deliveryRate: 100,
        averageDeliveryTime: 0
    };

    // Configuration
    private config = {
        maxQueueSize: 10000,
        processingInterval: 1000, // 1 second
        schedulingInterval: 5000, // 5 seconds
        defaultTTL: 86400000, // 24 hours
        enableRateLimiting: true,
        rateLimitWindow: 60000, // 1 minute
        maxNotificationsPerWindow: 100,
        enableGrouping: true,
        groupingWindow: 30000 // 30 seconds
    };

    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'notification-manager-agent',
            'NotificationManagerAgent',
            // @ts-ignore - TODO: Fix missing import

            AgentType.FEEDBACK_AGENT,
            // @ts-ignore - TODO: Fix missing import

            AgentCategory.FEEDBACK,
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.FEEDBACK,
            [
                {
                    name: 'send_notification',
                    description: 'Send a notification through specified channel',
                    version: '1.0.0',
                    inputSchema: {
                        notification: 'INotification',
                        immediate: 'boolean'
                    },
                    outputSchema: {
                        notificationId: 'string',
                        status: 'string'
                    }
                },
                {
                    name: 'subscribe',
                    description: 'Subscribe user to notifications',
                    version: '1.0.0',
                    inputSchema: {
                        subscription: 'INotificationSubscription'
                    },
                    outputSchema: {
                        subscriptionId: 'string',
                        success: 'boolean'
                    }
                },
                {
                    name: 'get_delivery_status',
                    description: 'Get delivery status of a notification',
                    version: '1.0.0',
                    inputSchema: {
                        notificationId: 'string'
                    },
                    outputSchema: {
                        report: 'IDeliveryReport'
                    }
                }
            ]
        );

        super(config);

        // Initialize channel handlers
        // @ts-ignore - TODO: Fix property access

        this.initializeChannelHandlers();

        // Initialize default templates
        // @ts-ignore - TODO: Fix property access

        this.initializeDefaultTemplates();
    }
    protected async onInitialize(): Promise<void> {
        this.log('info', 'Notification Manager Agent initializing...');

        // Start queue processor
        setInterval(() => this.processQueue(), this.config.processingInterval);

        // Start scheduled notification processor
        setInterval(() => this.processScheduledNotifications(), this.config.schedulingInterval);

        // Start metrics reporter
        setInterval(() => this.reportMetrics(), 300000); // Every 5 minutes

        // Start cleanup task
        setInterval(() => this.cleanupOldReports(), 3600000); // Every hour

        this.log('info', 'Notification Manager Agent initialized');
    }

    protected async onExecute(context: IExecutionContext, ...args: any[]): Promise<any> {
        return {
            templates: Array.from(this.templates.values()),
            subscriptions: this.subscriptions.size,
            queueSize: this.queue.immediate.length + this.queue.scheduled.length,
            channelStatus: Array.from(this.channelHandlers.entries()).map(([channel, handler]) => ({
                channel,
                status: handler.getStatus()
            })),
            stats: this.stats,
            config: this.config
        };
    }

    protected async onMessage(message: IAgentMessage): Promise<void> {
        switch (message.type) {
            case FeedbackMessageType.SEND_NOTIFICATION:
                await this.handleSendNotification(message as ISendNotificationMessage);
                break;

            case FeedbackMessageType.SUBSCRIBE_NOTIFICATION:
                await this.handleSubscribe(message);
                break;

            case FeedbackMessageType.UNSUBSCRIBE_NOTIFICATION:
                await this.handleUnsubscribe(message);
                break;

            case 'REGISTER_TEMPLATE':
                await this.handleRegisterTemplate(message);
                break;

            case 'GET_DELIVERY_STATUS':
                await this.handleGetDeliveryStatus(message);
                break;

            default:
                this.log('warn', `Unhandled message type: ${message.type}`);
        }
    }

    /**
     * Handle send notification request
     */
    private async handleSendNotification(message: ISendNotificationMessage): Promise<void> {
        const { notification, immediate } = message.payload.data;

        try {
            // Ensure notification has an ID
            if (!notification.id) {
                notification.id = uuidv4();
            }

            // Validate notification
            this.validateNotification(notification);

            // Check rate limiting
            if (this.config.enableRateLimiting && !this.checkRateLimit(notification.recipient)) {
                throw new Error('Rate limit exceeded');
            }

            // Add to queue
            if (immediate || !notification.scheduledFor) {
                this.queue.immediate.push(notification);
            } else {
                this.queue.scheduled.push({
                    notification,
                    scheduledFor: notification.scheduledFor
                });
            }

            // Send response
            await this.sendMessage(
                message.from,
                FeedbackMessageType.NOTIFICATION_SENT,
                {
                    notificationId: notification.id,
                    status: immediate ? 'processing' : 'scheduled'
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            this.log('error', 'Failed to queue notification', { error });

            await this.sendMessage(
                message.from,
                FeedbackMessageType.NOTIFICATION_FAILED,
                {
                    notificationId: notification.id,
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Validate notification
     */
    private validateNotification(notification: INotification): void {
        if (!notification.type || !notification.channel || !notification.recipient || !notification.message) {
            throw new Error('Invalid notification: missing required fields');
        }

        // Validate channel
        const handler = this.channelHandlers.get(notification.channel);
        if (!handler) {
            throw new Error(`Unsupported channel: ${notification.channel}`);
        }

        // Validate recipient for channel
        if (!handler.validate(notification.recipient)) {
            throw new Error(`Invalid recipient for channel ${notification.channel}: ${notification.recipient}`);
        }

        // Check expiration
        if (notification.expiresAt && new Date(notification.expiresAt) < new Date()) {
            throw new Error('Notification has already expired');
        }
    }

    /**
     * Check rate limit
     */
    private checkRateLimit(recipient: string): boolean {
        const now = new Date();
        const limit = this.rateLimits.get(recipient);

        if (!limit || limit.resetTime < now) {
            // Reset or create new limit
            this.rateLimits.set(recipient, {
                count: 1,
                resetTime: new Date(now.getTime() + this.config.rateLimitWindow)
            });
            return true;
        }

        if (limit.count >= this.config.maxNotificationsPerWindow) {
            return false;
        }

        limit.count++;
        return true;
    }

    /**
     * Process notification queue
     */
    private async processQueue(): Promise<void> {
        // Process immediate notifications
        while (this.queue.immediate.length > 0) {
            const notification = this.queue.immediate.shift()!;

            // Check if expired
            if (notification.expiresAt && new Date(notification.expiresAt) < new Date()) {
                this.log('info', `Notification ${notification.id} expired, skipping`);
                continue;
            }

            await this.sendNotification(notification);
        }
    }

    /**
     * Process scheduled notifications
     */
    private async processScheduledNotifications(): Promise<void> {
        const now = new Date();
        const toProcess: INotification[] = [];

        // Find notifications ready to send
        this.queue.scheduled = this.queue.scheduled.filter(item => {
            if (item.scheduledFor <= now) {
                toProcess.push(item.notification);
                return false;
            }
            return true;
        });

        // Add to immediate queue
        for (const notification of toProcess) {
            this.queue.immediate.push(notification);
        }
    }

    /**
     * Send notification
     */
    private async sendNotification(notification: INotification): Promise<void> {
        const startTime = Date.now();

        try {
            // Check if user is subscribed
            if (!this.isUserSubscribed(notification.recipient, notification.type, notification.channel)) {
                this.log('info', `User ${notification.recipient} not subscribed to ${notification.type} on ${notification.channel}`);
                return;
            }

            // Apply template if specified
            if (notification.metadata?.templateId) {
                const template = this.templates.get(notification.metadata.templateId);
                if (template) {
                    notification = this.applyTemplate(notification, template);
                }
            }

            // Get channel handler
            const handler = this.channelHandlers.get(notification.channel);
            if (!handler || handler.getStatus() !== 'active') {
                throw new Error(`Channel ${notification.channel} is not available`);
            }

            // Send notification
            const report = await handler.send(notification);

            // Store delivery report
            this.deliveryReports.set(notification.id, report);

            // Update statistics
            this.stats.totalSent++;
            this.stats.byChannel[notification.channel]++;
            this.stats.byType[notification.type]++;
            this.updateDeliveryTime(Date.now() - startTime);

            // Send delivery report
            await this.sendMessage(
                'broadcast',
                FeedbackMessageType.DELIVERY_STATUS,
                {
                    report
                },
                MessagePriority.LOW
            );

        } catch (error: any) {
            this.stats.totalFailed++;

            const report: IDeliveryReport = {
                notificationId: notification.id,
                channel: notification.channel,
                status: 'failed',
                timestamp: new Date(),
                error: error.message
            };

            this.deliveryReports.set(notification.id, report);

            this.log('error', `Failed to send notification ${notification.id}`, { error });
        }

        // Update delivery rate
        this.updateDeliveryRate();
    }

    /**
     * Check if user is subscribed
     */
    private isUserSubscribed(
        userId: string,
        type: NotificationType,
        channel: NotificationChannel
    ): boolean {
        // If no subscriptions exist, allow all notifications
        const userSubscriptions = this.subscriptions.get(userId);
        if (!userSubscriptions || userSubscriptions.length === 0) {
            return true;
        }

        // Check if user has active subscription for this type and channel
        return userSubscriptions.some(sub =>
            sub.active &&
            sub.channel === channel &&
            sub.types.includes(type)
        );
    }

    /**
     * Apply template to notification
     */
    private applyTemplate(notification: INotification, template: INotificationTemplate): INotification {
        const templated = { ...notification };

        // Apply subject if email
        if (notification.channel === NotificationChannel.EMAIL && template.subject) {
            templated.subject = this.replaceVariables(template.subject, notification.data || {});
        }

        // Apply message template
        templated.message = this.replaceVariables(template.template, notification.data || {});

        // Apply config
        if (template.config) {
            templated.metadata = {
                ...templated.metadata,
                ...template.config
            };
        }

        return templated;
    }

    /**
     * Replace template variables
     */
    private replaceVariables(template: string, data: Record<string, any>): string {
        return template.replace(/{{(\w+)}}/g, (match, variable) => {
            return data[variable] !== undefined ? String(data[variable]) : match;
        });
    }

    /**
     * Handle subscribe request
     */
    private async handleSubscribe(message: IAgentMessage): Promise<void> {
        const { subscription } = message.payload;

        try {
            // Ensure subscription has an ID
            if (!subscription.id) {
                subscription.id = uuidv4();
            }

            // Get user subscriptions
            const userSubscriptions = this.subscriptions.get(subscription.userId) || [];

            // Check if already subscribed
            const existing = userSubscriptions.find(sub =>
                sub.channel === subscription.channel &&
                JSON.stringify(sub.types) === JSON.stringify(subscription.types)
            );

            if (existing) {
                existing.active = true;
                existing.updatedAt = new Date();
            } else {
                userSubscriptions.push({
                    ...subscription,
                    createdAt: new Date(),
                    active: true
                });
            }

            this.subscriptions.set(subscription.userId, userSubscriptions);

            await this.sendMessage(
                message.from,
                'SUBSCRIPTION_CREATED',
                {
                    subscriptionId: subscription.id,
                    success: true
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            await this.sendMessage(
                message.from,
                'SUBSCRIPTION_CREATED',
                {
                    success: false,
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Handle unsubscribe request
     */
    private async handleUnsubscribe(message: IAgentMessage): Promise<void> {
        const { userId, subscriptionId, channel, types } = message.payload;

        try {
            const userSubscriptions = this.subscriptions.get(userId);

            if (!userSubscriptions) {
                throw new Error('No subscriptions found for user');
            }

            if (subscriptionId) {
                // Unsubscribe by ID
                const index = userSubscriptions.findIndex(sub => sub.id === subscriptionId);
                if (index !== -1) {
                    userSubscriptions[index].active = false;
                    userSubscriptions[index].updatedAt = new Date();
                }
            } else if (channel) {
                // Unsubscribe by channel and types
                userSubscriptions.forEach(sub => {
                    if (sub.channel === channel &&
                        (!types || types.every((t: NotificationType) => sub.types.includes(t)))) {
                        sub.active = false;
                        sub.updatedAt = new Date();
                    }
                });
            }

            await this.sendMessage(
                message.from,
                'SUBSCRIPTION_REMOVED',
                {
                    success: true
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            await this.sendMessage(
                message.from,
                'SUBSCRIPTION_REMOVED',
                {
                    success: false,
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Handle register template request
     */
    private async handleRegisterTemplate(message: IAgentMessage): Promise<void> {
        const { template } = message.payload;

        try {
            // Validate template
            if (!template.id || !template.name || !template.type || !template.template) {
                throw new Error('Invalid template: missing required fields');
            }

            // Register template
            this.templates.set(template.id, template);

            await this.sendMessage(
                message.from,
                'TEMPLATE_REGISTERED',
                {
                    success: true,
                    templateId: template.id
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            await this.sendMessage(
                message.from,
                'TEMPLATE_REGISTERED',
                {
                    success: false,
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Handle get delivery status request
     */
    private async handleGetDeliveryStatus(message: IAgentMessage): Promise<void> {
        const { notificationId } = message.payload;

        const report = this.deliveryReports.get(notificationId);

        if (report) {
            await this.sendMessage(
                message.from,
                'DELIVERY_STATUS_RESPONSE',
                {
                    report
                },
                MessagePriority.NORMAL
            );
        } else {
            await this.sendMessage(
                message.from,
                'DELIVERY_STATUS_RESPONSE',
                {
                    error: 'Delivery report not found'
                },
                MessagePriority.NORMAL
            );
        }
    }

    /**
     * Update delivery time statistics
     */
    private updateDeliveryTime(time: number): void {
        const total = this.stats.totalSent;
        this.stats.averageDeliveryTime =
            (this.stats.averageDeliveryTime * (total - 1) + time) / total;
    }

    /**
     * Update delivery rate
     */
    private updateDeliveryRate(): void {
        const total = this.stats.totalSent + this.stats.totalFailed;
        if (total > 0) {
            this.stats.deliveryRate = (this.stats.totalSent / total) * 100;
        }
    }

    /**
     * Clean up old delivery reports
     */
    private cleanupOldReports(): void {
        if (this.deliveryReports.size > this.maxReportsHistory) {
            const toDelete = this.deliveryReports.size - this.maxReportsHistory;
            const keys = Array.from(this.deliveryReports.keys());

            for (let i = 0; i < toDelete; i++) {
                this.deliveryReports.delete(keys[i]);
            }
        }
    }

    /**
     * Report metrics
     */
    private async reportMetrics(): Promise<void> {
        await this.sendMessage(
            'broadcast',
            FeedbackMessageType.FEEDBACK_METRICS,
            {
                notifications: {
                    sent: this.stats.totalSent,
                    failed: this.stats.totalFailed,
                    byChannel: { ...this.stats.byChannel },
                    byType: { ...this.stats.byType },
                    deliveryRate: this.stats.deliveryRate
                },
                queueSize: this.queue.immediate.length + this.queue.scheduled.length,
                subscriptions: this.subscriptions.size,
                templates: this.templates.size,
                timestamp: new Date()
            },
            MessagePriority.LOW
        );
    }

    protected async onShutdown(): Promise<void> {
        // Process remaining notifications
        await this.processQueue();

        this.log('info', 'Notification Manager Agent shut down', {
            stats: this.stats,
            pendingNotifications: this.queue.immediate.length + this.queue.scheduled.length
        });
    }

    protected async onHealthCheck(): Promise<any> {
        const activeChannels = Array.from(this.channelHandlers.entries())
            .filter(([_, handler]) => handler.getStatus() === 'active')
            .length;

        return {
            templates: this.templates.size,
            subscriptions: this.subscriptions.size,
            queueSize: this.queue.immediate.length + this.queue.scheduled.length,
            activeChannels,
            totalChannels: this.channelHandlers.size,
            stats: this.stats,
            deliveryRate: this.stats.deliveryRate.toFixed(2) + '%',
            averageDeliveryTime: this.stats.averageDeliveryTime.toFixed(0) + ' ms'
        };
    }

    /**
     * Get agent configuration
     */
    public getConfig(): AgentConfig {
        return this.context.config;
    }

    /**
     * Get agent status
     */
    public getStatus(): string {
        return this.context.config.status;
    }


    protected async onProcess(request: any): Promise<any> {
        // Process the request
        return { success: true, data: request };
    }

    protected async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        // Validate request structure
        if (!request || typeof request !== 'object') {
            return { isValid: false, error: 'Invalid request format' };
        }
        return { isValid: true };
    }

    protected calculateConfidence(result: any): number {
        // Calculate confidence score based on result
        return result && result.success ? 0.95 : 0.5;
    }
}