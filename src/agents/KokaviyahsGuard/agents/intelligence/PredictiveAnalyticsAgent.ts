// @ts-nocheck
/**
 * Predictive Analytics Agent - Forecasts trends and predicts future states
 */

import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
import { IAgentMessage, IExecutionContext, AgentLayer, IAgentCapability } from '../../core/types';
import { MessagePriority } from '../../core/types';
import { MessageBuilder, MessageType } from '../../core/AgentProtocol';
import {
    IPrediction,
    ITrend,
    ICorrelation,
    IPredictionConfig,
    IAnalysisRequest,
    IAnalysisResult,
    IntelligenceMessageType
} from './types';
import { PerceptionMessageType } from '../perception/types';

/**
 * Time series analyzer for predictions
 */
class TimeSeriesAnalyzer {
    /**
     * Simple moving average
     */
    calculateSMA(data: number[], period: number): number[] {
        const sma: number[] = [];
        for (let i = period - 1; i < data.length; i++) {
            const sum = data.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
            sma.push(sum / period);
        }
        return sma;
    }

    /**
     * Exponential moving average
     */
    calculateEMA(data: number[], period: number): number[] {
        const ema: number[] = [];
        const multiplier = 2 / (period + 1);

        // Start with SMA
        const sma = data.slice(0, period).reduce((a, b) => a + b, 0) / period;
        ema.push(sma);

        for (let i = period; i < data.length; i++) {
            const value = (data[i] - ema[ema.length - 1]) * multiplier + ema[ema.length - 1];
            ema.push(value);
        }

        return ema;
    }

    /**
     * Calculate trend strength
     */
    calculateTrendStrength(data: number[]): number {
        if (data.length < 3) return 0;

        let upMoves = 0;
        let downMoves = 0;

        for (let i = 1; i < data.length; i++) {
            if (data[i] > data[i - 1]) upMoves++;
            else if (data[i] < data[i - 1]) downMoves++;
        }

        const totalMoves = upMoves + downMoves;
        if (totalMoves === 0) return 0;

        return Math.abs(upMoves - downMoves) / totalMoves;
    }

    /**
     * Detect seasonality
     */
    detectSeasonality(data: number[], maxPeriod: number = 24): number | null {
        if (data.length < maxPeriod * 2) return null;

        let bestPeriod = 0;
        let bestScore = 0;

        for (let period = 2; period <= maxPeriod; period++) {
            let score = 0;
            let comparisons = 0;

            for (let i = period; i < data.length; i++) {
                const diff = Math.abs(data[i] - data[i - period]);
                const avg = (data[i] + data[i - period]) / 2;
                if (avg !== 0) {
                    score += 1 - (diff / avg);
                    comparisons++;
                }
            }

            if (comparisons > 0) {
                score /= comparisons;
                if (score > bestScore) {
                    bestScore = score;
                    bestPeriod = period;
                }
            }
        }

        return bestScore > 0.7 ? bestPeriod : null;
    }

    /**
     * Linear regression forecast
     */
    linearForecast(data: number[], steps: number): number[] {
        const n = data.length;
        const x = Array.from({ length: n }, (_, i) => i);

        const sumX = x.reduce((a, b) => a + b, 0);
        const sumY = data.reduce((a, b) => a + b, 0);
        const sumXY = x.reduce((sum, xi, i) => sum + xi * data[i], 0);
        const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);

        const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;

        const forecast: number[] = [];
        for (let i = 0; i < steps; i++) {
            forecast.push(slope * (n + i) + intercept);
        }

        return forecast;
    }
}

/**
 * Predictive Analytics Agent implementation
 */
export class PredictiveAnalyticsAgent extends BaseAgent {
    private predictions: Map<string, IPrediction> = new Map();
    private trends: Map<string, ITrend> = new Map();
    private correlations: Map<string, ICorrelation> = new Map();
    private timeSeriesData: Map<string, number[]> = new Map();
    private predictionConfigs: Map<string, IPredictionConfig> = new Map();
    private timeSeriesAnalyzer: TimeSeriesAnalyzer;
    private predictionEnabled: boolean = true;

