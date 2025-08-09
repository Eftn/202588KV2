/**
 * Webhook API Service
 * Provides integration between WebhookService and KokaviyahsGuardDataService
 */

import { kokaviyahsGuardDataService } from './KokaviyahsGuardDataService';
import { getWebhookService, WebhookConfig, WebhookEventType } from './webhookService';

class WebhookApiService {
    private initialized = false;
    private syncInterval: number | null = null;

    constructor() {
        this.initialize();
    }

    /**
     * Initialize the service and sync with dynamic data
     */
    private async initialize() {
        if (this.initialized) return;

        // Load initial webhook data from KokaviyahsGuardDataService
        await this.syncWebhooks();

        // Subscribe to webhook data updates
        kokaviyahsGuardDataService.subscribeToWebhookData((webhooks) => {
            this.updateWebhooks(webhooks);
        });

        // Start periodic sync (every 30 seconds)
        this.syncInterval = window.setInterval(() => {
            this.syncWebhooks();
        }, 30000) as unknown as number;

        this.initialized = true;
    }

    /**
     * Sync webhooks from KokaviyahsGuardDataService
     */
    private async syncWebhooks() {
        const dynamicWebhooks = kokaviyahsGuardDataService.getWebhookData();
        const webhookService = getWebhookService();
        const existingWebhooks = webhookService.getAllWebhooks();

        // Clear existing webhooks if they're different
        if (existingWebhooks.length === 0 || this.hasWebhooksChanged(existingWebhooks, dynamicWebhooks)) {
            // Clear all existing webhooks
            existingWebhooks.forEach(webhook => {
                webhookService.deleteWebhook(webhook.id);
            });

            // Add dynamic webhooks
            dynamicWebhooks.forEach(webhookData => {
                const config: Omit<WebhookConfig, 'id' | 'createdAt' | 'updatedAt'> = {
                    name: webhookData.name,
                    url: webhookData.url,
                    events: webhookData.events.map((event: string) => event as WebhookEventType),
                    active: webhookData.active,
                    secret: webhookData.secret,
                    headers: webhookData.headers,
                    retryPolicy: webhookData.retryPolicy,
                    stats: webhookData.stats,
                    lastTriggered: webhookData.lastTriggered
                };
                webhookService.createWebhook(config);
            });
        }
    }

    /**
     * Update webhooks with new data
     */
    private updateWebhooks(dynamicWebhooks: any[]) {
        const webhookService = getWebhookService();
        
        // Update stats for existing webhooks
        dynamicWebhooks.forEach(dynamicWebhook => {
            const existingWebhook = webhookService.getAllWebhooks()
                .find(w => w.name === dynamicWebhook.name);
            
            if (existingWebhook && dynamicWebhook.stats) {
                webhookService.updateWebhook(existingWebhook.id, {
                    stats: dynamicWebhook.stats,
                    lastTriggered: dynamicWebhook.lastTriggered
                });
            }
        });
    }

    /**
     * Check if webhooks have changed
     */
    private hasWebhooksChanged(existing: WebhookConfig[], dynamic: any[]): boolean {
        if (existing.length !== dynamic.length) return true;
        
        // Check if all dynamic webhooks exist
        return !dynamic.every(dw => 
            existing.some(ew => ew.name === dw.name && ew.url === dw.url)
        );
    }

    /**
     * Simulate webhook activity
     */
    async simulateWebhookActivity() {
        const webhookService = getWebhookService();
        const webhooks = webhookService.getAllWebhooks();
        
        // Randomly trigger some webhooks
        for (const webhook of webhooks) {
            if (webhook.active && Math.random() > 0.7) {
                const eventTypes = webhook.events;
                if (eventTypes.length > 0) {
                    const randomEvent = eventTypes[Math.floor(Math.random() * eventTypes.length)];
                    
                    // Generate sample data based on event type
                    const sampleData = this.generateSampleData(randomEvent);
                    
                    await webhookService.triggerWebhook(randomEvent, sampleData, {
                        source: 'webhook_simulation',
                        timestamp: new Date().toISOString()
                    });
                }
            }
        }
    }

    /**
     * Generate sample data for webhook events
     */
    private generateSampleData(eventType: WebhookEventType): any {
        const baseData = {
            id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            timestamp: new Date().toISOString()
        };

        switch (eventType) {
            case WebhookEventType.CLAIM_CREATED:
            case WebhookEventType.CLAIM_UPDATED:
            case WebhookEventType.CLAIM_APPROVED:
            case WebhookEventType.CLAIM_DENIED:
                return {
                    ...baseData,
                    claimId: `CLM-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
                    patientId: `PAT-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
                    amount: Math.floor(Math.random() * 10000) + 500,
                    status: eventType.split('.')[1],
                    payer: ['BCBS-TX', 'Aetna', 'UnitedHealth', 'Cigna'][Math.floor(Math.random() * 4)]
                };

            case WebhookEventType.APPEAL_CREATED:
            case WebhookEventType.APPEAL_SUBMITTED:
            case WebhookEventType.APPEAL_APPROVED:
            case WebhookEventType.APPEAL_DENIED:
                return {
                    ...baseData,
                    appealId: `APL-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
                    claimId: `CLM-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
                    reason: 'Medical necessity review',
                    status: eventType.split('.')[1]
                };

            case WebhookEventType.AGENT_ASSIGNED:
            case WebhookEventType.AGENT_COMPLETED:
                return {
                    ...baseData,
                    agentId: `AGT-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
                    agentName: ['ClaimIQ Score Generator', 'Denial Pattern Analyzer', 'Appeal Success Predictor'][Math.floor(Math.random() * 3)],
                    taskId: `TSK-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
                    status: eventType.split('.')[1]
                };

            case WebhookEventType.AI_PREDICTION_GENERATED:
                return {
                    ...baseData,
                    predictionType: 'denial_risk',
                    confidence: (0.7 + Math.random() * 0.3).toFixed(2),
                    factors: ['Missing authorization', 'Invalid CPT code', 'Timely filing']
                };

            default:
                return {
                    ...baseData,
                    eventType,
                    message: `Event ${eventType} triggered`
                };
        }
    }

    /**
     * Clean up resources
     */
    destroy() {
        if (this.syncInterval) {
            window.clearInterval(this.syncInterval);
            this.syncInterval = null;
        }
    }
}

// Export singleton instance
export const webhookApiService = new WebhookApiService();

// Auto-initialize when imported
setTimeout(() => {
    webhookApiService.simulateWebhookActivity();
    // Continue simulating activity every 10 seconds
    window.setInterval(() => {
        webhookApiService.simulateWebhookActivity();
    }, 10000);
}, 2000);