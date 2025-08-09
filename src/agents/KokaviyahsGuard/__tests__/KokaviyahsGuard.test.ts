/**
 * KokaviyahsGuard System Tests
 * 
 * Comprehensive test suite for the KokaviyahsGuard AI Agent Orchestra
 */

import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import {
    KokaviyahsGuard,
    getKokaviyahsGuard,
    createKokaviyahsGuard
} from '../index';
import { AgentLayer, AgentStatus, MessagePriority } from '../core/types';
import { BaseAgent  } from '../core/BaseAgent';

// Mock agent for testing
class MockAgent extends BaseAgent {
    constructor(id: string, name: string, layer: AgentLayer) {
        super({
            metadata: {
                id,
                name,
                description: 'Mock agent for testing',
                version: '1.0.0',
                layer,
                capabilities: ['mock_capability']
            }
        });
    }

    protected async onInitialize(): Promise<void> {
        // Mock initialization
    }

    protected async onExecute(context: any, ...args: any[]): Promise<any> {
        return { success: true, data: 'mock result' };
    }

    protected async onMessage(message: any): Promise<void> {
        // Mock message handling
    }

    protected async onShutdown(): Promise<void> {
        // Mock shutdown
    }

    protected async onHealthCheck(): Promise<{ healthy: boolean; details: any }> {
        return { healthy: true, details: { mock: true } };
    }
}

