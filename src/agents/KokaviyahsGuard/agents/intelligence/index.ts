// @ts-nocheck
/**
 * Intelligence Layer Agents - Export all intelligence agents
 * 
 * The Intelligence Layer is responsible for:
 * - Recognizing patterns in data and behavior
 * - Detecting anomalies and unusual activities
 * - Predicting future states and trends
 * - Providing decision support and recommendations
 */

// Export all intelligence agents
export { PatternRecognitionAgent } from './PatternRecognitionAgent';
export { AnomalyDetectionAgent } from './AnomalyDetectionAgent';
export { PredictiveAnalyticsAgent } from './PredictiveAnalyticsAgent';
export { DecisionSupportAgent } from './DecisionSupportAgent';

// Export types
export * from './types';

// Agent initialization helper
import { PatternRecognitionAgent } from './PatternRecognitionAgent';
import { AnomalyDetectionAgent } from './AnomalyDetectionAgent';
import { PredictiveAnalyticsAgent } from './PredictiveAnalyticsAgent';
import { DecisionSupportAgent } from './DecisionSupportAgent';
import { IAgent } from '../../core/types';

/**
 * Initialize all intelligence layer agents
 */
export async function initializeIntelligenceAgents(): Promise<IAgent[]> {
    const agents: IAgent[] = [
        new PatternRecognitionAgent(),
        new AnomalyDetectionAgent(),
        new PredictiveAnalyticsAgent(),
        new DecisionSupportAgent()
    ];

    // Initialize all agents
    await Promise.all(agents.map(agent => agent.initialize()));

    return agents;
}

/**
 * Create intelligence agent instances without initialization
 */
export function createIntelligenceAgents(): IAgent[] {
    return [
        new PatternRecognitionAgent(),
        new AnomalyDetectionAgent(),
        new PredictiveAnalyticsAgent(),
        new DecisionSupportAgent()
    ];
}

/**
 * Intelligence Layer agent factory
 */
export const IntelligenceAgentFactory = {
    createPatternRecognition: () => new PatternRecognitionAgent(),
    createAnomalyDetection: () => new AnomalyDetectionAgent(),
    createPredictiveAnalytics: () => new PredictiveAnalyticsAgent(),
    createDecisionSupport: () => new DecisionSupportAgent(),

    /**
     * Create agent by name
     */
    createByName(name: string): IAgent | null {
        switch (name.toLowerCase()) {
            case 'patternrecognition':
            case 'pattern-recognition':
                return new PatternRecognitionAgent();

            case 'anomalydetection':
            case 'anomaly-detection':
                return new AnomalyDetectionAgent();

            case 'predictiveanalytics':
            case 'predictive-analytics':
                return new PredictiveAnalyticsAgent();

            case 'decisionsupport':
            case 'decision-support':
                return new DecisionSupportAgent();

            default:
                return null;
        }
    }
};

/**
 * Intelligence Layer configuration
 */
export const IntelligenceLayerConfig = {
    agents: [
        {
            name: 'PatternRecognitionAgent',
            description: 'Identifies and analyzes patterns in data and user behavior',
            capabilities: ['detectPatterns', 'analyzeSequences', 'classifyPatterns', 'learnPatterns']
        },
        {
            name: 'AnomalyDetectionAgent',
            description: 'Detects anomalies and unusual patterns in system behavior',
            capabilities: ['detectAnomalies', 'analyzeDeviations', 'predictAnomalies', 'classifyAnomalies']
        },
        {
            name: 'PredictiveAnalyticsAgent',
            description: 'Forecasts trends and predicts future states',
            capabilities: ['forecastTrends', 'predictOutcomes', 'analyzeCorrelations', 'generateScenarios']
        },
        {
            name: 'DecisionSupportAgent',
            description: 'Provides recommendations and decision-making assistance',
            capabilities: ['recommendActions', 'evaluateOptions', 'assessRisks', 'prioritizeActions']
        }
    ],

    /**
     * Inter-agent communication patterns
     */
    communicationPatterns: {
        // Pattern Recognition outputs
        patternRecognitionOutputs: [
            'PATTERN_DETECTED -> AnomalyDetection, PredictiveAnalytics, DecisionSupport',
            'PATTERN_ANALYSIS_COMPLETE -> DecisionSupport',
            'LEARNING_COMPLETE -> All Intelligence Agents'
        ],

        // Anomaly Detection outputs
        anomalyDetectionOutputs: [
            'ANOMALY_DETECTED -> DecisionSupport, Recovery Layer',
            'ANOMALY_RESOLVED -> Feedback Layer',
            'CRITICAL_ANOMALY -> Execution Layer (urgent action)'
        ],

        // Predictive Analytics outputs
        predictiveAnalyticsOutputs: [
            'PREDICTION_COMPLETE -> DecisionSupport',
            'TREND_IDENTIFIED -> DecisionSupport, Feedback Layer',
            'SCENARIO_GENERATED -> DecisionSupport'
        ],

        // Decision Support outputs
        decisionSupportOutputs: [
            'DECISION_RECOMMENDATION -> Execution Layer',
            'URGENT_DECISION -> Execution Layer (immediate)',
            'RISK_ASSESSMENT -> Authentication Layer, Data Integrity Layer'
        ]
    },

    /**
     * Intelligence analysis pipeline
     */
    analysisPipeline: [
        'Perception Layer -> Pattern Recognition',
        'Pattern Recognition -> Anomaly Detection',
        'Anomaly Detection + Patterns -> Predictive Analytics',
        'All Intelligence Data -> Decision Support',
        'Decision Support -> Execution Layer'
    ]
};