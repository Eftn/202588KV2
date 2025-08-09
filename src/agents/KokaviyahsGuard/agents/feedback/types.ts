/**
 * Feedback Layer Types
 * 
 * This layer handles:
 * - Response formatting for different consumers
 * - Notification management and delivery
 * - Analytics collection and aggregation
 * - User preference management
 */

import { IAgentMessage, MessagePriority } from '../../core/types';

/**
 * Response format types
 */
export enum ResponseFormat {
    JSON = 'json',
    XML = 'xml',
    HTML = 'html',
    TEXT = 'text',
    MARKDOWN = 'markdown',
    CSV = 'csv',
    BINARY = 'binary'
}

/**
 * Notification types
 */
export enum NotificationType {
    INFO = 'info',
    SUCCESS = 'success',
    WARNING = 'warning',
    ERROR = 'error',
    ALERT = 'alert',
    SYSTEM = 'system'
}

/**
 * Notification channels
 */
export enum NotificationChannel {
    EMAIL = 'email',
    SMS = 'sms',
    PUSH = 'push',
    WEBHOOK = 'webhook',
    IN_APP = 'in_app',
    CONSOLE = 'console'
}

/**
 * Analytics event types
 */
export enum AnalyticsEventType {
    PAGE_VIEW = 'page_view',
    USER_ACTION = 'user_action',
    API_CALL = 'api_call',
    ERROR = 'error',
    PERFORMANCE = 'performance',
    CUSTOM = 'custom'
}

/**
 * User preference categories
 */
export enum PreferenceCategory {
    DISPLAY = 'display',
    NOTIFICATIONS = 'notifications',
    PRIVACY = 'privacy',
    ACCESSIBILITY = 'accessibility',
    LANGUAGE = 'language',
    FEATURES = 'features'
}

/**
 * Response template
 */
export interface IResponseTemplate {
    id: string;
    name: string;
    format: ResponseFormat;
    template: string;
    variables?: string[];
    metadata?: Record<string, any>;
}

/**
 * Formatted response
 */
export interface IFormattedResponse {
    id: string;
    format: ResponseFormat;
    content: any;
    headers?: Record<string, string>;
    metadata?: {
        size: number;
        encoding?: string;
        compressed?: boolean;
        timestamp: Date;
    };
}

/**
 * Response transformation rule
 */
export interface ITransformationRule {
    id: string;
    name: string;
    sourceFormat: ResponseFormat;
    targetFormat: ResponseFormat;
    transformer: string; // Function name or path
    config?: any;
}

/**
 * Notification
 */
export interface INotification {
    id: string;
    type: NotificationType;
    channel: NotificationChannel;
    recipient: string;
    subject?: string;
    message: string;
    data?: any;
    priority: MessagePriority;
    scheduledFor?: Date;
    expiresAt?: Date;
    metadata?: Record<string, any>;
}

/**
 * Notification template
 */
export interface INotificationTemplate {
    id: string;
    name: string;
    type: NotificationType;
    channels: NotificationChannel[];
    subject?: string;
    template: string;
    variables?: string[];
    config?: {
        rateLimit?: number;
        grouping?: boolean;
        ttl?: number;
    };
}

/**
 * Notification subscription
 */
export interface INotificationSubscription {
    id: string;
    userId: string;
    channel: NotificationChannel;
    types: NotificationType[];
    filters?: Record<string, any>;
    active: boolean;
    createdAt: Date;
    updatedAt?: Date;
}

/**
 * Analytics event
 */
export interface IAnalyticsEvent {
    id: string;
    type: AnalyticsEventType;
    category?: string;
    action?: string;
    label?: string;
    value?: number;
    userId?: string;
    sessionId?: string;
    timestamp: Date;
    properties?: Record<string, any>;
    context?: {
        page?: string;
        referrer?: string;
        userAgent?: string;
        ip?: string;
    };
}

/**
 * Analytics metric
 */
export interface IAnalyticsMetric {
    name: string;
    value: number;
    unit?: string;
    tags?: Record<string, string>;
    timestamp: Date;
}

/**
 * Analytics aggregation
 */
export interface IAnalyticsAggregation {
    metric: string;
    period: 'minute' | 'hour' | 'day' | 'week' | 'month';
    aggregationType: 'sum' | 'avg' | 'min' | 'max' | 'count';
    value: number;
    startTime: Date;
    endTime: Date;
}

