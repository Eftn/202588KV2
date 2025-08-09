/**
 * AgentProtocol Test Suite
 * 
 * Tests for message routing and communication protocol
 */

import { describe, test, expect, beforeEach, vi } from 'vitest';
import {
    MessageRouter,
    MessageBuilder,
    MessageType,
    RequestResponseHandler,
    EventBroadcaster,
    ErrorPropagator
} from '../core/AgentProtocol';
import { IAgent, IAgentMessage, MessagePriority } from '../core/types';

// Mock agent implementation
class MockAgent implements IAgent {
    id: string;
    name: string;
    layer: any;
    status: any;
    capabilities: any[] = [];

    constructor(id: string) {
        this.id = id;
        this.name = `Mock Agent ${id}`;
    }

    async initialize(): Promise<void> { }
    async execute(): Promise<any> { return { success: true }; }
    async communicate(message: IAgentMessage): Promise<void> { }
    async shutdown(): Promise<void> { }
    getStatus(): any { return 'ready'; }
    async getHealth(): Promise<any> { return { healthy: true }; }
    async sendMessage(): Promise<void> { }
    async handleMessage(): Promise<void> { }

    // EventEmitter methods
    on(): any { return this; }
    emit(): boolean { return true; }
    removeListener(): any { return this; }
    removeAllListeners(): any { return this; }
    setMaxListeners(): any { return this; }
    getMaxListeners(): number { return 10; }
    listeners(): any[] { return []; }
    rawListeners(): any[] { return []; }
    listenerCount(): number { return 0; }
    prependListener(): any { return this; }
    prependOnceListener(): any { return this; }
    eventNames(): any[] { return []; }
    once(): any { return this; }
    off(): any { return this; }
    addListener(): any { return this; }
}

