// ML Monitoring Service
export class MLMonitoringService {
    constructor() {
        Object.defineProperty(this, "performanceHistory", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "alerts", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "healthStatus", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "monitoringIntervals", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        this.initializeMonitoring();
    }
    static getInstance() {
        if (!MLMonitoringService.instance) {
            MLMonitoringService.instance = new MLMonitoringService();
        }
        return MLMonitoringService.instance;
    }
    // Start monitoring a model
    startMonitoring(modelId, interval = 60000) {
        if (this.monitoringIntervals.has(modelId)) {
            console.warn(`Model ${modelId} is already being monitored`);
            return;
        }
        // Initial check
        this.checkModelPerformance(modelId);
        // Set up interval monitoring
        const intervalId = setInterval(() => {
            this.checkModelPerformance(modelId);
        }, interval);
        this.monitoringIntervals.set(modelId, intervalId);
    }
    // Stop monitoring a model
    stopMonitoring(modelId) {
        const intervalId = this.monitoringIntervals.get(modelId);
        if (intervalId) {
            clearInterval(intervalId);
            this.monitoringIntervals.delete(modelId);
        }
    }
    // Get current performance metrics
    getCurrentMetrics(modelId) {
        const history = this.performanceHistory.get(modelId);
        return history ? history[history.length - 1] : null;
    }
    // Get performance history
    getPerformanceHistory(modelId, timeRange) {
        const history = this.performanceHistory.get(modelId) || [];
        if (timeRange) {
            return history.filter(m => m.timestamp >= timeRange.start && m.timestamp <= timeRange.end);
        }
        return history;
    }
    // Get model health status
    getHealthStatus(modelId) {
        return this.healthStatus.get(modelId) || null;
    }
    // Get alerts
    getAlerts(filters) {
        let alerts = [...this.alerts];
        if (filters) {
            if (filters.modelId) {
                alerts = alerts.filter(a => a.modelId === filters.modelId);
            }
            if (filters.type) {
                alerts = alerts.filter(a => a.type === filters.type);
            }
            if (filters.severity) {
                alerts = alerts.filter(a => a.severity === filters.severity);
            }
            if (filters.since) {
                alerts = alerts.filter(a => a.timestamp >= filters.since);
            }
        }
        return alerts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    }
    // Detect data drift
    detectDataDrift(modelId, currentData, baselineData) {
        const drifts = [];
        for (const feature in currentData) {
            if (!(feature in baselineData))
                continue;
            const baseline = this.calculateStats(baselineData[feature]);
            const current = this.calculateStats(currentData[feature]);
            // Calculate drift score (simplified KL divergence)
            const driftScore = this.calculateDriftScore(baseline, current);
            // Calculate p-value (simplified)
            const pValue = this.calculatePValue(baseline, current);
            drifts.push({
                feature,
                baseline,
                current,
                driftScore,
                pValue
            });
            // Create alert if significant drift detected
            if (driftScore > 0.5 || pValue < 0.05) {
                this.createAlert({
                    type: 'drift',
                    severity: driftScore > 0.8 ? 'high' : 'medium',
                    message: `Significant data drift detected in feature "${feature}"`,
                    modelId,
                    metadata: { feature, driftScore, pValue }
                });
            }
        }
        return drifts;
    }
    // Create custom alert
    createAlert(alert) {
        const newAlert = {
            ...alert,
            id: this.generateId(),
            timestamp: new Date()
        };
        this.alerts.push(newAlert);
        // Keep only last 1000 alerts
        if (this.alerts.length > 1000) {
            this.alerts = this.alerts.slice(-1000);
        }
        // Trigger notification (in real app, would send to notification service)
        console.warn(`ML Alert: ${newAlert.message}`);
    }
    // Generate performance report
    generatePerformanceReport(modelId) {
        const history = this.performanceHistory.get(modelId) || [];
        const health = this.healthStatus.get(modelId);
        const recentAlerts = this.getAlerts({ modelId, since: new Date(Date.now() - 24 * 60 * 60 * 1000) });
        if (history.length === 0) {
            return {
                summary: { status: 'No data available' },
                trends: {},
                recommendations: ['Start monitoring to collect performance data']
            };
        }
        // Calculate summary statistics
        const latencies = history.map(h => h.metrics.latency);
        const accuracies = history.map(h => h.metrics.accuracy);
        const errorRates = history.map(h => h.metrics.errorRate);
        const summary = {
            avgLatency: this.average(latencies),
            avgAccuracy: this.average(accuracies),
            avgErrorRate: this.average(errorRates),
            totalPredictions: history.reduce((sum, h) => sum + h.predictions.total, 0),
            uptime: health?.uptime || 0,
            alertCount: recentAlerts.length
        };
        // Calculate trends
        const trends = {
            latencyTrend: this.calculateTrend(latencies),
            accuracyTrend: this.calculateTrend(accuracies),
            errorTrend: this.calculateTrend(errorRates)
        };
        // Generate recommendations
        const recommendations = [];
        if (summary.avgLatency > 100) {
            recommendations.push('Consider optimizing model for better latency');
        }
        if (summary.avgAccuracy < 0.8) {
            recommendations.push('Model accuracy is below threshold, consider retraining');
        }
        if (summary.avgErrorRate > 0.05) {
            recommendations.push('High error rate detected, investigate data quality');
        }
        if (trends.accuracyTrend < -0.1) {
            recommendations.push('Model performance is degrading, monitor closely');
        }
        return { summary, trends, recommendations };
    }
    // Private methods
    initializeMonitoring() {
        // Clean up old alerts periodically
        setInterval(() => {
            const cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); // 7 days
            this.alerts = this.alerts.filter(a => a.timestamp > cutoff);
        }, 60 * 60 * 1000); // Every hour
    }
    checkModelPerformance(modelId) {
        // Simulate performance metrics
        const metrics = {
            modelId,
            timestamp: new Date(),
            metrics: {
                accuracy: 0.85 + Math.random() * 0.1,
                latency: 50 + Math.random() * 50,
                throughput: 100 + Math.random() * 50,
                errorRate: Math.random() * 0.05,
                dataQuality: 0.9 + Math.random() * 0.1
            },
            predictions: {
                total: Math.floor(1000 + Math.random() * 500),
                successful: Math.floor(900 + Math.random() * 450),
                failed: Math.floor(Math.random() * 50)
            },
            alerts: []
        };
        // Store metrics
        const history = this.performanceHistory.get(modelId) || [];
        history.push(metrics);
        // Keep only last 1000 data points
        if (history.length > 1000) {
            history.shift();
        }
        this.performanceHistory.set(modelId, history);
        // Update health status
        this.updateHealthStatus(modelId, metrics);
        // Check for anomalies
        this.checkForAnomalies(modelId, metrics);
    }
    updateHealthStatus(modelId, metrics) {
        const issues = [];
        let status = 'healthy';
        if (metrics.metrics.accuracy < 0.8) {
            issues.push('Low accuracy');
            status = 'degraded';
        }
        if (metrics.metrics.latency > 100) {
            issues.push('High latency');
            status = status === 'healthy' ? 'degraded' : status;
        }
        if (metrics.metrics.errorRate > 0.05) {
            issues.push('High error rate');
            status = 'unhealthy';
        }
        const health = {
            modelId,
            status,
            lastChecked: new Date(),
            uptime: 95 + Math.random() * 5, // Simulated
            issues,
            recommendations: this.generateHealthRecommendations(issues)
        };
        this.healthStatus.set(modelId, health);
    }
    checkForAnomalies(modelId, metrics) {
        const history = this.performanceHistory.get(modelId) || [];
        if (history.length < 10)
            return; // Need enough history
        // Get recent metrics
        const recentMetrics = history.slice(-10);
        const avgAccuracy = this.average(recentMetrics.map(m => m.metrics.accuracy));
        const avgLatency = this.average(recentMetrics.map(m => m.metrics.latency));
        // Check for anomalies
        if (metrics.metrics.accuracy < avgAccuracy * 0.9) {
            this.createAlert({
                type: 'performance',
                severity: 'high',
                message: 'Sudden drop in model accuracy detected',
                modelId,
                metadata: {
                    current: metrics.metrics.accuracy,
                    average: avgAccuracy
                }
            });
        }
        if (metrics.metrics.latency > avgLatency * 1.5) {
            this.createAlert({
                type: 'performance',
                severity: 'medium',
                message: 'Latency spike detected',
                modelId,
                metadata: {
                    current: metrics.metrics.latency,
                    average: avgLatency
                }
            });
        }
    }
    calculateStats(data) {
        const mean = this.average(data);
        const variance = data.reduce((sum, x) => sum + Math.pow(x - mean, 2), 0) / data.length;
        const std = Math.sqrt(variance);
        // Simple histogram (10 bins)
        const min = Math.min(...data);
        const max = Math.max(...data);
        const binSize = (max - min) / 10;
        const distribution = new Array(10).fill(0);
        data.forEach(value => {
            const binIndex = Math.min(Math.floor((value - min) / binSize), 9);
            distribution[binIndex]++;
        });
        return { mean, std, distribution };
    }
    calculateDriftScore(baseline, current) {
        // Simplified drift score based on mean and std difference
        const meanDiff = Math.abs(baseline.mean - current.mean) / (baseline.std + 0.001);
        const stdDiff = Math.abs(baseline.std - current.std) / (baseline.std + 0.001);
        return (meanDiff + stdDiff) / 2;
    }
    calculatePValue(baseline, current) {
        // Simplified p-value calculation
        const z = Math.abs(baseline.mean - current.mean) /
            Math.sqrt(baseline.std ** 2 / 100 + current.std ** 2 / 100);
        // Approximate p-value
        return Math.exp(-0.5 * z * z);
    }
    calculateTrend(data) {
        if (data.length < 2)
            return 0;
        // Simple linear regression slope
        const n = data.length;
        const sumX = (n * (n - 1)) / 2;
        const sumY = data.reduce((sum, y) => sum + y, 0);
        const sumXY = data.reduce((sum, y, i) => sum + i * y, 0);
        const sumX2 = (n * (n - 1) * (2 * n - 1)) / 6;
        const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        return slope;
    }
    average(data) {
        return data.reduce((sum, x) => sum + x, 0) / data.length;
    }
    generateHealthRecommendations(issues) {
        const recommendations = [];
        if (issues.includes('Low accuracy')) {
            recommendations.push('Consider retraining the model with recent data');
            recommendations.push('Check for data quality issues');
        }
        if (issues.includes('High latency')) {
            recommendations.push('Optimize model architecture for inference speed');
            recommendations.push('Consider model quantization or pruning');
        }
        if (issues.includes('High error rate')) {
            recommendations.push('Investigate error patterns and edge cases');
            recommendations.push('Implement better error handling');
        }
        return recommendations;
    }
    generateId() {
        return 'alert_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
}
// Export singleton instance
export const mlMonitoring = MLMonitoringService.getInstance();
// Export helper functions
export const startModelMonitoring = (modelId, interval) => mlMonitoring.startMonitoring(modelId, interval);
export const getModelHealth = (modelId) => mlMonitoring.getHealthStatus(modelId);
export const getModelAlerts = (modelId) => mlMonitoring.getAlerts({ modelId });
