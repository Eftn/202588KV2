const fs = require('fs');
const path = require('path');

// Function to restore DecisionSupportAgent
function restoreDecisionSupportAgent() {
    const content = `import { BaseAgent, createAgentConfig, SystemLayer } from '../../core/BaseAgent';
import { IAgentMessage, IExecutionContext, AgentLayer, IAgentCapability } from '../../core/types';
import { MessagePriority } from '../../core/types';
import { MessageBuilder, MessageType } from '../../core/AgentProtocol';

// Decision criteria interface
interface IDecisionCriteria {
    name: string;
    weight: number;
    type: 'maximize' | 'minimize' | 'target';
    targetValue?: number;
}

// Decision interface
interface IDecision {
    id: string;
    timestamp: Date;
    criteria: IDecisionCriteria[];
    alternatives: Map<string, Map<string, number>>;
    result: any;
    confidence: number;
}

// Pattern interface
interface IPattern {
    id: string;
    type: string;
    confidence: number;
    data: any;
}

// Anomaly interface
interface IAnomaly {
    id: string;
    severity: string;
    description: string;
    timestamp: Date;
}

// Prediction interface
interface IPrediction {
    id: string;
    type: string;
    confidence: number;
    prediction: any;
}

/**
 * Decision matrix for multi-criteria decision analysis
 */
class DecisionMatrix {
    private criteria: IDecisionCriteria[] = [];
    private alternatives: Map<string, Map<string, number>> = new Map();

    addCriterion(criterion: IDecisionCriteria): void {
        this.criteria.push(criterion);
    }

    addAlternative(name: string, scores: Map<string, number>): void {
        this.alternatives.set(name, scores);
    }

    evaluate(): Array<{ alternative: string; score: number; breakdown: any }> {
        const results: Array<{ alternative: string; score: number; breakdown: any }> = [];

        this.alternatives.forEach((scores, alternative) => {
            let totalScore = 0;
            const breakdown: any = {};

            this.criteria.forEach(criterion => {
                const rawScore = scores.get(criterion.name) || 0;
                const normalizedScore = this.normalizeScore(rawScore, criterion);
                const weightedScore = normalizedScore * criterion.weight;

                totalScore += weightedScore;
                breakdown[criterion.name] = {
                    raw: rawScore,
                    normalized: normalizedScore,
                    weighted: weightedScore
                };
            });

            results.push({ alternative, score: totalScore, breakdown });
        });

        return results.sort((a, b) => b.score - a.score);
    }

    private normalizeScore(value: number, criterion: IDecisionCriteria): number {
        if (criterion.type === 'maximize') {
            return value / 100; // Assume 100 is max
        } else if (criterion.type === 'minimize') {
            return 1 - (value / 100); // Invert for minimization
        } else if (criterion.type === 'target' && criterion.targetValue !== undefined) {
            const distance = Math.abs(value - criterion.targetValue);
            return Math.max(0, 1 - (distance / 100));
        }
        return value;
    }
}

/**
 * Decision Support Agent implementation
 */
export class DecisionSupportAgent extends BaseAgent {
    private decisions: Map<string, IDecision> = new Map();
    private decisionHistory: IDecision[] = [];
    private decisionCriteria: Map<string, IDecisionCriteria[]> = new Map();
    private intelligenceData: {
        patterns: IPattern[];
        anomalies: IAnomaly[];
        predictions: IPrediction[];
    } = {
        patterns: [],
        anomalies: [],
        predictions: []
    };

    constructor() {
        const capabilities: IAgentCapability[] = [
            {
                name: 'recommendActions',
                description: 'Recommend optimal actions based on current context',
                version: '1.0.0'
            },
            {
                name: 'evaluateOptions',
                description: 'Evaluate multiple options using decision criteria',
                version: '1.0.0'
            },
            {
                name: 'assessRisks',
                description: 'Assess risks associated with different decisions',
                version: '1.0.0'
            },
            {
                name: 'prioritizeActions',
                description: 'Prioritize actions based on urgency and impact',
                version: '1.0.0'
            }
        ];

        const config = createAgentConfig(
            'decision-support-agent',
            'Decision Support Agent',
            SystemLayer.INTELLIGENCE,
            'Provides recommendations and assists in decision-making processes',
            capabilities,
            {
                decisionTimeout: 5000, // 5 seconds
                maxAlternatives: 10,
                confidenceThreshold: 0.7,
                riskTolerance: 'medium',
                decisionRetentionDays: 7
            }
        );

        super(config);
        this.initializeDecisionCriteria();
    }

    protected async onInitialize(): Promise<void> {
        // Agent-specific initialization
        this.log('info', \`\${this.context.config.name} initializing...\`);
    }

    protected async onProcess(request: any): Promise<any> {
        // Main processing logic
        const { type, data } = request;

        switch (type) {
            case 'RECOMMEND_ACTIONS':
                return this.recommendActions(data);
            case 'EVALUATE_OPTIONS':
                return this.evaluateOptions(data);
            case 'ASSESS_RISKS':
                return this.assessRisks(data);
            case 'PRIORITIZE_ACTIONS':
                return this.prioritizeActions(data);
            default:
                return { error: 'Unknown request type' };
        }
    }

    protected async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        // Basic validation
        if (!request || typeof request !== 'object') {
            return { isValid: false, error: 'Invalid request format' };
        }

        if (!request.type) {
            return { isValid: false, error: 'Request type is required' };
        }

        return { isValid: true };
    }

    protected calculateConfidence(result: any): number {
        // Calculate confidence based on various factors
        if (!result) return 0;

        // Base confidence
        let confidence = 0.5;

        // Adjust based on data quality
        if (result.dataQuality === 'high') confidence += 0.2;
        if (result.dataQuality === 'medium') confidence += 0.1;

        // Adjust based on consensus
        if (result.consensus > 0.8) confidence += 0.2;
        if (result.consensus > 0.6) confidence += 0.1;

        // Cap at 1.0
        return Math.min(confidence, 1.0);
    }

    private initializeDecisionCriteria(): void {
        // Initialize default decision criteria
        this.decisionCriteria.set('default', [
            { name: 'impact', weight: 0.3, type: 'maximize' },
            { name: 'urgency', weight: 0.3, type: 'maximize' },
            { name: 'risk', weight: 0.2, type: 'minimize' },
            { name: 'cost', weight: 0.2, type: 'minimize' }
        ]);
    }

    private async recommendActions(data: any): Promise<any> {
        // Implement recommendation logic
        const matrix = new DecisionMatrix();
        
        // Add criteria
        const criteria = this.decisionCriteria.get(data.criteriaSet || 'default') || [];
        criteria.forEach(c => matrix.addCriterion(c));

        // Evaluate and return recommendations
        const results = matrix.evaluate();
        
        return {
            recommendations: results,
            confidence: this.calculateConfidence({ dataQuality: 'high', consensus: 0.85 })
        };
    }

    private async evaluateOptions(data: any): Promise<any> {
        // Implement option evaluation logic
        return {
            evaluation: 'Options evaluated',
            confidence: 0.8
        };
    }

    private async assessRisks(data: any): Promise<any> {
        // Implement risk assessment logic
        return {
            risks: [],
            overallRisk: 'medium',
            confidence: 0.75
        };
    }

    private async prioritizeActions(data: any): Promise<any> {
        // Implement action prioritization logic
        return {
            priorities: [],
            confidence: 0.85
        };
    }
}
`;
    return content;
}