describe('MessageRouter', () => {
    let router: MessageRouter;
    let agent1: MockAgent;
    let agent2: MockAgent;

    beforeEach(() => {
        router = new MessageRouter();
        agent1 = new MockAgent('agent-1');
        agent2 = new MockAgent('agent-2');
    });

    describe('Agent Registration', () => {
        test('should register agent', () => {
            router.registerAgent(agent1);
            expect(() => router.registerAgent(agent1)).not.toThrow();
        });

        test('should unregister agent', () => {
            router.registerAgent(agent1);
            router.unregisterAgent('agent-1');
            expect(() => router.unregisterAgent('agent-1')).not.toThrow();
        });

        test('should process queued messages on registration', async () => {
            const communicateSpy = vi.spyOn(agent1, 'communicate');

            // Queue a message before registration
            const message: IAgentMessage = {
                id: 'msg-1',
                from: 'sender',
                to: 'agent-1',
                type: 'TEST',
                payload: {},
                priority: MessagePriority.NORMAL,
                timestamp: Date.now()
            };

            await router.routeMessage(message);
            expect(communicateSpy).not.toHaveBeenCalled();

            // Register agent - should process queued message
            router.registerAgent(agent1);

            // Allow async processing
            await new Promise(resolve => setTimeout(resolve, 10));
            expect(communicateSpy).toHaveBeenCalledWith(message);
        });
    });

    describe('Message Routing', () => {
        beforeEach(() => {
            router.registerAgent(agent1);
            router.registerAgent(agent2);
        });

        test('should route message to single agent', async () => {
            const communicateSpy = vi.spyOn(agent1, 'communicate');

            const message: IAgentMessage = {
                id: 'msg-1',
                from: 'sender',
                to: 'agent-1',
                type: 'TEST',
                payload: { data: 'test' },
                priority: MessagePriority.NORMAL,
                timestamp: Date.now()
            };

            await router.routeMessage(message);

            expect(communicateSpy).toHaveBeenCalledWith(message);
        });

        test('should route message to multiple agents', async () => {
            const spy1 = vi.spyOn(agent1, 'communicate');
            const spy2 = vi.spyOn(agent2, 'communicate');

            const message: IAgentMessage = {
                id: 'msg-1',
                from: 'sender',
                to: ['agent-1', 'agent-2'],
                type: 'TEST',
                payload: {},
                priority: MessagePriority.NORMAL,
                timestamp: Date.now()
            };

            await router.routeMessage(message);

            expect(spy1).toHaveBeenCalled();
            expect(spy2).toHaveBeenCalled();
        });

        test('should broadcast message to all agents', async () => {
            const spy1 = vi.spyOn(agent1, 'communicate');
            const spy2 = vi.spyOn(agent2, 'communicate');

            const message: IAgentMessage = {
                id: 'msg-1',
                from: 'agent-1', // Should not receive its own broadcast
                to: '*',
                type: 'BROADCAST',
                payload: {},
                priority: MessagePriority.HIGH,
                timestamp: Date.now()
            };

            await router.routeMessage(message);

            expect(spy1).not.toHaveBeenCalled(); // Sender excluded
            expect(spy2).toHaveBeenCalled();
        });

        test('should queue message for unregistered agent', async () => {
            const message: IAgentMessage = {
                id: 'msg-1',
                from: 'sender',
                to: 'agent-3',
                type: 'TEST',
                payload: {},
                priority: MessagePriority.NORMAL,
                timestamp: Date.now()
            };

            await router.routeMessage(message);

            expect(router.getQueueSize('agent-3')).toBe(1);
        });
    });

    describe('Queue Management', () => {
        test('should get queue size', async () => {
            const message: IAgentMessage = {
                id: 'msg-1',
                from: 'sender',
                to: 'unregistered',
                type: 'TEST',
                payload: {},
                priority: MessagePriority.NORMAL,
                timestamp: Date.now()
            };

            await router.routeMessage(message);
            await router.routeMessage({ ...message, id: 'msg-2' });

            expect(router.getQueueSize('unregistered')).toBe(2);
        });

        test('should clear queue', async () => {
            const message: IAgentMessage = {
                id: 'msg-1',
                from: 'sender',
                to: 'unregistered',
                type: 'TEST',
                payload: {},
                priority: MessagePriority.NORMAL,
                timestamp: Date.now()
            };

            await router.routeMessage(message);
            expect(router.getQueueSize('unregistered')).toBe(1);

            router.clearQueue('unregistered');
            expect(router.getQueueSize('unregistered')).toBe(0);
        });
    });
});

describe('MessageBuilder', () => {
    test('should build valid message', () => {
        const message = new MessageBuilder('sender-agent')
            .to('target-agent')
            .type('TEST_MESSAGE')
            .payload({ data: 'test' })
            .priority(MessagePriority.HIGH)
            .build();

        expect(message).toMatchObject({
            from: 'sender-agent',
            to: 'target-agent',
            type: 'TEST_MESSAGE',
            payload: { data: 'test' },
            priority: MessagePriority.HIGH,
            timestamp: expect.any(Number)
        });
        expect(message.id).toBeDefined();
    });

    test('should support correlation ID', () => {
        const message = new MessageBuilder('sender')
            .to('target')
            .type('REQUEST')
            .correlationId('corr-123')
            .build();

        expect(message.correlationId).toBe('corr-123');
    });

    test('should support reply-to', () => {
        const message = new MessageBuilder('sender')
            .to('target')
            .type('REPLY')
            .replyTo('original-msg-id')
            .build();

        expect(message.replyTo).toBe('original-msg-id');
    });

    test('should throw error for incomplete message', () => {
        expect(() => {
            new MessageBuilder('sender').build();
        }).toThrow('Message must have "to" and "type" fields');
    });
});

