import { EventEmitter } from '../utils/EventEmitter';

// Webhook Types
export interface WebhookConfig {
  id: string;
  name: string;
  url: string;
  events: WebhookEventType[];
  headers?: Record<string, string>;
  secret?: string;
  active: boolean;
  retryPolicy?: RetryPolicy;
  filters?: WebhookFilter[];
  createdAt: string;
  updatedAt: string;
  lastTriggered?: string;
  stats?: WebhookStats;
}

export interface RetryPolicy {
  maxAttempts: number;
  initialDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
}

export interface WebhookFilter {
  field: string;
  operator: 'equals' | 'contains' | 'startsWith' | 'endsWith' | 'gt' | 'lt' | 'gte' | 'lte';
  value: any;
}

export interface WebhookStats {
  totalCalls: number;
  successfulCalls: number;
  failedCalls: number;
  averageResponseTime: number;
  lastStatus?: number;
  lastError?: string;
}

export enum WebhookEventType {
  // Claim Events
  CLAIM_CREATED = 'claim.created',
  CLAIM_UPDATED = 'claim.updated',
  CLAIM_APPROVED = 'claim.approved',
  CLAIM_DENIED = 'claim.denied',
  CLAIM_APPEALED = 'claim.appealed',
  
  // Appeal Events
  APPEAL_CREATED = 'appeal.created',
  APPEAL_SUBMITTED = 'appeal.submitted',
  APPEAL_APPROVED = 'appeal.approved',
  APPEAL_DENIED = 'appeal.denied',
  
  // Agent Events
  AGENT_ASSIGNED = 'agent.assigned',
  AGENT_COMPLETED = 'agent.completed',
  AGENT_PERFORMANCE_ALERT = 'agent.performance_alert',
  
  // System Events
  SYSTEM_ALERT = 'system.alert',
  SYSTEM_ERROR = 'system.error',
  BATCH_COMPLETED = 'batch.completed',
  
  // AI Events
  AI_PREDICTION_GENERATED = 'ai.prediction_generated',
  AI_ANOMALY_DETECTED = 'ai.anomaly_detected',
  AI_INSIGHT_CREATED = 'ai.insight_created',
  
  // Report Events
  REPORT_GENERATED = 'report.generated',
  REPORT_SCHEDULED = 'report.scheduled',
  
  // Rule Events
  RULE_TRIGGERED = 'rule.triggered',
  RULE_CREATED = 'rule.created',
  RULE_UPDATED = 'rule.updated'
}

export interface WebhookPayload {
  id: string;
  timestamp: string;
  event: WebhookEventType;
  data: any;
  metadata?: {
    userId?: string;
    organizationId?: string;
    correlationId?: string;
    source?: string;
  };
}

export interface WebhookDelivery {
  id: string;
  webhookId: string;
  payload: WebhookPayload;
  status: 'pending' | 'success' | 'failed' | 'retrying';
  attempts: number;
  responseStatus?: number;
  responseBody?: string;
  error?: string;
  createdAt: string;
  completedAt?: string;
  nextRetryAt?: string;
}

// Webhook Service
export class WebhookService extends EventEmitter {
  private webhooks: Map<string, WebhookConfig> = new Map();
  private deliveryQueue: WebhookDelivery[] = [];
  private processing = false;
  private processInterval: number | null = null;
  
  constructor() {
    super();
    this.loadWebhooks();
    this.startProcessing();
  }
  
  // Create webhook
  createWebhook(config: Omit<WebhookConfig, 'id' | 'createdAt' | 'updatedAt'>): WebhookConfig {
    const webhook: WebhookConfig = {
      ...config,
      id: this.generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      stats: {
        totalCalls: 0,
        successfulCalls: 0,
        failedCalls: 0,
        averageResponseTime: 0
      }
    };
    
    this.webhooks.set(webhook.id, webhook);
    this.saveWebhooks();
    this.emit('webhook.created', webhook);
    
    return webhook;
  }
  
  // Update webhook
  updateWebhook(id: string, updates: Partial<WebhookConfig>): WebhookConfig | null {
    const webhook = this.webhooks.get(id);
    if (!webhook) return null;
    
    const updatedWebhook = {
      ...webhook,
      ...updates,
      id: webhook.id,
      createdAt: webhook.createdAt,
      updatedAt: new Date().toISOString()
    };
    
    this.webhooks.set(id, updatedWebhook);
    this.saveWebhooks();
    this.emit('webhook.updated', updatedWebhook);
    
    return updatedWebhook;
  }
  
  // Delete webhook
  deleteWebhook(id: string): boolean {
    const webhook = this.webhooks.get(id);
    if (!webhook) return false;
    
    this.webhooks.delete(id);
    this.saveWebhooks();
    this.emit('webhook.deleted', webhook);
    
    return true;
  }
  
  // Get webhook
  getWebhook(id: string): WebhookConfig | null {
    return this.webhooks.get(id) || null;
  }
  
  // Get all webhooks
  getAllWebhooks(): WebhookConfig[] {
    return Array.from(this.webhooks.values());
  }
  
