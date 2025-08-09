/**
 * Modal Action Registry
 * Central registry for all modal configurations and their action endpoints
 */

import { useAPIPreloader } from '../hooks/useAPIPreloader';

// Types
export interface CardAction {
    label: string;
    endpoint: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    requiresConfirmation?: boolean;
    confirmationMessage?: string;
    auditLog?: boolean;
    successCallback?: (response: any) => void;
    errorCallback?: (error: any) => void;
    icon?: React.ReactNode;
    variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
    disabled?: boolean;
    visible?: boolean | ((data: any) => boolean);
    preExecuteValidation?: (data: any) => boolean | string;
    postExecuteAction?: (response: any, data: any) => void;
    loadingMessage?: string;
    successMessage?: string;
    errorMessage?: string;
}

export interface ModalConfiguration {
    id: string;
    title?: string;
    actions: CardAction[];
    defaultData?: any;
    onActionComplete?: (action: CardAction, result: any) => void;
    onActionError?: (action: CardAction, error: any) => void;
    enableAuditTrail?: boolean;
    enableOptimisticUpdates?: boolean;
}

export interface ActionExecutionContext {
    modalId: string;
    action: CardAction;
    data: any;
    user?: any;
    timestamp: string;
}

export interface ActionExecutionResult {
    success: boolean;
    data?: any;
    error?: any;
    duration: number;
    cached?: boolean;
}

// Registry class
class ModalActionRegistry {
    private registry: Map<string, ModalConfiguration> = new Map();
    private executionHistory: ActionExecutionContext[] = [];
    private actionInterceptors: Array<(context: ActionExecutionContext) => Promise<void>> = [];

    constructor() {
        console.log('[DIAGNOSTIC] ModalActionRegistry: Constructor called');
        this.initializeDefaultModals();
    }

