/**
 * Singleton wrapper for MonitoringOrchestrator
 * Ensures only one instance exists across the application
 */
import { MonitoringOrchestrator } from './MonitoringOrchestrator';
class MonitoringOrchestratorSingleton {
    static getInstance(config) {
        if (!MonitoringOrchestratorSingleton.instance) {
            console.log(`[MonitoringOrchestratorSingleton] Creating new instance with ID: ${this.instanceId}`);
            MonitoringOrchestratorSingleton.instance = new MonitoringOrchestrator(config || {
                runInterval: 300000, // 5 minutes
                enableAutoFix: false,
                enableRealTimeUpdates: true,
                maxConcurrentAgents: 3
            });
            // Add instance ID to the orchestrator for tracking
            MonitoringOrchestratorSingleton.instance.__instanceId = this.instanceId;
            // Log the instance details
            console.log('[MonitoringOrchestratorSingleton] Instance created:', {
                instanceId: this.instanceId,
                instance: MonitoringOrchestratorSingleton.instance,
                agentsCount: MonitoringOrchestratorSingleton.instance.agents?.size || 0
            });
        }
        else {
            console.log(`[MonitoringOrchestratorSingleton] Returning existing instance with ID: ${this.instanceId}`);
            console.log('[MonitoringOrchestratorSingleton] Current state:', {
                instanceId: MonitoringOrchestratorSingleton.instance.__instanceId,
                agentsCount: MonitoringOrchestratorSingleton.instance.agents?.size || 0
            });
        }
        return MonitoringOrchestratorSingleton.instance;
    }
    static resetInstance() {
        console.log('[MonitoringOrchestratorSingleton] Resetting instance');
        if (MonitoringOrchestratorSingleton.instance) {
            MonitoringOrchestratorSingleton.instance.shutdown();
        }
        MonitoringOrchestratorSingleton.instance = null;
    }
}
Object.defineProperty(MonitoringOrchestratorSingleton, "instance", {
    enumerable: true,
    configurable: true,
    writable: true,
    value: null
});
Object.defineProperty(MonitoringOrchestratorSingleton, "instanceId", {
    enumerable: true,
    configurable: true,
    writable: true,
    value: Math.random().toString(36).substring(7)
});
export { MonitoringOrchestratorSingleton };