describe('KokaviyahsGuard', () => {
    let guard: KokaviyahsGuard;

    beforeEach(() => {
        // Reset singleton instance
        (KokaviyahsGuard as any).instance = null;
    });

    afterEach(async () => {
        if (guard && guard.isInitialized()) {
            await guard.stop();
        }
    });

    describe('Initialization', () => {
        test('should create instance with default config', () => {
            guard = new KokaviyahsGuard();
            expect(guard).toBeDefined();
            expect(guard.isInitialized()).toBe(false);
        });

        test('should create instance with custom config', () => {
            guard = new KokaviyahsGuard({
                enableAllAgents: false,
                enabledLayers: [AgentLayer.PERCEPTION],
                debug: true
            });
            expect(guard).toBeDefined();
        });

        test('should initialize successfully', async () => {
            guard = new KokaviyahsGuard();
            await guard.initialize();
            expect(guard.isInitialized()).toBe(true);
        });

        test('should prevent double initialization', async () => {
            guard = new KokaviyahsGuard();
            await guard.initialize();

            const consoleSpy = vi.spyOn(console, 'warn');
            await guard.initialize();

            expect(consoleSpy).toHaveBeenCalledWith('KokaviyahsGuard is already initialized');
        });

        test('should use singleton pattern', () => {
            const guard1 = getKokaviyahsGuard();
            const guard2 = getKokaviyahsGuard();
            expect(guard1).toBe(guard2);
        });
    });

    describe('Agent Management', () => {
        beforeEach(async () => {
            guard = new KokaviyahsGuard();
            await guard.initialize();
        });

        test('should register agent', async () => {
            const mockAgent = new MockAgent('test-agent', 'Test Agent', AgentLayer.PERCEPTION);
            await guard.registerAgent(mockAgent);

            const agent = guard.getAgent('test-agent');
            expect(agent).toBe(mockAgent);
        });

        test('should get agents by layer', async () => {
            const agent1 = new MockAgent('agent-1', 'Agent 1', AgentLayer.PERCEPTION);
            const agent2 = new MockAgent('agent-2', 'Agent 2', AgentLayer.PERCEPTION);
            const agent3 = new MockAgent('agent-3', 'Agent 3', AgentLayer.INTELLIGENCE);

            await guard.registerAgent(agent1);
            await guard.registerAgent(agent2);
            await guard.registerAgent(agent3);

            const perceptionAgents = guard.getLayerAgents(AgentLayer.PERCEPTION);
            expect(perceptionAgents).toHaveLength(2);
            expect(perceptionAgents).toContain(agent1);
            expect(perceptionAgents).toContain(agent2);
        });
    });

    describe('System Operations', () => {
        beforeEach(async () => {
            guard = new KokaviyahsGuard();
        });

        test('should start system', async () => {
            await guard.start();
            expect(guard.isInitialized()).toBe(true);
            expect(guard.isRunning()).toBe(true);
        });

        test('should stop system', async () => {
            await guard.start();
            await guard.stop();
            expect(guard.isRunning()).toBe(false);
        });

        test('should get system status', async () => {
            await guard.start();

            const mockAgent = new MockAgent('status-agent', 'Status Agent', AgentLayer.PERCEPTION);
            await guard.registerAgent(mockAgent);

            const status = await guard.getStatus();
            expect(status).toBeDefined();
            expect(Array.isArray(status)).toBe(true);
            expect(status.length).toBeGreaterThan(0);
        });
    });

    describe('Message Handling', () => {
        let mockAgent: MockAgent;

        beforeEach(async () => {
            guard = new KokaviyahsGuard();
            await guard.initialize();

            mockAgent = new MockAgent('message-agent', 'Message Agent', AgentLayer.PERCEPTION);
            await guard.registerAgent(mockAgent);
        });

        test('should send message to agent', async () => {
            const handleMessageSpy = vi.spyOn(mockAgent, 'handleMessage');

            await guard.sendMessage(
                'message-agent',
                'TEST_MESSAGE',
                { data: 'test' },
                MessagePriority.HIGH
            );

            // Allow time for message processing
            await new Promise(resolve => setTimeout(resolve, 100));

            expect(handleMessageSpy).toHaveBeenCalled();
        });
    });

    describe('Task Execution', () => {
        beforeEach(async () => {
            guard = new KokaviyahsGuard();
            await guard.initialize();
        });

        test('should execute task', async () => {
            const mockAgent = new MockAgent('task-agent', 'Task Agent', AgentLayer.EXECUTION);
            await guard.registerAgent(mockAgent);

            const result = await guard.executeTask('mock_capability', { test: true });
            expect(result).toBeDefined();
            expect(result.success).toBe(true);
        });
    });

    describe('UI Analysis', () => {
        beforeEach(async () => {
            guard = new KokaviyahsGuard();
            await guard.initialize();
        });

        test('should analyze UI element', async () => {
            const element = document.createElement('div');
            element.id = 'test-element';

            const analysis = await guard.analyzeUI(element);
            expect(analysis).toBeDefined();
            expect(analysis.element).toBe('DIV');
        });

        test('should analyze UI by selector', async () => {
            const analysis = await guard.analyzeUI('#test-selector');
            expect(analysis).toBeDefined();
            expect(analysis.element).toBe('#test-selector');
        });

        test('should get recommendations', async () => {
            const analysis = { test: true };
            const recommendations = await guard.getRecommendations(analysis);

            expect(recommendations).toBeDefined();
            expect(recommendations.recommendations).toBeDefined();
            expect(Array.isArray(recommendations.recommendations)).toBe(true);
        });
    });

    describe('Error Handling', () => {
        beforeEach(async () => {
            guard = new KokaviyahsGuard();
            await guard.initialize();
        });

        test('should handle initialization errors gracefully', async () => {
            const errorGuard = new KokaviyahsGuard();

            // Mock conductor initialization to throw error
            vi.spyOn(errorGuard['conductor'], 'initialize').mockRejectedValue(
                new Error('Initialization failed')
            );

            await expect(errorGuard.initialize()).rejects.toThrow('Initialization failed');
        });

        test('should handle missing agent gracefully', () => {
            const agent = guard.getAgent('non-existent-agent');
            expect(agent).toBeUndefined();
        });
    });

    describe('Quick Start Function', () => {
        test('should create and initialize guard', async () => {
            const guard = await createKokaviyahsGuard({
                enableAllAgents: false,
                autoStart: false
            });

            expect(guard).toBeDefined();
            expect(guard.isInitialized()).toBe(true);
        });
    });

    protected async onProcess(request: any): Promise<any> {
        // Process the request
        return { success: true, data: request };
    }

    protected async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        // Validate request structure
        if (!request || typeof request !== 'object') {
            return { isValid: false, error: 'Invalid request format' };
        }
        return { isValid: true };
    }

    protected calculateConfidence(result: any): number {
        // Calculate confidence score based on result
        return result && result.success ? 0.95 : 0.5;
    }
});