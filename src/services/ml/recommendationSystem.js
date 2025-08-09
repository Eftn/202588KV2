// Recommendation Engine
export class RecommendationSystem {
    constructor() {
        Object.defineProperty(this, "recommendations", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "userProfiles", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "templates", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "learningData", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        this.initializeTemplates();
        this.startRecommendationEngine();
    }
    static getInstance() {
        if (!RecommendationSystem.instance) {
            RecommendationSystem.instance = new RecommendationSystem();
        }
        return RecommendationSystem.instance;
    }
    // Generate Recommendations
    async generateRecommendations(context) {
        const recommendations = [];
        // Analyze current metrics
        const metricInsights = this.analyzeMetrics(context.currentMetrics);
        recommendations.push(...metricInsights);
        // Detect patterns
        const patterns = this.detectPatterns(context.historicalData);
        recommendations.push(...this.patternsToRecommendations(patterns));
        // Compare with benchmarks
        const benchmarkInsights = this.compareToBenchmarks(context.currentMetrics);
        recommendations.push(...benchmarkInsights);
        // Predict future trends
        const predictions = this.predictTrends(context.historicalData);
        recommendations.push(...this.predictionsToRecommendations(predictions));
        // Filter based on user preferences
        const filtered = this.filterByUserPreferences(recommendations, context.user);
        // Rank by relevance
        const ranked = this.rankRecommendations(filtered, context);
        // Store recommendations
        ranked.forEach(rec => this.recommendations.set(rec.id, rec));
        return ranked;
    }
    // Get Recommendations
    getRecommendations(filters) {
        let recommendations = Array.from(this.recommendations.values());
        if (filters) {
            if (filters.type) {
                recommendations = recommendations.filter(r => r.type === filters.type);
            }
            if (filters.priority) {
                recommendations = recommendations.filter(r => r.priority === filters.priority);
            }
            if (filters.category) {
                recommendations = recommendations.filter(r => r.category === filters.category);
            }
            if (filters.status) {
                recommendations = recommendations.filter(r => r.status === filters.status);
            }
        }
        return recommendations.sort((a, b) => {
            const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        });
    }
    // Update Recommendation Status
    updateRecommendationStatus(recommendationId, status, userId) {
        const recommendation = this.recommendations.get(recommendationId);
        if (!recommendation)
            return;
        recommendation.status = status;
        this.recommendations.set(recommendationId, recommendation);
        // Update user profile
        const profile = this.getUserProfile(userId);
        if (status === 'accepted') {
            profile.history.accepted.push(recommendationId);
        }
        else if (status === 'rejected') {
            profile.history.rejected.push(recommendationId);
        }
        else if (status === 'implemented') {
            profile.history.implemented.push(recommendationId);
        }
        // Learn from user feedback
        this.learn(recommendationId, status, userId);
    }
    // User Profile Management
    getUserProfile(userId) {
        if (!this.userProfiles.has(userId)) {
            const defaultProfile = {
                userId,
                preferences: {
                    categories: [],
                    minConfidence: 0.7,
                    autoApply: false
                },
                history: {
                    accepted: [],
                    rejected: [],
                    implemented: []
                },
                performance: {
                    acceptanceRate: 0,
                    successRate: 0
                }
            };
            this.userProfiles.set(userId, defaultProfile);
        }
        return this.userProfiles.get(userId);
    }
    updateUserPreferences(userId, preferences) {
        const profile = this.getUserProfile(userId);
        profile.preferences = { ...profile.preferences, ...preferences };
        this.userProfiles.set(userId, profile);
    }
    // Private Methods
    analyzeMetrics(metrics) {
        const recommendations = [];
        // Check for anomalies
        if (metrics.denialRate > 0.3) {
            recommendations.push(this.createRecommendation({
                type: 'warning',
                title: 'High Denial Rate Detected',
                description: `Denial rate is ${(metrics.denialRate * 100).toFixed(1)}%, which is above the threshold`,
                priority: 'high',
                category: 'performance',
                impact: {
                    metric: 'denialRate',
                    expectedChange: -0.1,
                    confidence: 0.85
                },
                evidence: [{
                        type: 'metric',
                        description: 'Current denial rate exceeds benchmark',
                        data: { current: metrics.denialRate, benchmark: 0.2 }
                    }],
                actions: [
                    {
                        label: 'Review Denial Reasons',
                        type: 'primary',
                        params: { view: 'denialAnalysis' }
                    },
                    {
                        label: 'Adjust Auto-Approval Rules',
                        type: 'secondary',
                        params: { view: 'rulesEngine' }
                    }
                ]
            }));
        }
        // Check processing time
        if (metrics.avgProcessingTime > 48) {
            recommendations.push(this.createRecommendation({
                type: 'optimization',
                title: 'Optimize Processing Time',
                description: 'Average processing time can be reduced by implementing automation',
                priority: 'medium',
                category: 'efficiency',
                impact: {
                    metric: 'processingTime',
                    expectedChange: -24,
                    confidence: 0.9
                },
                evidence: [{
                        type: 'comparison',
                        description: 'Industry average is 24 hours',
                        data: { current: metrics.avgProcessingTime, industry: 24 }
                    }],
                actions: [
                    {
                        label: 'Enable Auto-Processing',
                        type: 'primary'
                    }
                ]
            }));
        }
        return recommendations;
    }
    detectPatterns(data) {
        const patterns = [];
        // Time-based patterns
        const timePatterns = this.detectTimePatterns(data);
        patterns.push(...timePatterns);
        // Provider patterns
        const providerPatterns = this.detectProviderPatterns(data);
        patterns.push(...providerPatterns);
        // Claim type patterns
        const claimPatterns = this.detectClaimPatterns(data);
        patterns.push(...claimPatterns);
        return patterns;
    }
    detectTimePatterns(data) {
        // Simplified pattern detection
        const patterns = [];
        // Group by day of week
        const byDayOfWeek = this.groupByDayOfWeek(data);
        const peakDay = this.findPeakDay(byDayOfWeek);
        if (peakDay) {
            patterns.push({
                type: 'temporal',
                description: `Peak claim volume on ${peakDay.day}`,
                confidence: 0.8,
                data: peakDay
            });
        }
        return patterns;
    }
    detectProviderPatterns(data) {
        // Simplified provider pattern detection
        const patterns = [];
        const providerStats = this.calculateProviderStats(data);
        const outliers = this.findProviderOutliers(providerStats);
        outliers.forEach(outlier => {
            patterns.push({
                type: 'provider',
                description: `Provider ${outlier.name} has unusual ${outlier.metric}`,
                confidence: outlier.confidence,
                data: outlier
            });
        });
        return patterns;
    }
    detectClaimPatterns(data) {
        // Simplified claim pattern detection
        return [];
    }
    patternsToRecommendations(patterns) {
        return patterns.map(pattern => {
            const baseRec = {
                type: 'insight',
                priority: pattern.confidence > 0.8 ? 'high' : 'medium',
                category: 'patterns',
                evidence: [{
                        type: 'pattern',
                        description: pattern.description,
                        data: pattern.data
                    }]
            };
            switch (pattern.type) {
                case 'temporal':
                    return this.createRecommendation({
                        ...baseRec,
                        title: 'Optimize Staffing Schedule',
                        description: `${pattern.description}. Consider adjusting staff schedules.`,
                        impact: {
                            metric: 'processingTime',
                            expectedChange: -20,
                            confidence: pattern.confidence
                        },
                        actions: [
                            {
                                label: 'View Staffing Report',
                                type: 'primary'
                            }
                        ]
                    });
                case 'provider':
                    return this.createRecommendation({
                        ...baseRec,
                        title: 'Provider Performance Alert',
                        description: pattern.description,
                        impact: {
                            metric: 'providerScore',
                            expectedChange: 10,
                            confidence: pattern.confidence
                        },
                        actions: [
                            {
                                label: 'Review Provider',
                                type: 'primary'
                            }
                        ]
                    });
                default:
                    return this.createRecommendation({
                        ...baseRec,
                        title: 'Pattern Detected',
                        description: pattern.description,
                        impact: {
                            metric: 'efficiency',
                            expectedChange: 5,
                            confidence: pattern.confidence
                        },
                        actions: []
                    });
            }
        });
    }
    compareToBenchmarks(metrics) {
        const recommendations = [];
        const benchmarks = this.getBenchmarks();
        Object.entries(benchmarks).forEach(([metric, benchmark]) => {
            if (metrics[metric] && typeof metrics[metric] === 'number') {
                const variance = (metrics[metric] - benchmark.value) / benchmark.value;
                if (Math.abs(variance) > 0.2) {
                    const isPositive = benchmark.higherIsBetter ? variance > 0 : variance < 0;
                    recommendations.push(this.createRecommendation({
                        type: isPositive ? 'insight' : 'optimization',
                        title: `${metric} ${isPositive ? 'Exceeds' : 'Below'} Benchmark`,
                        description: `Current ${metric} is ${(variance * 100).toFixed(1)}% ${isPositive ? 'above' : 'below'} industry benchmark`,
                        priority: Math.abs(variance) > 0.5 ? 'high' : 'medium',
                        category: 'benchmarks',
                        impact: {
                            metric,
                            expectedChange: -variance * metrics[metric],
                            confidence: 0.75
                        },
                        evidence: [{
                                type: 'comparison',
                                description: 'Industry benchmark comparison',
                                data: {
                                    current: metrics[metric],
                                    benchmark: benchmark.value,
                                    variance
                                }
                            }],
                        actions: isPositive ? [] : [
                            {
                                label: 'View Improvement Plan',
                                type: 'primary'
                            }
                        ]
                    }));
                }
            }
        });
        return recommendations;
    }
    predictTrends(data) {
        // Simplified trend prediction
        const predictions = [];
        if (data.length > 30) {
            const trend = this.calculateTrend(data.map(d => d.value || 0));
            if (Math.abs(trend) > 0.1) {
                predictions.push({
                    metric: 'claimVolume',
                    direction: trend > 0 ? 'increasing' : 'decreasing',
                    magnitude: Math.abs(trend),
                    confidence: 0.7,
                    timeframe: '30 days'
                });
            }
        }
        return predictions;
    }
    predictionsToRecommendations(predictions) {
        return predictions.map(prediction => {
            const increasing = prediction.direction === 'increasing';
            return this.createRecommendation({
                type: 'insight',
                title: `${prediction.metric} Trend Alert`,
                description: `${prediction.metric} is ${prediction.direction} by ${(prediction.magnitude * 100).toFixed(1)}% over the next ${prediction.timeframe}`,
                priority: prediction.magnitude > 0.3 ? 'high' : 'medium',
                category: 'predictions',
                impact: {
                    metric: prediction.metric,
                    expectedChange: prediction.magnitude * (increasing ? 1 : -1),
                    confidence: prediction.confidence
                },
                evidence: [{
                        type: 'trend',
                        description: 'Trend analysis',
                        data: prediction,
                        visualization: 'chart'
                    }],
                actions: [
                    {
                        label: increasing ? 'Prepare Resources' : 'Investigate Cause',
                        type: 'primary'
                    }
                ]
            });
        });
    }
    filterByUserPreferences(recommendations, user) {
        return recommendations.filter(rec => {
            // Filter by confidence
            if (rec.impact.confidence < user.preferences.minConfidence) {
                return false;
            }
            // Filter by categories if specified
            if (user.preferences.categories.length > 0 &&
                !user.preferences.categories.includes(rec.category)) {
                return false;
            }
            // Filter out previously rejected similar recommendations
            // (In a real implementation, would use more sophisticated similarity matching)
            return true;
        });
    }
    rankRecommendations(recommendations, context) {
        return recommendations.sort((a, b) => {
            // Calculate relevance score
            const scoreA = this.calculateRelevanceScore(a, context);
            const scoreB = this.calculateRelevanceScore(b, context);
            return scoreB - scoreA;
        });
    }
    calculateRelevanceScore(recommendation, context) {
        let score = 0;
        // Priority weight
        const priorityWeights = { critical: 4, high: 3, medium: 2, low: 1 };
        score += priorityWeights[recommendation.priority] * 10;
        // Impact weight
        score += Math.abs(recommendation.impact.expectedChange) * recommendation.impact.confidence;
        // User history weight
        const profile = context.user;
        if (profile.history.implemented.some(id => this.recommendations.get(id)?.category === recommendation.category)) {
            score += 5; // User has implemented similar recommendations
        }
        // Recency weight (if applicable)
        const age = Date.now() - recommendation.createdAt.getTime();
        const ageInHours = age / (1000 * 60 * 60);
        score -= ageInHours * 0.1; // Slight penalty for older recommendations
        return score;
    }
    learn(recommendationId, status, userId) {
        const learning = {
            recommendationId,
            userId,
            status,
            timestamp: new Date(),
            context: {} // Would include more context in real implementation
        };
        this.learningData.push(learning);
        // Update user performance metrics
        this.updateUserPerformance(userId);
    }
    updateUserPerformance(userId) {
        const profile = this.getUserProfile(userId);
        const total = profile.history.accepted.length + profile.history.rejected.length;
        if (total > 0) {
            profile.performance.acceptanceRate = profile.history.accepted.length / total;
        }
        // Calculate success rate (simplified)
        const implemented = profile.history.implemented.length;
        if (profile.history.accepted.length > 0) {
            profile.performance.successRate = implemented / profile.history.accepted.length;
        }
        this.userProfiles.set(userId, profile);
    }
    createRecommendation(params) {
        return {
            ...params,
            id: this.generateId(),
            createdAt: new Date(),
            status: 'new'
        };
    }
    initializeTemplates() {
        // Initialize recommendation templates
        // These would be more sophisticated in a real implementation
    }
    startRecommendationEngine() {
        // Start periodic recommendation generation
        // In a real implementation, this would be event-driven
    }
    getBenchmarks() {
        return {
            denialRate: { value: 0.15, higherIsBetter: false },
            processingTime: { value: 24, higherIsBetter: false },
            appealSuccessRate: { value: 0.6, higherIsBetter: true },
            autoApprovalRate: { value: 0.4, higherIsBetter: true }
        };
    }
    groupByDayOfWeek(data) {
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const grouped = {};
        days.forEach(day => grouped[day] = []);
        data.forEach(item => {
            if (item.date) {
                const dayIndex = new Date(item.date).getDay();
                grouped[days[dayIndex]].push(item);
            }
        });
        return grouped;
    }
    findPeakDay(grouped) {
        let peakDay = '';
        let maxCount = 0;
        Object.entries(grouped).forEach(([day, items]) => {
            if (items.length > maxCount) {
                maxCount = items.length;
                peakDay = day;
            }
        });
        return maxCount > 0 ? { day: peakDay, count: maxCount } : null;
    }
    calculateProviderStats(data) {
        // Simplified provider statistics
        return [];
    }
    findProviderOutliers(stats) {
        // Simplified outlier detection
        return [];
    }
    calculateTrend(values) {
        if (values.length < 2)
            return 0;
        // Simple linear regression slope
        const n = values.length;
        const sumX = (n * (n - 1)) / 2;
        const sumY = values.reduce((sum, y) => sum + y, 0);
        const sumXY = values.reduce((sum, y, i) => sum + i * y, 0);
        const sumX2 = (n * (n - 1) * (2 * n - 1)) / 6;
        const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        return slope / (sumY / n); // Normalize by average
    }
    generateId() {
        return 'rec_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
}
// Export singleton instance
export const recommendationSystem = RecommendationSystem.getInstance();
// Export helper functions
export const generateRecommendations = (context) => recommendationSystem.generateRecommendations(context);
export const getRecommendations = (filters) => recommendationSystem.getRecommendations(filters);
export const acceptRecommendation = (recommendationId, userId) => recommendationSystem.updateRecommendationStatus(recommendationId, 'accepted', userId);
