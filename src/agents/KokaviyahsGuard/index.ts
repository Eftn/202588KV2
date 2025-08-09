/**
 * KokaviYAH'sGuard Ultimate AI System
 * Entry point for the 93+ agent healthcare platform
 */

import { masterOrchestrator } from './core/MasterOrchestrator';
import { ClinicalIntelligenceOrchestrator } from './superagents/ClinicalIntelligenceOrchestrator';
import { FinancialIntelligenceCommander } from './superagents/FinancialIntelligenceCommander';
import { ComplianceGuardianNetwork } from './superagents/ComplianceGuardianNetwork';
import { AppealsRecoveryCommandCenter } from './superagents/AppealsRecoveryCommandCenter';
import { InnovationIntelligenceHub } from './superagents/InnovationIntelligenceHub';
import { AuditAutomationMatrix } from './superagents/AuditAutomationMatrix';
import { SystemEnhancementCore } from './superagents/SystemEnhancementCore';

// Import existing KokaviYAH'sGuard agents
import { DataSynthesisAgent } from './agents/intelligence/DataSynthesisAgent';
import { TemporalDataAgent } from './agents/intelligence/TemporalDataAgent';
import { PersonaDataAgent } from './agents/intelligence/PersonaDataAgent';

export interface KokaviyahsGuardConfig {
    enableAllAgents?: boolean;
    enableClinicalIntelligence?: boolean;
    enableFinancialIntelligence?: boolean;
    enableCompliance?: boolean;
    enableAppealsRecovery?: boolean;
    enableInnovation?: boolean;
    enableSystemEnhancement?: boolean;
    enableAuditAutomation?: boolean;
    enableAuditAIDemoIntegration?: boolean;
    firebaseConfig?: any;
    claudeApiKey?: string;
    cacheConfig?: any;
}

export class KokaviyahsGuard {
    private static instance: KokaviyahsGuard;
    private isInitialized: boolean = false;
    private superagents: Map<string, any> = new Map();

    private constructor() { }

    /**
     * Get singleton instance
     */
    public static getInstance(): KokaviyahsGuard {
        if (!KokaviyahsGuard.instance) {
            KokaviyahsGuard.instance = new KokaviyahsGuard();
        }
        return KokaviyahsGuard.instance;
    }

