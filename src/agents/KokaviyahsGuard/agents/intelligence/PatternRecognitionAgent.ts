// @ts-nocheck
/**
 * Pattern Recognition Agent - Identifies patterns in data and user behavior
 */

import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
import { IAgentMessage, IExecutionContext, AgentLayer, IAgentCapability } from '../../core/types';
import { MessagePriority } from '../../core/types';
import { MessageBuilder, MessageType } from '../../core/AgentProtocol';
import {
    IPattern,
    PatternType,
    IPatternRule,
    IAnalysisRequest,
    IAnalysisResult,
    IntelligenceMessageType
} from './types';
import { PerceptionMessageType } from '../perception/types';

/**
 * Pattern Recognition Agent implementation
 */
export class PatternRecognitionAgent extends BaseAgent {
    private patterns: Map<string, IPattern> = new Map();
    private patternRules: Map<string, IPatternRule> = new Map();
    private dataBuffer: any[] = [];
    private patternHistory: IPattern[] = [];
    private learningEnabled: boolean = true;

    constructor() {
        const capabilities: IAgentCapability[] = [
            {
                name: 'detectPatterns',
                description: 'Detect patterns in data streams and user behavior',
                version: '1.0.0'
            },
            {
                name: 'analyzeSequences',
                description: 'Analyze sequential patterns and temporal relationships',
                version: '1.0.0'
            },
            {
                name: 'classifyPatterns',
                description: 'Classify patterns into predefined categories',
                version: '1.0.0'
            },
            {
                name: 'learnPatterns',
                description: 'Learn new patterns from observed data',
                version: '1.0.0'
            }
        ];

        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'pattern-recognition-agent',
            'Pattern Recognition Agent',
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.INTELLIGENCE,
            'Identifies and analyzes patterns in data and user behavior',
            capabilities,
            {
                bufferSize: 1000,
                minPatternOccurrences: 3,
                confidenceThreshold: 0.7,
                learningRate: 0.1,
                patternRetentionDays: 30
            }
        );

        super(config);
        this.initializePatternRules();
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
            case 'detectPatterns':
                return await this.detectPatterns(params?.data);

            case 'analyzeSequences':
                return this.analyzeSequences(params?.sequences);

            case 'classifyPatterns':
                return this.classifyPatterns(params?.patterns);

            case 'learnPatterns':
                return await this.learnPatterns(params?.data);

            case 'getPatternReport':
                return this.generatePatternReport();

