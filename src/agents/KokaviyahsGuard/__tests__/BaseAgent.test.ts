/**
 * BaseAgent Test Suite
 * 
 * Tests for the BaseAgent abstract class and agent functionality
 */

import { describe, test, expect, beforeEach, vi } from 'vitest';
import { BaseAgent, createAgentConfig  } from '../core/BaseAgent';
import {
    AgentLayer,
    AgentStatus,
    IAgentMessage,
    MessagePriority,
    IExecutionContext
} from '../core/types';

// Concrete implementation for testing
class TestAgent extends BaseAgent {
    public testData: any = null;

    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'test-agent',
            'Test Agent',
            AgentLayer.PERCEPTION,
            'Test agent for unit testing',
            [
                {
                    name: 'test_capability',
                    description: 'Test capability',
                    version: '1.0.0'
                }
            ]
        );
        super(config);
    }

    protected async onInitialize(): Promise<void> {
        this.testData = { initialized: true };
    }

    protected async onExecute(context: IExecutionContext, ...args: any[]): Promise<any> {
        return {
            success: true,
            data: {
                context,
                args,
                testData: this.testData
            }
        };
    }

    protected async onMessage(message: IAgentMessage): Promise<void> {
        this.testData = { lastMessage: message };
    }

    protected async onShutdown(): Promise<void> {
        this.testData = null;
    }

    protected async onHealthCheck(): Promise<{ healthy: boolean; details: any }> {
        return {
            healthy: this.testData !== null,
            details: { testData: this.testData }
        };
    }
}