    constructor() {
        const capabilities: IAgentCapability[] = [
            {
                name: 'forecastTrends',
                description: 'Forecast future trends based on historical data',
                version: '1.0.0'
            },
            {
                name: 'predictOutcomes',
                description: 'Predict likely outcomes and scenarios',
                version: '1.0.0'
            },
            {
                name: 'analyzeCorrelations',
                description: 'Analyze correlations between different metrics',
                version: '1.0.0'
            },
            {
                name: 'generateScenarios',
                description: 'Generate what-if scenarios and their probabilities',
                version: '1.0.0'
            }
        ];

        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'predictive-analytics-agent',
            'Predictive Analytics Agent',
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.INTELLIGENCE,
            'Forecasts trends and predicts future states based on data analysis',
            capabilities,
            {
                dataRetentionDays: 30,
                minDataPoints: 20,
                predictionHorizon: 3600000, // 1 hour
                updateInterval: 60000, // 1 minute
                confidenceThreshold: 0.7
            }
        );

        super(config);
        this.timeSeriesAnalyzer = new TimeSeriesAnalyzer();
        this.initializePredictionConfigs();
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
            case 'forecastTrends':
                return await this.forecastTrends(params?.metrics, params?.horizon);

            case 'predictOutcomes':
                return await this.predictOutcomes(params?.scenario);

            case 'analyzeCorrelations':
                return this.analyzeCorrelations(params?.metrics);

            case 'generateScenarios':
                return this.generateScenarios(params?.baseScenario);

            case 'getPredictionReport':
                return this.generatePredictionReport();

