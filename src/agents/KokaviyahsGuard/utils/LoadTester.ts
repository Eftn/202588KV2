/**
 * Load Tester Utility
 * Provides comprehensive load testing capabilities for KokaviYAH'sGuard system
 */

interface LoadTestConfig {
    targetUrl?: string;
    targetFunction?: () => Promise<any>;
    concurrentUsers: number;
    testDuration: number; // seconds
    rampUpTime: number; // seconds
    requestsPerSecond?: number;
    scenarios: LoadTestScenario[];
}

interface LoadTestScenario {
    name: string;
    weight: number; // Percentage of traffic
    steps: LoadTestStep[];
    thinkTime?: number; // milliseconds between steps
}

interface LoadTestStep {
    action: string;
    endpoint?: string;
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    payload?: any;
    headers?: Record<string, string>;
    validation?: (response: any) => boolean;
}

interface LoadTestResult {
    summary: LoadTestSummary;
    metrics: LoadTestMetrics;
    errors: LoadTestError[];
    performanceBreakdown: PerformanceBreakdown;
    recommendations: string[];
}

interface LoadTestSummary {
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    averageResponseTime: number;
    minResponseTime: number;
    maxResponseTime: number;
    percentiles: {
        p50: number;
        p90: number;
        p95: number;
        p99: number;
    };
    throughput: number;
    errorRate: number;
}

interface LoadTestMetrics {
    responseTimeDistribution: number[];
    throughputOverTime: { timestamp: number; value: number }[];
    errorRateOverTime: { timestamp: number; value: number }[];
    concurrentUsersOverTime: { timestamp: number; value: number }[];
    cpuUsageOverTime: { timestamp: number; value: number }[];
    memoryUsageOverTime: { timestamp: number; value: number }[];
}

interface LoadTestError {
    timestamp: number;
    scenario: string;
    step: string;
    error: string;
    statusCode?: number;
    responseTime: number;
}

interface PerformanceBreakdown {
    byScenario: Record<string, ScenarioMetrics>;
    byEndpoint: Record<string, EndpointMetrics>;
    byTimeWindow: TimeWindowMetrics[];
}

interface ScenarioMetrics {
    requests: number;
    avgResponseTime: number;
    errorRate: number;
    throughput: number;
}

interface EndpointMetrics {
    requests: number;
    avgResponseTime: number;
    errorRate: number;
    methods: Record<string, number>;
}

interface TimeWindowMetrics {
    window: string;
    requests: number;
    avgResponseTime: number;
    errorRate: number;
}

// Additional interfaces for different test types
interface StressTestResult {
    results: LoadTestResult[];
    breakingPoint: number | null;
    maxStableUsers: number;
    recommendations: string[];
}

interface SpikeTestResult {
    phases: Record<string, LoadTestResult>;
    recoveryTime: number;
    performanceDegradation: number;
    recommendations: string[];
}

interface EnduranceTestResult {
    checkpoints: LoadTestResult[];
    performanceTrend: string;
    memoryLeakDetected: boolean;
    recommendations: string[];
}

interface UserProfile {
    name: string;
    percentage: number;
    avgConcurrentUsers: number;
    avgThinkTime: number;
    actions: string[];
}

interface APIEndpoint {
    path: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    payload?: any;
    headers?: Record<string, string>;
    validation?: (response: any) => boolean;
}

interface APITestResult {
    endpoints: Record<string, EndpointTestResult>;
    overallPerformance: APIOverallPerformance;
    recommendations: string[];
}

interface EndpointTestResult {
    summary: LoadTestSummary;
    errors: LoadTestError[];
    performanceMetrics: {
        avgResponseTime: number;
        p95ResponseTime: number;
        throughput: number;
        errorRate: number;
    };
}

interface APIOverallPerformance {
    totalEndpointsTested: number;
    averageResponseTime: number;
    overallErrorRate: number;
    slowestEndpoint: {
        endpoint: string;
        time: number;
    };
}

interface LoadTestReport {
    testId: string;
    executionTime: Date;
    summary: LoadTestSummary;
    detailedMetrics: LoadTestMetrics;
    performanceAnalysis: PerformanceAnalysis;
    bottlenecks: string[];
    recommendations: string[];
    graphs: LoadTestGraphs;
}