    /**
     * Initialize default modal configurations
     */
    private initializeDefaultModals(): void {
        console.log('[DIAGNOSTIC] ModalActionRegistry: Initializing default modals');

        // Denial Detail Modal
        this.register('denial-detail', {
            title: 'Denial Analysis',
            actions: [
                {
                    label: 'View Claims List',
                    endpoint: '/api/claims?filter=denial&code={code}',
                    method: 'GET',
                    icon: '📋',
                    variant: 'secondary',
                    loadingMessage: 'Loading denial claims...',
                    successMessage: 'Claims loaded successfully'
                },
                {
                    label: 'Compare Trends',
                    endpoint: '/api/analytics/denial-trends',
                    method: 'GET',
                    icon: '📊',
                    variant: 'secondary',
                    loadingMessage: 'Analyzing trends...',
                    successMessage: 'Trend analysis complete'
                },
                {
                    label: 'Export Data',
                    endpoint: '/api/export/denial-analysis',
                    method: 'POST',
                    icon: '📥',
                    variant: 'primary',
                    requiresConfirmation: true,
                    confirmationMessage: 'Export denial analysis data?',
                    auditLog: true,
                    loadingMessage: 'Exporting data...',
                    successMessage: 'Export completed successfully'
                },
                {
                    label: 'Launch AI Agent',
                    endpoint: '/api/agents/execute/denial-analyzer',
                    method: 'POST',
                    icon: '🤖',
                    variant: 'success',
                    requiresConfirmation: true,
                    confirmationMessage: 'Launch AI agent to analyze denials?',
                    auditLog: true,
                    loadingMessage: 'AI agent analyzing denials...',
                    successMessage: 'AI analysis complete'
                }
            ],
            enableAuditTrail: true
        });

        // Claim Detail Modal
        this.register('claim-detail', {
            title: 'Claim Details',
            actions: [
                {
                    label: 'Approve',
                    endpoint: '/api/claims/{id}/approve',
                    method: 'PUT',
                    icon: '✅',
                    variant: 'success',
                    requiresConfirmation: true,
                    confirmationMessage: 'Are you sure you want to approve this claim?',
                    auditLog: true,
                    preExecuteValidation: (data) => {
                        if (!data.id) return 'Claim ID is required';
                        if (data.status === 'approved') return 'Claim is already approved';
                        return true;
                    },
                    loadingMessage: 'Approving claim...',
                    successMessage: 'Claim approved successfully'
                },
                {
                    label: 'Deny',
                    endpoint: '/api/claims/{id}/deny',
                    method: 'PUT',
                    icon: '❌',
                    variant: 'danger',
                    requiresConfirmation: true,
                    confirmationMessage: 'Are you sure you want to deny this claim?',
                    auditLog: true,
                    preExecuteValidation: (data) => {
                        if (!data.id) return 'Claim ID is required';
                        if (data.status === 'denied') return 'Claim is already denied';
                        return true;
                    },
                    loadingMessage: 'Denying claim...',
                    successMessage: 'Claim denied'
                },
                {
                    label: 'Request Info',
                    endpoint: '/api/claims/{id}/request-info',
                    method: 'POST',
                    icon: '📝',
                    variant: 'warning',
                    auditLog: true,
                    loadingMessage: 'Requesting additional information...',
                    successMessage: 'Information request sent'
                },
                {
                    label: 'Escalate',
                    endpoint: '/api/claims/{id}/escalate',
                    method: 'POST',
                    icon: '⬆️',
                    variant: 'warning',
                    requiresConfirmation: true,
                    confirmationMessage: 'Escalate this claim to supervisor?',
                    auditLog: true,
                    loadingMessage: 'Escalating claim...',
                    successMessage: 'Claim escalated to supervisor'
                },
                {
                    label: 'Assign Specialist',
                    endpoint: '/api/claims/{id}/assign',
                    method: 'PUT',
                    icon: '👤',
                    variant: 'secondary',
                    auditLog: true,
                    loadingMessage: 'Assigning specialist...',
                    successMessage: 'Specialist assigned'
                },
                {
                    label: 'View Audit',
                    endpoint: '/api/claims/{id}/audit-trail',
                    method: 'GET',
                    icon: '🔍',
                    variant: 'secondary',
                    loadingMessage: 'Loading audit trail...',
                    successMessage: 'Audit trail loaded'
                },
                {
                    label: 'Generate Appeal',
                    endpoint: '/api/appeals/generate?claim={id}',
                    method: 'POST',
                    icon: '📄',
                    variant: 'primary',
                    auditLog: true,
                    loadingMessage: 'Generating appeal letter...',
                    successMessage: 'Appeal letter generated'
                }
            ],
            enableAuditTrail: true,
            enableOptimisticUpdates: true
        });

        // Appeal Draft Modal
        this.register('appeal-draft', {
            title: 'Appeal Draft',
            actions: [
                {
                    label: 'Save',
                    endpoint: '/api/appeals/save',
                    method: 'POST',
                    icon: '💾',
                    variant: 'secondary',
                    auditLog: true,
                    loadingMessage: 'Saving appeal draft...',
                    successMessage: 'Appeal draft saved'
                },
                {
                    label: 'Submit',
                    endpoint: '/api/appeals/submit',
                    method: 'POST',
                    icon: '📤',
                    variant: 'primary',
                    requiresConfirmation: true,
                    confirmationMessage: 'Submit this appeal? This action cannot be undone.',
                    auditLog: true,
                    preExecuteValidation: (data) => {
                        if (!data.content || data.content.trim().length < 100) {
                            return 'Appeal content must be at least 100 characters';
                        }
                        return true;
                    },
                    loadingMessage: 'Submitting appeal...',
                    successMessage: 'Appeal submitted successfully'
                },
                {
                    label: 'Attach Rules',
                    endpoint: '/api/appeals/{id}/attach-rules',
                    method: 'POST',
                    icon: '📎',
                    variant: 'secondary',
                    auditLog: true,
                    loadingMessage: 'Attaching rules...',
                    successMessage: 'Rules attached'
                },
                {
                    label: 'Enhance with AI',
                    endpoint: '/api/agents/execute/appeal-enhancer',
                    method: 'POST',
                    icon: '✨',
                    variant: 'success',
                    auditLog: true,
                    loadingMessage: 'AI enhancing appeal...',
                    successMessage: 'Appeal enhanced with AI suggestions'
                },
                {
                    label: 'Export PDF',
                    endpoint: '/api/appeals/{id}/export/pdf',
                    method: 'GET',
                    icon: '📑',
                    variant: 'secondary',
                    loadingMessage: 'Generating PDF...',
                    successMessage: 'PDF exported successfully'
                },
                {
                    label: 'Send Review',
                    endpoint: '/api/appeals/{id}/send-review',
                    method: 'POST',
                    icon: '👁️',
                    variant: 'warning',
                    requiresConfirmation: true,
                    confirmationMessage: 'Send appeal for review?',
                    auditLog: true,
                    loadingMessage: 'Sending for review...',
                    successMessage: 'Appeal sent for review'
                }
            ],
            enableAuditTrail: true
        });

        // AI Use Case Execution Modal
        this.register('ai-use-case-execution', {
            title: 'AI Use Case Execution',
            actions: [
                {
                    label: 'Execute',
                    endpoint: '/api/agents/execute/{useCaseId}',
                    method: 'POST',
                    icon: '▶️',
                    variant: 'primary',
                    requiresConfirmation: true,
                    confirmationMessage: 'Execute this AI use case?',
                    auditLog: true,
                    loadingMessage: 'Executing AI use case...',
                    successMessage: 'AI use case executed successfully'
                },
                {
                    label: 'Save Result',
                    endpoint: '/api/use-cases/{id}/results',
                    method: 'POST',
                    icon: '💾',
                    variant: 'secondary',
                    auditLog: true,
                    visible: (data) => data.status === 'completed',
                    loadingMessage: 'Saving results...',
                    successMessage: 'Results saved'
                },
                {
                    label: 'Schedule Task',
                    endpoint: '/api/tasks/schedule',
                    method: 'POST',
                    icon: '⏰',
                    variant: 'secondary',
                    auditLog: true,
                    loadingMessage: 'Scheduling task...',
                    successMessage: 'Task scheduled'
                },
                {
                    label: 'Export Report',
                    endpoint: '/api/export/use-case-report',
                    method: 'POST',
                    icon: '📊',
                    variant: 'secondary',
                    visible: (data) => data.status === 'completed',
                    loadingMessage: 'Exporting report...',
                    successMessage: 'Report exported'
                },
                {
                    label: 'Trigger Next',
                    endpoint: '/api/agents/next-best-action',
                    method: 'POST',
                    icon: '➡️',
                    variant: 'success',
                    visible: (data) => data.status === 'completed',
                    auditLog: true,
                    loadingMessage: 'Determining next best action...',
                    successMessage: 'Next action triggered'
                }
            ],
            enableAuditTrail: true,
            enableOptimisticUpdates: false
        });

        // Executive Dashboard KPI Modal
        this.register('executive-kpi-detail', {
            title: 'KPI Performance Details',
            actions: [
                {
                    label: 'View Detailed Analytics',
                    endpoint: '/api/analytics/kpi/{kpiType}/details',
                    method: 'GET',
                    icon: '📊',
                    variant: 'primary',
                    loadingMessage: 'Loading detailed analytics...',
                    successMessage: 'Analytics loaded'
                },
                {
                    label: 'Export KPI Report',
                    endpoint: '/api/export/kpi/{kpiType}',
                    method: 'POST',
                    icon: '📥',
                    variant: 'secondary',
                    requiresConfirmation: true,
                    confirmationMessage: 'Export KPI report as PDF?',
                    auditLog: true,
                    loadingMessage: 'Generating report...',
                    successMessage: 'Report exported successfully'
                },
                {
                    label: 'Set Alert Threshold',
                    endpoint: '/api/kpi/{kpiType}/threshold',
                    method: 'PUT',
                    icon: '🔔',
                    variant: 'warning',
                    auditLog: true,
                    loadingMessage: 'Setting threshold...',
                    successMessage: 'Alert threshold updated'
                },
                {
                    label: 'Compare Periods',
                    endpoint: '/api/analytics/kpi/{kpiType}/compare',
                    method: 'GET',
                    icon: '📈',
                    variant: 'secondary',
                    loadingMessage: 'Loading comparison data...',
                    successMessage: 'Comparison loaded'
                }
            ],
            enableAuditTrail: true
        });

        // Executive Alert Action Modal
        this.register('executive-alert-action', {
            title: 'Alert Management',
            actions: [
                {
                    label: 'Investigate',
                    endpoint: '/api/alerts/{alertId}/investigate',
                    method: 'POST',
                    icon: '🔍',
                    variant: 'primary',
                    auditLog: true,
                    loadingMessage: 'Opening investigation...',
                    successMessage: 'Investigation started'
                },
                {
                    label: 'Assign to Team',
                    endpoint: '/api/alerts/{alertId}/assign',
                    method: 'PUT',
                    icon: '👥',
                    variant: 'secondary',
                    auditLog: true,
                    loadingMessage: 'Assigning alert...',
                    successMessage: 'Alert assigned'
                },
                {
                    label: 'Mark as Resolved',
                    endpoint: '/api/alerts/{alertId}/resolve',
                    method: 'PUT',
                    icon: '✅',
                    variant: 'success',
                    requiresConfirmation: true,
                    confirmationMessage: 'Mark this alert as resolved?',
                    auditLog: true,
                    visible: (data) => data.status !== 'resolved',
                    loadingMessage: 'Resolving alert...',
                    successMessage: 'Alert resolved'
                },
                {
                    label: 'Escalate',
                    endpoint: '/api/alerts/{alertId}/escalate',
                    method: 'POST',
                    icon: '⬆️',
                    variant: 'danger',
                    requiresConfirmation: true,
                    confirmationMessage: 'Escalate this alert to senior management?',
                    auditLog: true,
                    visible: (data) => data.severity === 'critical',
                    loadingMessage: 'Escalating alert...',
                    successMessage: 'Alert escalated'
                },
                {
                    label: 'View History',
                    endpoint: '/api/alerts/{alertId}/history',
                    method: 'GET',
                    icon: '📜',
                    variant: 'secondary',
                    loadingMessage: 'Loading alert history...',
                    successMessage: 'History loaded'
                }
            ],
            enableAuditTrail: true
        });

        // Executive AI Agent Modal
        this.register('executive-ai-agent', {
            title: 'AI Agent Control',
            actions: [
                {
                    label: 'View Performance',
                    endpoint: '/api/agents/{agentId}/performance',
                    method: 'GET',
                    icon: '📊',
                    variant: 'primary',
                    loadingMessage: 'Loading performance metrics...',
                    successMessage: 'Performance data loaded'
                },
                {
                    label: 'Pause Agent',
                    endpoint: '/api/agents/{agentId}/pause',
                    method: 'PUT',
                    icon: '⏸️',
                    variant: 'warning',
                    requiresConfirmation: true,
                    confirmationMessage: 'Pause this AI agent?',
                    auditLog: true,
                    visible: (data) => data.status === 'active',
                    loadingMessage: 'Pausing agent...',
                    successMessage: 'Agent paused'
                },
                {
                    label: 'Resume Agent',
                    endpoint: '/api/agents/{agentId}/resume',
                    method: 'PUT',
                    icon: '▶️',
                    variant: 'success',
                    auditLog: true,
                    visible: (data) => data.status === 'paused',
                    loadingMessage: 'Resuming agent...',
                    successMessage: 'Agent resumed'
                },
                {
                    label: 'Configure Settings',
                    endpoint: '/api/agents/{agentId}/settings',
                    method: 'GET',
                    icon: '⚙️',
                    variant: 'secondary',
                    loadingMessage: 'Loading settings...',
                    successMessage: 'Settings loaded'
                },
                {
                    label: 'View Audit Log',
                    endpoint: '/api/agents/{agentId}/audit',
                    method: 'GET',
                    icon: '📋',
                    variant: 'secondary',
                    loadingMessage: 'Loading audit log...',
                    successMessage: 'Audit log loaded'
                }
            ],
            enableAuditTrail: true
        });

        // Executive Insight Action Modal
        this.register('executive-insight-action', {
            title: 'Insight Analysis',
            actions: [
                {
                    label: 'Deep Dive Analysis',
                    endpoint: '/api/insights/{insightId}/analyze',
                    method: 'POST',
                    icon: '🔬',
                    variant: 'primary',
                    auditLog: true,
                    loadingMessage: 'Running deep analysis...',
                    successMessage: 'Analysis complete'
                },
                {
                    label: 'Generate Report',
                    endpoint: '/api/insights/{insightId}/report',
                    method: 'POST',
                    icon: '📄',
                    variant: 'secondary',
                    auditLog: true,
                    loadingMessage: 'Generating report...',
                    successMessage: 'Report generated'
                },
                {
                    label: 'Share with Team',
                    endpoint: '/api/insights/{insightId}/share',
                    method: 'POST',
                    icon: '🔗',
                    variant: 'secondary',
                    requiresConfirmation: true,
                    confirmationMessage: 'Share this insight with your team?',
                    auditLog: true,
                    loadingMessage: 'Sharing insight...',
                    successMessage: 'Insight shared'
                },
                {
                    label: 'Create Action Plan',
                    endpoint: '/api/insights/{insightId}/action-plan',
                    method: 'POST',
                    icon: '📝',
                    variant: 'success',
                    auditLog: true,
                    loadingMessage: 'Creating action plan...',
                    successMessage: 'Action plan created'
                }
            ],
            enableAuditTrail: true
        });
    }

