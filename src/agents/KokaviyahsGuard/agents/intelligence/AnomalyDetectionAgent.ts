// @ts-nocheck
/**
 * Anomaly Detection Agent - Detects anomalies and unusual patterns in system behavior
 */

import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
import { IAgentMessage, IExecutionContext, AgentLayer, IAgentCapability } from '../../core/types';
import { MessagePriority } from '../../core/types';
import { MessageBuilder, MessageType } from '../../core/AgentProtocol';
import {
    IAnomaly,
    IAnomalyThreshold,
    IAnalysisRequest,
    IAnalysisResult,
    IntelligenceMessageType
} from './types';
import { PerceptionMessageType } from '../perception/types';

/**
 * Statistical helper for anomaly detection
 */
class StatisticalAnalyzer {
    calculateMean(values: number[]): number {
        return values.reduce((sum, val) => sum + val, 0) / values.length;
    }

    calculateStandardDeviation(values: number[]): number {
        const mean = this.calculateMean(values);
        const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
        return Math.sqrt(variance);
    }

    calculateZScore(value: number, mean: number, stdDev: number): number {
        return stdDev === 0 ? 0 : (value - mean) / stdDev;
    }

    calculatePercentile(values: number[], percentile: number): number {
        const sorted = [...values].sort((a, b) => a - b);
        const index = Math.ceil((percentile / 100) * sorted.length) - 1;
        return sorted[index];
    }

    detectOutliers(values: number[], threshold: number = 3): number[] {
        const mean = this.calculateMean(values);
        const stdDev = this.calculateStandardDeviation(values);

        return values.filter(value => {
            const zScore = Math.abs(this.calculateZScore(value, mean, stdDev));
            return zScore > threshold;
        });
    }
}

/**
 * Anomaly Detection Agent implementation
 */
export class AnomalyDetectionAgent extends BaseAgent {
    private anomalies: Map<string, IAnomaly> = new Map();
    private thresholds: Map<string, IAnomalyThreshold> = new Map();
    private metricsHistory: Map<string, number[]> = new Map();
    private baselineMetrics: Map<string, any> = new Map();
    private statisticalAnalyzer: StatisticalAnalyzer;
    private detectionEnabled: boolean = true;

    constructor() {
        const capabilities: IAgentCapability[] = [
            {
                name: 'detectAnomalies',
                description: 'Detect anomalies in system metrics and behavior',
                version: '1.0.0'
            },
            {
                name: 'analyzeDeviations',
                description: 'Analyze deviations from baseline behavior',
                version: '1.0.0'
            },
            {
                name: 'predictAnomalies',
                description: 'Predict potential anomalies before they occur',
                version: '1.0.0'
            },
            {
                name: 'classifyAnomalies',
                description: 'Classify anomalies by type and severity',
                version: '1.0.0'
            }
        ];

        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'anomaly-detection-agent',
            'Anomaly Detection Agent',
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.INTELLIGENCE,
            'Detects and analyzes anomalies in system behavior and metrics',
            capabilities,
            {
                historySize: 1000,
                detectionInterval: 10000, // 10 seconds
                baselineWindow: 3600000, // 1 hour
                anomalyRetentionHours: 24,
                sensitivityLevel: 'medium'
            }
        );

