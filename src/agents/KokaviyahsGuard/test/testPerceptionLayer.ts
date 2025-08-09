/**
 * Test setup for Perception Layer agents
 * Tests the agents on ClaimDetailsModal
 */

import { KokaviyahsConductor } from '../core/KokaviyahsConductor';
import { AgentRegistry } from '../core/AgentRegistry';
import { MessageRouter } from '../core/AgentProtocol';
import {
    UIObserverAgent,
    VisualAnalyzerAgent,
    ScoutAgent,
    ContextMapperAgent,
    initializePerceptionAgents
} from '../agents/perception';
import { ILogger } from '../core/types';

// Simple console logger for testing
class ConsoleLogger implements ILogger {
    debug(message: string, meta?: any): void {
        console.log(`[DEBUG] ${message}`, meta || '');
    }

    info(message: string, meta?: any): void {
        console.log(`[INFO] ${message}`, meta || '');
    }

    warn(message: string, meta?: any): void {
        console.warn(`[WARN] ${message}`, meta || '');
    }

    error(message: string, error?: Error, meta?: any): void {
        console.error(`[ERROR] ${message}`, error || '', meta || '');
    }
}

/**
 * Test runner for Perception Layer
 */
export class PerceptionLayerTest {
    private conductor: KokaviyahsConductor;
    private logger: ILogger;
    private agents: any[] = [];

    constructor() {
        this.logger = new ConsoleLogger();
        this.conductor = new KokaviyahsConductor();
        this.conductor.setLogger(this.logger);
    }

    /**
     * Initialize and register all agents
     */
    async initialize(): Promise<void> {
        console.log('\n=== Initializing Perception Layer Test ===\n');

        try {
            // Initialize conductor
            await this.conductor.initialize();
            console.log('✓ KokaviyahsConductor initialized');

            // Create and initialize perception agents
            this.agents = await initializePerceptionAgents();
            console.log(`✓ Created ${this.agents.length} perception agents`);

            // Set logger for each agent
            this.agents.forEach(agent => {
                agent.setLogger(this.logger);
            });

            // Register agents with conductor
            for (const agent of this.agents) {
                await this.conductor.registerAgent(agent);
                console.log(`✓ Registered ${agent.name}`);
            }

            // Set up inter-agent message routing
            this.setupMessageRouting();

            console.log('\n✓ All agents initialized and registered\n');

        } catch (error) {
            console.error('Failed to initialize:', error);
            throw error;
        }
    }

    /**
     * Set up message routing between agents
     */
    private setupMessageRouting(): void {
        // Log all inter-agent messages for debugging
        this.agents.forEach(agent => {
            agent.on('message-send', (message: any) => {
                console.log(`\n📤 [${agent.name}] Sending message:`, {
                    to: message.to,
                    type: message.type,
                    priority: message.priority
                });
            });

            agent.on('message-received', (message: any) => {
                console.log(`\n📥 [${agent.name}] Received message:`, {
                    from: message.from,
                    type: message.type
                });
            });
        });
    }

    /**
     * Test UI observation on a modal
     */
    async testUIObservation(): Promise<void> {
        console.log('\n=== Testing UI Observation ===\n');

        const uiObserver = this.agents.find(a => a.name === 'UI Observer Agent');
        if (!uiObserver) {
            throw new Error('UI Observer Agent not found');
        }

        // Execute UI state capture
        const result = await uiObserver.execute(
            { requestId: 'test-1', timestamp: Date.now() },
            'captureUIState'
        );

        if (result.success) {
            console.log('✓ UI State captured:', {
                elementCount: result.data.elements.length,
                url: result.data.url,
                viewport: result.data.viewport
            });
        } else {
            console.error('✗ Failed to capture UI state:', result.error);
        }

        return result.data;
    }

    /**
     * Test visual analysis
     */
    async testVisualAnalysis(): Promise<void> {
        console.log('\n=== Testing Visual Analysis ===\n');

        const visualAnalyzer = this.agents.find(a => a.name === 'Visual Analyzer Agent');
        if (!visualAnalyzer) {
            throw new Error('Visual Analyzer Agent not found');
        }

        // Execute visual analysis
        const result = await visualAnalyzer.execute(
            { requestId: 'test-2', timestamp: Date.now() },
            'performFullAnalysis'
        );

        if (result.success) {
            console.log('✓ Visual Analysis complete:', {
                layoutType: result.data.layout.type,
                consistency: result.data.layout.consistency,
                issueCount: result.data.layout.issues.length,
                patterns: result.data.design.patterns,
                performanceIssues: result.data.performance.issues.length
            });
        } else {
            console.error('✗ Failed to perform visual analysis:', result.error);
        }
    }

