/**
 * Agent System Initializer
 * Provides controlled initialization of the KokaviyahsGuard agent system
 * to avoid circular dependencies and ensure proper loading order
 */

import { getMasterOrchestrator } from './core/MasterOrchestrator';
import { kokaviyahsGuard } from './index';

export class AgentSystemInitializer {
    private static instance: AgentSystemInitializer;
    private initialized = false;
    private initializationPromise: Promise<void> | null = null;

    private constructor() {}

    static getInstance(): AgentSystemInitializer {
        if (!AgentSystemInitializer.instance) {
            AgentSystemInitializer.instance = new AgentSystemInitializer();
        }
        return AgentSystemInitializer.instance;
    }

    /**
     * Initialize the agent system
     * This should be called after the React app has loaded
     */
    async initialize(): Promise<void> {
        if (this.initialized) {
            console.log('[AgentSystemInitializer] Already initialized');
            return;
        }

        if (this.initializationPromise) {
            console.log('[AgentSystemInitializer] Initialization already in progress');
            return this.initializationPromise;
        }

        console.log('[AgentSystemInitializer] Starting agent system initialization...');

        this.initializationPromise = this.performInitialization();
        
        try {
            await this.initializationPromise;
            this.initialized = true;
            console.log('[AgentSystemInitializer] ✅ Agent system initialized successfully');
        } catch (error) {
            console.error('[AgentSystemInitializer] ❌ Failed to initialize agent system:', error);
            this.initializationPromise = null;
            throw error;
        }
    }

    private async performInitialization(): Promise<void> {
        try {
            // Step 1: Initialize the master orchestrator
            console.log('[AgentSystemInitializer] Initializing master orchestrator...');
            const orchestrator = getMasterOrchestrator();
            await orchestrator.initialize();

            // Step 2: Initialize KokaviyahsGuard
            console.log('[AgentSystemInitializer] Initializing KokaviyahsGuard...');
            await kokaviyahsGuard.initialize({
                enableAllAgents: false, // Start with minimal agents
                enableClinicalIntelligence: false,
                enableFinancialIntelligence: false,
                enableCompliance: false,
                enableAppealsRecovery: false,
                enableInnovation: false,
                enableSystemEnhancement: false,
                enableAuditAutomation: false,
                enableAuditAIDemoIntegration: false
            });

            console.log('[AgentSystemInitializer] All systems initialized');
        } catch (error) {
            console.error('[AgentSystemInitializer] Error during initialization:', error);
            throw error;
        }
    }

    /**
     * Check if the agent system is initialized
     */
    isInitialized(): boolean {
        return this.initialized;
    }

    /**
     * Shutdown the agent system
     */
    async shutdown(): Promise<void> {
        if (!this.initialized) {
            console.log('[AgentSystemInitializer] Not initialized, nothing to shutdown');
            return;
        }

        console.log('[AgentSystemInitializer] Shutting down agent system...');
        
        try {
            await kokaviyahsGuard.shutdown();
            const orchestrator = getMasterOrchestrator();
            await orchestrator.shutdown();
            
            this.initialized = false;
            this.initializationPromise = null;
            
            console.log('[AgentSystemInitializer] ✅ Agent system shutdown complete');
        } catch (error) {
            console.error('[AgentSystemInitializer] Error during shutdown:', error);
            throw error;
        }
    }
}

// Export singleton instance
export const agentSystemInitializer = AgentSystemInitializer.getInstance();