        super(config);
        this.statisticalAnalyzer = new StatisticalAnalyzer();
        this.initializeThresholds();
    }

    /**
     * Initialize the agent
     */
    protected async onInitialize(): Promise<void> {
        // Agent-specific initialization
        this.log('info', `${this.config.name} initializing...`);
    }

    /**
     * Process incoming messages
     */
    async onProcess(message: IAgentMessage): Promise<IAgentMessage> {
        // Process the message based on type
        return {
            ...message,
                        timestamp: Date.now()
        };
    }

    /**
     * Validate request
     */
    async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        // Validate request structure
        return { isValid: request && typeof request === 'object' };
    }

    /**
     * Calculate confidence score
     */
    calculateConfidence(data: any): number {
        // Calculate confidence score
        return 0.95;
    }
    /**
     * Execute agent logic
     */
    protected async onExecute(context: IExecutionContext, ...args: any[]): Promise<any> {
        const [command, params] = args;

        switch (command) {
            case 'detectAnomalies':
                return await this.detectAnomalies(params?.metrics);

            case 'analyzeDeviations':
                return this.analyzeDeviations(params?.metric, params?.value);

            case 'predictAnomalies':
                return await this.predictAnomalies(params?.timeframe);

            case 'classifyAnomalies':
                return this.classifyAnomalies(params?.anomalies);

            case 'getAnomalyReport':
                return this.generateAnomalyReport();

            case 'updateThreshold':
                return this.updateThreshold(params?.metric, params?.threshold);

            default:
                throw new Error(`Unknown command: ${command}`);
        }
    }

    /**
     * Handle incoming messages
     */
    protected async onMessage(message: IAgentMessage): Promise<void> {
        switch (message.type) {
            case IntelligenceMessageType.ANOMALY_ANALYSIS_REQUEST:
                const request = message.payload as IAnalysisRequest;
                const result = await this.analyzeAnomalies(request);
                await this.sendMessage(
                    message.from,
                    IntelligenceMessageType.ANOMALY_DETECTED,
                    { result },
                    MessagePriority.HIGH
                );
                break;

            case MessageType.STATUS_REQUEST:
                await this.sendMessage(
                    message.from,
                    MessageType.STATUS_RESPONSE,
                    {
                        status: this.context.config.status,
                        anomaliesDetected: this.anomalies.size,
                        metricsTracked: this.metricsHistory.size,
                        detectionEnabled: this.detectionEnabled
                    }
                );
                break;
        }
    }

    /**
     * Initialize anomaly thresholds
     */
    private initializeThresholds(): void {
        // Performance thresholds
        this.addThreshold({
            metric: 'response_time',
            type: 'dynamic',
            value: 1000, // 1 second
            tolerance: 0.2,
            window: 300000, // 5 minutes
            sensitivity: 'medium'
        });

        // Error rate thresholds
        this.addThreshold({
            metric: 'error_rate',
            type: 'static',
            value: 0.05, // 5%
            tolerance: 0.01,
            window: 600000, // 10 minutes
            sensitivity: 'high'
        });

        // UI interaction thresholds
        this.addThreshold({
            metric: 'interaction_rate',
            type: 'adaptive',
            value: 100, // interactions per minute
            tolerance: 0.3,
            window: 60000, // 1 minute
            sensitivity: 'low'
        });

        // Memory usage thresholds
        this.addThreshold({
            metric: 'memory_usage',
            type: 'dynamic',
            value: 0.8, // 80% of available
            tolerance: 0.1,
            window: 300000, // 5 minutes
            sensitivity: 'medium'
        });

        // Pattern frequency thresholds
        this.addThreshold({
            metric: 'pattern_frequency',
            type: 'adaptive',
            value: 10, // patterns per minute
            tolerance: 0.5,
            window: 60000, // 1 minute
            sensitivity: 'medium'
        });
    }

    /**
     * Process incoming data
     */
    private async processIncomingData(data: any): Promise<void> {
        // Extract metrics from data
        const metrics = this.extractMetrics(data);

        // Update metrics history
        Object.entries(metrics).forEach(([metric, value]) => {
            if (!this.metricsHistory.has(metric)) {
                this.metricsHistory.set(metric, []);
            }

            const history = this.metricsHistory.get(metric)!;
            history.push(value as number);

            // Limit history size
            const maxSize = this.context.config.settings?.historySize || 1000;
            if (history.length > maxSize) {
                history.shift();
            }
        });

        // Update baselines
        this.updateBaselines();

        // Detect anomalies
        if (this.detectionEnabled) {
            await this.detectAnomalies(metrics);
        }
    }

    /**
     * Extract metrics from data
     */
    private extractMetrics(data: any): Record<string, number> {
        const metrics: Record<string, number> = {};

        // Performance metrics
        if (data.performance) {
            metrics.response_time = data.performance.loadTime || 0;
            metrics.render_time = data.performance.renderTime || 0;
            metrics.fps = data.performance.fps || 60;
        }

        // Error metrics
        if (data.errors) {
            metrics.error_count = data.errors.length || 0;
            metrics.error_rate = data.errors.length / (data.totalRequests || 1);
        }

        // Interaction metrics
        if (data.interaction) {
            metrics.interaction_type = this.encodeInteractionType(data.interaction.type);
            metrics.interaction_count = 1;
        }

        // Pattern metrics
        if (data.pattern) {
            metrics.pattern_confidence = data.pattern.confidence;
            metrics.pattern_occurrences = data.pattern.occurrences;
        }

        // UI metrics
        if (data.uiState) {
            metrics.element_count = data.uiState.elements?.length || 0;
            metrics.viewport_width = data.uiState.viewport?.width || 0;
            metrics.viewport_height = data.uiState.viewport?.height || 0;
        }

        // Visual analysis metrics
        if (data.analysis) {
            metrics.layout_consistency = data.analysis.layout?.consistency || 0;
            metrics.performance_issues = data.analysis.performance?.issues?.length || 0;
            metrics.accessibility_score = data.analysis.accessibility?.score || 100;
        }

        return metrics;
    }

    /**
     * Encode interaction type as numeric value
     */
    private encodeInteractionType(type: string): number {
        const typeMap: Record<string, number> = {
            'click': 1,
            'input': 2,
            'scroll': 3,
            'navigation': 4,
            'focus': 5,
            'blur': 6,
            'hover': 7
        };
        return typeMap[type] || 0;
    }

    /**
     * Detect anomalies
     */
    async detectAnomalies(metrics?: Record<string, number>): Promise<IAnomaly[]> {
        const detectedAnomalies: IAnomaly[] = [];
        const metricsToCheck = metrics || this.getCurrentMetrics();

        try {
            // Check each metric against thresholds
            for (const [metric, value] of Object.entries(metricsToCheck)) {
                const threshold = this.thresholds.get(metric);
                if (!threshold) continue;

                const anomaly = await this.checkMetricForAnomaly(metric, value, threshold);
                if (anomaly) {
                    detectedAnomalies.push(anomaly);
                    this.anomalies.set(anomaly.id, anomaly);
                    await this.broadcastAnomaly(anomaly);
                }
            }

            // Statistical anomaly detection
            const statisticalAnomalies = this.detectStatisticalAnomalies();
            detectedAnomalies.push(...statisticalAnomalies);

            // Pattern-based anomaly detection
            const patternAnomalies = await this.detectPatternAnomalies();
            detectedAnomalies.push(...patternAnomalies);

            // Behavioral anomaly detection
            const behavioralAnomalies = this.detectBehavioralAnomalies();
            detectedAnomalies.push(...behavioralAnomalies);

            return detectedAnomalies;

        } catch (error) {
            this.log('error', 'Failed to detect anomalies', { error });
            return [];
        }
    }

    /**
     * Check metric for anomaly
     */
    private async checkMetricForAnomaly(
        metric: string,
        value: number,
        threshold: IAnomalyThreshold
    ): Promise<IAnomaly | null> {
        const baseline = this.baselineMetrics.get(metric);
        if (!baseline) return null;

        let isAnomaly = false;
        let deviation = 0;

        switch (threshold.type) {
            case 'static':
                isAnomaly = value > threshold.value * (1 + threshold.tolerance);
                deviation = (value - threshold.value) / threshold.value;
                break;

            case 'dynamic':
                const dynamicThreshold = baseline.mean + (baseline.stdDev * this.getSensitivityMultiplier(threshold.sensitivity));
                isAnomaly = value > dynamicThreshold;
                deviation = (value - baseline.mean) / baseline.stdDev;
                break;

            case 'adaptive':
                const adaptiveThreshold = baseline.percentile95 * (1 + threshold.tolerance);
                isAnomaly = value > adaptiveThreshold;
                deviation = (value - baseline.percentile95) / baseline.percentile95;
                break;
        }

        if (isAnomaly) {
            return {
                id: `anomaly-${metric}-${Date.now()}`,
                type: `${metric}_anomaly`,
                severity: this.calculateSeverity(deviation, threshold.sensitivity),
                confidence: Math.min(Math.abs(deviation) / 3, 1),
                timestamp: Date.now(),
                description: `${metric} value (${value}) exceeds threshold`,
                affectedComponents: [metric],
                metrics: {
                    deviation,
                    baseline,
                    actual: value
                },
                suggestedActions: this.getSuggestedActions(metric, deviation)
            };
        }

        return null;
    }

    /**
     * Detect statistical anomalies
     */
    private detectStatisticalAnomalies(): IAnomaly[] {
        const anomalies: IAnomaly[] = [];

        this.metricsHistory.forEach((history, metric) => {
            if (history.length < 10) return;

            const outliers = this.statisticalAnalyzer.detectOutliers(history);
            if (outliers.length > 0) {
                const latestValue = history[history.length - 1];
                if (outliers.includes(latestValue)) {
                    const mean = this.statisticalAnalyzer.calculateMean(history);
                    const stdDev = this.statisticalAnalyzer.calculateStandardDeviation(history);
                    const zScore = this.statisticalAnalyzer.calculateZScore(latestValue, mean, stdDev);

                    anomalies.push({
                        id: `statistical-anomaly-${metric}-${Date.now()}`,
                        type: 'statistical_outlier',
                        severity: Math.abs(zScore) > 4 ? 'critical' : Math.abs(zScore) > 3 ? 'high' : 'medium',
                        confidence: Math.min(Math.abs(zScore) / 5, 1),
                        timestamp: Date.now(),
                        description: `Statistical outlier detected in ${metric}`,
                        affectedComponents: [metric],
                        metrics: {
                            deviation: zScore,
                            baseline: { mean, stdDev },
                            actual: latestValue
                        },
                        suggestedActions: [`Investigate unusual ${metric} value`, 'Check for system issues']
                    });
                }
            }
        });

        return anomalies;
    }

    /**
     * Detect pattern anomalies
     */
    private async detectPatternAnomalies(): Promise<IAnomaly[]> {
        const anomalies: IAnomaly[] = [];

        // Check for missing expected patterns
        const expectedPatterns = ['user-interaction', 'data-flow', 'navigation'];
        const recentPatterns = this.getRecentPatterns();

        expectedPatterns.forEach(expected => {
            if (!recentPatterns.some(p => p.includes(expected))) {
                anomalies.push({
                    id: `pattern-anomaly-missing-${expected}-${Date.now()}`,
                    type: 'missing_pattern',
                    severity: 'medium',
                    confidence: 0.7,
                    timestamp: Date.now(),
                    description: `Expected pattern '${expected}' not detected`,
                    affectedComponents: ['pattern-detection'],
                    metrics: {
                        deviation: 1,
                        baseline: { expected: 1 },
                        actual: 0
                    },
                    suggestedActions: ['Check system functionality', 'Verify user activity']
                });
            }
        });

        return anomalies;
    }

    /**
     * Detect behavioral anomalies
     */
    private detectBehavioralAnomalies(): IAnomaly[] {
        const anomalies: IAnomaly[] = [];

        // Check for unusual interaction patterns
        const interactionHistory = this.metricsHistory.get('interaction_count') || [];
        if (interactionHistory.length > 10) {
            const recentRate = interactionHistory.slice(-5).reduce((a, b) => a + b, 0) / 5;
            const historicalRate = interactionHistory.slice(0, -5).reduce((a, b) => a + b, 0) / (interactionHistory.length - 5);

            if (recentRate > historicalRate * 3 || recentRate < historicalRate * 0.1) {
                anomalies.push({
                    id: `behavioral-anomaly-interaction-${Date.now()}`,
                    type: 'behavioral_change',
                    severity: 'high',
                    confidence: 0.8,
                    timestamp: Date.now(),
                    description: 'Significant change in user interaction pattern',
                    affectedComponents: ['user-behavior'],
                    metrics: {
                        deviation: (recentRate - historicalRate) / historicalRate,
                        baseline: { rate: historicalRate },
                        actual: recentRate
                    },
                    suggestedActions: ['Monitor user activity', 'Check for automation or bots']
                });
            }
        }

        return anomalies;
    }

    /**
     * Analyze deviations
     */
    analyzeDeviations(metric: string, value: number): any {
        const history = this.metricsHistory.get(metric) || [];
        if (history.length === 0) {
            return { analysis: 'Insufficient data' };
        }

        const mean = this.statisticalAnalyzer.calculateMean(history);
        const stdDev = this.statisticalAnalyzer.calculateStandardDeviation(history);
        const zScore = this.statisticalAnalyzer.calculateZScore(value, mean, stdDev);
        const percentile = this.calculateValuePercentile(value, history);

        return {
            metric,
            value,
            statistics: {
                mean,
                stdDev,
                min: Math.min(...history),
                max: Math.max(...history),
                median: this.statisticalAnalyzer.calculatePercentile(history, 50)
            },
            deviation: {
                zScore,
                percentile,
                isOutlier: Math.abs(zScore) > 3,
                direction: zScore > 0 ? 'above' : 'below',
                magnitude: Math.abs(zScore) < 1 ? 'normal' :
                    Math.abs(zScore) < 2 ? 'moderate' :
                        Math.abs(zScore) < 3 ? 'significant' : 'extreme'
            },
            interpretation: this.interpretDeviation(metric, zScore, percentile)
        };
    }

    /**
     * Predict anomalies
     */
    async predictAnomalies(timeframe?: number): Promise<any[]> {
        const predictions: any[] = [];
        const futureTimeframe = timeframe || 3600000; // 1 hour default

        this.metricsHistory.forEach((history, metric) => {
            if (history.length < 20) return;

            // Simple trend analysis
            const trend = this.analyzeTrend(history);
            if (trend.slope !== 0) {
                const predictedValue = trend.lastValue + (trend.slope * (futureTimeframe / 60000));
                const threshold = this.thresholds.get(metric);

                if (threshold && this.willExceedThreshold(predictedValue, threshold)) {
                    predictions.push({
                        metric,
                        currentValue: trend.lastValue,
                        predictedValue,
                        timeToAnomaly: this.calculateTimeToThreshold(trend, threshold),
                        confidence: trend.r2,
                        severity: this.calculatePredictedSeverity(predictedValue, threshold),
                        recommendation: `Monitor ${metric} - predicted to exceed threshold`
                    });
                }
            }
        });

        return predictions;
    }

    /**
     * Classify anomalies
     */
    classifyAnomalies(anomalies?: IAnomaly[]): any {
        const anomaliesToClassify = anomalies || Array.from(this.anomalies.values());

        const classification = {
            bySeverity: {
                critical: [] as IAnomaly[],
                high: [] as IAnomaly[],
                medium: [] as IAnomaly[],
                low: [] as IAnomaly[]
            },
            byType: {} as Record<string, IAnomaly[]>,
            byComponent: {} as Record<string, IAnomaly[]>,
            byTimeframe: {
                recent: [] as IAnomaly[], // Last hour
                today: [] as IAnomaly[],
                older: [] as IAnomaly[]
            }
        };

        const now = Date.now();
        const hourAgo = now - 3600000;
        const dayAgo = now - 86400000;

        anomaliesToClassify.forEach(anomaly => {
            // By severity
            classification.bySeverity[anomaly.severity].push(anomaly);

            // By type
            if (!classification.byType[anomaly.type]) {
                classification.byType[anomaly.type] = [];
            }
            classification.byType[anomaly.type].push(anomaly);

            // By component
            anomaly.affectedComponents.forEach(component => {
                if (!classification.byComponent[component]) {
                    classification.byComponent[component] = [];
                }
                classification.byComponent[component].push(anomaly);
            });

            // By timeframe
            if (anomaly.timestamp > hourAgo) {
                classification.byTimeframe.recent.push(anomaly);
            } else if (anomaly.timestamp > dayAgo) {
                classification.byTimeframe.today.push(anomaly);
            } else {
                classification.byTimeframe.older.push(anomaly);
            }
        });

        return classification;
    }

    /**
     * Update baseline metrics
     */
    private updateBaselines(): void {
        this.metricsHistory.forEach((history, metric) => {
            if (history.length < 10) return;

            const windowSize = Math.min(
                history.length,
                Math.floor((this.context.config.settings?.baselineWindow || 3600000) / 10000)
            );
            const recentHistory = history.slice(-windowSize);

            this.baselineMetrics.set(metric, {
                mean: this.statisticalAnalyzer.calculateMean(recentHistory),
                stdDev: this.statisticalAnalyzer.calculateStandardDeviation(recentHistory),
                min: Math.min(...recentHistory),
                max: Math.max(...recentHistory),
                percentile95: this.statisticalAnalyzer.calculatePercentile(recentHistory, 95),
                percentile99: this.statisticalAnalyzer.calculatePercentile(recentHistory, 99),
                sampleSize: recentHistory.length
            });
        });
    }

    /**
     * Get current metrics
     */
    private getCurrentMetrics(): Record<string, number> {
        const metrics: Record<string, number> = {};

        this.metricsHistory.forEach((history, metric) => {
            if (history.length > 0) {
                metrics[metric] = history[history.length - 1];
            }
        });

        return metrics;
    }

    /**
     * Get recent patterns
     */
    private getRecentPatterns(): string[] {
        // This would integrate with Pattern Recognition Agent
        // For now, return mock data
        return ['user-interaction', 'data-flow'];
    }

    /**
     * Calculate severity
     */
    private calculateSeverity(deviation: number, sensitivity: string): 'low' | 'medium' | 'high' | 'critical' {
        const absDeviation = Math.abs(deviation);
        const thresholds = {
            low: { low: 2, medium: 1.5, high: 1 },
            medium: { low: 3, medium: 2, high: 1.5 },
            high: { low: 4, medium: 3, high: 2 },
            critical: { low: 5, medium: 4, high: 3 }
        };

        const sensitivityThresholds = thresholds[sensitivity as keyof typeof thresholds] || thresholds.medium;

        if (absDeviation >= sensitivityThresholds.high) return 'critical';
        if (absDeviation >= sensitivityThresholds.medium) return 'high';
        if (absDeviation >= sensitivityThresholds.low) return 'medium';
        return 'low';
    }

    /**
     * Get sensitivity multiplier
     */
    private getSensitivityMultiplier(sensitivity: string): number {
        const multipliers = {
            low: 3,
            medium: 2,
            high: 1.5
        };
        return multipliers[sensitivity as keyof typeof multipliers] || 2;
    }

    /**
     * Get suggested actions
     */
    private getSuggestedActions(metric: string, deviation: number): string[] {
        const actions: string[] = [];

        if (metric.includes('error')) {
            actions.push('Check error logs', 'Review recent changes', 'Monitor system health');
        } else if (metric.includes('performance') || metric.includes('time')) {
            actions.push('Check system resources', 'Review performance metrics', 'Optimize slow operations');
        } else if (metric.includes('interaction')) {
            actions.push('Monitor user activity', 'Check for automation', 'Review UI changes');
        } else {
            actions.push(`Investigate ${metric} anomaly`, 'Check related metrics', 'Review system logs');
        }

        if (Math.abs(deviation) > 3) {
            actions.unshift('URGENT: Immediate investigation required');
        }

        return actions;
    }

    /**
     * Calculate value percentile
     */
    private calculateValuePercentile(value: number, history: number[]): number {
        const sorted = [...history].sort((a, b) => a - b);
        const index = sorted.findIndex(v => v >= value);
        return index === -1 ? 100 : (index / sorted.length) * 100;
    }

    /**
     * Interpret deviation
     */
    private interpretDeviation(metric: string, zScore: number, percentile: number): string {
        const direction = zScore > 0 ? 'above' : 'below';
        const magnitude = Math.abs(zScore);

        if (magnitude < 1) {
            return `${metric} is within normal range (${percentile.toFixed(1)}th percentile)`;
        } else if (magnitude < 2) {
            return `${metric} is moderately ${direction} average (${percentile.toFixed(1)}th percentile)`;
        } else if (magnitude < 3) {
            return `${metric} is significantly ${direction} average (${percentile.toFixed(1)}th percentile)`;
        } else {
            return `${metric} is extremely ${direction} average - potential anomaly (${percentile.toFixed(1)}th percentile)`;
        }
    }

    /**
     * Analyze trend
     */
    private analyzeTrend(history: number[]): any {
        if (history.length < 2) {
            return { slope: 0, intercept: 0, r2: 0, lastValue: history[0] || 0 };
        }

        // Simple linear regression
        const n = history.length;
        const x = Array.from({ length: n }, (_, i) => i);
        const y = history;

        const sumX = x.reduce((a, b) => a + b, 0);
        const sumY = y.reduce((a, b) => a + b, 0);
        const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
        const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);

        const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;

        // Calculate R-squared
        const yMean = sumY / n;
        const ssTotal = y.reduce((sum, yi) => sum + Math.pow(yi - yMean, 2), 0);
        const ssResidual = y.reduce((sum, yi, i) => {
            const predicted = slope * i + intercept;
            return sum + Math.pow(yi - predicted, 2);
        }, 0);
        const r2 = 1 - (ssResidual / ssTotal);

        return {
            slope,
            intercept,
            r2,
            lastValue: history[history.length - 1]
        };
    }

    /**
     * Check if value will exceed threshold
     */
    private willExceedThreshold(value: number, threshold: IAnomalyThreshold): boolean {
        return value > threshold.value * (1 + threshold.tolerance);
    }

    /**
     * Calculate time to threshold
     */
    private calculateTimeToThreshold(trend: any, threshold: IAnomalyThreshold): number {
        if (trend.slope <= 0) return Infinity;

        const thresholdValue = threshold.value * (1 + threshold.tolerance);
        const stepsToThreshold = (thresholdValue - trend.lastValue) / trend.slope;

        return stepsToThreshold * 60000; // Convert to milliseconds
    }

    /**
     * Calculate predicted severity
     */
    private calculatePredictedSeverity(predictedValue: number, threshold: IAnomalyThreshold): 'low' | 'medium' | 'high' | 'critical' {
        const exceedance = (predictedValue - threshold.value) / threshold.value;

        if (exceedance > 1) return 'critical';
        if (exceedance > 0.5) return 'high';
        if (exceedance > 0.2) return 'medium';
        return 'low';
    }

    /**
     * Add threshold
     */
    private addThreshold(threshold: IAnomalyThreshold): void {
        this.thresholds.set(threshold.metric, threshold);
    }

    /**
     * Update threshold
     */
    private updateThreshold(metric: string, threshold: Partial<IAnomalyThreshold>): boolean {
        const existing = this.thresholds.get(metric);
        if (!existing) return false;

        this.thresholds.set(metric, { ...existing, ...threshold });
        this.log('info', `Updated threshold for ${metric}`, { threshold });
        return true;
    }

    /**
     * Analyze anomalies
     */
    private async analyzeAnomalies(request: IAnalysisRequest): Promise<IAnalysisResult> {
        const startTime = Date.now();

        try {
            const anomalies = await this.detectAnomalies(request.data);

            // Apply constraints
            let results = anomalies;
            if (request.constraints) {
                if (request.constraints.confidenceThreshold) {
                    results = results.filter(a =>
                        a.confidence >= request.constraints!.confidenceThreshold!
                    );
                }
                if (request.constraints.maxResults) {
                    results = results.slice(0, request.constraints.maxResults);
                }
            }

            return {
                requestId: `anomaly-analysis-${Date.now()}`,
                timestamp: Date.now(),
                type: 'anomaly',
                success: true,
                results,
                metadata: {
                    processingTime: Date.now() - startTime,
                    modelsUsed: ['anomaly-detection-v1'],
                    dataPointsAnalyzed: Object.keys(request.data || {}).length
                }
            };

        } catch (error) {
            return {
                requestId: `anomaly-analysis-${Date.now()}`,
                timestamp: Date.now(),
                type: 'anomaly',
                success: false,
                results: [],
                metadata: {
                    processingTime: Date.now() - startTime,
                    modelsUsed: [],
                    dataPointsAnalyzed: 0
                },
                error: (error as Error).message
            };
        }
    }

    /**
     * Generate anomaly report
     */
    private generateAnomalyReport(): any {
        const anomalies = Array.from(this.anomalies.values());
        const now = Date.now();
        const hourAgo = now - 3600000;
        const dayAgo = now - 86400000;

        return {
            summary: {
                totalAnomalies: anomalies.length,
                recentAnomalies: anomalies.filter(a => a.timestamp > hourAgo).length,
                criticalAnomalies: anomalies.filter(a => a.severity === 'critical').length,
                resolvedAnomalies: 0, // Would track resolved anomalies
                averageConfidence: anomalies.reduce((sum, a) => sum + a.confidence, 0) / anomalies.length || 0
            },
            classification: this.classifyAnomalies(anomalies),
            topAnomalies: anomalies
                .sort((a, b) => {
                    // Sort by severity then confidence
                    const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
                    const severityDiff = severityOrder[b.severity] - severityOrder[a.severity];
                    return severityDiff !== 0 ? severityDiff : b.confidence - a.confidence;
                })
                .slice(0, 10),
            trends: {
                hourlyRate: anomalies.filter(a => a.timestamp > hourAgo).length,
                dailyRate: anomalies.filter(a => a.timestamp > dayAgo).length / 24,
                increasingMetrics: this.getIncreasingMetrics(),
                decreasingMetrics: this.getDecreasingMetrics()
            },
            predictions: this.predictAnomalies()
        };
    }

    /**
     * Get increasing metrics
     */
    private getIncreasingMetrics(): string[] {
        const increasing: string[] = [];

        this.metricsHistory.forEach((history, metric) => {
            if (history.length > 10) {
                const trend = this.analyzeTrend(history);
                if (trend.slope > 0 && trend.r2 > 0.5) {
                    increasing.push(metric);
                }
            }
        });

        return increasing;
    }

    /**
     * Get decreasing metrics
     */
    private getDecreasingMetrics(): string[] {
        const decreasing: string[] = [];

        this.metricsHistory.forEach((history, metric) => {
            if (history.length > 10) {
                const trend = this.analyzeTrend(history);
                if (trend.slope < 0 && trend.r2 > 0.5) {
                    decreasing.push(metric);
                }
            }
        });

        return decreasing;
    }

    /**
     * Start anomaly detection interval
     */
    private startAnomalyDetection(): void {
        setInterval(async () => {
            if (this.detectionEnabled) {
                await this.detectAnomalies();
                this.pruneOldAnomalies();
            }
        }, this.context.config.settings?.detectionInterval || 10000);
    }

    /**
     * Prune old anomalies
     */
    private pruneOldAnomalies(): void {
        const now = Date.now();
        const retentionMs = (this.context.config.settings?.anomalyRetentionHours || 24) * 3600000;

        const anomaliesToRemove: string[] = [];
        this.anomalies.forEach((anomaly, id) => {
            if (now - anomaly.timestamp > retentionMs) {
                anomaliesToRemove.push(id);
            }
        });

        anomaliesToRemove.forEach(id => this.anomalies.delete(id));

        if (anomaliesToRemove.length > 0) {
            this.log('info', `Pruned ${anomaliesToRemove.length} old anomalies`);
        }
    }

    /**
     * Broadcast anomaly
     */
    private async broadcastAnomaly(anomaly: IAnomaly): Promise<void> {
        await this.sendMessage(
            '*',
            IntelligenceMessageType.ANOMALY_DETECTED,
            { anomaly },
            anomaly.severity === 'critical' ? MessagePriority.CRITICAL :
                anomaly.severity === 'high' ? MessagePriority.HIGH :
                    MessagePriority.NORMAL
        );
    }

    /**
     * Shutdown the agent
     */
    protected async onShutdown(): Promise<void> {
        // Save anomalies for persistence
        const anomaliesArray = Array.from(this.anomalies.values());
        this.log('info', `Shutting down with ${anomaliesArray.length} anomalies`);

        // Clear data
        this.anomalies.clear();
        this.thresholds.clear();
        this.metricsHistory.clear();
        this.baselineMetrics.clear();

        this.log('info', 'Anomaly Detection Agent shut down');
    }

    /**
     * Health check
     */
    protected async onHealthCheck(): Promise<any> {
        const metrics = this.getCurrentMetrics();

        return {
            anomaliesDetected: this.anomalies.size,
            activeAnomalies: Array.from(this.anomalies.values()).filter(a =>
                Date.now() - a.timestamp < 3600000
            ).length,
            metricsTracked: this.metricsHistory.size,
            thresholdsDefined: this.thresholds.size,
            detectionEnabled: this.detectionEnabled,
            lastDetection: Math.max(...Array.from(this.anomalies.values()).map(a => a.timestamp)) || null,
            currentMetrics: Object.keys(metrics).length
        };
    }

    /**
     * Get agent configuration
     */
    public getConfig(): AgentConfig {
        return this.context.config;
    }

    /**
     * Get agent status
     */
    public getStatus(): string {
        return this.context.config.status;
    }

}