  // Get webhooks by event
  getWebhooksByEvent(event: WebhookEventType): WebhookConfig[] {
    return Array.from(this.webhooks.values()).filter(
      webhook => webhook.active && webhook.events.includes(event)
    );
  }
  
  // Trigger webhook
  async triggerWebhook(event: WebhookEventType, data: any, metadata?: any): Promise<void> {
    const webhooks = this.getWebhooksByEvent(event);
    
    for (const webhook of webhooks) {
      if (this.shouldTrigger(webhook, data)) {
        const payload: WebhookPayload = {
          id: this.generateId(),
          timestamp: new Date().toISOString(),
          event,
          data,
          metadata
        };
        
        const delivery: WebhookDelivery = {
          id: this.generateId(),
          webhookId: webhook.id,
          payload,
          status: 'pending',
          attempts: 0,
          createdAt: new Date().toISOString()
        };
        
        this.deliveryQueue.push(delivery);
        this.emit('webhook.triggered', { webhook, payload });
      }
    }
  }
  
  // Test webhook
  async testWebhook(id: string): Promise<{ success: boolean; error?: string; responseTime?: number }> {
    const webhook = this.webhooks.get(id);
    if (!webhook) {
      return { success: false, error: 'Webhook not found' };
    }
    
    const testPayload: WebhookPayload = {
      id: this.generateId(),
      timestamp: new Date().toISOString(),
      event: WebhookEventType.SYSTEM_ALERT,
      data: {
        test: true,
        message: 'This is a test webhook delivery'
      },
      metadata: {
        source: 'webhook_test'
      }
    };
    
    const startTime = Date.now();
    
    try {
      const response = await this.sendWebhook(webhook, testPayload);
      const responseTime = Date.now() - startTime;
      
      if (response.ok) {
        return { success: true, responseTime };
      } else {
        return { 
          success: false, 
          error: `HTTP ${response.status}: ${response.statusText}`,
          responseTime 
        };
      }
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error',
        responseTime: Date.now() - startTime
      };
    }
  }
  
  // Get delivery history
  getDeliveryHistory(webhookId?: string, limit = 100): WebhookDelivery[] {
    const history = this.loadDeliveryHistory();
    const filtered = webhookId 
      ? history.filter(d => d.webhookId === webhookId)
      : history;
    
    return filtered.slice(-limit);
  }
  
  // Private methods
  private shouldTrigger(webhook: WebhookConfig, data: any): boolean {
    if (!webhook.filters || webhook.filters.length === 0) {
      return true;
    }
    
    return webhook.filters.every(filter => {
      const value = this.getNestedValue(data, filter.field);
      
      switch (filter.operator) {
        case 'equals':
          return value === filter.value;
        case 'contains':
          return String(value).includes(String(filter.value));
        case 'startsWith':
          return String(value).startsWith(String(filter.value));
        case 'endsWith':
          return String(value).endsWith(String(filter.value));
        case 'gt':
          return Number(value) > Number(filter.value);
        case 'lt':
          return Number(value) < Number(filter.value);
        case 'gte':
          return Number(value) >= Number(filter.value);
        case 'lte':
          return Number(value) <= Number(filter.value);
        default:
          return false;
      }
    });
  }
  
  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }
  
  private async sendWebhook(webhook: WebhookConfig, payload: WebhookPayload): Promise<Response> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'X-Webhook-Id': webhook.id,
      'X-Webhook-Event': payload.event,
      'X-Webhook-Timestamp': payload.timestamp,
      ...webhook.headers
    };
    
    // Add signature if secret is configured
    if (webhook.secret) {
      const signature = await this.generateSignature(webhook.secret, payload);
      headers['X-Webhook-Signature'] = signature;
    }
    
    return fetch(webhook.url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });
  }
  
  private async generateSignature(secret: string, payload: WebhookPayload): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(JSON.stringify(payload));
    const key = encoder.encode(secret);
    
    // Simple HMAC-SHA256 simulation (in production, use proper crypto)
    const signature = btoa(String.fromCharCode(...new Uint8Array(data)));
    return `sha256=${signature}`;
  }
  
  private async processDeliveryQueue(): Promise<void> {
    if (this.processing || this.deliveryQueue.length === 0) {
      return;
    }
    
    this.processing = true;
    
    const delivery = this.deliveryQueue.shift();
    if (!delivery) {
      this.processing = false;
      return;
    }
    
    const webhook = this.webhooks.get(delivery.webhookId);
    if (!webhook || !webhook.active) {
      this.processing = false;
      return;
    }
    
    delivery.attempts++;
    
    try {
      const startTime = Date.now();
      const response = await this.sendWebhook(webhook, delivery.payload);
      const responseTime = Date.now() - startTime;
      
      if (response.ok) {
        delivery.status = 'success';
        delivery.responseStatus = response.status;
        delivery.responseBody = await response.text();
        delivery.completedAt = new Date().toISOString();
        
        // Update webhook stats
        this.updateWebhookStats(webhook.id, true, responseTime);
        
        this.emit('webhook.delivered', { webhook, delivery });
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      delivery.status = 'failed';
      delivery.error = error instanceof Error ? error.message : 'Unknown error';
      
      // Check if should retry
      const retryPolicy = webhook.retryPolicy || {
        maxAttempts: 3,
        initialDelay: 1000,
        maxDelay: 60000,
        backoffMultiplier: 2
      };
      
      if (delivery.attempts < retryPolicy.maxAttempts) {
        delivery.status = 'retrying';
        const delay = Math.min(
          retryPolicy.initialDelay * Math.pow(retryPolicy.backoffMultiplier, delivery.attempts - 1),
          retryPolicy.maxDelay
        );
        delivery.nextRetryAt = new Date(Date.now() + delay).toISOString();
        
        // Re-queue for retry
        setTimeout(() => {
          this.deliveryQueue.push(delivery);
        }, delay);
      } else {
        delivery.completedAt = new Date().toISOString();
        this.updateWebhookStats(webhook.id, false);
        this.emit('webhook.failed', { webhook, delivery });
      }
    }
    
    // Save delivery to history
    this.saveDelivery(delivery);
    
    this.processing = false;
    
    // Process next in queue
    if (this.deliveryQueue.length > 0) {
      setTimeout(() => this.processDeliveryQueue(), 100);
    }
  }
  
  private updateWebhookStats(webhookId: string, success: boolean, responseTime?: number): void {
    const webhook = this.webhooks.get(webhookId);
    if (!webhook || !webhook.stats) return;
    
    webhook.stats.totalCalls++;
    if (success) {
      webhook.stats.successfulCalls++;
    } else {
      webhook.stats.failedCalls++;
    }
    
    if (responseTime) {
      const prevAvg = webhook.stats.averageResponseTime;
      const prevCount = webhook.stats.totalCalls - 1;
      webhook.stats.averageResponseTime = (prevAvg * prevCount + responseTime) / webhook.stats.totalCalls;
    }
    
    webhook.lastTriggered = new Date().toISOString();
    this.saveWebhooks();
  }
  
  private startProcessing(): void {
    this.processInterval = window.setInterval(() => {
      this.processDeliveryQueue();
    }, 1000) as unknown as number;
  }
  
  private stopProcessing(): void {
    if (this.processInterval) {
      window.clearInterval(this.processInterval);
      this.processInterval = null;
    }
  }
  
  private generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  private loadWebhooks(): void {
    try {
      const stored = localStorage.getItem('claimiq_webhooks');
      if (stored) {
        const webhooks = JSON.parse(stored) as WebhookConfig[];
        webhooks.forEach(webhook => {
          this.webhooks.set(webhook.id, webhook);
        });
      }
    } catch (error) {
      console.error('Failed to load webhooks:', error);
    }
  }
  
  private saveWebhooks(): void {
    try {
      const webhooks = Array.from(this.webhooks.values());
      localStorage.setItem('claimiq_webhooks', JSON.stringify(webhooks));
    } catch (error) {
      console.error('Failed to save webhooks:', error);
    }
  }
  
  private loadDeliveryHistory(): WebhookDelivery[] {
    try {
      const stored = localStorage.getItem('claimiq_webhook_deliveries');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to load delivery history:', error);
      return [];
    }
  }
  
  private saveDelivery(delivery: WebhookDelivery): void {
    try {
      const history = this.loadDeliveryHistory();
      history.push(delivery);
      
      // Keep only last 1000 deliveries
      const trimmed = history.slice(-1000);
      localStorage.setItem('claimiq_webhook_deliveries', JSON.stringify(trimmed));
    } catch (error) {
      console.error('Failed to save delivery:', error);
    }
  }
  
  // Cleanup
  destroy(): void {
    this.stopProcessing();
    this.removeAllListeners();
  }
}