describe('RequestResponseHandler', () => {
    let handler: RequestResponseHandler;
    let router: MessageRouter;

    beforeEach(() => {
        handler = new RequestResponseHandler();
        router = new MessageRouter();
    });

    test('should handle request timeout', async () => {
        const message: IAgentMessage = {
            id: 'req-1',
            from: 'sender',
            to: 'target',
            type: 'REQUEST',
            payload: {},
            priority: MessagePriority.NORMAL,
            timestamp: Date.now()
        };

        await expect(
            handler.sendRequest(router, message, 100)
        ).rejects.toThrow('Request timeout: req-1');
    });

    test('should handle response', async () => {
        const requestMessage: IAgentMessage = {
            id: 'req-1',
            from: 'sender',
            to: 'target',
            type: 'REQUEST',
            payload: {},
            priority: MessagePriority.NORMAL,
            timestamp: Date.now()
        };

        const responsePromise = handler.sendRequest(router, requestMessage, 1000);

        // Simulate response
        const responseMessage: IAgentMessage = {
            id: 'resp-1',
            from: 'target',
            to: 'sender',
            type: 'RESPONSE',
            payload: { result: 'success' },
            priority: MessagePriority.NORMAL,
            timestamp: Date.now(),
            replyTo: 'req-1'
        };

        const handled = handler.handleResponse(responseMessage);
        expect(handled).toBe(true);

        const response = await responsePromise;
        expect(response).toEqual(responseMessage);
    });

    test('should clear pending requests', () => {
        const message: IAgentMessage = {
            id: 'req-1',
            from: 'sender',
            to: 'target',
            type: 'REQUEST',
            payload: {},
            priority: MessagePriority.NORMAL,
            timestamp: Date.now()
        };

        handler.sendRequest(router, message, 5000).catch(() => { });
        handler.clearPendingRequests();

        // Should not throw or cause issues
        expect(() => handler.clearPendingRequests()).not.toThrow();
    });
});

describe('EventBroadcaster', () => {
    let broadcaster: EventBroadcaster;
    let router: MessageRouter;

    beforeEach(() => {
        router = new MessageRouter();
        broadcaster = new EventBroadcaster(router, 'broadcaster-agent');
    });

    test('should broadcast event', async () => {
        const routeMessageSpy = vi.spyOn(router, 'routeMessage');

        await broadcaster.broadcast('TEST_EVENT', { data: 'test' });

        expect(routeMessageSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                from: 'broadcaster-agent',
                to: '*',
                type: 'TEST_EVENT',
                payload: { data: 'test' }
            })
        );
    });

    test('should broadcast to specific layer', async () => {
        const routeMessageSpy = vi.spyOn(router, 'routeMessage');

        await broadcaster.broadcastToLayer(
            'perception',
            'LAYER_EVENT',
            { layer: 'perception' },
            MessagePriority.HIGH
        );

        expect(routeMessageSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                from: 'broadcaster-agent',
                to: 'layer:perception',
                type: 'LAYER_EVENT',
                payload: { layer: 'perception' },
                priority: MessagePriority.HIGH
            })
        );
    });
});

describe('ErrorPropagator', () => {
    test('should create error message', () => {
        const error = new Error('Test error');
        error.stack = 'Error stack trace';

        const message = ErrorPropagator.createErrorMessage(
            'error-agent',
            error,
            { context: 'test' }
        );

        expect(message).toMatchObject({
            from: 'error-agent',
            to: '*',
            type: MessageType.ERROR,
            payload: {
                error: {
                    name: 'Error',
                    message: 'Test error',
                    stack: 'Error stack trace'
                },
                context: { context: 'test' },
                timestamp: expect.any(Number)
            },
            priority: MessagePriority.HIGH
        });
    });

    test('should create warning message', () => {
        const message = ErrorPropagator.createWarningMessage(
            'warning-agent',
            'This is a warning',
            { level: 'medium' }
        );

        expect(message).toMatchObject({
            from: 'warning-agent',
            to: '*',
            type: MessageType.WARNING,
            payload: {
                warning: 'This is a warning',
                context: { level: 'medium' },
                timestamp: expect.any(Number)
            },
            priority: MessagePriority.NORMAL
        });
    });
});