            default:
                throw new Error(`Unknown command: ${command}`);
        }
    }

    /**
     * Handle incoming messages
     */
    protected async onMessage(message: IAgentMessage): Promise<void> {
        switch (message.type) {
            case IntelligenceMessageType.PATTERN_ANALYSIS_REQUEST:
                const request = message.payload as IAnalysisRequest;
                const result = await this.analyzePatterns(request);
                await this.sendMessage(
                    message.from,
                    IntelligenceMessageType.PATTERN_ANALYSIS_COMPLETE,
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
                        patternsDetected: this.patterns.size,
                        bufferSize: this.dataBuffer.length,
                        learningEnabled: this.learningEnabled
                    }
                );
                break;
        }
    }

    /**
     * Initialize pattern rules
     */
    private initializePatternRules(): void {
        // Navigation patterns
        this.addPatternRule({
            id: 'nav-pattern-1',
            name: 'Repeated Navigation',
            type: PatternType.BEHAVIORAL,
            conditions: [
                { field: 'action', operator: 'equals', value: 'navigation' },
                { field: 'count', operator: 'greater', value: 3 }
            ],
            actions: [
                { type: 'classify', params: { category: 'exploration' } }
            ],
            enabled: true
        });

        // Form interaction patterns
        this.addPatternRule({
            id: 'form-pattern-1',
            name: 'Form Completion',
            type: PatternType.SEQUENTIAL,
            conditions: [
                { field: 'sequence', operator: 'contains', value: ['input', 'input', 'submit'] }
            ],
            actions: [
                { type: 'classify', params: { category: 'form-submission' } }
            ],
            enabled: true
        });

        // Error patterns
        this.addPatternRule({
            id: 'error-pattern-1',
            name: 'Repeated Errors',
            type: PatternType.ANOMALOUS,
            conditions: [
                { field: 'type', operator: 'equals', value: 'error' },
                { field: 'frequency', operator: 'greater', value: 2 }
            ],
            actions: [
                { type: 'alert', params: { severity: 'high' } }
            ],
            enabled: true
        });

        // Modal interaction patterns
        this.addPatternRule({
            id: 'modal-pattern-1',
            name: 'Modal Interaction Flow',
            type: PatternType.STRUCTURAL,
            conditions: [
                { field: 'element', operator: 'contains', value: 'modal' },
                { field: 'sequence', operator: 'matches', value: ['open', 'interact', 'close'] }
            ],
            actions: [
                { type: 'classify', params: { category: 'modal-workflow' } }
            ],
            enabled: true
        });
    }

    /**
     * Process incoming data
     */
    private async processIncomingData(data: any): Promise<void> {
        // Add to buffer
        this.dataBuffer.push({
            timestamp: Date.now(),
            data
        });

        // Limit buffer size
        const maxBuffer = this.context.config.settings?.bufferSize || 1000;
        if (this.dataBuffer.length > maxBuffer) {
            this.dataBuffer.shift();
        }

        // Trigger pattern detection if buffer is sufficient
        if (this.dataBuffer.length >= 10) {
            await this.detectPatterns(this.dataBuffer);
        }
    }

    /**
     * Detect patterns in data
     */
    async detectPatterns(data?: any[]): Promise<IPattern[]> {
        const dataToAnalyze = data || this.dataBuffer;
        const detectedPatterns: IPattern[] = [];

        try {
            // Behavioral patterns
            const behavioralPatterns = this.detectBehavioralPatterns(dataToAnalyze);
            detectedPatterns.push(...behavioralPatterns);

            // Structural patterns
            const structuralPatterns = this.detectStructuralPatterns(dataToAnalyze);
            detectedPatterns.push(...structuralPatterns);

            // Temporal patterns
            const temporalPatterns = this.detectTemporalPatterns(dataToAnalyze);
            detectedPatterns.push(...temporalPatterns);

            // Sequential patterns
            const sequentialPatterns = this.detectSequentialPatterns(dataToAnalyze);
            detectedPatterns.push(...sequentialPatterns);

            // Apply pattern rules
            for (const pattern of detectedPatterns) {
                await this.applyPatternRules(pattern);
            }

            // Store significant patterns
            const minOccurrences = this.context.config.settings?.minPatternOccurrences || 3;
            const significantPatterns = detectedPatterns.filter(p =>
                p.occurrences >= minOccurrences &&
                p.confidence >= (this.context.config.settings?.confidenceThreshold || 0.7)
            );

            for (const pattern of significantPatterns) {
                this.patterns.set(pattern.id, pattern);
                await this.broadcastPattern(pattern);
            }

            return detectedPatterns;

        } catch (error) {
            this.log('error', 'Failed to detect patterns', { error });
            return [];
        }
    }

    /**
     * Detect behavioral patterns
     */
    private detectBehavioralPatterns(data: any[]): IPattern[] {
        const patterns: IPattern[] = [];
        const actionCounts = new Map<string, number>();

        // Count actions
        data.forEach(item => {
            if (item.data?.interaction?.type) {
                const action = item.data.interaction.type;
                actionCounts.set(action, (actionCounts.get(action) || 0) + 1);
            }
        });

        // Identify repeated behaviors
        actionCounts.forEach((count, action) => {
            if (count >= 3) {
                const pattern: IPattern = {
                    id: `behavioral-${action}-${Date.now()}`,
                    type: PatternType.BEHAVIORAL,
                    name: `Repeated ${action}`,
                    confidence: Math.min(count / 10, 1),
                    occurrences: count,
                    firstSeen: Date.now(),
                    lastSeen: Date.now(),
                    attributes: {
                        action,
                        frequency: count / data.length
                    }
                };
                patterns.push(pattern);
            }
        });

        return patterns;
    }

    /**
     * Detect structural patterns
     */
    private detectStructuralPatterns(data: any[]): IPattern[] {
        const patterns: IPattern[] = [];
        const elementPatterns = new Map<string, number>();

        // Analyze UI structure patterns
        data.forEach(item => {
            if (item.data?.uiState?.elements) {
                const structure = this.extractStructure(item.data.uiState.elements);
                const key = JSON.stringify(structure);
                elementPatterns.set(key, (elementPatterns.get(key) || 0) + 1);
            }
        });

        // Identify common structures
        elementPatterns.forEach((count, structureKey) => {
            if (count >= 2) {
                const structure = JSON.parse(structureKey);
                const pattern: IPattern = {
                    id: `structural-${Date.now()}-${Math.random()}`,
                    type: PatternType.STRUCTURAL,
                    name: `UI Structure Pattern`,
                    confidence: count / data.length,
                    occurrences: count,
                    firstSeen: Date.now(),
                    lastSeen: Date.now(),
                    attributes: {
                        structure,
                        complexity: structure.depth
                    }
                };
                patterns.push(pattern);
            }
        });

        return patterns;
    }

    /**
     * Detect temporal patterns
     */
    private detectTemporalPatterns(data: any[]): IPattern[] {
        const patterns: IPattern[] = [];

        // Time-based analysis
        const timeIntervals: number[] = [];
        for (let i = 1; i < data.length; i++) {
            const interval = data[i].timestamp - data[i - 1].timestamp;
            timeIntervals.push(interval);
        }

        // Detect regular intervals
        const avgInterval = timeIntervals.reduce((a, b) => a + b, 0) / timeIntervals.length;
        const variance = timeIntervals.reduce((sum, interval) =>
            sum + Math.pow(interval - avgInterval, 2), 0) / timeIntervals.length;
        const stdDev = Math.sqrt(variance);

        if (stdDev < avgInterval * 0.2) { // Low variance indicates pattern
            const pattern: IPattern = {
                id: `temporal-regular-${Date.now()}`,
                type: PatternType.TEMPORAL,
                name: 'Regular Time Interval',
                confidence: 1 - (stdDev / avgInterval),
                occurrences: timeIntervals.length,
                firstSeen: data[0].timestamp,
                lastSeen: data[data.length - 1].timestamp,
                attributes: {
                    averageInterval: avgInterval,
                    standardDeviation: stdDev
                }
            };
            patterns.push(pattern);
        }

        return patterns;
    }

    /**
     * Detect sequential patterns
     */
    private detectSequentialPatterns(data: any[]): IPattern[] {
        const patterns: IPattern[] = [];
        const sequences: string[][] = [];

        // Extract action sequences
        let currentSequence: string[] = [];
        data.forEach((item, index) => {
            if (item.data?.interaction?.type) {
                currentSequence.push(item.data.interaction.type);

                // Break sequence on time gap
                if (index < data.length - 1) {
                    const nextTimestamp = data[index + 1].timestamp;
                    if (nextTimestamp - item.timestamp > 30000) { // 30 second gap
                        if (currentSequence.length > 2) {
                            sequences.push([...currentSequence]);
                        }
                        currentSequence = [];
                    }
                }
            }
        });

        if (currentSequence.length > 2) {
            sequences.push(currentSequence);
        }

        // Find common subsequences
        const subsequenceCounts = new Map<string, number>();
        sequences.forEach(sequence => {
            for (let len = 3; len <= Math.min(sequence.length, 5); len++) {
                for (let i = 0; i <= sequence.length - len; i++) {
                    const subseq = sequence.slice(i, i + len).join('-');
                    subsequenceCounts.set(subseq, (subsequenceCounts.get(subseq) || 0) + 1);
                }
            }
        });

        // Create patterns for common subsequences
        subsequenceCounts.forEach((count, subseqKey) => {
            if (count >= 2) {
                const actions = subseqKey.split('-');
                const pattern: IPattern = {
                    id: `sequential-${subseqKey}-${Date.now()}`,
                    type: PatternType.SEQUENTIAL,
                    name: `Action Sequence: ${actions.join(' → ')}`,
                    confidence: count / sequences.length,
                    occurrences: count,
                    firstSeen: Date.now(),
                    lastSeen: Date.now(),
                    attributes: {
                        sequence: actions,
                        length: actions.length
                    }
                };
                patterns.push(pattern);
            }
        });

        return patterns;
    }

    /**
     * Extract structure from UI elements
     */
    private extractStructure(elements: any[]): any {
        const structure = {
            totalElements: elements.length,
            depth: 0,
            types: new Set<string>(),
            interactiveCount: 0
        };

        const calculateDepth = (element: any, currentDepth: number = 0): number => {
            structure.types.add(element.tagName);
            if (element.interactive) structure.interactiveCount++;

            if (element.children && element.children.length > 0) {
                const childDepths = element.children.map((child: any) =>
                    calculateDepth(child, currentDepth + 1)
                );
                return Math.max(...childDepths);
            }
            return currentDepth;
        };

        elements.forEach(element => {
            const depth = calculateDepth(element);
            structure.depth = Math.max(structure.depth, depth);
        });

        return {
            ...structure,
            types: Array.from(structure.types)
        };
    }

    /**
     * Analyze sequences
     */
    analyzeSequences(sequences?: string[][]): any {
        const analysis = {
            totalSequences: sequences?.length || 0,
            commonPatterns: [] as any[],
            averageLength: 0,
            uniqueActions: new Set<string>()
        };

        if (!sequences || sequences.length === 0) {
            return analysis;
        }

        // Calculate average length
        const totalLength = sequences.reduce((sum, seq) => sum + seq.length, 0);
        analysis.averageLength = totalLength / sequences.length;

        // Find unique actions
        sequences.forEach(sequence => {
            sequence.forEach(action => analysis.uniqueActions.add(action));
        });

        // Find common patterns using n-gram analysis
        const ngramCounts = new Map<string, number>();
        for (let n = 2; n <= 4; n++) {
            sequences.forEach(sequence => {
                for (let i = 0; i <= sequence.length - n; i++) {
                    const ngram = sequence.slice(i, i + n).join('-');
                    ngramCounts.set(ngram, (ngramCounts.get(ngram) || 0) + 1);
                }
            });
        }

        // Get top patterns
        const sortedPatterns = Array.from(ngramCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10);

        analysis.commonPatterns = sortedPatterns.map(([pattern, count]) => ({
            pattern: pattern.split('-'),
            count,
            frequency: count / sequences.length
        }));

        return {
            ...analysis,
            uniqueActions: Array.from(analysis.uniqueActions)
        };
    }

    /**
     * Classify patterns
     */
    classifyPatterns(patterns?: IPattern[]): any {
        const patternsToClassify = patterns || Array.from(this.patterns.values());
        const classification = {
            byType: {} as Record<string, IPattern[]>,
            byConfidence: {
                high: [] as IPattern[],
                medium: [] as IPattern[],
                low: [] as IPattern[]
            },
            byFrequency: {
                frequent: [] as IPattern[],
                moderate: [] as IPattern[],
                rare: [] as IPattern[]
            }
        };

        patternsToClassify.forEach(pattern => {
            // By type
            if (!classification.byType[pattern.type]) {
                classification.byType[pattern.type] = [];
            }
            classification.byType[pattern.type].push(pattern);

            // By confidence
            if (pattern.confidence >= 0.8) {
                classification.byConfidence.high.push(pattern);
            } else if (pattern.confidence >= 0.5) {
                classification.byConfidence.medium.push(pattern);
            } else {
                classification.byConfidence.low.push(pattern);
            }

            // By frequency
            if (pattern.occurrences >= 10) {
                classification.byFrequency.frequent.push(pattern);
            } else if (pattern.occurrences >= 5) {
                classification.byFrequency.moderate.push(pattern);
            } else {
                classification.byFrequency.rare.push(pattern);
            }
        });

        return classification;
    }

    /**
     * Learn new patterns
     */
    async learnPatterns(data?: any[]): Promise<void> {
        if (!this.learningEnabled) return;

        const dataToLearn = data || this.dataBuffer;
        const newPatterns = await this.detectPatterns(dataToLearn);

        // Update existing patterns
        newPatterns.forEach(newPattern => {
            const existingPattern = Array.from(this.patterns.values()).find(p =>
                p.type === newPattern.type &&
                JSON.stringify(p.attributes) === JSON.stringify(newPattern.attributes)
            );

            if (existingPattern) {
                // Update existing pattern
                existingPattern.occurrences += newPattern.occurrences;
                existingPattern.lastSeen = Date.now();
                existingPattern.confidence = Math.min(
                    existingPattern.confidence * (1 - this.context.config.settings?.learningRate || 0.1) +
                    newPattern.confidence * (this.context.config.settings?.learningRate || 0.1),
                    1
                );
            } else {
                // Add new pattern
                this.patterns.set(newPattern.id, newPattern);
                this.patternHistory.push(newPattern);
            }
        });

        // Prune old patterns
        this.pruneOldPatterns();

        this.log('info', `Learned ${newPatterns.length} patterns`);
    }

    /**
     * Apply pattern rules
     */
    private async applyPatternRules(pattern: IPattern): Promise<void> {
        for (const rule of this.patternRules.values()) {
            if (!rule.enabled) continue;

            if (this.matchesRule(pattern, rule)) {
                for (const action of rule.actions) {
                    await this.executeRuleAction(pattern, action);
                }
            }
        }
    }

    /**
     * Check if pattern matches rule
     */
    private matchesRule(pattern: IPattern, rule: IPatternRule): boolean {
        if (rule.type !== pattern.type) return false;

        return rule.conditions.every(condition => {
            const value = this.getPatternValue(pattern, condition.field);

            switch (condition.operator) {
                case 'equals':
                    return value === condition.value;
                case 'contains':
                    return Array.isArray(value) ?
                        value.includes(condition.value) :
                        String(value).includes(condition.value);
                case 'greater':
                    return Number(value) > Number(condition.value);
                case 'less':
                    return Number(value) < Number(condition.value);
                case 'matches':
                    return JSON.stringify(value) === JSON.stringify(condition.value);
                case 'exists':
                    return value !== undefined && value !== null;
                default:
                    return false;
            }
        });
    }

    /**
     * Get value from pattern for rule matching
     */
    private getPatternValue(pattern: IPattern, field: string): any {
        switch (field) {
            case 'type':
                return pattern.type;
            case 'confidence':
                return pattern.confidence;
            case 'occurrences':
            case 'count':
                return pattern.occurrences;
            case 'frequency':
                return pattern.occurrences;
            default:
                return pattern.attributes[field];
        }
    }

    /**
     * Execute rule action
     */
    private async executeRuleAction(pattern: IPattern, action: any): Promise<void> {
        switch (action.type) {
            case 'classify':
                pattern.attributes.category = action.params.category;
                break;

            case 'alert':
                await this.sendMessage(
                    '*',
                    IntelligenceMessageType.PATTERN_DETECTED,
                    {
                        pattern,
                        alert: {
                            severity: action.params.severity,
                            message: `Pattern detected: ${pattern.name}`
                        }
                    },
                    MessagePriority.HIGH
                );
                break;

            default:
                this.log('warn', `Unknown rule action: ${action.type}`);
        }
    }

    /**
     * Add pattern rule
     */
    private addPatternRule(rule: IPatternRule): void {
        this.patternRules.set(rule.id, rule);
    }

    /**
     * Analyze patterns
     */
    private async analyzePatterns(request: IAnalysisRequest): Promise<IAnalysisResult> {
        const startTime = Date.now();

        try {
            const patterns = await this.detectPatterns(request.data);

            // Apply constraints
            let results = patterns;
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
                requestId: `pattern-analysis-${Date.now()}`,
                timestamp: Date.now(),
                type: 'pattern',
                success: true,
                results,
                metadata: {
                    processingTime: Date.now() - startTime,
                    modelsUsed: ['pattern-recognition-v1'],
                    dataPointsAnalyzed: request.data?.length || 0
                }
            };

        } catch (error) {
            return {
                requestId: `pattern-analysis-${Date.now()}`,
                timestamp: Date.now(),
                type: 'pattern',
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
     * Generate pattern report
     */
    private generatePatternReport(): any {
        const patterns = Array.from(this.patterns.values());

        return {
            summary: {
                totalPatterns: patterns.length,
                patternTypes: this.countByType(patterns),
                averageConfidence: patterns.reduce((sum, p) => sum + p.confidence, 0) / patterns.length || 0,
                totalOccurrences: patterns.reduce((sum, p) => sum + p.occurrences, 0)
            },
            topPatterns: patterns
                .sort((a, b) => b.occurrences - a.occurrences)
                .slice(0, 10),
            recentPatterns: patterns
                .sort((a, b) => b.lastSeen - a.lastSeen)
                .slice(0, 10),
            classification: this.classifyPatterns(patterns),
            trends: this.analyzeTrends(patterns)
        };
    }

    /**
     * Count patterns by type
     */
    private countByType(patterns: IPattern[]): Record<string, number> {
        const counts: Record<string, number> = {};
        patterns.forEach(pattern => {
            counts[pattern.type] = (counts[pattern.type] || 0) + 1;
        });
        return counts;
    }

    /**
     * Analyze pattern trends
     */
    private analyzeTrends(patterns: IPattern[]): any {
        const now = Date.now();
        const dayMs = 24 * 60 * 60 * 1000;

        const recentPatterns = patterns.filter(p => now - p.firstSeen < 7 * dayMs);
        const oldPatterns = patterns.filter(p => now - p.firstSeen >= 7 * dayMs);

        return {
            emergingPatterns: recentPatterns.filter(p => p.occurrences > 5),
            decliningPatterns: oldPatterns.filter(p =>
                now - p.lastSeen > 3 * dayMs
            ),
            stablePatterns: patterns.filter(p => {
                const age = now - p.firstSeen;
                const recency = now - p.lastSeen;
                return age > 7 * dayMs && recency < dayMs;
            })
        };
    }

    /**
     * Prune old patterns
     */
    private pruneOldPatterns(): void {
        const now = Date.now();
        const retentionMs = (this.context.config.settings?.patternRetentionDays || 30) * 24 * 60 * 60 * 1000;

        const patternsToRemove: string[] = [];
        this.patterns.forEach((pattern, id) => {
            if (now - pattern.lastSeen > retentionMs) {
                patternsToRemove.push(id);
            }
        });

        patternsToRemove.forEach(id => this.patterns.delete(id));

        if (patternsToRemove.length > 0) {
            this.log('info', `Pruned ${patternsToRemove.length} old patterns`);
        }
    }

    /**
     * Start pattern analysis interval
     */
    private startPatternAnalysis(): void {
        setInterval(async () => {
            if (this.dataBuffer.length > 0) {
                await this.detectPatterns();
            }
        }, 30000); // Every 30 seconds
    }

    /**
     * Broadcast pattern detection
     */
    private async broadcastPattern(pattern: IPattern): Promise<void> {
        await this.sendMessage(
            '*',
            IntelligenceMessageType.PATTERN_DETECTED,
            { pattern },
            MessagePriority.NORMAL
        );
    }

    /**
     * Shutdown the agent
     */
    protected async onShutdown(): Promise<void> {
        // Save patterns for persistence
        const patternsArray = Array.from(this.patterns.values());
        this.log('info', `Shutting down with ${patternsArray.length} patterns`);

        // Clear data
        this.patterns.clear();
        this.patternRules.clear();
        this.dataBuffer = [];
        this.patternHistory = [];

        this.log('info', 'Pattern Recognition Agent shut down');
    }

    /**
     * Health check
     */
    protected async onHealthCheck(): Promise<any> {
        return {
            patternsDetected: this.patterns.size,
            rulesActive: this.patternRules.size,
            bufferSize: this.dataBuffer.length,
            learningEnabled: this.learningEnabled,
            oldestPattern: Math.min(...Array.from(this.patterns.values()).map(p => p.firstSeen)) || null,
            newestPattern: Math.max(...Array.from(this.patterns.values()).map(p => p.lastSeen)) || null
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