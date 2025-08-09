// Decision Engine Class
export class DecisionEngine {
    constructor() {
        Object.defineProperty(this, "rules", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "executionLogs", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "ruleCache", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        this.initializeDefaultRules();
    }
    static getInstance() {
        if (!DecisionEngine.instance) {
            DecisionEngine.instance = new DecisionEngine();
        }
        return DecisionEngine.instance;
    }
    // Rule Management
    addRule(rule) {
        const id = this.generateId();
        const newRule = {
            ...rule,
            id
        };
        this.rules.set(id, newRule);
        this.clearCache();
        return id;
    }
    updateRule(id, updates) {
        const rule = this.rules.get(id);
        if (!rule) {
            throw new Error(`Rule ${id} not found`);
        }
        this.rules.set(id, { ...rule, ...updates });
        this.clearCache();
    }
    deleteRule(id) {
        this.rules.delete(id);
        this.clearCache();
    }
    getRule(id) {
        return this.rules.get(id) || null;
    }
    listRules(filters) {
        let rules = Array.from(this.rules.values());
        if (filters) {
            if (filters.category) {
                rules = rules.filter(r => r.category === filters.category);
            }
            if (filters.enabled !== undefined) {
                rules = rules.filter(r => r.enabled === filters.enabled);
            }
        }
        return rules.sort((a, b) => b.priority - a.priority);
    }
    // Decision Making
    async makeDecision(context) {
        const startTime = Date.now();
        const appliedRules = [];
        const reasons = [];
        const scores = {
            approve: 0,
            deny: 0,
            review: 0
        };
        // Get applicable rules
        const rules = this.listRules({ enabled: true });
        // Evaluate each rule
        for (const rule of rules) {
            try {
                const matches = await this.evaluateRule(rule, context);
                if (matches) {
                    appliedRules.push(rule.id);
                    // Execute actions
                    for (const action of rule.actions) {
                        this.executeAction(action, context, scores, reasons);
                    }
                    // Log execution
                    this.logExecution({
                        ruleId: rule.id,
                        timestamp: new Date(),
                        context,
                        result: true,
                        executionTime: Date.now() - startTime
                    });
                }
            }
            catch (error) {
                this.logExecution({
                    ruleId: rule.id,
                    timestamp: new Date(),
                    context,
                    result: false,
                    executionTime: Date.now() - startTime,
                    error: error instanceof Error ? error.message : 'Unknown error'
                });
            }
        }
        // Determine final decision
        const decision = this.determineDecision(scores);
        const confidence = this.calculateConfidence(scores);
        // Generate recommendations
        const recommendations = this.generateRecommendations(context, decision);
        const nextSteps = this.generateNextSteps(decision, context);
        return {
            decision,
            confidence,
            appliedRules,
            reasons,
            recommendations,
            nextSteps,
            metadata: {
                executionTime: Date.now() - startTime,
                rulesEvaluated: rules.length,
                scores
            }
        };
    }
    // Rule Evaluation
    async evaluateRule(rule, context) {
        let result = true;
        let combineWithOr = false;
        for (let i = 0; i < rule.conditions.length; i++) {
            const condition = rule.conditions[i];
            const conditionResult = this.evaluateCondition(condition, context);
            if (i === 0) {
                result = conditionResult;
            }
            else {
                if (combineWithOr) {
                    result = result || conditionResult;
                }
                else {
                    result = result && conditionResult;
                }
            }
            combineWithOr = condition.combineWith === 'OR';
        }
        return result;
    }
    evaluateCondition(condition, context) {
        const value = this.getValueFromContext(condition.field, context);
        switch (condition.operator) {
            case 'equals':
                return value === condition.value;
            case 'notEquals':
                return value !== condition.value;
            case 'greaterThan':
                return Number(value) > Number(condition.value);
            case 'lessThan':
                return Number(value) < Number(condition.value);
            case 'contains':
                return String(value).includes(String(condition.value));
            case 'in':
                return Array.isArray(condition.value) && condition.value.includes(value);
            case 'between':
                if (Array.isArray(condition.value) && condition.value.length === 2) {
                    const numValue = Number(value);
                    return numValue >= Number(condition.value[0]) && numValue <= Number(condition.value[1]);
                }
                return false;
            default:
                return false;
        }
    }
    getValueFromContext(field, context) {
        const parts = field.split('.');
        let value = context;
        for (const part of parts) {
            if (value && typeof value === 'object' && part in value) {
                value = value[part];
            }
            else {
                return undefined;
            }
        }
        return value;
    }
    // Action Execution
    executeAction(action, context, scores, reasons) {
        switch (action.type) {
            case 'approve':
                scores.approve += action.parameters.weight || 1;
                if (action.reason)
                    reasons.push(action.reason);
                break;
            case 'deny':
                scores.deny += action.parameters.weight || 1;
                if (action.reason)
                    reasons.push(action.reason);
                break;
            case 'flag':
                scores.review += action.parameters.weight || 0.5;
                if (action.reason)
                    reasons.push(`Flagged: ${action.reason}`);
                break;
            case 'route':
                // In real implementation, would route to specified queue
                console.log(`Routing to ${action.parameters.destination}`);
                break;
            case 'notify':
                // In real implementation, would send notification
                console.log(`Notifying ${action.parameters.recipient}`);
                break;
            case 'custom':
                // Execute custom action
                this.executeCustomAction(action, context);
                break;
        }
    }
    executeCustomAction(action, context) {
        // Custom action implementation
        console.log('Executing custom action:', action.parameters);
    }
    // Decision Determination
    determineDecision(scores) {
        const total = scores.approve + scores.deny + scores.review;
        if (total === 0) {
            return 'review';
        }
        const approveRatio = scores.approve / total;
        const denyRatio = scores.deny / total;
        if (approveRatio > 0.7) {
            return 'approve';
        }
        else if (denyRatio > 0.7) {
            return 'deny';
        }
        else if (scores.review > scores.approve && scores.review > scores.deny) {
            return 'review';
        }
        else {
            return 'escalate';
        }
    }
    calculateConfidence(scores) {
        const total = scores.approve + scores.deny + scores.review;
        if (total === 0)
            return 0;
        const maxScore = Math.max(scores.approve, scores.deny, scores.review);
        return maxScore / total;
    }
    // Recommendations
    generateRecommendations(context, decision) {
        const recommendations = [];
        if (decision === 'review') {
            recommendations.push('Request additional documentation');
            recommendations.push('Verify provider credentials');
            recommendations.push('Check for similar approved claims');
        }
        else if (decision === 'deny') {
            recommendations.push('Provide detailed denial reason');
            recommendations.push('Include appeal instructions');
            recommendations.push('Document decision rationale');
        }
        else if (decision === 'approve') {
            recommendations.push('Process payment promptly');
            recommendations.push('Update provider metrics');
        }
        // Context-specific recommendations
        if (context.claim?.amount > 10000) {
            recommendations.push('High-value claim - ensure proper authorization');
        }
        return recommendations;
    }
    generateNextSteps(decision, context) {
        const steps = [];
        switch (decision) {
            case 'approve':
                steps.push('Send approval notification');
                steps.push('Process payment');
                steps.push('Update claim status');
                break;
            case 'deny':
                steps.push('Generate denial letter');
                steps.push('Send denial notification');
                steps.push('Log denial reason');
                break;
            case 'review':
                steps.push('Assign to review queue');
                steps.push('Request additional information');
                steps.push('Schedule follow-up');
                break;
            case 'escalate':
                steps.push('Route to supervisor');
                steps.push('Flag for urgent review');
                steps.push('Document escalation reason');
                break;
        }
        return steps;
    }
    // Logging and Analytics
    logExecution(log) {
        this.executionLogs.push(log);
        // Keep only last 10000 logs
        if (this.executionLogs.length > 10000) {
            this.executionLogs = this.executionLogs.slice(-10000);
        }
    }
    getExecutionLogs(filters) {
        let logs = [...this.executionLogs];
        if (filters) {
            if (filters.ruleId) {
                logs = logs.filter(l => l.ruleId === filters.ruleId);
            }
            if (filters.startDate) {
                logs = logs.filter(l => l.timestamp >= filters.startDate);
            }
            if (filters.endDate) {
                logs = logs.filter(l => l.timestamp <= filters.endDate);
            }
            if (filters.hasError !== undefined) {
                logs = logs.filter(l => filters.hasError ? !!l.error : !l.error);
            }
        }
        return logs;
    }
    // Rule Analytics
    getRulePerformance(ruleId) {
        const logs = this.getExecutionLogs({ ruleId });
        if (logs.length === 0) {
            return {
                executionCount: 0,
                successRate: 0,
                avgExecutionTime: 0
            };
        }
        const successCount = logs.filter(l => l.result && !l.error).length;
        const totalTime = logs.reduce((sum, l) => sum + l.executionTime, 0);
        return {
            executionCount: logs.length,
            successRate: successCount / logs.length,
            avgExecutionTime: totalTime / logs.length,
            lastExecuted: logs[logs.length - 1].timestamp
        };
    }
    // Cache Management
    clearCache() {
        this.ruleCache.clear();
    }
    // Initialize Default Rules
    initializeDefaultRules() {
        // High-value claim auto-approval
        this.addRule({
            name: 'Auto-approve Low Risk Claims',
            description: 'Automatically approve claims under $500 from verified providers',
            conditions: [
                {
                    field: 'claim.amount',
                    operator: 'lessThan',
                    value: 500,
                    dataType: 'number'
                },
                {
                    field: 'claim.provider.verified',
                    operator: 'equals',
                    value: true,
                    dataType: 'boolean',
                    combineWith: 'AND'
                }
            ],
            actions: [
                {
                    type: 'approve',
                    parameters: { weight: 2 },
                    reason: 'Low-risk claim from verified provider'
                }
            ],
            priority: 100,
            enabled: true,
            category: 'auto-approval'
        });
        // Duplicate claim detection
        this.addRule({
            name: 'Flag Duplicate Claims',
            description: 'Flag potential duplicate claims for review',
            conditions: [
                {
                    field: 'metadata.duplicateProbability',
                    operator: 'greaterThan',
                    value: 0.8,
                    dataType: 'number'
                }
            ],
            actions: [
                {
                    type: 'flag',
                    parameters: { weight: 1 },
                    reason: 'Potential duplicate claim detected'
                },
                {
                    type: 'notify',
                    parameters: { recipient: 'fraud-team' }
                }
            ],
            priority: 90,
            enabled: true,
            category: 'fraud-detection'
        });
    }
    generateId() {
        return 'rule_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
}
// Export singleton instance
export const decisionEngine = DecisionEngine.getInstance();
// Export helper functions
export const makeDecision = (context) => decisionEngine.makeDecision(context);
export const addDecisionRule = (rule) => decisionEngine.addRule(rule);
export const getRulePerformance = (ruleId) => decisionEngine.getRulePerformance(ruleId);
