/**
 * Modal System Integration
 * Handles modal registration, action execution, and UI updates
 */

import React from 'react';
import { modalActionRegistry, CardAction, ActionExecutionContext, ActionExecutionResult } from './modalActionRegistry';
import { useAPIPreloader } from '../hooks/useAPIPreloader';
import api from './api';

// Types
export interface ModalState {
    isOpen: boolean;
    isLoading: boolean;
    data: any;
    error: string | null;
    lastAction: string | null;
    lastActionResult: any | null;
}

export interface ModalSystemConfig {
    enableAuditTrail: boolean;
    enableOptimisticUpdates: boolean;
    enableAutoRefresh: boolean;
    refreshInterval: number;
    maxRetries: number;
    retryDelay: number;
}

export interface ActionExecutor {
    execute: (
        action: CardAction,
        data: any,
        options?: ActionExecutorOptions
    ) => Promise<ActionExecutionResult>;
    cancel: () => void;
    getStatus: () => ExecutorStatus;
}

export interface ActionExecutorOptions {
    skipValidation?: boolean;
    skipAuditLog?: boolean;
    skipOptimisticUpdate?: boolean;
    timeout?: number;
    retries?: number;
    onProgress?: (progress: number) => void;
}

export interface ExecutorStatus {
    isExecuting: boolean;
    currentAction: string | null;
    progress: number;
    startTime: Date | null;
    endTime: Date | null;
}

export interface AuditLogEntry {
    id: string;
    timestamp: string;
    user: string;
    action: string;
    endpoint: string;
    data: any;
    result: any;
    duration: number;
    success: boolean;
    error?: string;
}

// Modal System Class
class ModalSystem {
    private modalStates: Map<string, ModalState> = new Map();
    private config: ModalSystemConfig;
    private activeExecutors: Map<string, ActionExecutor> = new Map();
    private auditLog: AuditLogEntry[] = [];
    private listeners: Map<string, Set<(state: ModalState) => void>> = new Map();
    private refreshTimers: Map<string, NodeJS.Timeout> = new Map();

    constructor(config?: Partial<ModalSystemConfig>) {
        this.config = {
            enableAuditTrail: true,
            enableOptimisticUpdates: true,
            enableAutoRefresh: false,
            refreshInterval: 30000, // 30 seconds
            maxRetries: 3,
            retryDelay: 1000, // 1 second
            ...config
        };
    }

    /**
     * Initialize modal state
     */
    initializeModal(modalId: string, initialData?: any): void {
        const state: ModalState = {
            isOpen: false,
            isLoading: false,
            data: initialData || {},
            error: null,
            lastAction: null,
            lastActionResult: null
        };

        this.modalStates.set(modalId, state);
        this.notifyListeners(modalId, state);
    }

    /**
     * Open modal
     */
    openModal(modalId: string, data?: any): void {
        const state = this.getModalState(modalId);
        if (state) {
            state.isOpen = true;
            if (data) {
                state.data = { ...state.data, ...data };
            }
            this.modalStates.set(modalId, state);
            this.notifyListeners(modalId, state);

            // Start auto-refresh if enabled
            if (this.config.enableAutoRefresh) {
                this.startAutoRefresh(modalId);
            }
        }
    }

    /**
     * Close modal
     */
    closeModal(modalId: string): void {
        const state = this.getModalState(modalId);
        if (state) {
            state.isOpen = false;
            this.modalStates.set(modalId, state);
            this.notifyListeners(modalId, state);

            // Stop auto-refresh
            this.stopAutoRefresh(modalId);

            // Cancel any active executors
            const executor = this.activeExecutors.get(modalId);
            if (executor) {
                executor.cancel();
                this.activeExecutors.delete(modalId);
            }
        }
    }

    /**
     * Get modal state
     */
    getModalState(modalId: string): ModalState | undefined {
        return this.modalStates.get(modalId);
    }

    /**
     * Update modal state
     */
    updateModalState(modalId: string, updates: Partial<ModalState>): void {
        const state = this.getModalState(modalId);
        if (state) {
            const newState = { ...state, ...updates };
            this.modalStates.set(modalId, newState);
            this.notifyListeners(modalId, newState);
        }
    }