describe('BaseAgent', () => {
    let agent: TestAgent;

    beforeEach(() => {
        agent = new TestAgent();
    });

    describe('Agent Lifecycle', () => {
        test('should have correct initial state', () => {
            expect(agent.id).toBe('test-agent');
            expect(agent.name).toBe('Test Agent');
            expect(agent.layer).toBe(AgentLayer.PERCEPTION);
            expect(agent.getStatus()).toBe(AgentStatus.IDLE);
        });

        test('should initialize correctly', async () => {
            await agent.initialize();

            expect(agent.getStatus()).toBe(AgentStatus.READY);
            expect(agent.testData).toEqual({ initialized: true });
        });

        test('should handle double initialization', async () => {
            await agent.initialize();
            const logSpy = vi.spyOn(agent as any, 'log');

            await agent.initialize();

            expect(logSpy).toHaveBeenCalledWith('warn', 'Agent already initialized');
        });

        test('should shutdown correctly', async () => {
            await agent.initialize();
            await agent.shutdown();

            expect(agent.getStatus()).toBe(AgentStatus.SHUTDOWN);
            expect(agent.testData).toBeNull();
        });
    });

    describe('Execution', () => {
        beforeEach(async () => {
            await agent.initialize();
        });

        test('should execute with context', async () => {
            const context: IExecutionContext = {
                requestId: 'test-123',
                timestamp: Date.now(),
                caller: 'test-caller'
            };

            const result = await agent.execute(context, 'arg1', 'arg2');

            expect(result.success).toBe(true);
            expect(result.data.context).toEqual(context);
            expect(result.data.args).toEqual(['arg1', 'arg2']);
        });

        test('should emit execution events', async () => {
            const executedSpy = vi.fn();
            agent.on('executed', executedSpy);

            const context: IExecutionContext = {
                requestId: 'test-123',
                timestamp: Date.now()
            };

            await agent.execute(context);

            expect(executedSpy).toHaveBeenCalled();
            expect(executedSpy.mock.calls[0][0]).toMatchObject({
                success: true,
                duration: expect.any(Number)
            });
        });

        test('should handle execution errors', async () => {
            // Override onExecute to throw error
            agent['onExecute'] = async () => {
                throw new Error('Execution failed');
            };

            const context: IExecutionContext = {
                requestId: 'test-123',
                timestamp: Date.now()
            };

            const result = await agent.execute(context);

            expect(result.success).toBe(false);
            expect(result.error).toBeDefined();
            expect(result.error?.message).toBe('Execution failed');
        });
    });

    describe('Communication', () => {
        beforeEach(async () => {
            await agent.initialize();
        });

        test('should handle incoming messages', async () => {
            const message: IAgentMessage = {
                id: 'msg-123',
                from: 'sender-agent',
                to: 'test-agent',
                type: 'TEST_MESSAGE',
                payload: { data: 'test' },
                priority: MessagePriority.NORMAL,
                timestamp: Date.now()
            };

            await agent.communicate(message);

            expect(agent.testData).toEqual({ lastMessage: message });
        });

        test('should send messages', async () => {
            const messageSendSpy = vi.fn();
            agent.on('message-send', messageSendSpy);

            await agent.sendMessage(
                'target-agent',
                'TEST_TYPE',
                { data: 'test' },
                MessagePriority.HIGH
            );

            expect(messageSendSpy).toHaveBeenCalled();
            const sentMessage = messageSendSpy.mock.calls[0][0];
            expect(sentMessage).toMatchObject({
                from: 'test-agent',
                to: 'target-agent',
                type: 'TEST_TYPE',
                payload: { data: 'test' },
                priority: MessagePriority.HIGH
            });
        });

        test('should handle broadcast messages', async () => {
            const messageSendSpy = vi.fn();
            agent.on('message-send', messageSendSpy);

            await agent.sendMessage(
                ['agent1', 'agent2'],
                'BROADCAST_TYPE',
                { broadcast: true }
            );

            expect(messageSendSpy).toHaveBeenCalled();
            const sentMessage = messageSendSpy.mock.calls[0][0];
            expect(sentMessage.to).toEqual(['agent1', 'agent2']);
        });
    });

    describe('Health Monitoring', () => {
        test('should report healthy when initialized', async () => {
            await agent.initialize();

            const health = await agent.getHealth();

            expect(health.healthy).toBe(true);
            expect(health.details.testData).toEqual({ initialized: true });
        });

        test('should report unhealthy when not initialized', async () => {
            const health = await agent.getHealth();

            expect(health.healthy).toBe(false);
        });

        test('should include agent info in health check', async () => {
            await agent.initialize();

            const health = await agent.getHealth();

            expect(health).toMatchObject({
                healthy: true,
                agentId: 'test-agent',
                status: AgentStatus.READY,
                uptime: expect.any(Number)
            });
        });
    });

    describe('Capabilities', () => {
        test('should have registered capabilities', () => {
            expect(agent.capabilities).toHaveLength(1);
            expect(agent.capabilities[0]).toMatchObject({
                name: 'test_capability',
                description: 'Test capability',
                version: '1.0.0'
            });
        });

        test('should check capability existence', () => {
            const hasTestCapability = agent.capabilities.some(cap => cap.name === 'test_capability');
            const hasNonExistent = agent.capabilities.some(cap => cap.name === 'non_existent');

            expect(hasTestCapability).toBe(true);
            expect(hasNonExistent).toBe(false);
        });

        test('should get capability by name', () => {
            const capability = agent.capabilities.find(cap => cap.name === 'test_capability');
            expect(capability).toBeDefined();
            expect(capability?.name).toBe('test_capability');
        });
    });

    describe('Error Handling', () => {
        test('should handle initialization errors', async () => {
            agent['onInitialize'] = async () => {
                throw new Error('Init failed');
            };

            await agent.initialize();

            expect(agent.getStatus()).toBe(AgentStatus.ERROR);
        });

        test('should handle message processing errors', async () => {
            await agent.initialize();

            agent['onMessage'] = async () => {
                throw new Error('Message processing failed');
            };

            const logSpy = vi.spyOn(agent as any, 'log');

            await agent.communicate({
                id: 'msg-123',
                from: 'sender',
                to: 'test-agent',
                type: 'TEST',
                payload: {},
                priority: MessagePriority.NORMAL,
                timestamp: Date.now()
            });

            expect(logSpy).toHaveBeenCalledWith(
                'error',
                'Failed to handle message',
                expect.any(Error)
            );
        });
    });

    describe('Utility Functions', () => {
        test('should create agent config correctly', () => {
            // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
                'util-agent',
                'Utility Agent',
                AgentLayer.INTELLIGENCE,
                'Test utility agent',
                [
                    {
                        name: 'capability1',
                        description: 'First capability',
                        version: '1.0.0'
                    },
                    {
                        name: 'capability2',
                        description: 'Second capability',
                        version: '2.0.0'
                    }
                ]
            );

            expect(config.metadata).toMatchObject({
                id: 'util-agent',
                name: 'Utility Agent',
                layer: AgentLayer.INTELLIGENCE,
                description: 'Test utility agent',
                version: '1.0.0'
            });
            expect(config.metadata.capabilities).toHaveLength(2);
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