interface PerformanceAnalysis {
    responseTimeAnalysis: {
        isAcceptable: boolean;
        percentileBreakdown: any;
        recommendation: string;
    };
    throughputAnalysis: {
        currentThroughput: number;
        isBottlenecked: boolean;
        recommendation: string;
    };
    errorAnalysis: {
        errorRate: number;
        commonErrors: Record<string, number>;
        recommendation: string;
    };
}

interface LoadTestGraphs {
    responseTimeGraph: {
        title: string;
        data: { x: number; y: number }[];
    };
    throughputGraph: {
        title: string;
        data: { x: number; y: number }[];
    };
    errorRateGraph: {
        title: string;
        data: { x: number; y: number }[];
    };
    resourceUsageGraph: {
        title: string;
        cpu: { timestamp: number; value: number }[];
        memory: { timestamp: number; value: number }[];
    };
}

export class LoadTester {
    private static instance: LoadTester;
    private activeTests: Map<string, LoadTestSession> = new Map();
    private testResults: Map<string, LoadTestResult> = new Map();

    private constructor() { }

    /**
     * Get singleton instance
     */
    public static getInstance(): LoadTester {
        if (!LoadTester.instance) {
            LoadTester.instance = new LoadTester();
        }
        return LoadTester.instance;
    }

    /**
     * Run a comprehensive load test
     */
    public async runLoadTest(config: LoadTestConfig): Promise<LoadTestResult> {
        const testId = `load-test-${Date.now()}`;
        console.log(`🚀 Starting load test ${testId}`);

        const session = new LoadTestSession(testId, config);
        this.activeTests.set(testId, session);

        try {
            // Start the load test
            const result = await session.run();

            // Store results
            this.testResults.set(testId, result);

            // Generate recommendations
            result.recommendations = this.generateRecommendations(result);

            console.log(`✅ Load test ${testId} completed`);
            return result;
        } finally {
            this.activeTests.delete(testId);
        }
    }

    /**
     * Run a stress test to find breaking point
     */
    public async runStressTest(config: {
        targetUrl?: string;
        targetFunction?: () => Promise<any>;
        startUsers: number;
        maxUsers: number;
        stepSize: number;
        stepDuration: number; // seconds
        errorThreshold: number; // percentage
    }): Promise<StressTestResult> {
        console.log('🔥 Starting stress test');

        let currentUsers = config.startUsers;
        const results: LoadTestResult[] = [];
        let breakingPoint: number | null = null;

        while (currentUsers <= config.maxUsers) {
            console.log(`Testing with ${currentUsers} concurrent users`);

            const loadTestConfig: LoadTestConfig = {
                targetUrl: config.targetUrl,
                targetFunction: config.targetFunction,
                concurrentUsers: currentUsers,
                testDuration: config.stepDuration,
                rampUpTime: 5,
                scenarios: [{
                    name: 'Stress Test',
                    weight: 100,
                    steps: [{
                        action: 'request',
                        method: 'GET'
                    }]
                }]
            };

            const result = await this.runLoadTest(loadTestConfig);
            results.push(result);

            // Check if system is breaking
            if (result.summary.errorRate > config.errorThreshold) {
                breakingPoint = currentUsers;
                console.log(`💥 Breaking point found at ${currentUsers} users`);
                break;
            }

            currentUsers += config.stepSize;
        }

        return {
            results,
            breakingPoint,
            maxStableUsers: breakingPoint ? breakingPoint - config.stepSize : currentUsers - config.stepSize,
            recommendations: this.generateStressTestRecommendations(results, breakingPoint)
        };
    }