    /**
     * Create action executor
     */
    createActionExecutor(modalId: string): ActionExecutor {
        let abortController: AbortController | null = null;
        let status: ExecutorStatus = {
            isExecuting: false,
            currentAction: null,
            progress: 0,
            startTime: null,
            endTime: null
        };

        const executor: ActionExecutor = {
            execute: async (action, data, options = {}) => {
                const startTime = Date.now();
                status = {
                    isExecuting: true,
                    currentAction: action.label,
                    progress: 0,
                    startTime: new Date(),
                    endTime: null
                };

                // Create abort controller
                abortController = new AbortController();

                try {
                    // Update modal state
                    this.updateModalState(modalId, {
                        isLoading: true,
                        error: null,
                        lastAction: action.label
                    });

                    // Validation
                    if (!options.skipValidation && action.preExecuteValidation) {
                        const validationResult = action.preExecuteValidation(data);
                        if (validationResult !== true) {
                            throw new Error(typeof validationResult === 'string' ? validationResult : 'Validation failed');
                        }
                    }

                    // Optimistic update
                    if (this.config.enableOptimisticUpdates && !options.skipOptimisticUpdate) {
                        this.applyOptimisticUpdate(modalId, action, data);
                    }

                    // Replace endpoint variables
                    const endpoint = modalActionRegistry.replaceEndpointVariables(action.endpoint, data);

                    // Progress update
                    if (options.onProgress) {
                        options.onProgress(25);
                    }

                    // Execute request with retry logic
                    let response;
                    let lastError;
                    const maxRetries = options.retries ?? this.config.maxRetries;

                    for (let attempt = 0; attempt <= maxRetries; attempt++) {
                        try {
                            if (action.method === 'GET') {
                                // Use preloader for GET requests
                                response = await this.executeGetRequest(endpoint, abortController.signal, options.timeout);
                            } else {
                                // Direct API call for other methods
                                response = await this.executeApiRequest(
                                    endpoint,
                                    action.method,
                                    data,
                                    abortController.signal,
                                    options.timeout
                                );
                            }

                            // Success - break retry loop
                            break;

                        } catch (error) {
                            lastError = error;

                            // Don't retry on abort
                            if (error.name === 'AbortError') {
                                throw error;
                            }

                            // Retry logic
                            if (attempt < maxRetries) {
                                await new Promise(resolve => setTimeout(resolve, this.config.retryDelay * (attempt + 1)));
                            }
                        }
                    }

                    if (!response && lastError) {
                        throw lastError;
                    }

                    // Progress update
                    if (options.onProgress) {
                        options.onProgress(75);
                    }

                    // Post-execution
                    if (action.postExecuteAction) {
                        action.postExecuteAction(response, data);
                    }

                    // Audit log
                    if (this.config.enableAuditTrail && !options.skipAuditLog && action.auditLog) {
                        this.addAuditLogEntry({
                            modalId,
                            action,
                            data,
                            response,
                            duration: Date.now() - startTime,
                            success: true
                        });
                    }

                    // Update modal state
                    this.updateModalState(modalId, {
                        isLoading: false,
                        data: response,
                        lastActionResult: response
                    });

                    // Progress complete
                    if (options.onProgress) {
                        options.onProgress(100);
                    }

                    status.isExecuting = false;
                    status.endTime = new Date();

                    return {
                        success: true,
                        data: response,
                        duration: Date.now() - startTime
                    };

                } catch (error: any) {
                    // Revert optimistic update on error
                    if (this.config.enableOptimisticUpdates && !options.skipOptimisticUpdate) {
                        this.revertOptimisticUpdate(modalId);
                    }

                    // Audit log error
                    if (this.config.enableAuditTrail && !options.skipAuditLog && action.auditLog) {
                        this.addAuditLogEntry({
                            modalId,
                            action,
                            data,
                            error: error.message,
                            duration: Date.now() - startTime,
                            success: false
                        });
                    }

                    // Update modal state
                    this.updateModalState(modalId, {
                        isLoading: false,
                        error: error.message
                    });

                    status.isExecuting = false;
                    status.endTime = new Date();

                    return {
                        success: false,
                        error: error.message,
                        duration: Date.now() - startTime
                    };
                }
            },

            cancel: () => {
                if (abortController) {
                    abortController.abort();
                }
                status.isExecuting = false;
                status.endTime = new Date();
            },

            getStatus: () => ({ ...status })
        };

        this.activeExecutors.set(modalId, executor);
        return executor;
    }

