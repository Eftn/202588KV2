/**
 * Unit tests for BaseAgent class
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { BaseAgent } from '../core/BaseAgent';
import {
    AgentConfig,
    AgentState,
    HealthStatus,
    AgentCommand,
    AgentEvent,
    ExecutionRequest,
    Priority,
    EventStatus
} from '../types';

// Mock implementation of BaseAgent for testing
class TestAgent extends BaseAgent {
    private mockHealthStatus: HealthStatus = HealthStatus.HEALTHY;
    private mockQueueLength: number = 0;

    protected async onInitialize(): Promise<void> {
        // Mock initialization
    }

    protected async onStart(): Promise<void> {
        // Mock start
    }

    protected async onStop(graceful: boolean): Promise<void> {
        // Mock stop
    }

    protected async onShutdown(): Promise<void> {
        // Mock shutdown
    }

    protected async processCommand(command: AgentCommand): Promise<any> {
        return { processed: true, commandId: command.commandId };
    }

    protected async executeOperation(request: ExecutionRequest): Promise<any> {
        return { executed: true, requestId: request.requestId };
    }

    protected async publishEvent(event: AgentEvent): Promise<void> {
        // Mock event publishing
    }

    protected async subscribeToTopic(topic: string, handler: any): Promise<void> {
        // Mock subscription
    }

    protected async performHealthCheck(): Promise<HealthStatus> {
        return this.mockHealthStatus;
    }

    protected async getQueueLength(): Promise<number> {
        return this.mockQueueLength;
    }

    // Test helpers
    setMockHealthStatus(status: HealthStatus): void {
        this.mockHealthStatus = status;
    }

    setMockQueueLength(length: number): void {
        this.mockQueueLength = length;
    }
}

describe('BaseAgent', () => {
    let agent: TestAgent;
    let config: AgentConfig;

    beforeEach(() => {
        config = {
            id: 'test-agent-1',
            name: 'Test Agent',
            type: 'test',
            version: '1.0.0',
            enabled: true,
            parameters: {},
            resources: {
                cpu: '100m',
                memory: '128Mi'
            }
        };

        agent = new TestAgent(config);
    });

    afterEach(async () => {
        if (agent) {
            try {
                await agent.shutdown();
            } catch (error) {
                // Ignore errors during cleanup
            }
        }
    });

    describe('Lifecycle Management', () => {
        it('should initialize successfully', async () => {
            await agent.initialize();
            expect(agent['state']).toBe(AgentState.READY);
        });

        it('should start after initialization', async () => {
            await agent.initialize();
            await agent.start();
            expect(agent['state']).toBe(AgentState.RUNNING);
        });

        it('should not start without initialization', async () => {
            await expect(agent.start()).rejects.toThrow('Cannot start agent in state created');
        });

        it('should stop gracefully', async () => {
            await agent.initialize();
            await agent.start();
            await agent.stop(true);
            expect(agent['state']).toBe(AgentState.STOPPED);
        });

        it('should handle state transitions correctly', async () => {
            const stateChanges: any[] = [];
            agent.on('stateChange', (change) => stateChanges.push(change));

            await agent.initialize();
            await agent.start();
            await agent.stop();

            expect(stateChanges).toHaveLength(4); // created->initializing->ready->running->stopping->stopped
            expect(stateChanges[0].newState).toBe(AgentState.INITIALIZING);
            expect(stateChanges[1].newState).toBe(AgentState.READY);
            expect(stateChanges[2].newState).toBe(AgentState.RUNNING);
            expect(stateChanges[3].newState).toBe(AgentState.STOPPING);
        });
    });

    describe('Command Processing', () => {
        it('should process commands successfully', async () => {
            await agent.initialize();
            await agent.start();

            const command: AgentCommand = {
                commandId: 'cmd-123',
                agentId: config.id,
                commandType: 'test',
                payload: { test: true },
                timestamp: new Date(),
                priority: Priority.NORMAL
            };

            const result = await agent.receiveCommand(command);

            expect(result.success).toBe(true);
            expect(result.commandId).toBe(command.commandId);
            expect(result.result).toEqual({ processed: true, commandId: command.commandId });
        });

        it('should handle command errors', async () => {
            await agent.initialize();
            await agent.start();

            const command: AgentCommand = {
                commandId: '',  // Invalid command
                agentId: config.id,
                commandType: 'test',
                payload: {},
                timestamp: new Date(),
                priority: Priority.NORMAL
            };

            const result = await agent.receiveCommand(command);

            expect(result.success).toBe(false);
            expect(result.error).toBeDefined();
        });
    });

    describe('Event Handling', () => {
        it('should send events', async () => {
            await agent.initialize();
            await agent.start();

            const eventEmitted = new Promise((resolve) => {
                agent.on('agent:event', resolve);
            });

            const event: AgentEvent = {
                eventId: 'evt-123',
                agentId: config.id,
                eventType: 'test.event',
                data: { test: true },
                timestamp: new Date(),
                status: EventStatus.COMPLETED
            };

            await agent.sendEvent(event);
            const emittedEvent = await eventEmitted;

            expect(emittedEvent).toEqual(event);
        });

        it('should subscribe to events', async () => {
            await agent.initialize();
            await agent.start();

            const handler = vi.fn();
            const subscription = await agent.subscribe('test-topic', handler);

            expect(subscription).toBeDefined();
            expect(subscription.id).toBeDefined();
            expect(subscription.unsubscribe).toBeInstanceOf(Function);
        });
    });

    describe('Health Monitoring', () => {
        it('should report healthy status', async () => {
            await agent.initialize();
            await agent.start();

            const health = await agent.healthCheck();
            expect(health).toBe(HealthStatus.HEALTHY);
        });

        it('should report unhealthy status when in error state', async () => {
            await agent.initialize();
            agent['state'] = AgentState.ERROR;

            const health = await agent.healthCheck();
            expect(health).toBe(HealthStatus.UNHEALTHY);
        });

        it('should report degraded status based on metrics', async () => {
            await agent.initialize();
            await agent.start();

            // Simulate high error rate
            const metrics = agent['metrics'];
            metrics['metrics'].errorRate = 0.15; // 15% error rate

            const health = await agent.healthCheck();
            expect(health).toBe(HealthStatus.DEGRADED);
        });
    });

    describe('Metrics Collection', () => {
        it('should collect metrics', async () => {
            await agent.initialize();
            await agent.start();

            const metrics = await agent.getMetrics();

            expect(metrics).toBeDefined();
            expect(metrics.cpuUsage).toBeGreaterThanOrEqual(0);
            expect(metrics.memoryUsage).toBeGreaterThanOrEqual(0);
            expect(metrics.requestsPerSecond).toBeGreaterThanOrEqual(0);
            expect(metrics.averageResponseTime).toBeGreaterThanOrEqual(0);
            expect(metrics.errorRate).toBeGreaterThanOrEqual(0);
            expect(metrics.activeConnections).toBeGreaterThanOrEqual(0);
            expect(metrics.queueLength).toBeGreaterThanOrEqual(0);
            expect(metrics.lastUpdated).toBeInstanceOf(Date);
        });
    });

    describe('Execution', () => {
        it('should execute operations successfully', async () => {
            await agent.initialize();
            await agent.start();

            const request: ExecutionRequest = {
                requestId: 'req-123',
                operation: 'test-op',
                parameters: { test: true },
                context: {}
            };

            const response = await agent.execute(request);

            expect(response.success).toBe(true);
            expect(response.requestId).toBe(request.requestId);
            expect(response.result).toEqual({ executed: true, requestId: request.requestId });
        });

        it('should handle execution timeout', async () => {
            await agent.initialize();
            await agent.start();

            // Override executeOperation to simulate slow operation
            agent['executeOperation'] = async () => {
                await new Promise(resolve => setTimeout(resolve, 1000));
                return { executed: true };
            };

            const request: ExecutionRequest = {
                requestId: 'req-123',
                operation: 'test-op',
                parameters: {},
                context: {},
                timeout: 100 // 100ms timeout
            };

            const response = await agent.execute(request);

            expect(response.success).toBe(false);
            expect(response.errors).toBeDefined();
            expect(response.errors![0].name).toBe('TimeoutError');
        });
    });

    describe('Error Handling', () => {
        it('should emit error events', async () => {
            const errorHandler = vi.fn();
            agent.on('error', errorHandler);

            agent.emit('error', new Error('Test error'));

            expect(errorHandler).toHaveBeenCalledWith(expect.any(Error));
        });

        it('should handle initialization errors', async () => {
            // Override onInitialize to throw error
            agent['onInitialize'] = async () => {
                throw new Error('Initialization failed');
            };

            await expect(agent.initialize()).rejects.toThrow('Agent initialization failed');
            expect(agent['state']).toBe(AgentState.ERROR);
        });
    });

    describe('Configuration', () => {
        it('should merge configuration on initialization', async () => {
            const overrideConfig: Partial<AgentConfig> = {
                parameters: { newParam: 'value' }
            };

            await agent.initialize(overrideConfig);

            expect(agent['config'].parameters).toEqual({ newParam: 'value' });
        });

        it('should validate configuration', async () => {
            const invalidAgent = new TestAgent({
                id: '',  // Invalid: empty ID
                name: 'Invalid Agent',
                type: 'test',
                version: '1.0.0',
                enabled: true,
                parameters: {},
                resources: {
                    cpu: '100m',
                    memory: '128Mi'
                }
            });

            await expect(invalidAgent.initialize()).rejects.toThrow('Invalid agent configuration');
        });
    });
});