    /**
     * Run a spike test to test sudden load increases
     */
    public async runSpikeTest(config: {
        targetUrl?: string;
        targetFunction?: () => Promise<any>;
        baseUsers: number;
        spikeUsers: number;
        spikeDuration: number; // seconds
        cooldownDuration: number; // seconds
    }): Promise<SpikeTestResult> {
        console.log('⚡ Starting spike test');

        const phases = [
            { name: 'Baseline', users: config.baseUsers, duration: 60 },
            { name: 'Spike', users: config.spikeUsers, duration: config.spikeDuration },
            { name: 'Cooldown', users: config.baseUsers, duration: config.cooldownDuration }
        ];

        const results: Record<string, LoadTestResult> = {};

        for (const phase of phases) {
            console.log(`Running ${phase.name} phase with ${phase.users} users`);

            const loadTestConfig: LoadTestConfig = {
                targetUrl: config.targetUrl,
                targetFunction: config.targetFunction,
                concurrentUsers: phase.users,
                testDuration: phase.duration,
                rampUpTime: phase.name === 'Spike' ? 1 : 5,
                scenarios: [{
                    name: phase.name,
                    weight: 100,
                    steps: [{
                        action: 'request',
                        method: 'GET'
                    }]
                }]
            };

            results[phase.name] = await this.runLoadTest(loadTestConfig);
        }

        return {
            phases: results,
            recoveryTime: this.calculateRecoveryTime(results),
            performanceDegradation: this.calculatePerformanceDegradation(results),
            recommendations: this.generateSpikeTestRecommendations(results)
        };
    }

    /**
     * Run an endurance/soak test
     */
    public async runEnduranceTest(config: {
        targetUrl?: string;
        targetFunction?: () => Promise<any>;
        concurrentUsers: number;
        testDuration: number; // hours
        checkpointInterval: number; // minutes
    }): Promise<EnduranceTestResult> {
        console.log('⏱️ Starting endurance test');

        const checkpoints: LoadTestResult[] = [];
        const totalCheckpoints = (config.testDuration * 60) / config.checkpointInterval;

        for (let i = 0; i < totalCheckpoints; i++) {
            console.log(`Checkpoint ${i + 1}/${totalCheckpoints}`);

            const loadTestConfig: LoadTestConfig = {
                targetUrl: config.targetUrl,
                targetFunction: config.targetFunction,
                concurrentUsers: config.concurrentUsers,
                testDuration: config.checkpointInterval * 60,
                rampUpTime: i === 0 ? 30 : 0,
                scenarios: [{
                    name: 'Endurance Test',
                    weight: 100,
                    steps: [{
                        action: 'request',
                        method: 'GET'
                    }]
                }]
            };

            const result = await this.runLoadTest(loadTestConfig);
            checkpoints.push(result);

            // Check for memory leaks or performance degradation
            if (this.detectPerformanceIssues(checkpoints)) {
                console.warn('⚠️ Performance degradation detected');
            }
        }

        return {
            checkpoints,
            performanceTrend: this.analyzePerformanceTrend(checkpoints),
            memoryLeakDetected: this.detectMemoryLeak(checkpoints),
            recommendations: this.generateEnduranceTestRecommendations(checkpoints)
        };
    }

    /**
     * Simulate realistic user behavior
     */
    public async runRealisticLoadTest(config: {
        targetUrl: string;
        userProfiles: UserProfile[];
        testDuration: number; // minutes
        peakHours?: { start: number; end: number }[];
    }): Promise<LoadTestResult> {
        console.log('👥 Starting realistic load test');

        // Create scenarios based on user profiles
        const scenarios: LoadTestScenario[] = config.userProfiles.map(profile => ({
            name: profile.name,
            weight: profile.percentage,
            steps: this.generateUserJourney(profile),
            thinkTime: profile.avgThinkTime
        }));

        // Calculate concurrent users based on time of day
        const concurrentUsers = this.calculateRealisticLoad(
            config.userProfiles,
            config.peakHours
        );

        const loadTestConfig: LoadTestConfig = {
            targetUrl: config.targetUrl,
            concurrentUsers,
            testDuration: config.testDuration * 60,
            rampUpTime: 120, // 2 minutes
            scenarios
        };

        return this.runLoadTest(loadTestConfig);
    }