    /**
     * Register a modal configuration
     */
    register(modalId: string, config: Omit<ModalConfiguration, 'id'>): void {
        this.registry.set(modalId, { ...config, id: modalId });
        console.log(`[ModalActionRegistry] Registered modal: ${modalId}`);
        console.log(`[DIAGNOSTIC] Total registered modals:`, this.registry.size);
        console.log(`[DIAGNOSTIC] Registered modal IDs:`, Array.from(this.registry.keys()));
    }

    /**
     * Get modal configuration
     */
    getConfiguration(modalId: string): ModalConfiguration | undefined {
        return this.registry.get(modalId);
    }

    /**
     * Update modal configuration
     */
    updateConfiguration(modalId: string, updates: Partial<ModalConfiguration>): void {
        const existing = this.registry.get(modalId);
        if (existing) {
            this.registry.set(modalId, { ...existing, ...updates });
        }
    }

    /**
     * Add action to existing modal
     */
    addAction(modalId: string, action: CardAction): void {
        const config = this.registry.get(modalId);
        if (config) {
            config.actions.push(action);
            this.registry.set(modalId, config);
        }
    }

    /**
     * Remove action from modal
     */
    removeAction(modalId: string, actionLabel: string): void {
        const config = this.registry.get(modalId);
        if (config) {
            config.actions = config.actions.filter(a => a.label !== actionLabel);
            this.registry.set(modalId, config);
        }
    }

