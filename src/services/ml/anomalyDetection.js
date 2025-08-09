import * as tf from '@tensorflow/tfjs';
import { ss } from './mockML';
const { mean, standardDeviation } = ss;
// Anomaly Detection System for Claims
export class AnomalyDetectionSystem {
    constructor() {
        Object.defineProperty(this, "autoencoder", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "threshold", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0.05
        });
        Object.defineProperty(this, "historicalData", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "normalizedParams", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: { mean: [], std: [] }
        });
        this.initializeAutoencoder();
    }
    async initializeAutoencoder() {
        const encoderLayers = [
            tf.layers.dense({ inputShape: [15], units: 32, activation: 'relu' }),
            tf.layers.dense({ units: 16, activation: 'relu' }),
            tf.layers.dense({ units: 8, activation: 'relu' }) // Bottleneck
        ];
        const decoderLayers = [
            tf.layers.dense({ units: 16, activation: 'relu' }),
            tf.layers.dense({ units: 32, activation: 'relu' }),
            tf.layers.dense({ units: 15, activation: 'sigmoid' })
        ];
        this.autoencoder = tf.sequential({
            layers: [...encoderLayers, ...decoderLayers]
        });
        this.autoencoder.compile({
            optimizer: tf.train.adam(0.001),
            loss: 'meanSquaredError'
        });
    }
    async detectAnomalies(claimData) {
        // Convert claim data to feature vector
        const features = this.extractFeatures(claimData);
        // Normalize features
        const normalizedFeatures = this.normalizeFeatures(features);
        // Create tensor
        const inputTensor = tf.tensor2d([normalizedFeatures], [1, 15]);
        // Get reconstruction
        const reconstruction = this.autoencoder.predict(inputTensor);
        // Calculate reconstruction error
        const error = tf.losses.meanSquaredError(inputTensor, reconstruction);
        const anomalyScore = await error.data();
        // Clean up tensors
        inputTensor.dispose();
        reconstruction.dispose();
        error.dispose();
        // Determine if anomaly
        const isAnomaly = anomalyScore[0] > this.threshold;
        // Analyze anomaly type and features
        const analysis = this.analyzeAnomaly(claimData, features, anomalyScore[0]);
        return {
            isAnomaly,
            anomalyScore: anomalyScore[0],
            anomalyType: analysis.type,
            riskLevel: analysis.riskLevel,
            anomalousFeatures: analysis.features,
            recommendations: analysis.recommendations
        };
    }
    extractFeatures(data) {
        return [
            data.amount,
            data.processingTime,
            data.documentCount,
            data.modificationCount,
            data.userAccessCount,
            data.timeOfDay,
            data.dayOfWeek,
            data.providerFrequency,
            data.diagnosisRarity,
            data.procedureComplexity,
            data.patientClaimHistory,
            data.geographicRisk,
            data.seasonalFactor,
            data.payerResponseTime,
            data.priorAuthRequired ? 1 : 0
        ];
    }
    normalizeFeatures(features) {
        // Simple min-max normalization
        const normalized = features.map((value, index) => {
            const max = this.getFeatureMax(index);
            const min = this.getFeatureMin(index);
            return (value - min) / (max - min);
        });
        return normalized;
    }
    getFeatureMax(index) {
        const maxValues = [
            100000, // amount
            30, // processingTime
            20, // documentCount
            10, // modificationCount
            50, // userAccessCount
            24, // timeOfDay
            7, // dayOfWeek
            100, // providerFrequency
            1, // diagnosisRarity
            1, // procedureComplexity
            50, // patientClaimHistory
            1, // geographicRisk
            1, // seasonalFactor
            30, // payerResponseTime
            1 // priorAuthRequired
        ];
        return maxValues[index];
    }
    getFeatureMin(index) {
        const minValues = [
            0, // amount
            0, // processingTime
            0, // documentCount
            0, // modificationCount
            0, // userAccessCount
            0, // timeOfDay
            1, // dayOfWeek
            0, // providerFrequency
            0, // diagnosisRarity
            0, // procedureComplexity
            0, // patientClaimHistory
            0, // geographicRisk
            0, // seasonalFactor
            0, // payerResponseTime
            0 // priorAuthRequired
        ];
        return minValues[index];
    }
    analyzeAnomaly(data, features, score) {
        const anomalousFeatures = [];
        let anomalyType = 'general';
        // Check for specific anomaly patterns
        if (data.amount > 50000) {
            anomalousFeatures.push({ feature: 'Unusually high claim amount', deviation: 85 });
            anomalyType = 'high-value';
        }
        if (data.modificationCount > 5) {
            anomalousFeatures.push({ feature: 'Excessive modifications', deviation: 70 });
            anomalyType = 'suspicious-activity';
        }
        if (data.userAccessCount > 20) {
            anomalousFeatures.push({ feature: 'Unusual access pattern', deviation: 65 });
        }
        if (data.processingTime < 1) {
            anomalousFeatures.push({ feature: 'Abnormally fast processing', deviation: 80 });
            anomalyType = 'automated-fraud';
        }
        if (data.timeOfDay < 6 || data.timeOfDay > 22) {
            anomalousFeatures.push({ feature: 'Off-hours submission', deviation: 40 });
        }
        // Determine risk level
        let riskLevel;
        if (score > 0.15) {
            riskLevel = 'critical';
        }
        else if (score > 0.1) {
            riskLevel = 'high';
        }
        else if (score > 0.05) {
            riskLevel = 'medium';
        }
        else {
            riskLevel = 'low';
        }
        // Generate recommendations
        const recommendations = this.generateRecommendations(anomalyType, anomalousFeatures, riskLevel);
        return {
            type: anomalyType,
            riskLevel,
            features: anomalousFeatures,
            recommendations
        };
    }
    generateRecommendations(type, features, riskLevel) {
        const recommendations = [];
        if (riskLevel === 'critical' || riskLevel === 'high') {
            recommendations.push('Flag for immediate manual review');
            recommendations.push('Suspend automatic processing');
        }
        switch (type) {
            case 'high-value':
                recommendations.push('Verify provider credentials');
                recommendations.push('Request additional documentation');
                recommendations.push('Confirm medical necessity');
                break;
            case 'suspicious-activity':
                recommendations.push('Review user access logs');
                recommendations.push('Check for data tampering');
                recommendations.push('Verify all modifications');
                break;
            case 'automated-fraud':
                recommendations.push('Investigate submission source');
                recommendations.push('Check for bot activity');
                recommendations.push('Verify claim authenticity');
                break;
        }
        if (features.some(f => f.feature.includes('access pattern'))) {
            recommendations.push('Review user permissions');
            recommendations.push('Check for compromised accounts');
        }
        return recommendations;
    }
    // Pattern-based anomaly detection for time series
    async detectTimeSeriesAnomalies(claimVolumes, timeWindow = 24) {
        const anomalies = [];
        // Calculate moving average and standard deviation
        const windowSize = Math.min(timeWindow, claimVolumes.length);
        const movingAverages = [];
        const movingStds = [];
        for (let i = windowSize; i < claimVolumes.length; i++) {
            const window = claimVolumes.slice(i - windowSize, i);
            const avg = mean(window);
            const std = standardDeviation(window);
            movingAverages.push(avg);
            movingStds.push(std);
            // Check if current value is anomalous
            const currentValue = claimVolumes[i];
            const zScore = Math.abs((currentValue - avg) / std);
            if (zScore > 3) {
                anomalies.push({
                    timestamp: i,
                    value: currentValue,
                    expectedRange: {
                        min: avg - 2 * std,
                        max: avg + 2 * std
                    },
                    severity: zScore > 4 ? 'high' : zScore > 3.5 ? 'medium' : 'low'
                });
            }
        }
        // Detect trend
        const trend = this.detectTrend(movingAverages);
        // Detect seasonal pattern
        const seasonalPattern = this.detectSeasonality(claimVolumes);
        return {
            anomalies,
            trend,
            seasonalPattern
        };
    }
    detectTrend(values) {
        if (values.length < 2)
            return 'stable';
        const firstHalf = mean(values.slice(0, Math.floor(values.length / 2)));
        const secondHalf = mean(values.slice(Math.floor(values.length / 2)));
        const change = (secondHalf - firstHalf) / firstHalf;
        if (change > 0.1)
            return 'increasing';
        if (change < -0.1)
            return 'decreasing';
        return 'stable';
    }
    detectSeasonality(values) {
        if (values.length < 48)
            return false; // Need at least 2 days of hourly data
        // Simple autocorrelation check for 24-hour pattern
        const lag = 24;
        let correlation = 0;
        let count = 0;
        for (let i = lag; i < values.length; i++) {
            correlation += values[i] * values[i - lag];
            count++;
        }
        correlation = correlation / count;
        const threshold = mean(values) * mean(values) * 0.7;
        return correlation > threshold;
    }
    // Fraud pattern detection
    async detectFraudPatterns(claimHistory) {
        const patterns = [];
        let overallRiskScore = 0;
        // Check for duplicate claims
        const duplicates = this.findDuplicateClaims(claimHistory);
        if (duplicates.length > 0) {
            patterns.push({
                type: 'duplicate-claims',
                confidence: 0.95,
                affectedClaims: duplicates,
                description: 'Multiple identical claims detected'
            });
            overallRiskScore += 0.3;
        }
        // Check for unusual billing patterns
        const billingAnomalies = this.findBillingAnomalies(claimHistory);
        if (billingAnomalies.length > 0) {
            patterns.push(...billingAnomalies);
            overallRiskScore += 0.2 * billingAnomalies.length;
        }
        // Check for provider anomalies
        const providerAnomalies = this.findProviderAnomalies(claimHistory);
        if (providerAnomalies.length > 0) {
            patterns.push(...providerAnomalies);
            overallRiskScore += 0.25 * providerAnomalies.length;
        }
        // Generate recommendations based on patterns
        const recommendations = this.generateFraudRecommendations(patterns);
        return {
            suspiciousPatterns: patterns,
            riskScore: Math.min(overallRiskScore, 1),
            recommendations
        };
    }
    findDuplicateClaims(claims) {
        const duplicates = [];
        const claimMap = new Map();
        for (const claim of claims) {
            const key = `${claim.patientId}-${claim.amount}-${claim.date.toDateString()}`;
            if (claimMap.has(key)) {
                duplicates.push(claim.claimId, claimMap.get(key));
            }
            else {
                claimMap.set(key, claim.claimId);
            }
        }
        return [...new Set(duplicates)];
    }
    findBillingAnomalies(claims) {
        const anomalies = [];
        // Group by provider
        const providerClaims = new Map();
        claims.forEach(claim => {
            if (!providerClaims.has(claim.providerId)) {
                providerClaims.set(claim.providerId, []);
            }
            providerClaims.get(claim.providerId).push(claim);
        });
        // Check each provider's billing patterns
        providerClaims.forEach((providerClaimList, providerId) => {
            // Check for unusual frequency
            const dailyCounts = new Map();
            providerClaimList.forEach(claim => {
                const date = claim.date.toDateString();
                dailyCounts.set(date, (dailyCounts.get(date) || 0) + 1);
            });
            const counts = Array.from(dailyCounts.values());
            const avgDaily = mean(counts);
            const stdDaily = standardDeviation(counts);
            counts.forEach((count, index) => {
                if (count > avgDaily + 3 * stdDaily) {
                    anomalies.push({
                        type: 'excessive-billing',
                        confidence: 0.8,
                        affectedClaims: providerClaimList
                            .filter(c => c.date.toDateString() === Array.from(dailyCounts.keys())[index])
                            .map(c => c.claimId),
                        description: `Provider ${providerId} submitted ${count} claims in one day (average: ${avgDaily.toFixed(1)})`
                    });
                }
            });
        });
        return anomalies;
    }
    findProviderAnomalies(claims) {
        const anomalies = [];
        // Check for providers billing for incompatible procedures
        const providerProcedures = new Map();
        claims.forEach(claim => {
            if (!providerProcedures.has(claim.providerId)) {
                providerProcedures.set(claim.providerId, new Set());
            }
            claim.procedureCodes.forEach((code) => {
                providerProcedures.get(claim.providerId).add(code);
            });
        });
        // Flag providers with unusually diverse procedure codes
        providerProcedures.forEach((procedures, providerId) => {
            if (procedures.size > 50) {
                anomalies.push({
                    type: 'diverse-procedures',
                    confidence: 0.7,
                    affectedClaims: claims.filter(c => c.providerId === providerId).map(c => c.claimId),
                    description: `Provider ${providerId} bills for ${procedures.size} different procedures`
                });
            }
        });
        return anomalies;
    }
    generateFraudRecommendations(patterns) {
        const recommendations = new Set();
        patterns.forEach(pattern => {
            switch (pattern.type) {
                case 'duplicate-claims':
                    recommendations.add('Implement duplicate claim detection at submission');
                    recommendations.add('Review claim submission process for errors');
                    break;
                case 'excessive-billing':
                    recommendations.add('Set daily billing limits per provider');
                    recommendations.add('Require justification for high-volume days');
                    break;
                case 'diverse-procedures':
                    recommendations.add('Verify provider specialties match billed procedures');
                    recommendations.add('Conduct provider credential review');
                    break;
            }
        });
        if (patterns.length > 2) {
            recommendations.add('Initiate comprehensive fraud investigation');
            recommendations.add('Consider provider audit');
        }
        return Array.from(recommendations);
    }
}
// Export singleton instance
export const anomalyDetectionSystem = new AnomalyDetectionSystem();