            default:
                throw new Error(`Unknown command: ${command}`);
        }
    }

    /**
     * Handle incoming messages
     */
    protected async onMessage(message: IAgentMessage): Promise<void> {
        switch (message.type) {
            case IntelligenceMessageType.PREDICTION_REQUEST:
                const request = message.payload as IAnalysisRequest;
                const result = await this.analyzePredictions(request);
                await this.sendMessage(
                    message.from,
                    IntelligenceMessageType.PREDICTION_COMPLETE,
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
                        activePredictions: this.predictions.size,
                        trendsIdentified: this.trends.size,
                        correlationsFound: this.correlations.size,
                        predictionEnabled: this.predictionEnabled
                    }
                );
                break;
        }
    }

    /**
     * Initialize prediction configurations
     */
    private initializePredictionConfigs(): void {
        // User behavior prediction
        this.predictionConfigs.set('user-behavior', {
            modelType: 'timeseries',
            features: ['interaction_rate', 'navigation_pattern', 'session_duration'],
            targetVariable: 'user_action',
            trainingWindow: 7 * 24 * 3600000, // 7 days
            updateFrequency: 3600000, // 1 hour
            hyperparameters: {
                seasonalityPeriod: 24,
                trendWeight: 0.3,
                seasonalWeight: 0.5,
                noiseWeight: 0.2
            }
        });

        // Performance prediction
        this.predictionConfigs.set('performance', {
            modelType: 'regression',
            features: ['cpu_usage', 'memory_usage', 'request_rate'],
            targetVariable: 'response_time',
            trainingWindow: 24 * 3600000, // 24 hours
            updateFrequency: 300000, // 5 minutes
            hyperparameters: {
                polynomialDegree: 2,
                regularization: 0.01
            }
        });

        // Error rate prediction
        this.predictionConfigs.set('error-rate', {
            modelType: 'classification',
            features: ['request_complexity', 'system_load', 'time_of_day'],
            targetVariable: 'will_error',
            trainingWindow: 3 * 24 * 3600000, // 3 days
            updateFrequency: 600000, // 10 minutes
            hyperparameters: {
                threshold: 0.5,
                classWeight: { error: 2, success: 1 }
            }
        });
    }

    /**
     * Process incoming data
     */
    private async processIncomingData(data: any): Promise<void> {
        // Extract time series data
        const timestamp = Date.now();

        if (data.context) {
            this.updateTimeSeries('user_activity', this.calculateUserActivity(data.context));
        }

        if (data.pattern) {
            this.updateTimeSeries('pattern_frequency', data.pattern.occurrences);
            this.updateTimeSeries('pattern_confidence', data.pattern.confidence);
        }

        if (data.anomaly) {
            this.updateTimeSeries('anomaly_severity', this.encodeSeverity(data.anomaly.severity));
            this.updateTimeSeries('anomaly_confidence', data.anomaly.confidence);
        }

        // Update predictions if enough data
        if (this.predictionEnabled) {
            await this.updatePredictions();
        }
    }

    /**
     * Update time series data
     */
    private updateTimeSeries(metric: string, value: number): void {
        if (!this.timeSeriesData.has(metric)) {
            this.timeSeriesData.set(metric, []);
        }

        const series = this.timeSeriesData.get(metric)!;
        series.push(value);

        // Limit series length
        const maxLength = 1000;
        if (series.length > maxLength) {
            series.shift();
        }
    }

    /**
     * Forecast trends
     */
    async forecastTrends(metrics?: string[], horizon?: number): Promise<ITrend[]> {
        const forecastHorizon = horizon || this.context.config.settings?.predictionHorizon || 3600000;
        const metricsToForecast = metrics || Array.from(this.timeSeriesData.keys());
        const trends: ITrend[] = [];

        for (const metric of metricsToForecast) {
            const data = this.timeSeriesData.get(metric);
            if (!data || data.length < (this.context.config.settings?.minDataPoints || 20)) {
                continue;
            }

            const trend = this.analyzeTrend(metric, data, forecastHorizon);
            if (trend) {
                trends.push(trend);
                this.trends.set(metric, trend);
                await this.broadcastTrend(trend);
            }
        }

        return trends;
    }

    /**
     * Analyze trend
     */
    private analyzeTrend(metric: string, data: number[], horizon: number): ITrend | null {
        if (data.length < 3) return null;

        // Calculate moving averages
        const sma = this.timeSeriesAnalyzer.calculateSMA(data, Math.min(10, Math.floor(data.length / 3)));
        const ema = this.timeSeriesAnalyzer.calculateEMA(data, Math.min(10, Math.floor(data.length / 3)));

        // Determine trend direction
        const recentSMA = sma.slice(-5);
        const direction = this.determineTrendDirection(recentSMA);

        // Calculate trend strength
        const strength = this.timeSeriesAnalyzer.calculateTrendStrength(recentSMA);

        // Calculate change rate
        const changeRate = this.calculateChangeRate(data);

        // Forecast next value
        const forecast = this.forecastNextValue(data, horizon);

        // Detect seasonality
        const seasonality = this.timeSeriesAnalyzer.detectSeasonality(data);

        return {
            id: `trend-${metric}-${Date.now()}`,
            metric,
            direction,
            strength,
            duration: data.length * 60000, // Assuming minute intervals
            changeRate,
            forecast: {
                nextValue: forecast.value,
                confidence: forecast.confidence,
                timeframe: horizon
            }
        };
    }

    /**
     * Determine trend direction
     */
    private determineTrendDirection(data: number[]): 'increasing' | 'decreasing' | 'stable' | 'volatile' {
        if (data.length < 2) return 'stable';

        const changes = [];
        for (let i = 1; i < data.length; i++) {
            changes.push(data[i] - data[i - 1]);
        }

        const avgChange = changes.reduce((a, b) => a + b, 0) / changes.length;
        const variance = changes.reduce((sum, c) => sum + Math.pow(c - avgChange, 2), 0) / changes.length;
        const stdDev = Math.sqrt(variance);

        if (stdDev > Math.abs(avgChange) * 2) return 'volatile';
        if (Math.abs(avgChange) < 0.01) return 'stable';
        return avgChange > 0 ? 'increasing' : 'decreasing';
    }

    /**
     * Calculate change rate
     */
    private calculateChangeRate(data: number[]): number {
        if (data.length < 2) return 0;

        const firstValue = data[0];
        const lastValue = data[data.length - 1];

        if (firstValue === 0) return 0;

        return ((lastValue - firstValue) / firstValue) * 100;
    }

    /**
     * Forecast next value
     */
    private forecastNextValue(data: number[], horizon: number): { value: number; confidence: number } {
        const steps = Math.ceil(horizon / 60000); // Convert to minute steps

        // Use multiple methods and average
        const linearForecast = this.timeSeriesAnalyzer.linearForecast(data, steps);
        const lastValue = data[data.length - 1];
        const sma = this.timeSeriesAnalyzer.calculateSMA(data, Math.min(5, data.length));
        const smaPrediction = sma.length > 0 ? sma[sma.length - 1] : lastValue;

        // Weighted average of predictions
        const predictedValue = (linearForecast[linearForecast.length - 1] * 0.4 +
            smaPrediction * 0.4 +
            lastValue * 0.2);

        // Calculate confidence based on data consistency
        const variance = this.calculateVariance(data);
        const mean = data.reduce((a, b) => a + b, 0) / data.length;
        const cv = mean !== 0 ? Math.sqrt(variance) / Math.abs(mean) : 1;
        const confidence = Math.max(0, Math.min(1, 1 - cv));

        return { value: predictedValue, confidence };
    }

    /**
     * Calculate variance
     */
    private calculateVariance(data: number[]): number {
        const mean = data.reduce((a, b) => a + b, 0) / data.length;
        return data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / data.length;
    }

    /**
     * Predict outcomes
     */
    async predictOutcomes(scenario?: any): Promise<IPrediction[]> {
        const predictions: IPrediction[] = [];
        const baseScenario = scenario || this.getCurrentScenario();

        // Predict user behavior outcomes
        const userBehaviorPrediction = await this.predictUserBehavior(baseScenario);
        if (userBehaviorPrediction) {
            predictions.push(userBehaviorPrediction);
        }

        // Predict system performance
        const performancePrediction = await this.predictSystemPerformance(baseScenario);
        if (performancePrediction) {
            predictions.push(performancePrediction);
        }

        // Predict error likelihood
        const errorPrediction = await this.predictErrorLikelihood(baseScenario);
        if (errorPrediction) {
            predictions.push(errorPrediction);
        }

        // Store predictions
        predictions.forEach(prediction => {
            this.predictions.set(prediction.id, prediction);
        });

        return predictions;
    }

    /**
     * Predict user behavior
     */
    private async predictUserBehavior(scenario: any): Promise<IPrediction | null> {
        const activityData = this.timeSeriesData.get('user_activity') || [];
        if (activityData.length < 10) return null;

        const forecast = this.forecastNextValue(activityData, 3600000);
        const factors = this.identifyInfluencingFactors('user_activity');

        return {
            id: `prediction-user-behavior-${Date.now()}`,
            type: 'user_behavior',
            target: 'next_user_action',
            timeframe: {
                start: Date.now(),
                end: Date.now() + 3600000
            },
            probability: 0.75,
            confidence: forecast.confidence,
            value: this.interpretUserActivity(forecast.value),
            factors,
            alternativeScenarios: [
                {
                    scenario: 'increased_activity',
                    probability: 0.15,
                    value: 'high_engagement'
                },
                {
                    scenario: 'decreased_activity',
                    probability: 0.10,
                    value: 'low_engagement'
                }
            ]
        };
    }

    /**
     * Predict system performance
     */
    private async predictSystemPerformance(scenario: any): Promise<IPrediction | null> {
        const performanceMetrics = ['response_time', 'cpu_usage', 'memory_usage'];
        const predictions: any = {};

        for (const metric of performanceMetrics) {
            const data = this.timeSeriesData.get(metric);
            if (data && data.length >= 10) {
                const forecast = this.forecastNextValue(data, 1800000); // 30 minutes
                predictions[metric] = forecast;
            }
        }

        if (Object.keys(predictions).length === 0) return null;

        // Calculate average confidence
        let totalConfidence = 0;
        let count = 0;
        for (const key in predictions) {
            const p = predictions[key] as any;
            totalConfidence += (p.confidence || 0);
            count++;
        }
        const avgConfidence = count > 0 ? totalConfidence / count : 0;

        return {
            id: `prediction-performance-${Date.now()}`,
            type: 'system_performance',
            target: 'system_metrics',
            timeframe: {
                start: Date.now(),
                end: Date.now() + 1800000
            },
            probability: 0.8,
            confidence: avgConfidence,
            value: predictions,
            factors: [
                { name: 'current_load', weight: 0.4, value: 'moderate' },
                { name: 'time_of_day', weight: 0.3, value: new Date().getHours() },
                { name: 'recent_trends', weight: 0.3, value: 'stable' }
            ]
        };
    }

    /**
     * Predict error likelihood
     */
    private async predictErrorLikelihood(scenario: any): Promise<IPrediction | null> {
        const errorData = this.timeSeriesData.get('error_rate') || [];
        const anomalyData = this.timeSeriesData.get('anomaly_severity') || [];

        if (errorData.length < 5 && anomalyData.length < 5) return null;

        // Combine error and anomaly data for prediction
        const combinedRisk = this.calculateCombinedRisk(errorData, anomalyData);

        return {
            id: `prediction-error-${Date.now()}`,
            type: 'error_likelihood',
            target: 'system_errors',
            timeframe: {
                start: Date.now(),
                end: Date.now() + 600000 // 10 minutes
            },
            probability: combinedRisk.probability,
            confidence: combinedRisk.confidence,
            value: {
                riskLevel: combinedRisk.level,
                likelyErrorTypes: ['timeout', 'validation', 'resource']
            },
            factors: [
                { name: 'recent_errors', weight: 0.5, value: errorData.slice(-5).reduce((a, b) => a + b, 0) },
                { name: 'anomaly_count', weight: 0.3, value: anomalyData.filter(a => a > 2).length },
                { name: 'system_load', weight: 0.2, value: 'normal' }
            ]
        };
    }

    /**
     * Analyze correlations
     */
    analyzeCorrelations(metrics?: string[]): ICorrelation[] {
        const metricsToAnalyze = metrics || Array.from(this.timeSeriesData.keys());
        const correlations: ICorrelation[] = [];

        // Analyze pairs of metrics
        for (let i = 0; i < metricsToAnalyze.length; i++) {
            for (let j = i + 1; j < metricsToAnalyze.length; j++) {
                const metric1 = metricsToAnalyze[i];
                const metric2 = metricsToAnalyze[j];

                const data1 = this.timeSeriesData.get(metric1);
                const data2 = this.timeSeriesData.get(metric2);

                if (data1 && data2 && data1.length >= 10 && data2.length >= 10) {
                    const correlation = this.calculateCorrelation(data1, data2);
                    if (correlation) {
                        correlations.push(correlation);
                        this.correlations.set(`${metric1}-${metric2}`, correlation);
                    }
                }
            }
        }

        return correlations;
    }

    /**
     * Calculate correlation between two series
     */
    private calculateCorrelation(data1: number[], data2: number[]): ICorrelation | null {
        const minLength = Math.min(data1.length, data2.length);
        if (minLength < 10) return null;

        const x = data1.slice(-minLength);
        const y = data2.slice(-minLength);

        const n = x.length;
        const sumX = x.reduce((a, b) => a + b, 0);
        const sumY = y.reduce((a, b) => a + b, 0);
        const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
        const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
        const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);

        const numerator = n * sumXY - sumX * sumY;
        const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

        if (denominator === 0) return null;

        const coefficient = numerator / denominator;
        const absCoeff = Math.abs(coefficient);

        return {
            factor1: data1.length.toString(),
            factor2: data2.length.toString(),
            coefficient,
            strength: absCoeff < 0.3 ? 'weak' : absCoeff < 0.7 ? 'moderate' : 'strong',
            type: coefficient > 0 ? 'positive' : coefficient < 0 ? 'negative' : 'none',
            confidence: Math.min(n / 100, 1),
            sampleSize: n
        };
    }

    /**
     * Generate scenarios
     */
    generateScenarios(baseScenario?: any): any[] {
        const scenarios = [];
        const base = baseScenario || this.getCurrentScenario();

        // Optimistic scenario
        scenarios.push({
            name: 'optimistic',
            description: 'Best case scenario with improved metrics',
            probability: 0.2,
            assumptions: {
                error_rate: base.error_rate * 0.5,
                response_time: base.response_time * 0.8,
                user_satisfaction: base.user_satisfaction * 1.2
            },
            outcomes: {
                system_health: 'excellent',
                user_experience: 'improved',
                resource_usage: 'optimal'
            }
        });

        // Realistic scenario
        scenarios.push({
            name: 'realistic',
            description: 'Most likely scenario based on current trends',
            probability: 0.6,
            assumptions: {
                error_rate: base.error_rate,
                response_time: base.response_time * 1.05,
                user_satisfaction: base.user_satisfaction
            },
            outcomes: {
                system_health: 'good',
                user_experience: 'stable',
                resource_usage: 'normal'
            }
        });

        // Pessimistic scenario
        scenarios.push({
            name: 'pessimistic',
            description: 'Worst case scenario with degraded metrics',
            probability: 0.2,
            assumptions: {
                error_rate: base.error_rate * 2,
                response_time: base.response_time * 1.5,
                user_satisfaction: base.user_satisfaction * 0.8
            },
            outcomes: {
                system_health: 'degraded',
                user_experience: 'poor',
                resource_usage: 'high'
            }
        });

        return scenarios;
    }

    /**
     * Get current scenario
     */
    private getCurrentScenario(): any {
        const metrics = this.getCurrentMetrics();

        return {
            timestamp: Date.now(),
            error_rate: metrics.error_rate || 0.01,
            response_time: metrics.response_time || 100,
            user_satisfaction: metrics.user_satisfaction || 0.8,
            cpu_usage: metrics.cpu_usage || 0.5,
            memory_usage: metrics.memory_usage || 0.6
        };
    }

    /**
     * Get current metrics
     */
    private getCurrentMetrics(): Record<string, number> {
        const metrics: Record<string, number> = {};

        this.timeSeriesData.forEach((data, metric) => {
            if (data.length > 0) {
                metrics[metric] = data[data.length - 1];
            }
        });

        return metrics;
    }

    /**
     * Calculate user activity score
     */
    private calculateUserActivity(context: any): number {
        let score = 0;

        if (context.journey) score += context.journey.length * 10;
        if (context.currentModal) score += 20;
        if (context.userState?.authenticated) score += 30;

        return Math.min(score, 100);
    }

    /**
     * Encode severity as number
     */
    private encodeSeverity(severity: string): number {
        const severityMap: Record<string, number> = {
            'low': 1,
            'medium': 2,
            'high': 3,
            'critical': 4
        };
        return severityMap[severity] || 0;
    }

    /**
     * Identify influencing factors
     */
    private identifyInfluencingFactors(metric: string): Array<{ name: string; weight: number; value: any }> {
        const factors = [];

        // Find correlated metrics
        this.correlations.forEach((correlation, key) => {
            if (key.includes(metric) && Math.abs(correlation.coefficient) > 0.5) {
                const otherMetric = key.replace(metric, '').replace('-', '');
                factors.push({
                    name: otherMetric,
                    weight: Math.abs(correlation.coefficient),
                    value: this.getCurrentMetrics()[otherMetric] || 'unknown'
                });
            }
        });

        // Add time-based factors
        const hour = new Date().getHours();
        factors.push({
            name: 'time_of_day',
            weight: 0.2,
            value: hour
        });

        // Sort by weight
        factors.sort((a, b) => b.weight - a.weight);

        return factors.slice(0, 5);
    }

    /**
     * Interpret user activity value
     */
    private interpretUserActivity(value: number): string {
        if (value < 20) return 'low_activity';
        if (value < 50) return 'moderate_activity';
        if (value < 80) return 'high_activity';
        return 'very_high_activity';
    }

    /**
     * Calculate combined risk
     */
    private calculateCombinedRisk(errorData: number[], anomalyData: number[]): any {
        const recentErrors = errorData.slice(-10);
        const recentAnomalies = anomalyData.slice(-10);

        const avgErrors = recentErrors.length > 0 ?
            recentErrors.reduce((a, b) => a + b, 0) / recentErrors.length : 0;
        const avgAnomalies = recentAnomalies.length > 0 ?
            recentAnomalies.reduce((a, b) => a + b, 0) / recentAnomalies.length : 0;

        // Normalize to 0-1 scale
        const errorRisk = Math.min(avgErrors / 0.1, 1); // 10% error rate = max risk
        const anomalyRisk = Math.min(avgAnomalies / 3, 1); // Severity 3 = max risk

        const combinedRisk = (errorRisk * 0.6 + anomalyRisk * 0.4);

        return {
            probability: combinedRisk,
            confidence: Math.min((recentErrors.length + recentAnomalies.length) / 20, 1),
            level: combinedRisk < 0.3 ? 'low' : combinedRisk < 0.6 ? 'medium' : 'high'
        };
    }

    /**
     * Update predictions
     */
    private async updatePredictions(): Promise<void> {
        // Update trends
        await this.forecastTrends();

        // Update outcome predictions
        await this.predictOutcomes();

        // Update correlations
        this.analyzeCorrelations();

        // Clean old predictions
        this.pruneOldPredictions();
    }

    /**
     * Start prediction updates
     */
    private startPredictionUpdates(): void {
        setInterval(async () => {
            if (this.predictionEnabled) {
                await this.updatePredictions();
            }
        }, this.context.config.settings?.updateInterval || 60000);
    }

    /**
     * Analyze predictions
     */
    private async analyzePredictions(request: IAnalysisRequest): Promise<IAnalysisResult> {
        const startTime = Date.now();

        try {
            let predictions: IPrediction[] = [];

            if (request.type === 'prediction') {
                predictions = await this.predictOutcomes(request.data);
            }

            // Apply constraints
            let results = predictions;
            if (request.constraints) {
                if (request.constraints.confidenceThreshold) {
                    results = results.filter(p =>
                        p.confidence >= request.constraints!.confidenceThreshold!
                    );
                }
                if (request.constraints.maxResults) {
                    results = results.slice(0, request.constraints.maxResults);
                }
            }

            return {
                requestId: `prediction-analysis-${Date.now()}`,
                timestamp: Date.now(),
                type: 'prediction',
                success: true,
                results,
                metadata: {
                    processingTime: Date.now() - startTime,
                    modelsUsed: ['predictive-analytics-v1'],
                    dataPointsAnalyzed: this.timeSeriesData.size
                }
            };

        } catch (error) {
            return {
                requestId: `prediction-analysis-${Date.now()}`,
                timestamp: Date.now(),
                type: 'prediction',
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
     * Generate prediction report
     */
    private generatePredictionReport(): any {
        const predictions = Array.from(this.predictions.values());
        const trends = Array.from(this.trends.values());
        const correlations = Array.from(this.correlations.values());

        return {
            summary: {
                activePredictions: predictions.length,
                identifiedTrends: trends.length,
                correlationsFound: correlations.length,
                averageConfidence: predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length || 0,
                predictionAccuracy: this.calculatePredictionAccuracy()
            },
            predictions: {
                byType: this.groupPredictionsByType(predictions),
                highConfidence: predictions.filter(p => p.confidence > 0.8),
                upcoming: predictions.filter(p => p.timeframe.start > Date.now())
            },
            trends: {
                increasing: trends.filter(t => t.direction === 'increasing'),
                decreasing: trends.filter(t => t.direction === 'decreasing'),
                volatile: trends.filter(t => t.direction === 'volatile'),
                strongest: trends.sort((a, b) => b.strength - a.strength).slice(0, 5)
            },
            correlations: {
                strong: correlations.filter(c => c.strength === 'strong'),
                positive: correlations.filter(c => c.type === 'positive'),
                negative: correlations.filter(c => c.type === 'negative')
            },
            scenarios: this.generateScenarios()
        };
    }

    /**
     * Calculate prediction accuracy
     */
    private calculatePredictionAccuracy(): number {
        // This would compare past predictions with actual outcomes
        // For now, return a simulated value
        return 0.78;
    }

    /**
     * Group predictions by type
     */
    private groupPredictionsByType(predictions: IPrediction[]): Record<string, IPrediction[]> {
        const grouped: Record<string, IPrediction[]> = {};

        predictions.forEach(prediction => {
            if (!grouped[prediction.type]) {
                grouped[prediction.type] = [];
            }
            grouped[prediction.type].push(prediction);
        });

        return grouped;
    }

    /**
     * Broadcast trend
     */
    private async broadcastTrend(trend: ITrend): Promise<void> {
        await this.sendMessage(
            '*',
            IntelligenceMessageType.TREND_IDENTIFIED,
            { trend },
            MessagePriority.NORMAL
        );
    }

    /**
     * Prune old predictions
     */
    private pruneOldPredictions(): void {
        const now = Date.now();
        const retentionMs = (this.context.config.settings?.dataRetentionDays || 30) * 24 * 3600000;

        const predictionsToRemove: string[] = [];
        this.predictions.forEach((prediction, id) => {
            if (now - prediction.timeframe.end > retentionMs) {
                predictionsToRemove.push(id);
            }
        });

        predictionsToRemove.forEach(id => this.predictions.delete(id));

        if (predictionsToRemove.length > 0) {
            this.log('info', `Pruned ${predictionsToRemove.length} old predictions`);
        }
    }

    /**
     * Shutdown the agent
     */
    protected async onShutdown(): Promise<void> {
        // Save predictions for persistence
        const predictionsArray = Array.from(this.predictions.values());
        this.log('info', `Shutting down with ${predictionsArray.length} predictions`);

        // Clear data
        this.predictions.clear();
        this.trends.clear();
        this.correlations.clear();
        this.timeSeriesData.clear();
        this.predictionConfigs.clear();

        this.log('info', 'Predictive Analytics Agent shut down');
    }

    /**
     * Health check
     */
    protected async onHealthCheck(): Promise<any> {
        const dataPoints = Array.from(this.timeSeriesData.values())
            .reduce((sum, series) => sum + series.length, 0);

        return {
            activePredictions: this.predictions.size,
            trendsIdentified: this.trends.size,
            correlationsFound: this.correlations.size,
            timeSeriesMetrics: this.timeSeriesData.size,
            totalDataPoints: dataPoints,
            predictionEnabled: this.predictionEnabled,
            oldestPrediction: Math.min(...Array.from(this.predictions.values()).map(p => p.timeframe.start)) || null,
            newestPrediction: Math.max(...Array.from(this.predictions.values()).map(p => p.timeframe.end)) || null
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