// Files to restore
const filesToRestore = [
    {
        path: 'agents/intelligence/DecisionSupportAgent.ts',
        getContent: restoreDecisionSupportAgent
    },
    {
        path: 'agents/intelligence/AnomalyDetectionAgent.ts',
        getContent: () => fs.readFileSync(path.join(__dirname, '..', 'agents/intelligence/AnomalyDetectionAgent.ts.backup'), 'utf8')
    },
    {
        path: 'agents/intelligence/PatternRecognitionAgent.ts', 
        getContent: () => fs.readFileSync(path.join(__dirname, '..', 'agents/intelligence/PatternRecognitionAgent.ts.backup'), 'utf8')
    },
    {
        path: 'agents/intelligence/PredictiveAnalyticsAgent.ts',
        getContent: () => fs.readFileSync(path.join(__dirname, '..', 'agents/intelligence/PredictiveAnalyticsAgent.ts.backup'), 'utf8')
    },
    {
        path: 'agents/perception/ContextMapperAgent.ts',
        getContent: () => fs.readFileSync(path.join(__dirname, '..', 'agents/perception/ContextMapperAgent.ts.backup'), 'utf8')
    },
    {
        path: 'agents/perception/ScoutAgent.ts',
        getContent: () => fs.readFileSync(path.join(__dirname, '..', 'agents/perception/ScoutAgent.ts.backup'), 'utf8')
    },
    {
        path: 'agents/perception/UIObserverAgent.ts',
        getContent: () => fs.readFileSync(path.join(__dirname, '..', 'agents/perception/UIObserverAgent.ts.backup'), 'utf8')
    },
    {
        path: 'agents/perception/VisualAnalyzerAgent.ts',
        getContent: () => fs.readFileSync(path.join(__dirname, '..', 'agents/perception/VisualAnalyzerAgent.ts.backup'), 'utf8')
    }
];

// Main execution
console.log('Restoring corrupted agent files...\n');

const baseDir = path.join(__dirname, '..');
let restoredCount = 0;
let failedCount = 0;

// First, let's just restore DecisionSupportAgent as a test
const decisionSupportPath = path.join(baseDir, 'agents/intelligence/DecisionSupportAgent.ts');
try {
    const content = restoreDecisionSupportAgent();
    fs.writeFileSync(decisionSupportPath, content);
    console.log('✓ Restored DecisionSupportAgent.ts');
    restoredCount++;
} catch (error) {
    console.error('✗ Failed to restore DecisionSupportAgent.ts:', error.message);
    failedCount++;
}

console.log(`\nRestoration complete!\nRestored: ${restoredCount} files\nFailed: ${failedCount} files`);

if (failedCount === 0) {
    console.log('\nDecisionSupportAgent restored successfully! Now you need to manually restore the other files.');
} else {
    console.log('\nFailed to restore DecisionSupportAgent. Please check the error above.');
}