    /**
     * Execute GET request with preloader
     */
    private async executeGetRequest(
        endpoint: string,
        signal: AbortSignal,
        timeout?: number
    ): Promise<any> {
        // This would use the preloader hook in a real implementation
        // For now, we'll make a direct fetch
        const response = await fetch(endpoint, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            signal
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.statusText}`);
        }

        return response.json();
    }

    /**
     * Execute API request
     */
    private async executeApiRequest(
        endpoint: string,
        method: string,
        data: any,
        signal: AbortSignal,
        timeout?: number
    ): Promise<any> {
        const response = await fetch(endpoint, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(data),
            signal
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.statusText}`);
        }

        return response.json();
    }

    /**
     * Apply optimistic update
     */
    private applyOptimisticUpdate(modalId: string, action: CardAction, data: any): void {
        const state = this.getModalState(modalId);
        if (!state) return;

        // Store current state for rollback
        const previousData = { ...state.data };

        // Apply optimistic changes based on action
        switch (action.endpoint) {
            case '/api/claims/{id}/approve':
                state.data = { ...state.data, status: 'approved' };
                break;
            case '/api/claims/{id}/deny':
                state.data = { ...state.data, status: 'denied' };
                break;
            // Add more optimistic update patterns as needed
        }

        // Store previous data for rollback
        (state as any)._previousData = previousData;
        this.modalStates.set(modalId, state);
        this.notifyListeners(modalId, state);
    }

    /**
     * Revert optimistic update
     */
    private revertOptimisticUpdate(modalId: string): void {
        const state = this.getModalState(modalId);
        if (!state || !(state as any)._previousData) return;

        state.data = (state as any)._previousData;
        delete (state as any)._previousData;

        this.modalStates.set(modalId, state);
        this.notifyListeners(modalId, state);
    }

    /**
     * Add audit log entry
     */
    private addAuditLogEntry(params: {
        modalId: string;
        action: CardAction;
        data: any;
        response?: any;
        error?: string;
        duration: number;
        success: boolean;
    }): void {
        const entry: AuditLogEntry = {
            id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            timestamp: new Date().toISOString(),
            user: localStorage.getItem('userEmail') || 'unknown',
            action: params.action.label,
            endpoint: params.action.endpoint,
            data: params.data,
            result: params.response,
            duration: params.duration,
            success: params.success,
            error: params.error
        };

        this.auditLog.push(entry);

        // Keep only last 1000 entries
        if (this.auditLog.length > 1000) {
            this.auditLog = this.auditLog.slice(-1000);
        }

        // Also record in modal action registry
        modalActionRegistry.recordExecution({
            modalId: params.modalId,
            action: params.action,
            data: params.data,
            user: entry.user,
            timestamp: entry.timestamp
        });
    }

    /**
     * Get audit log
     */
    getAuditLog(modalId?: string): AuditLogEntry[] {
        if (modalId) {
            return this.auditLog.filter(entry =>
                entry.endpoint.includes(modalId) || entry.action.includes(modalId)
            );
        }
        return this.auditLog;
    }

    /**
     * Subscribe to modal state changes
     */
    subscribe(modalId: string, listener: (state: ModalState) => void): () => void {
        if (!this.listeners.has(modalId)) {
            this.listeners.set(modalId, new Set());
        }

        this.listeners.get(modalId)!.add(listener);

        // Return unsubscribe function
        return () => {
            const listeners = this.listeners.get(modalId);
            if (listeners) {
                listeners.delete(listener);
            }
        };
    }

    /**
     * Notify listeners
     */
    private notifyListeners(modalId: string, state: ModalState): void {
        const listeners = this.listeners.get(modalId);
        if (listeners) {
            listeners.forEach(listener => listener(state));
        }
    }

    /**
     * Start auto-refresh
     */
    private startAutoRefresh(modalId: string): void {
        this.stopAutoRefresh(modalId);

        const timer = setInterval(() => {
            const state = this.getModalState(modalId);
            if (state && state.isOpen && !state.isLoading) {
                // Refresh data
                const config = modalActionRegistry.getConfiguration(modalId);
                if (config) {
                    const refreshAction = config.actions.find(a => a.method === 'GET');
                    if (refreshAction) {
                        const executor = this.createActionExecutor(modalId);
                        executor.execute(refreshAction, state.data, {
                            skipAuditLog: true
                        });
                    }
                }
            }
        }, this.config.refreshInterval);

        this.refreshTimers.set(modalId, timer);
    }

    /**
     * Stop auto-refresh
     */
    private stopAutoRefresh(modalId: string): void {
        const timer = this.refreshTimers.get(modalId);
        if (timer) {
            clearInterval(timer);
            this.refreshTimers.delete(modalId);
        }
    }

    /**
     * Clear all data
     */
    clear(): void {
        this.modalStates.clear();
        this.activeExecutors.forEach(executor => executor.cancel());
        this.activeExecutors.clear();
        this.auditLog = [];
        this.listeners.clear();
        this.refreshTimers.forEach(timer => clearInterval(timer));
        this.refreshTimers.clear();
    }
}

// Create singleton instance
export const modalSystem = new ModalSystem();

// React Hook for using modal system
export const useModalSystem = (modalId: string) => {
    const [state, setState] = React.useState<ModalState | undefined>(
        modalSystem.getModalState(modalId)
    );

    React.useEffect(() => {
        // Initialize modal if not exists
        if (!modalSystem.getModalState(modalId)) {
            modalSystem.initializeModal(modalId);
        }

        // Subscribe to state changes
        const unsubscribe = modalSystem.subscribe(modalId, setState);

        return unsubscribe;
    }, [modalId]);

    const actions = React.useMemo(() => ({
        open: (data?: any) => modalSystem.openModal(modalId, data),
        close: () => modalSystem.closeModal(modalId),
        update: (updates: Partial<ModalState>) => modalSystem.updateModalState(modalId, updates),
        executeAction: (action: CardAction, data: any, options?: ActionExecutorOptions) => {
            const executor = modalSystem.createActionExecutor(modalId);
            return executor.execute(action, data, options);
        }
    }), [modalId]);

    return {
        state,
        actions,
        isOpen: state?.isOpen || false,
        isLoading: state?.isLoading || false,
        data: state?.data || {},
        error: state?.error || null
    };
};

// Export types
export type { ModalSystem };