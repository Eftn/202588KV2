/**
 * Types and interfaces specific to the Intelligence Layer agents
 */

import { IAgentMessage } from '../../core/types';

/**
 * Pattern types that can be recognized
 */
export enum PatternType {
    BEHAVIORAL = 'behavioral',
    STRUCTURAL = 'structural',
    TEMPORAL = 'temporal',
    SEQUENTIAL = 'sequential',
    ANOMALOUS = 'anomalous'
}

/**
 * Pattern recognition result
 */
export interface IPattern {
    id: string;
    type: PatternType;
    name: string;
    confidence: number; // 0-1
    occurrences: number;
    firstSeen: number;
    lastSeen: number;
    attributes: Record<string, any>;
    relatedPatterns?: string[];
}

/**
 * Anomaly detection result
 */
export interface IAnomaly {
    id: string;
    type: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    confidence: number; // 0-1
    timestamp: number;
    description: string;
    affectedComponents: string[];
    metrics: {
        deviation: number;
        baseline: any;
        actual: any;
    };
    suggestedActions?: string[];
}

/**
 * Prediction result
 */
export interface IPrediction {
    id: string;
    type: string;
    target: string;
    timeframe: {
        start: number;
        end: number;
    };
    probability: number; // 0-1
    confidence: number; // 0-1
    value: any;
    factors: Array<{
        name: string;
        weight: number;
        value: any;
    }>;
    alternativeScenarios?: Array<{
        scenario: string;
        probability: number;
        value: any;
    }>;
}

/**
 * Decision recommendation
 */
export interface IDecision {
    id: string;
    type: string;
    recommendation: string;
    confidence: number; // 0-1
    priority: 'low' | 'medium' | 'high' | 'urgent';
    rationale: string[];
    pros: string[];
    cons: string[];
    alternatives: Array<{
        option: string;
        score: number;
        rationale: string;
    }>;
    requiredActions: string[];
    expectedOutcome: string;
    risks: Array<{
        risk: string;
        probability: number;
        impact: number;
        mitigation: string;
    }>;
}

/**
 * Learning model info
 */
export interface ILearningModel {
    id: string;
    name: string;
    type: 'pattern' | 'anomaly' | 'prediction' | 'decision';
    version: string;
    accuracy: number;
    lastTrained: number;
    dataPoints: number;
    features: string[];
    performance: {
        precision: number;
        recall: number;
        f1Score: number;
    };
}

/**
 * Intelligence analysis request
 */
export interface IAnalysisRequest {
    type: 'pattern' | 'anomaly' | 'prediction' | 'decision';
    data: any;
    context?: Record<string, any>;
    constraints?: {
        timeLimit?: number;
        confidenceThreshold?: number;
        maxResults?: number;
    };
}

/**
 * Intelligence analysis result
 */
export interface IAnalysisResult {
    requestId: string;
    timestamp: number;
    type: string;
    success: boolean;
    results: Array<IPattern | IAnomaly | IPrediction | IDecision>;
    metadata: {
        processingTime: number;
        modelsUsed: string[];
        dataPointsAnalyzed: number;
    };
    error?: string;
}

/**
 * Trend analysis
 */
export interface ITrend {
    id: string;
    metric: string;
    direction: 'increasing' | 'decreasing' | 'stable' | 'volatile';
    strength: number; // 0-1
    duration: number; // milliseconds
    changeRate: number; // percentage per time unit
    forecast: {
        nextValue: number;
        confidence: number;
        timeframe: number;
    };
}

/**
 * Correlation info
 */
export interface ICorrelation {
    factor1: string;
    factor2: string;
    coefficient: number; // -1 to 1
    strength: 'weak' | 'moderate' | 'strong';
    type: 'positive' | 'negative' | 'none';
    confidence: number;
    sampleSize: number;
}

/**
 * Intelligence layer message types
 */
export enum IntelligenceMessageType {
    // Pattern Recognition messages
    PATTERN_DETECTED = 'intelligence.pattern.detected',
    PATTERN_ANALYSIS_REQUEST = 'intelligence.pattern.analysis.request',
    PATTERN_ANALYSIS_COMPLETE = 'intelligence.pattern.analysis.complete',

    // Anomaly Detection messages
    ANOMALY_DETECTED = 'intelligence.anomaly.detected',
    ANOMALY_ANALYSIS_REQUEST = 'intelligence.anomaly.analysis.request',
    ANOMALY_RESOLVED = 'intelligence.anomaly.resolved',

    // Predictive Analytics messages
    PREDICTION_REQUEST = 'intelligence.prediction.request',
    PREDICTION_COMPLETE = 'intelligence.prediction.complete',
    TREND_IDENTIFIED = 'intelligence.trend.identified',

    // Decision Support messages
    DECISION_REQUEST = 'intelligence.decision.request',
    DECISION_RECOMMENDATION = 'intelligence.decision.recommendation',
    DECISION_EXECUTED = 'intelligence.decision.executed',

    // Cross-agent messages
    INTELLIGENCE_REPORT = 'intelligence.report',
    MODEL_UPDATE = 'intelligence.model.update',
    LEARNING_COMPLETE = 'intelligence.learning.complete'
}

/**
 * Pattern matching rules
 */
export interface IPatternRule {
    id: string;
    name: string;
    type: PatternType;
    conditions: Array<{
        field: string;
        operator: 'equals' | 'contains' | 'greater' | 'less' | 'matches' | 'exists';
        value: any;
    }>;
    actions: Array<{
        type: string;
        params: Record<string, any>;
    }>;
    enabled: boolean;
}

/**
 * Anomaly detection threshold
 */
export interface IAnomalyThreshold {
    metric: string;
    type: 'static' | 'dynamic' | 'adaptive';
    value: number;
    tolerance: number;
    window: number; // time window in ms
    sensitivity: 'low' | 'medium' | 'high';
}

/**
 * Prediction model configuration
 */
export interface IPredictionConfig {
    modelType: 'timeseries' | 'regression' | 'classification' | 'clustering';
    features: string[];
    targetVariable: string;
    trainingWindow: number;
    updateFrequency: number;
    hyperparameters: Record<string, any>;
}

/**
 * Decision criteria
 */
export interface IDecisionCriteria {
    name: string;
    weight: number;
    type: 'maximize' | 'minimize' | 'target';
    targetValue?: any;
    constraints?: {
        min?: number;
        max?: number;
        allowedValues?: any[];
    };
}