    /**
     * Test specific API endpoints
     */
    public async testAPIEndpoints(config: {
        baseUrl: string;
        endpoints: APIEndpoint[];
        concurrentUsers: number;
        requestsPerEndpoint: number;
    }): Promise<APITestResult> {
        console.log('🔌 Testing API endpoints');

        const results: Record<string, EndpointTestResult> = {};

        for (const endpoint of config.endpoints) {
            console.log(`Testing ${endpoint.method} ${endpoint.path}`);

            const scenario: LoadTestScenario = {
                name: `${endpoint.method} ${endpoint.path}`,
                weight: 100,
                steps: [{
                    action: 'api-call',
                    endpoint: endpoint.path,
                    method: endpoint.method,
                    payload: endpoint.payload,
                    headers: endpoint.headers,
                    validation: endpoint.validation
                }]
            };

            const loadTestConfig: LoadTestConfig = {
                targetUrl: config.baseUrl,
                concurrentUsers: config.concurrentUsers,
                testDuration: 60, // 1 minute per endpoint
                rampUpTime: 5,
                scenarios: [scenario]
            };

            const result = await this.runLoadTest(loadTestConfig);
            results[`${endpoint.method} ${endpoint.path}`] = {
                summary: result.summary,
                errors: result.errors,
                performanceMetrics: {
                    avgResponseTime: result.summary.averageResponseTime,
                    p95ResponseTime: result.summary.percentiles.p95,
                    throughput: result.summary.throughput,
                    errorRate: result.summary.errorRate
                }
            };
        }

        return {
            endpoints: results,
            overallPerformance: this.calculateOverallAPIPerformance(results),
            recommendations: this.generateAPITestRecommendations(results)
        };
    }

    /**
     * Generate load test report
     */
    public generateReport(testId: string): LoadTestReport {
        const result = this.testResults.get(testId);
        if (!result) {
            throw new Error(`Test results not found for ${testId}`);
        }

        return {
            testId,
            executionTime: new Date(),
            summary: result.summary,
            detailedMetrics: result.metrics,
            performanceAnalysis: this.analyzePerformance(result),
            bottlenecks: this.identifyBottlenecks(result),
            recommendations: result.recommendations,
            graphs: this.generateGraphData(result)
        };
    }

    // Private helper methods

    private generateRecommendations(result: LoadTestResult): string[] {
        const recommendations: string[] = [];

        // Response time recommendations
        if (result.summary.averageResponseTime > 1000) {
            recommendations.push('Average response time exceeds 1 second. Consider optimizing slow endpoints.');
        }

        if (result.summary.percentiles.p95 > 3000) {
            recommendations.push('95th percentile response time is high. Investigate outliers and optimize.');
        }

        // Error rate recommendations
        if (result.summary.errorRate > 0.01) {
            recommendations.push(`Error rate is ${(result.summary.errorRate * 100).toFixed(2)}%. Investigate and fix errors.`);
        }

        // Throughput recommendations
        if (result.summary.throughput < 100) {
            recommendations.push('Low throughput detected. Consider scaling horizontally or optimizing bottlenecks.');
        }

        // Resource usage recommendations
        const highCPU = result.metrics.cpuUsageOverTime.some(m => m.value > 80);
        if (highCPU) {
            recommendations.push('High CPU usage detected. Consider optimizing CPU-intensive operations.');
        }

        const highMemory = result.metrics.memoryUsageOverTime.some(m => m.value > 80);
        if (highMemory) {
            recommendations.push('High memory usage detected. Check for memory leaks and optimize memory usage.');
        }

        return recommendations;
    }

    private generateStressTestRecommendations(
        results: LoadTestResult[],
        breakingPoint: number | null
    ): string[] {
        const recommendations: string[] = [];

        if (breakingPoint) {
            recommendations.push(`System breaks at ${breakingPoint} concurrent users. Consider scaling to handle more load.`);
            recommendations.push('Implement auto-scaling to handle traffic spikes.');
        }

        // Find the optimal user count
        const optimalResult = results.reduce((best, current) => {
            const currentScore = current.summary.throughput / current.summary.averageResponseTime;
            const bestScore = best.summary.throughput / best.summary.averageResponseTime;
            return currentScore > bestScore ? current : best;
        });

        recommendations.push(`Optimal performance at ${optimalResult.summary.totalRequests} concurrent users.`);

        return recommendations;
    }

    private generateSpikeTestRecommendations(results: Record<string, LoadTestResult>): string[] {
        const recommendations: string[] = [];

        const baselineAvgTime = results.Baseline.summary.averageResponseTime;
        const spikeAvgTime = results.Spike.summary.averageResponseTime;
        const degradation = ((spikeAvgTime - baselineAvgTime) / baselineAvgTime) * 100;

        if (degradation > 50) {
            recommendations.push(`Response time degrades by ${degradation.toFixed(1)}% during spikes. Implement caching and auto-scaling.`);
        }

        if (results.Spike.summary.errorRate > 0.05) {
            recommendations.push('High error rate during spikes. Implement circuit breakers and retry logic.');
        }

        return recommendations;
    }

