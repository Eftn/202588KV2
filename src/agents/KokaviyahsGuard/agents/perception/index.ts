// @ts-nocheck
/**
 * Perception Layer Agents - Export all perception agents
 * 
 * The Perception Layer is responsible for:
 * - Capturing real-time UI state
 * - Analyzing visual layouts and patterns
 * - Scanning for modal implementations
 * - Mapping user context and journey
 */

// Export all perception agents
export { UIObserverAgent } from './UIObserverAgent';
export { VisualAnalyzerAgent } from './VisualAnalyzerAgent';
export { ScoutAgent } from './ScoutAgent';
export { ContextMapperAgent } from './ContextMapperAgent';

// Export types
export * from './types';

// Agent initialization helper
import { UIObserverAgent } from './UIObserverAgent';
import { VisualAnalyzerAgent } from './VisualAnalyzerAgent';
import { ScoutAgent } from './ScoutAgent';
import { ContextMapperAgent } from './ContextMapperAgent';
import { IAgent } from '../../core/types';

/**
 * Initialize all perception layer agents
 */
export async function initializePerceptionAgents(): Promise<IAgent[]> {
    const agents: IAgent[] = [
        new UIObserverAgent(),
        new VisualAnalyzerAgent(),
        new ScoutAgent(),
        new ContextMapperAgent()
    ];

    // Initialize all agents
    await Promise.all(agents.map(agent => agent.initialize()));

    return agents;
}

/**
 * Create perception agent instances without initialization
 */
export function createPerceptionAgents(): IAgent[] {
    return [
        new UIObserverAgent(),
        new VisualAnalyzerAgent(),
        new ScoutAgent(),
        new ContextMapperAgent()
    ];
}

/**
 * Perception Layer agent factory
 */
export const PerceptionAgentFactory = {
    createUIObserver: () => new UIObserverAgent(),
    createVisualAnalyzer: () => new VisualAnalyzerAgent(),
    createScout: () => new ScoutAgent(),
    createContextMapper: () => new ContextMapperAgent(),

    /**
     * Create agent by name
     */
    createByName(name: string): IAgent | null {
        switch (name.toLowerCase()) {
            case 'uiobserver':
            case 'ui-observer':
                return new UIObserverAgent();

            case 'visualanalyzer':
            case 'visual-analyzer':
                return new VisualAnalyzerAgent();

            case 'scout':
                return new ScoutAgent();

            case 'contextmapper':
            case 'context-mapper':
                return new ContextMapperAgent();

            default:
                return null;
        }
    }
};

/**
 * Perception Layer configuration
 */
export const PerceptionLayerConfig = {
    agents: [
        {
            name: 'UIObserverAgent',
            description: 'Captures real-time UI state and tracks user interactions',
            capabilities: ['captureUIState', 'trackInteraction', 'detectChanges', 'generateUIMap']
        },
        {
            name: 'VisualAnalyzerAgent',
            description: 'Analyzes UI layouts, design patterns, and visual performance',
            capabilities: ['analyzeLayout', 'detectPatterns', 'checkConsistency', 'measurePerformance']
        },
        {
            name: 'ScoutAgent',
            description: 'Scans for modal implementations and analyzes data flow patterns',
            capabilities: ['scanModals', 'analyzeDataFlow', 'identifyPatterns', 'generateReport']
        },
        {
            name: 'ContextMapperAgent',
            description: 'Maps user journey, tracks context, and infers user intent',
            capabilities: ['mapUserJourney', 'captureContext', 'inferIntent', 'buildContextGraph']
        }
    ],

    /**
     * Inter-agent communication patterns
     */
    communicationPatterns: {
        // UI Observer feeds data to other agents
        uiObserverOutputs: [
            'UI_STATE_CAPTURED -> VisualAnalyzer, ContextMapper',
            'UI_INTERACTION_DETECTED -> ContextMapper',
            'UI_CHANGE_DETECTED -> VisualAnalyzer'
        ],

        // Visual Analyzer processes UI data
        visualAnalyzerOutputs: [
            'VISUAL_ANALYSIS_COMPLETE -> Intelligence Layer',
            'LAYOUT_ISSUE_DETECTED -> Feedback Layer',
            'PERFORMANCE_ISSUE_DETECTED -> Recovery Layer'
        ],

        // Scout provides modal insights
        scoutOutputs: [
            'MODAL_SCAN_COMPLETE -> Intelligence Layer',
            'DATA_FLOW_MAPPED -> Data Integrity Layer',
            'PATTERN_IDENTIFIED -> Intelligence Layer'
        ],

        // Context Mapper provides user context
        contextMapperOutputs: [
            'CONTEXT_UPDATED -> All Layers',
            'JOURNEY_MAPPED -> Intelligence Layer',
            'INTENT_INFERRED -> Intelligence Layer, Execution Layer'
        ]
    }
};