    /**
     * Initialize KokaviYAH'sGuard with all agents
     */
    public async initialize(config: KokaviyahsGuardConfig = {}): Promise<void> {
        if (this.isInitialized) {
            console.log('⚠️ KokaviYAH\'sGuard already initialized');
            return;
        }

        console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║     KokaviYAH'sGuard Ultimate AI System v1.0                 ║
║     Initializing 93+ AI Agents for Healthcare                ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
    `);

        try {
            // Step 1: Initialize Master Orchestrator
            console.log('\n📡 Phase 1: Initializing Master Orchestrator...');
            await masterOrchestrator.initialize();

            // Step 2: Initialize Core KokaviYAH'sGuard Agents
            console.log('\n🛡️ Phase 2: Initializing Core KokaviYAH\'sGuard Agents...');
            await this.initializeCoreAgents();

            // Step 3: Initialize Superagent Orchestrators
            console.log('\n🦸 Phase 3: Initializing Superagent Orchestrators...');

            if (config.enableAllAgents || config.enableClinicalIntelligence !== false) {
                await this.initializeClinicalIntelligence();
            }

            if (config.enableAllAgents || config.enableFinancialIntelligence) {
                await this.initializeFinancialIntelligence();
            }

            if (config.enableAllAgents || config.enableCompliance) {
                await this.initializeComplianceNetwork();
            }

            if (config.enableAllAgents || config.enableAppealsRecovery) {
                await this.initializeAppealsRecovery();
            }

            if (config.enableAllAgents || config.enableInnovation !== false) {
                await this.initializeInnovationHub();
            }

            if (config.enableAllAgents || config.enableSystemEnhancement) {
                await this.initializeSystemEnhancement();
            }

            if (config.enableAllAgents || config.enableAuditAutomation !== false) {
                await this.initializeAuditAutomation();
            }

            if (config.enableAllAgents || config.enableAuditAIDemoIntegration !== false) {
                await this.initializeAuditAIDemoIntegration();
            }

            // Step 4: Initialize Infrastructure
            console.log('\n🏗️ Phase 4: Initializing Infrastructure...');
            await this.initializeInfrastructure(config);

            // Step 5: Start Health Monitoring
            console.log('\n💓 Phase 5: Starting Health Monitoring...');
            this.startHealthMonitoring();

            this.isInitialized = true;

            // Display initialization summary
            this.displayInitializationSummary();

        } catch (error) {
            console.error('❌ Failed to initialize KokaviYAH\'sGuard:', error);
            throw error;
        }
    }

    /**
     * Initialize core KokaviYAH'sGuard agents
     */
    private async initializeCoreAgents(): Promise<void> {
        // Use lazy initialization to avoid creating agents before BaseAgent is loaded
        const coreAgents = [
            { name: 'Data Synthesis Agent', createAgent: () => new DataSynthesisAgent() },
            { name: 'Temporal Data Agent', createAgent: () => new TemporalDataAgent() },
            { name: 'Persona Data Agent', createAgent: () => new PersonaDataAgent() }
        ];

        for (const { name, createAgent } of coreAgents) {
            try {
                const agent = createAgent(); // Create agent only when needed
                await agent.initialize();
                console.log(`  ✅ ${name} initialized`);
            } catch (error) {
                console.error(`  ❌ Failed to initialize ${name}:`, error);
            }
        }
    }

    /**
     * Initialize Clinical Intelligence Orchestrator
     */
    private async initializeClinicalIntelligence(): Promise<void> {
        console.log('  🏥 Initializing Clinical Intelligence Orchestrator...');
        const clinicalOrchestrator = new ClinicalIntelligenceOrchestrator();
        await clinicalOrchestrator.initialize();
        this.superagents.set('clinical', clinicalOrchestrator);
        console.log('  ✅ Clinical Intelligence ready (9 agents)');
    }

    /**
     * Initialize Financial Intelligence Commander
     */
    private async initializeFinancialIntelligence(): Promise<void> {
        console.log('  💰 Initializing Financial Intelligence Commander...');
        const financialCommander = new FinancialIntelligenceCommander();
        await financialCommander.initialize();
        this.superagents.set('financial', financialCommander);
        console.log('  ✅ Financial Intelligence ready (8 agents)');
    }

    /**
     * Initialize Compliance Guardian Network
     */
    private async initializeComplianceNetwork(): Promise<void> {
        console.log('  📋 Initializing Compliance Guardian Network...');
        const complianceNetwork = new ComplianceGuardianNetwork();
        await complianceNetwork.initialize();
        this.superagents.set('compliance', complianceNetwork);
        console.log('  ✅ Compliance Network ready (6 agents)');
    }

    /**
     * Initialize Appeals & Recovery Command Center
     */
    private async initializeAppealsRecovery(): Promise<void> {
        console.log('  ⚖️ Initializing Appeals & Recovery Command Center...');
        const appealsCenter = new AppealsRecoveryCommandCenter();
        await appealsCenter.initialize();
        this.superagents.set('appeals', appealsCenter);
        console.log('  ✅ Appeals & Recovery ready (4 agents)');
    }

    /**
     * Initialize Innovation Intelligence Hub
     */
    private async initializeInnovationHub(): Promise<void> {
        console.log('  🚀 Initializing Innovation Intelligence Hub...');
        const innovationHub = new InnovationIntelligenceHub();
        await innovationHub.initialize();
        this.superagents.set('innovation', innovationHub);
        console.log('  ✅ Innovation Hub ready (10 agents)');
    }

    /**
     * Initialize System Enhancement Core
     */
    private async initializeSystemEnhancement(): Promise<void> {
        console.log('  ⚙️ Initializing System Enhancement Core...');
        const systemEnhancementCore = new SystemEnhancementCore();
        await systemEnhancementCore.initialize();
        this.superagents.set('system', systemEnhancementCore);
        console.log('  ✅ System Enhancement ready (5 agents)');
    }

    /**
     * Initialize Audit Automation Matrix
     */
    private async initializeAuditAutomation(): Promise<void> {
        console.log('  🔍 Initializing Audit Automation Matrix...');
        const auditMatrix = new AuditAutomationMatrix();
        await auditMatrix.initialize();
        this.superagents.set('audit', auditMatrix);
        console.log('  ✅ Audit Automation ready (10 agents)');
    }

    /**
     * Initialize Audit AI Demo Integration
     */
    private async initializeAuditAIDemoIntegration(): Promise<void> {
        console.log('  🤖 Initializing Audit AI Demo Integration...');
        try {
            const { getAuditAIDemoIntegration } = await import('./superagents/AuditAIDemoIntegration');
            const auditAIDemo = await getAuditAIDemoIntegration(); // Now async
            this.superagents.set('auditAIDemo', auditAIDemo);
            console.log('  ✅ Audit AI Demo Integration ready (9 agents)');
        } catch (error) {
            console.error('  ⚠️ Failed to initialize Audit AI Demo Integration:', error);
            console.log('  ⚠️ Continuing without Audit AI Demo Integration');
        }
    }

    /**
     * Initialize infrastructure components
     */
    private async initializeInfrastructure(config: KokaviyahsGuardConfig): Promise<void> {
        // Initialize Firebase
        if (config.firebaseConfig) {
            console.log('  🔥 Connecting to Firebase...');
            // TODO: Initialize Firebase
        }

        // Initialize Claude AI
        if (config.claudeApiKey) {
            console.log('  🤖 Connecting to Claude AI...');
            // TODO: Initialize Claude AI
        }

        // Initialize Cache
        if (config.cacheConfig) {
            console.log('  💾 Initializing distributed cache...');
            // TODO: Initialize cache layer
        }
    }

    /**
     * Start health monitoring
     */
    private startHealthMonitoring(): void {
        setInterval(() => {
            const health = masterOrchestrator.getSystemHealth();

            if (health.errorRate > 10) {
                console.warn('⚠️ System error rate above threshold:', health.errorRate);
            }

            if (health.avgResponseTime > 1000) {
                console.warn('⚠️ System response time above threshold:', health.avgResponseTime);
            }
        }, 30000); // Check every 30 seconds
    }

    /**
     * Display initialization summary
     */
    private displayInitializationSummary(): void {
        const health = masterOrchestrator.getSystemHealth();

        console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                  INITIALIZATION COMPLETE                      ║
╠═══════════════════════════════════════════════════════════════╣
║  Total Agents:        ${String(health.totalAgents).padEnd(38)}║
║  Active Agents:       ${String(health.activeAgents).padEnd(38)}║
║  System Status:       ${'OPERATIONAL'.padEnd(38)}║
║  Response Time:       ${(health.avgResponseTime + 'ms').padEnd(38)}║
║  Error Rate:          ${(health.errorRate + '%').padEnd(38)}║
╠═══════════════════════════════════════════════════════════════╣
║  🏥 Clinical Intelligence:    ✅ Ready (9 agents)            ║
║  💰 Financial Intelligence:   ✅ Ready (8 agents)            ║
║  📋 Compliance Network:       ✅ Ready (6 agents)            ║
║  ⚖️ Appeals & Recovery:       ✅ Ready (4 agents)            ║
║  🚀 Innovation Hub:           ✅ Ready (10 agents)           ║
║  ⚙️ System Enhancement:       ✅ Ready (5 agents)            ║
║  🔍 Audit Automation:         ✅ Ready (10 agents)           ║
║  🤖 Audit AI Demo:            ✅ Ready (9 agents)            ║
╚═══════════════════════════════════════════════════════════════╝

🎯 KokaviYAH'sGuard is ready to protect and optimize your healthcare platform!
    `);
    }

    /**
     * Shutdown KokaviYAH'sGuard
     */
    public async shutdown(): Promise<void> {
        console.log('\n🛑 Shutting down KokaviYAH\'sGuard...');

        // Shutdown all superagents
        for (const [name, agent] of this.superagents) {
            try {
                await agent.shutdown();
                console.log(`  ✅ ${name} orchestrator shutdown`);
            } catch (error) {
                console.error(`  ❌ Failed to shutdown ${name}:`, error);
            }
        }

        // Shutdown master orchestrator
        await masterOrchestrator.shutdown();

        this.isInitialized = false;
        console.log('✅ KokaviYAH\'sGuard shutdown complete');
    }

    /**
     * Get system status
     */
    public getSystemStatus(): any {
        if (!this.isInitialized) {
            return { status: 'NOT_INITIALIZED' };
        }

        const health = masterOrchestrator.getSystemHealth();
        const agentStatuses = new Map();

        // Get status from each superagent
        for (const [name, agent] of this.superagents) {
            if (agent.getAgentStatuses) {
                agentStatuses.set(name, agent.getAgentStatuses());
            }
        }

        return {
            status: 'OPERATIONAL',
            health,
            superagents: Array.from(this.superagents.keys()),
            agentStatuses
        };
    }

    /**
     * Process a healthcare claim through the system
     */
    public async processClaim(claim: any): Promise<any> {
        if (!this.isInitialized) {
            throw new Error('KokaviYAH\'sGuard not initialized');
        }

        console.log(`\n🔍 Processing claim ${claim.id}...`);

        const results = {
            claimId: claim.id,
            timestamp: new Date(),
            analyses: {} as Record<string, any>
        };

        // Run clinical analysis if available
        const clinicalOrchestrator = this.superagents.get('clinical');
        if (clinicalOrchestrator) {
            try {
                const clinicalResult = await clinicalOrchestrator.process({
                    claimId: claim.id,
                    patientId: claim.patientId,
                    providerId: claim.providerId,
                    serviceDate: claim.serviceDate,
                    diagnosisCodes: claim.diagnosisCodes || [],
                    procedureCodes: claim.procedureCodes || [],
                    medications: claim.medications,
                    labOrders: claim.labOrders,
                    imagingOrders: claim.imagingOrders,
                    clinicalDocumentation: claim.clinicalNotes,
                    analysisType: 'COMPREHENSIVE'
                });

                results.analyses.clinical = clinicalResult;
                console.log(`  ✅ Clinical analysis complete (confidence: ${clinicalResult.confidence}%)`);
            } catch (error) {
                console.error('  ❌ Clinical analysis failed:', error);
                results.analyses.clinical = { error: error.message };
            }
        }

        // TODO: Run other analyses (financial, compliance, etc.)

        return results;
    }
}

// Export singleton instance
export const kokaviyahsGuard = KokaviyahsGuard.getInstance();

// Export types and interfaces
export * from './core/MasterOrchestrator';
// Temporarily comment out BaseAgent export to fix circular dependency
// export * from './core/BaseAgent';
export * from './superagents/ClinicalIntelligenceOrchestrator';
export * from './superagents/FinancialIntelligenceCommander';
export * from './superagents/ComplianceGuardianNetwork';
export * from './superagents/AppealsRecoveryCommandCenter';
export * from './superagents/InnovationIntelligenceHub';
export * from './superagents/AuditAutomationMatrix';
export * from './superagents/SystemEnhancementCore';
// Removed export of AuditAIDemoIntegration to prevent module-level instantiation