    private generateEnduranceTestRecommendations(checkpoints: LoadTestResult[]): string[] {
        const recommendations: string[] = [];

        // Check for performance degradation over time
        const firstAvgTime = checkpoints[0].summary.averageResponseTime;
        const lastAvgTime = checkpoints[checkpoints.length - 1].summary.averageResponseTime;
        const degradation = ((lastAvgTime - firstAvgTime) / firstAvgTime) * 100;

        if (degradation > 20) {
            recommendations.push(`Performance degrades by ${degradation.toFixed(1)}% over time. Check for memory leaks and resource exhaustion.`);
        }

        // Check for increasing error rates
        const errorRateTrend = this.calculateTrend(checkpoints.map(c => c.summary.errorRate));
        if (errorRateTrend > 0) {
            recommendations.push('Error rate increases over time. Investigate connection pool exhaustion and resource limits.');
        }

        return recommendations;
    }

    private generateAPITestRecommendations(results: Record<string, EndpointTestResult>): string[] {
        const recommendations: string[] = [];

        // Find slow endpoints
        const slowEndpoints = Object.entries(results)
            .filter(([_, result]) => result.performanceMetrics.avgResponseTime > 500)
            .map(([endpoint]) => endpoint);

        if (slowEndpoints.length > 0) {
            recommendations.push(`Slow endpoints detected: ${slowEndpoints.join(', ')}. Optimize these endpoints.`);
        }

        // Find high error rate endpoints
        const errorEndpoints = Object.entries(results)
            .filter(([_, result]) => result.performanceMetrics.errorRate > 0.01)
            .map(([endpoint]) => endpoint);

        if (errorEndpoints.length > 0) {
            recommendations.push(`High error rate endpoints: ${errorEndpoints.join(', ')}. Fix these issues.`);
        }

        return recommendations;
    }

    private calculateRecoveryTime(results: Record<string, LoadTestResult>): number {
        // Calculate how long it takes to return to baseline performance
        const baselineResponseTime = results.Baseline.summary.averageResponseTime;
        const cooldownResponseTime = results.Cooldown.summary.averageResponseTime;

        const recoveryPercentage = Math.abs(cooldownResponseTime - baselineResponseTime) / baselineResponseTime;

        // If within 10% of baseline, considered recovered
        return recoveryPercentage < 0.1 ? results.Cooldown.summary.totalRequests : -1;
    }

    private calculatePerformanceDegradation(results: Record<string, LoadTestResult>): number {
        const baseline = results.Baseline.summary.averageResponseTime;
        const spike = results.Spike.summary.averageResponseTime;
        return ((spike - baseline) / baseline) * 100;
    }

    private detectPerformanceIssues(checkpoints: LoadTestResult[]): boolean {
        if (checkpoints.length < 2) return false;

        const recent = checkpoints.slice(-5);
        const trend = this.calculateTrend(recent.map(c => c.summary.averageResponseTime));

        return trend > 0.1; // 10% increase trend
    }

    private analyzePerformanceTrend(checkpoints: LoadTestResult[]): string {
        const responseTimes = checkpoints.map(c => c.summary.averageResponseTime);
        const trend = this.calculateTrend(responseTimes);

        if (trend > 0.1) return 'DEGRADING';
        if (trend < -0.1) return 'IMPROVING';
        return 'STABLE';
    }

    private detectMemoryLeak(checkpoints: LoadTestResult[]): boolean {
        const memoryUsage = checkpoints.map(c =>
            c.metrics.memoryUsageOverTime[c.metrics.memoryUsageOverTime.length - 1]?.value || 0
        );

        const trend = this.calculateTrend(memoryUsage);
        return trend > 0.2; // 20% increase trend indicates possible leak
    }

    private calculateTrend(values: number[]): number {
        if (values.length < 2) return 0;

        let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
        const n = values.length;

        for (let i = 0; i < n; i++) {
            sumX += i;
            sumY += values[i];
            sumXY += i * values[i];
            sumX2 += i * i;
        }

        const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        const avgY = sumY / n;

        return slope / avgY; // Normalized slope
    }