    /**
     * Get all registered modals
     */
    getAllModals(): string[] {
        return Array.from(this.registry.keys());
    }

    /**
     * Add action interceptor
     */
    addInterceptor(interceptor: (context: ActionExecutionContext) => Promise<void>): void {
        this.actionInterceptors.push(interceptor);
    }

    /**
     * Get execution history
     */
    getExecutionHistory(modalId?: string): ActionExecutionContext[] {
        if (modalId) {
            return this.executionHistory.filter(h => h.modalId === modalId);
        }
        return this.executionHistory;
    }

    /**
     * Record execution
     */
    recordExecution(context: ActionExecutionContext): void {
        this.executionHistory.push(context);

        // Keep only last 100 executions
        if (this.executionHistory.length > 100) {
            this.executionHistory = this.executionHistory.slice(-100);
        }
    }

    /**
     * Clear execution history
     */
    clearHistory(): void {
        this.executionHistory = [];
    }

    /**
     * Replace template variables in endpoint
     */
    replaceEndpointVariables(endpoint: string, data: any): string {
        return endpoint.replace(/{(\w+)}/g, (match, key) => {
            return data[key] !== undefined ? data[key] : match;
        });
    }

    /**
     * Validate action visibility
     */
    isActionVisible(action: CardAction, data: any): boolean {
        if (action.visible === undefined) return true;
        if (typeof action.visible === 'boolean') return action.visible;
        return action.visible(data);
    }

    /**
     * Run interceptors
     */
    async runInterceptors(context: ActionExecutionContext): Promise<void> {
        for (const interceptor of this.actionInterceptors) {
            await interceptor(context);
        }
    }
}

// Create singleton instance
export const modalActionRegistry = new ModalActionRegistry();

// Export types
export type { ModalActionRegistry };