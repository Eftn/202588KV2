/**
 * ClaimIQ Agent Framework
 * 
 * A comprehensive framework for building and managing autonomous agents
 * with support for orchestration, communication, and workflow execution.
 */

// Export all types
export * from './types';

// Export core components
export {
    BaseAgent,
    AgentRegistry,
    MessageBus,
    AgentCommunication,
    WorkflowEngine,
    MessageType,
    Protocol
} from './core';

// Export type definitions from core
export type {
    MessageEnvelope,
    MessageHandler,
    RestConfig
} from './core';

// Export utilities
export {
    CircuitBreaker,
    RetryManager,
    MetricsCollector,
    Logger,
    LogLevel
} from './utils';

/**
 * Quick start example:
 * 
 * ```typescript
 * import { BaseAgent, AgentRegistry, MessageBus, WorkflowEngine } from '@claimiq/agent-framework';
 * 
 * // Create custom agent
 * class MyAgent extends BaseAgent {
 *   // Implementation
 * }
 * 
 * // Set up infrastructure
 * const registry = new AgentRegistry();
 * const messageBus = new MessageBus(config);
 * const workflowEngine = new WorkflowEngine(registry, messageBus);
 * 
 * // Register and start agent
 * const agent = new MyAgent(agentConfig);
 * await agent.initialize();
 * await agent.start();
 * ```
 */