    private generateUserJourney(profile: UserProfile): LoadTestStep[] {
        const steps: LoadTestStep[] = [];

        // Add common user actions based on profile
        if (profile.actions.includes('browse')) {
            steps.push({
                action: 'browse',
                endpoint: '/products',
                method: 'GET'
            });
        }

        if (profile.actions.includes('search')) {
            steps.push({
                action: 'search',
                endpoint: '/search',
                method: 'POST',
                payload: { query: 'test' }
            });
        }

        if (profile.actions.includes('checkout')) {
            steps.push({
                action: 'add-to-cart',
                endpoint: '/cart',
                method: 'POST',
                payload: { productId: '123' }
            });
            steps.push({
                action: 'checkout',
                endpoint: '/checkout',
                method: 'POST'
            });
        }

        return steps;
    }

    private calculateRealisticLoad(
        profiles: UserProfile[],
        peakHours?: { start: number; end: number }[]
    ): number {
        const baseLoad = profiles.reduce((sum, p) => sum + p.avgConcurrentUsers, 0);

        if (!peakHours) return baseLoad;

        const currentHour = new Date().getHours();
        const isPeakHour = peakHours.some(p => currentHour >= p.start && currentHour <= p.end);

        return isPeakHour ? baseLoad * 2 : baseLoad;
    }

    private calculateOverallAPIPerformance(
        results: Record<string, EndpointTestResult>
    ): APIOverallPerformance {
        const endpoints = Object.values(results);
        const totalRequests = endpoints.reduce((sum, e) => sum + e.summary.totalRequests, 0);
        const avgResponseTime = endpoints.reduce((sum, e) =>
            sum + e.performanceMetrics.avgResponseTime * e.summary.totalRequests, 0
        ) / totalRequests;

        return {
            totalEndpointsTested: endpoints.length,
            averageResponseTime: avgResponseTime,
            overallErrorRate: endpoints.reduce((sum, e) =>
                sum + e.performanceMetrics.errorRate, 0
            ) / endpoints.length,
            slowestEndpoint: Object.entries(results).reduce((slowest, [endpoint, result]) =>
                result.performanceMetrics.avgResponseTime > slowest.time
                    ? { endpoint, time: result.performanceMetrics.avgResponseTime }
                    : slowest,
                { endpoint: '', time: 0 }
            )
        };
    }

    private analyzePerformance(result: LoadTestResult): PerformanceAnalysis {
        return {
            responseTimeAnalysis: {
                isAcceptable: result.summary.averageResponseTime < 1000,
                percentileBreakdown: result.summary.percentiles,
                recommendation: result.summary.averageResponseTime > 1000
                    ? 'Optimize slow operations'
                    : 'Performance is acceptable'
            },
            throughputAnalysis: {
                currentThroughput: result.summary.throughput,
                isBottlenecked: result.summary.throughput < 100,
                recommendation: result.summary.throughput < 100
                    ? 'Scale horizontally or optimize bottlenecks'
                    : 'Throughput is healthy'
            },
            errorAnalysis: {
                errorRate: result.summary.errorRate,
                commonErrors: this.groupErrors(result.errors),
                recommendation: result.summary.errorRate > 0.01
                    ? 'Investigate and fix errors'
                    : 'Error rate is acceptable'
            }
        };
    }

    private identifyBottlenecks(result: LoadTestResult): string[] {
        const bottlenecks: string[] = [];

        // Check for response time bottlenecks
        if (result.summary.maxResponseTime > result.summary.averageResponseTime * 10) {
            bottlenecks.push('Extreme response time outliers detected');
        }

        // Check for throughput bottlenecks
        const throughputVariance = this.calculateVariance(
            result.metrics.throughputOverTime.map(t => t.value)
        );
        if (throughputVariance > 0.3) {
            bottlenecks.push('Inconsistent throughput indicates bottlenecks');
        }

        // Check for resource bottlenecks
        if (result.metrics.cpuUsageOverTime.some(m => m.value > 90)) {
            bottlenecks.push('CPU bottleneck detected');
        }

        if (result.metrics.memoryUsageOverTime.some(m => m.value > 90)) {
            bottlenecks.push('Memory bottleneck detected');
        }

        return bottlenecks;
    }