/**
 * User preference
 */
export interface IUserPreference {
    id: string;
    userId: string;
    category: PreferenceCategory;
    key: string;
    value: any;
    metadata?: {
        updatedAt: Date;
        updatedBy?: string;
        version?: number;
    };
}

/**
 * Preference schema
 */
export interface IPreferenceSchema {
    category: PreferenceCategory;
    key: string;
    type: 'string' | 'number' | 'boolean' | 'array' | 'object';
    defaultValue: any;
    validation?: {
        required?: boolean;
        min?: number;
        max?: number;
        pattern?: string;
        enum?: any[];
    };
    metadata?: {
        label?: string;
        description?: string;
        group?: string;
    };
}

/**
 * Feedback Layer Message Types
 */
export enum FeedbackMessageType {
    // Response Formatting
    FORMAT_RESPONSE = 'FORMAT_RESPONSE',
    RESPONSE_FORMATTED = 'RESPONSE_FORMATTED',
    TRANSFORM_RESPONSE = 'TRANSFORM_RESPONSE',

    // Notifications
    SEND_NOTIFICATION = 'SEND_NOTIFICATION',
    NOTIFICATION_SENT = 'NOTIFICATION_SENT',
    NOTIFICATION_FAILED = 'NOTIFICATION_FAILED',
    SUBSCRIBE_NOTIFICATION = 'SUBSCRIBE_NOTIFICATION',
    UNSUBSCRIBE_NOTIFICATION = 'UNSUBSCRIBE_NOTIFICATION',

    // Analytics
    TRACK_EVENT = 'TRACK_EVENT',
    RECORD_METRIC = 'RECORD_METRIC',
    GET_ANALYTICS = 'GET_ANALYTICS',
    ANALYTICS_REPORT = 'ANALYTICS_REPORT',

    // User Preferences
    SET_PREFERENCE = 'SET_PREFERENCE',
    GET_PREFERENCE = 'GET_PREFERENCE',
    DELETE_PREFERENCE = 'DELETE_PREFERENCE',
    GET_ALL_PREFERENCES = 'GET_ALL_PREFERENCES',

    // Monitoring
    FEEDBACK_METRICS = 'FEEDBACK_METRICS',
    DELIVERY_STATUS = 'DELIVERY_STATUS'
}

/**
 * Format response message
 */
export interface IFormatResponseMessage extends IAgentMessage {
    type: FeedbackMessageType.FORMAT_RESPONSE;
    data: {
        content: any;
        format: ResponseFormat;
        template?: string;
        options?: {
            pretty?: boolean;
            compress?: boolean;
            encoding?: string;
        };
    };
}

/**
 * Send notification message
 */
export interface ISendNotificationMessage extends IAgentMessage {
    type: FeedbackMessageType.SEND_NOTIFICATION;
    data: {
        notification: INotification;
        immediate?: boolean;
    };
}

/**
 * Track event message
 */
export interface ITrackEventMessage extends IAgentMessage {
    type: FeedbackMessageType.TRACK_EVENT;
    data: {
        event: IAnalyticsEvent;
    };
}

/**
 * Set preference message
 */
export interface ISetPreferenceMessage extends IAgentMessage {
    type: FeedbackMessageType.SET_PREFERENCE;
    data: {
        userId: string;
        category: PreferenceCategory;
        key: string;
        value: any;
    };
}

/**
 * Feedback metrics
 */
export interface IFeedbackMetrics {
    timestamp: Date;
    responses: {
        total: number;
        byFormat: Record<ResponseFormat, number>;
        averageSize: number;
        compressionRatio: number;
    };
    notifications: {
        sent: number;
        failed: number;
        byChannel: Record<NotificationChannel, number>;
        byType: Record<NotificationType, number>;
        deliveryRate: number;
    };
    analytics: {
        eventsTracked: number;
        metricsRecorded: number;
        byEventType: Record<AnalyticsEventType, number>;
    };
    preferences: {
        totalUsers: number;
        totalPreferences: number;
        byCategory: Record<PreferenceCategory, number>;
    };
}

/**
 * Delivery report
 */
export interface IDeliveryReport {
    notificationId: string;
    channel: NotificationChannel;
    status: 'pending' | 'sent' | 'delivered' | 'failed' | 'bounced';
    timestamp: Date;
    error?: string;
    metadata?: Record<string, any>;
}