    /**
     * Test modal scanning
     */
    async testModalScanning(): Promise<void> {
        console.log('\n=== Testing Modal Scanning ===\n');

        const scout = this.agents.find(a => a.name === 'Scout Agent');
        if (!scout) {
            throw new Error('Scout Agent not found');
        }

        // Execute modal scan on components directory
        const result = await scout.execute(
            { requestId: 'test-3', timestamp: Date.now() },
            'scanModals',
            { directory: 'src/components' }
        );

        if (result.success) {
            console.log('✓ Modal Scan complete:', {
                totalModals: result.data.statistics.totalModals,
                staticModals: result.data.statistics.staticModals,
                dynamicModals: result.data.statistics.dynamicModals,
                patterns: result.data.patterns.map((p: any) => p.name)
            });

            // Show details of ClaimDetailsModal if found
            const claimModal = result.data.modals.find((m: any) =>
                m.name.includes('ClaimDetailsModal')
            );
            if (claimModal) {
                console.log('\n📋 ClaimDetailsModal details:', {
                    name: claimModal.name,
                    type: claimModal.type,
                    dataPoints: claimModal.dataPoints.length,
                    triggers: claimModal.triggers
                });
            }
        } else {
            console.error('✗ Failed to scan modals:', result.error);
        }
    }

    /**
     * Test context mapping
     */
    async testContextMapping(): Promise<void> {
        console.log('\n=== Testing Context Mapping ===\n');

        const contextMapper = this.agents.find(a => a.name === 'Context Mapper Agent');
        if (!contextMapper) {
            throw new Error('Context Mapper Agent not found');
        }

        // Simulate some interactions
        const interactions = [
            { type: 'navigation', target: { tagName: 'a', text: '/claims' }, timestamp: Date.now() },
            { type: 'click', target: { tagName: 'button', text: 'View Details' }, timestamp: Date.now() + 1000 },
            { type: 'click', target: { tagName: 'div', className: 'modal', id: 'claim-modal' }, timestamp: Date.now() + 2000 }
        ];

        // Send interactions to context mapper
        for (const interaction of interactions) {
            await this.conductor.routeMessage({
                id: `test-interaction-${Date.now()}`,
                from: 'test',
                to: contextMapper.id,
                type: 'perception.ui.interaction.detected',
                priority: 1,
                timestamp: Date.now(),
                payload: { interaction }
            });
        }

        // Wait for processing
        await new Promise(resolve => setTimeout(resolve, 100));

        // Get current context
        const result = await contextMapper.execute(
            { requestId: 'test-4', timestamp: Date.now() },
            'captureContext'
        );

        if (result.success) {
            console.log('✓ Context captured:', {
                currentPage: result.data.currentPage,
                currentModal: result.data.currentModal,
                journeyLength: result.data.journey.length,
                intent: result.data.intent
            });
        } else {
            console.error('✗ Failed to capture context:', result.error);
        }
    }

    /**
     * Test agent communication
     */
    async testAgentCommunication(): Promise<void> {
        console.log('\n=== Testing Agent Communication ===\n');

        // Wait for agents to communicate
        console.log('Waiting for inter-agent communication...');
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Check system status
        const status = this.conductor.getSystemStatus();
        console.log('\n📊 System Status:', {
            isRunning: status.isRunning,
            totalAgents: status.totalAgents,
            agentsByStatus: status.agentsByStatus
        });

        // Get performance metrics
        this.agents.forEach(agent => {
            const metrics = this.conductor.getPerformanceMetrics(agent.id);
            if (metrics) {
                console.log(`\n📈 ${agent.name} Metrics:`, {
                    executionCount: metrics.executionCount,
                    errorCount: metrics.errorCount,
                    avgExecutionTime: metrics.averageExecutionTime?.toFixed(2) + 'ms'
                });
            }
        });
    }

    /**
     * Run all tests
     */
    async runAllTests(): Promise<void> {
        try {
            await this.initialize();

            // Run tests in sequence
            await this.testUIObservation();
            await this.testVisualAnalysis();
            await this.testModalScanning();
            await this.testContextMapping();
            await this.testAgentCommunication();

            console.log('\n✅ All tests completed successfully!\n');

        } catch (error) {
            console.error('\n❌ Test failed:', error);
        } finally {
            await this.shutdown();
        }
    }

    /**
     * Shutdown all agents
     */
    async shutdown(): Promise<void> {
        console.log('\n=== Shutting down ===\n');
        await this.conductor.shutdown();
        console.log('✓ Shutdown complete');
    }
}

// Export test runner function
export async function testPerceptionLayer(): Promise<void> {
    const test = new PerceptionLayerTest();
    await test.runAllTests();
}

// Run tests if this file is executed directly
if (require.main === module) {
    testPerceptionLayer().catch(console.error);
}