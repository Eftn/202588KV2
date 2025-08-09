/**
 * Singleton wrapper for MonitoringOrchestrator
 * Ensures only one instance exists across the application
 */

import { MonitoringOrchestrator, OrchestratorConfig } from './MonitoringOrchestrator';

class MonitoringOrchestratorSingleton {
    private static instance: MonitoringOrchestrator | null = null;
    private static instanceId = Math.random().toString(36).substring(7);
    
    static getInstance(config?: OrchestratorConfig): MonitoringOrchestrator {
        if (!MonitoringOrchestratorSingleton.instance) {
            console.log(`[MonitoringOrchestratorSingleton] Creating new instance with ID: ${this.instanceId}`);
            MonitoringOrchestratorSingleton.instance = new MonitoringOrchestrator(config || {
                runInterval: 300000, // 5 minutes
                enableAutoFix: false,
                enableRealTimeUpdates: true,
                maxConcurrentAgents: 3
            });
            
            // Add instance ID to the orchestrator for tracking
            (MonitoringOrchestratorSingleton.instance as any).__instanceId = this.instanceId;
            
            // Log the instance details
            console.log('[MonitoringOrchestratorSingleton] Instance created:', {
                instanceId: this.instanceId,
                instance: MonitoringOrchestratorSingleton.instance,
                agentsCount: (MonitoringOrchestratorSingleton.instance as any).agents?.size || 0
            });
        } else {
            console.log(`[MonitoringOrchestratorSingleton] Returning existing instance with ID: ${this.instanceId}`);
            console.log('[MonitoringOrchestratorSingleton] Current state:', {
                instanceId: (MonitoringOrchestratorSingleton.instance as any).__instanceId,
                agentsCount: (MonitoringOrchestratorSingleton.instance as any).agents?.size || 0
            });
        }
        
        return MonitoringOrchestratorSingleton.instance;
    }
    
    static resetInstance(): void {
        console.log('[MonitoringOrchestratorSingleton] Resetting instance');
        if (MonitoringOrchestratorSingleton.instance) {
            MonitoringOrchestratorSingleton.instance.shutdown();
        }
        MonitoringOrchestratorSingleton.instance = null;
    }
}

export { MonitoringOrchestratorSingleton };