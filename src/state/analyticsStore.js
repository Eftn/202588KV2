import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
export const useAnalyticsStore = create()(subscribeWithSelector((set, get) => ({
    // Initial state
    metrics: new Map(),
    aggregations: new Map(),
    trends: [],
    alerts: [],
    alertThresholds: new Map(),
    retentionPeriod: 24,
    aggregationInterval: 5,
    trendAnalysisEnabled: true,
    anomalyDetectionEnabled: true,
    // Actions
    recordMetric: (name, value) => set((state) => {
        const metrics = new Map(state.metrics);
        const history = metrics.get(name) || [];
        const snapshot = {
            timestamp: new Date(),
            value,
            change: history.length > 0 ? value - history[history.length - 1].value : 0,
            changePercent: history.length > 0
                ? ((value - history[history.length - 1].value) / history[history.length - 1].value) * 100
                : 0
        };
        history.push(snapshot);
        // Keep only recent data based on retention period
        const cutoff = new Date();
        cutoff.setHours(cutoff.getHours() - state.retentionPeriod);
        const filtered = history.filter(h => h.timestamp > cutoff);
        metrics.set(name, filtered);
        // Check thresholds
        const threshold = state.alertThresholds.get(name);
        if (threshold) {
            if (threshold.min !== undefined && value < threshold.min) {
                get().createAlert({
                    type: 'threshold',
                    metric: name,
                    severity: 'high',
                    message: `${name} is below minimum threshold`,
                    value,
                    threshold: threshold.min
                });
            }
            if (threshold.max !== undefined && value > threshold.max) {
                get().createAlert({
                    type: 'threshold',
                    metric: name,
                    severity: 'high',
                    message: `${name} is above maximum threshold`,
                    value,
                    threshold: threshold.max
                });
            }
        }
        // Update aggregation
        get().updateAggregation(name, calculateAggregation(filtered));
        // Detect anomalies if enabled
        if (state.anomalyDetectionEnabled) {
            const anomalies = get().detectAnomalies(name);
            anomalies.forEach(anomaly => {
                get().createAlert(anomaly);
            });
        }
        return { metrics };
    }),
    updateAggregation: (name, aggregation) => set((state) => {
        const aggregations = new Map(state.aggregations);
        aggregations.set(name, aggregation);
        return { aggregations };
    }),
    addTrend: (trend) => set((state) => ({
        trends: [...state.trends.filter(t => t.metric !== trend.metric || t.period !== trend.period), trend]
    })),
    createAlert: (alert) => set((state) => {
        const newAlert = {
            ...alert,
            id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            timestamp: new Date(),
            acknowledged: false
        };
        return {
            alerts: [newAlert, ...state.alerts].slice(0, 100) // Keep last 100 alerts
        };
    }),
    acknowledgeAlert: (alertId) => set((state) => ({
        alerts: state.alerts.map(alert => alert.id === alertId ? { ...alert, acknowledged: true } : alert)
    })),
    dismissAlert: (alertId) => set((state) => ({
        alerts: state.alerts.filter(alert => alert.id !== alertId)
    })),
    setAlertThreshold: (metric, min, max) => set((state) => {
        const thresholds = new Map(state.alertThresholds);
        thresholds.set(metric, { min, max });
        return { alertThresholds: thresholds };
    }),
    calculateTrend: (metric, period) => {
        const state = get();
        const history = state.metrics.get(metric);
        if (!history || history.length < 2)
            return null;
        // Filter data points based on period
        const now = new Date();
        const periodMs = {
            hour: 60 * 60 * 1000,
            day: 24 * 60 * 60 * 1000,
            week: 7 * 24 * 60 * 60 * 1000,
            month: 30 * 24 * 60 * 60 * 1000
        };
        const cutoff = new Date(now.getTime() - periodMs[period]);
        const dataPoints = history.filter(h => h.timestamp > cutoff);
        if (dataPoints.length < 2)
            return null;
        // Calculate trend using linear regression
        const n = dataPoints.length;
        const sumX = dataPoints.reduce((sum, _, i) => sum + i, 0);
        const sumY = dataPoints.reduce((sum, p) => sum + p.value, 0);
        const sumXY = dataPoints.reduce((sum, p, i) => sum + i * p.value, 0);
        const sumX2 = dataPoints.reduce((sum, _, i) => sum + i * i, 0);
        const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        const trend = {
            metric,
            period,
            dataPoints,
            trend: slope > 0.01 ? 'increasing' : slope < -0.01 ? 'decreasing' : 'stable',
            forecast: generateForecast(dataPoints, slope, 5)
        };
        return trend;
    },
    detectAnomalies: (metric) => {
        const state = get();
        const history = state.metrics.get(metric);
        if (!history || history.length < 10)
            return [];
        const alerts = [];
        const aggregation = state.aggregations.get(metric);
        if (!aggregation)
            return alerts;
        const latest = history[history.length - 1];
        const { average, standardDeviation } = aggregation;
        // Z-score based anomaly detection
        const zScore = Math.abs((latest.value - average) / standardDeviation);
        if (zScore > 3) {
            alerts.push({
                type: 'anomaly',
                metric,
                severity: zScore > 4 ? 'critical' : 'high',
                message: `${metric} shows anomalous behavior (z-score: ${zScore.toFixed(2)})`,
                value: latest.value
            });
        }
        // Sudden change detection
        if (history.length > 1) {
            const previous = history[history.length - 2];
            const changePercent = Math.abs(latest.changePercent || 0);
            if (changePercent > 50) {
                alerts.push({
                    type: 'anomaly',
                    metric,
                    severity: changePercent > 100 ? 'critical' : 'medium',
                    message: `${metric} changed by ${changePercent.toFixed(1)}% suddenly`,
                    value: latest.value
                });
            }
        }
        return alerts;
    },
    getMetricHistory: (metric, hours = 24) => {
        const state = get();
        const history = state.metrics.get(metric) || [];
        const cutoff = new Date();
        cutoff.setHours(cutoff.getHours() - hours);
        return history.filter(h => h.timestamp > cutoff);
    },
    clearOldData: () => set((state) => {
        const cutoff = new Date();
        cutoff.setHours(cutoff.getHours() - state.retentionPeriod);
        const metrics = new Map();
        state.metrics.forEach((history, name) => {
            const filtered = history.filter(h => h.timestamp > cutoff);
            if (filtered.length > 0) {
                metrics.set(name, filtered);
            }
        });
        const alerts = state.alerts.filter(a => a.timestamp > cutoff);
        return { metrics, alerts };
    })
})));
// Helper functions
function calculateAggregation(data) {
    if (data.length === 0) {
        return {
            name: '',
            current: 0,
            average: 0,
            min: 0,
            max: 0,
            standardDeviation: 0,
            percentiles: { p50: 0, p75: 0, p90: 0, p95: 0, p99: 0 }
        };
    }
    const values = data.map(d => d.value).sort((a, b) => a - b);
    const sum = values.reduce((a, b) => a + b, 0);
    const average = sum / values.length;
    const variance = values.reduce((acc, val) => acc + Math.pow(val - average, 2), 0) / values.length;
    const standardDeviation = Math.sqrt(variance);
    const percentile = (p) => {
        const index = Math.ceil((p / 100) * values.length) - 1;
        return values[Math.max(0, index)];
    };
    return {
        name: '',
        current: data[data.length - 1].value,
        average,
        min: values[0],
        max: values[values.length - 1],
        standardDeviation,
        percentiles: {
            p50: percentile(50),
            p75: percentile(75),
            p90: percentile(90),
            p95: percentile(95),
            p99: percentile(99)
        }
    };
}
function generateForecast(data, slope, points) {
    if (data.length === 0)
        return [];
    const lastValue = data[data.length - 1].value;
    const forecast = [];
    for (let i = 1; i <= points; i++) {
        forecast.push(lastValue + slope * i);
    }
    return forecast;
}
// Selectors
export const selectMetricHistory = (metric) => (state) => state.metrics.get(metric) || [];
export const selectMetricAggregation = (metric) => (state) => state.aggregations.get(metric);
export const selectActiveAlerts = (state) => state.alerts.filter(a => !a.acknowledged);
export const selectMetricTrend = (metric, period) => (state) => state.trends.find(t => t.metric === metric && t.period === period);