// Singleton instance
let webhookServiceInstance: WebhookService | null = null;

export const getWebhookService = (): WebhookService => {
  if (!webhookServiceInstance) {
    webhookServiceInstance = new WebhookService();
  }
  return webhookServiceInstance;
};

// React Hook
export const useWebhooks = () => {
  const [webhooks, setWebhooks] = React.useState<WebhookConfig[]>([]);
  const service = getWebhookService();
  
  React.useEffect(() => {
    const loadWebhooks = () => {
      setWebhooks(service.getAllWebhooks());
    };
    
    loadWebhooks();
    
    const handleUpdate = () => loadWebhooks();
    service.on('webhook.created', handleUpdate);
    service.on('webhook.updated', handleUpdate);
    service.on('webhook.deleted', handleUpdate);
    
    return () => {
      service.off('webhook.created', handleUpdate);
      service.off('webhook.updated', handleUpdate);
      service.off('webhook.deleted', handleUpdate);
    };
  }, [service]);
  
  return {
    webhooks,
    createWebhook: service.createWebhook.bind(service),
    updateWebhook: service.updateWebhook.bind(service),
    deleteWebhook: service.deleteWebhook.bind(service),
    testWebhook: service.testWebhook.bind(service),
    triggerWebhook: service.triggerWebhook.bind(service),
    getDeliveryHistory: service.getDeliveryHistory.bind(service)
  };
};

// Import React
import * as React from 'react';