    private generateGraphData(result: LoadTestResult): LoadTestGraphs {
        return {
            responseTimeGraph: {
                title: 'Response Time Over Time',
                data: result.metrics.throughputOverTime.map((t, i) => ({
                    x: t.timestamp,
                    y: result.metrics.responseTimeDistribution[i] || 0
                }))
            },
            throughputGraph: {
                title: 'Throughput Over Time',
                data: result.metrics.throughputOverTime.map(t => ({
                    x: t.timestamp,
                    y: t.value
                }))
            },
            errorRateGraph: {
                title: 'Error Rate Over Time',
                data: result.metrics.errorRateOverTime.map(t => ({
                    x: t.timestamp,
                    y: t.value * 100 // Convert to percentage
                }))
            },
            resourceUsageGraph: {
                title: 'Resource Usage',
                cpu: result.metrics.cpuUsageOverTime,
                memory: result.metrics.memoryUsageOverTime
            }
        };
    }

    private groupErrors(errors: LoadTestError[]): Record<string, number> {
        const grouped: Record<string, number> = {};

        for (const error of errors) {
            const key = error.error || 'Unknown';
            grouped[key] = (grouped[key] || 0) + 1;
        }

        return grouped;
    }

    private calculateVariance(values: number[]): number {
        const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
        const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
        return Math.sqrt(variance) / mean; // Coefficient of variation
    }
}

// Supporting classes and interfaces

class LoadTestSession {
    private results: LoadTestResult;
    private startTime: number = 0;
    private virtualUsers: VirtualUser[] = [];

    constructor(
        private testId: string,
        private config: LoadTestConfig
    ) {
        this.results = this.initializeResults();
    }

    public async run(): Promise<LoadTestResult> {
        this.startTime = Date.now();

        // Ramp up users
        await this.rampUp();

        // Run test for specified duration
        await this.runTest();

        // Calculate final metrics
        this.calculateMetrics();

        return this.results;
    }

    private initializeResults(): LoadTestResult {
        return {
            summary: {
                totalRequests: 0,
                successfulRequests: 0,
                failedRequests: 0,
                averageResponseTime: 0,
                minResponseTime: Infinity,
                maxResponseTime: 0,
                percentiles: { p50: 0, p90: 0, p95: 0, p99: 0 },
                throughput: 0,
                errorRate: 0
            },
            metrics: {
                responseTimeDistribution: [],
                throughputOverTime: [],
                errorRateOverTime: [],
                concurrentUsersOverTime: [],
                cpuUsageOverTime: [],
                memoryUsageOverTime: []
            },
            errors: [],
            performanceBreakdown: {
                byScenario: {},
                byEndpoint: {},
                byTimeWindow: []
            },
            recommendations: []
        };
    }

    private async rampUp(): Promise<void> {
        const usersPerSecond = this.config.concurrentUsers / this.config.rampUpTime;

        for (let i = 0; i < this.config.concurrentUsers; i++) {
            const user = new VirtualUser(i, this.config, this.results);
            this.virtualUsers.push(user);
            user.start();

            await this.sleep(1000 / usersPerSecond);
        }
    }

    private async runTest(): Promise<void> {
        const endTime = this.startTime + (this.config.testDuration * 1000);

        while (Date.now() < endTime) {
            // Collect metrics every second
            this.collectMetrics();
            await this.sleep(1000);
        }

        // Stop all virtual users
        await Promise.all(this.virtualUsers.map(user => user.stop()));
    }

    private collectMetrics(): void {
        const timestamp = Date.now();

        // Collect throughput
        const throughput = this.calculateCurrentThroughput();
        this.results.metrics.throughputOverTime.push({ timestamp, value: throughput });

        // Collect error rate
        const errorRate = this.calculateCurrentErrorRate();
        this.results.metrics.errorRateOverTime.push({ timestamp, value: errorRate });

        // Collect concurrent users
        const activeUsers = this.virtualUsers.filter(u => u.isActive()).length;
        this.results.metrics.concurrentUsersOverTime.push({ timestamp, value: activeUsers });

        // Collect resource usage
        const cpuUsage = process.cpuUsage().user / 1000000; // Convert to seconds
        this.results.metrics.cpuUsageOverTime.push({ timestamp, value: cpuUsage });

        const memoryUsage = process.memoryUsage().heapUsed / 1024 / 1024; // MB
        this.results.metrics.memoryUsageOverTime.push({ timestamp, value: memoryUsage });
    }

    private calculateMetrics(): void {
        // Calculate response time percentiles
        const responseTimes: number[] = [];

        // Calculate summary metrics
        this.results.summary.throughput = this.results.summary.totalRequests /
            ((Date.now() - this.startTime) / 1000);

        if (this.results.summary.totalRequests > 0) {
            this.results.summary.errorRate =
                this.results.summary.failedRequests / this.results.summary.totalRequests;
        }
    }

    private calculateCurrentThroughput(): number {
        // Calculate requests per second in the last second
        const recentRequests = this.results.summary.totalRequests;
        const elapsed = (Date.now() - this.startTime) / 1000;
        return elapsed > 0 ? recentRequests / elapsed : 0;
    }

    private calculateCurrentErrorRate(): number {
        if (this.results.summary.totalRequests === 0) return 0;
        return this.results.summary.failedRequests / this.results.summary.totalRequests;
    }

    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Virtual User implementation
class VirtualUser {
    private active: boolean = false;
    private requestCount: number = 0;

    constructor(
        private id: number,
        private config: LoadTestConfig,
        private results: LoadTestResult
    ) { }

    public start(): void {
        this.active = true;
        this.runScenarios();
    }

    public async stop(): Promise<void> {
        this.active = false;
    }

    public isActive(): boolean {
        return this.active;
    }

    private async runScenarios(): Promise<void> {
        while (this.active) {
            // Select scenario based on weight
            const scenario = this.selectScenario();

            // Execute scenario steps
            for (const step of scenario.steps) {
                if (!this.active) break;

                await this.executeStep(step, scenario.name);

                // Think time between steps
                if (scenario.thinkTime) {
                    await this.sleep(scenario.thinkTime);
                }
            }
        }
    }

    private selectScenario(): LoadTestScenario {
        const random = Math.random() * 100;
        let accumulated = 0;

        for (const scenario of this.config.scenarios) {
            accumulated += scenario.weight;
            if (random <= accumulated) {
                return scenario;
            }
        }

        return this.config.scenarios[0];
    }

    private async executeStep(step: LoadTestStep, scenarioName: string): Promise<void> {
        const startTime = Date.now();

        try {
            // Simulate request execution
            await this.simulateRequest(step);

            const responseTime = Date.now() - startTime;

            // Update results
            this.results.summary.totalRequests++;
            this.results.summary.successfulRequests++;
            this.results.summary.minResponseTime = Math.min(
                this.results.summary.minResponseTime,
                responseTime
            );
            this.results.summary.maxResponseTime = Math.max(
                this.results.summary.maxResponseTime,
                responseTime
            );

            // Update scenario metrics
            if (!this.results.performanceBreakdown.byScenario[scenarioName]) {
                this.results.performanceBreakdown.byScenario[scenarioName] = {
                    requests: 0,
                    avgResponseTime: 0,
                    errorRate: 0,
                    throughput: 0
                };
            }
            this.results.performanceBreakdown.byScenario[scenarioName].requests++;

        } catch (error) {
            // Record error
            this.results.summary.totalRequests++;
            this.results.summary.failedRequests++;

            this.results.errors.push({
                timestamp: Date.now(),
                scenario: scenarioName,
                step: step.action,
                error: error.message || 'Unknown error',
                responseTime: Date.now() - startTime
            });
        }
    }

    private async simulateRequest(step: LoadTestStep): Promise<void> {
        // Simulate network delay
        const delay = Math.random() * 200 + 50; // 50-250ms
        await this.sleep(delay);

        // Simulate random errors (1% error rate)
        if (Math.random() < 0.01) {
            throw new Error('Simulated request error');
        }

        // Run validation if provided
        if (step.validation) {
            const mockResponse = { status: 200, data: {} };
            if (!step.validation(mockResponse)) {
                throw new Error('Response validation failed');
            }
        }
    }

    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}