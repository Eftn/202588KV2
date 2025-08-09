// Simple UUID v4 generator
const uuidv4 = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
};
// Model Registry Class
export class ModelRegistry {
    constructor() {
        Object.defineProperty(this, "models", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "versions", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "experiments", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        this.initializeDefaultModels();
    }
    static getInstance() {
        if (!ModelRegistry.instance) {
            ModelRegistry.instance = new ModelRegistry();
        }
        return ModelRegistry.instance;
    }
    // Model Management
    async registerModel(model) {
        const id = uuidv4();
        const now = new Date();
        const newModel = {
            ...model,
            id,
            createdAt: now,
            updatedAt: now
        };
        this.models.set(id, newModel);
        // Create initial version
        const version = {
            id: uuidv4(),
            modelId: id,
            version: model.version,
            changes: ['Initial version'],
            metrics: model.metrics,
            createdAt: now,
            author: model.author,
            isActive: true
        };
        this.versions.set(id, [version]);
        // Simulate async operation
        await new Promise(resolve => setTimeout(resolve, 100));
        return id;
    }
    async getModel(id) {
        return this.models.get(id) || null;
    }
    async updateModel(id, updates) {
        const model = this.models.get(id);
        if (!model) {
            throw new Error(`Model ${id} not found`);
        }
        const updatedModel = {
            ...model,
            ...updates,
            updatedAt: new Date()
        };
        this.models.set(id, updatedModel);
    }
    async listModels(filters) {
        let models = Array.from(this.models.values());
        if (filters) {
            if (filters.type) {
                models = models.filter(m => m.type === filters.type);
            }
            if (filters.status) {
                models = models.filter(m => m.status === filters.status);
            }
            if (filters.tags && filters.tags.length > 0) {
                models = models.filter(m => filters.tags.some(tag => m.tags.includes(tag)));
            }
        }
        return models;
    }
    // Version Control
    async createVersion(modelId, version) {
        const model = this.models.get(modelId);
        if (!model) {
            throw new Error(`Model ${modelId} not found`);
        }
        const newVersion = {
            ...version,
            id: uuidv4(),
            modelId,
            createdAt: new Date()
        };
        const versions = this.versions.get(modelId) || [];
        // Deactivate previous versions if this one is active
        if (newVersion.isActive) {
            versions.forEach(v => v.isActive = false);
        }
        versions.push(newVersion);
        this.versions.set(modelId, versions);
        // Update model version
        model.version = version.version;
        model.metrics = version.metrics;
        model.updatedAt = new Date();
        this.models.set(modelId, model);
    }
    async getVersions(modelId) {
        return this.versions.get(modelId) || [];
    }
    async rollbackVersion(modelId, versionId) {
        const versions = this.versions.get(modelId);
        if (!versions) {
            throw new Error(`No versions found for model ${modelId}`);
        }
        const targetVersion = versions.find(v => v.id === versionId);
        if (!targetVersion) {
            throw new Error(`Version ${versionId} not found`);
        }
        // Deactivate all versions and activate target
        versions.forEach(v => v.isActive = v.id === versionId);
        // Update model
        const model = this.models.get(modelId);
        if (model) {
            model.version = targetVersion.version;
            model.metrics = targetVersion.metrics;
            model.updatedAt = new Date();
            this.models.set(modelId, model);
        }
    }
    // A/B Testing
    async createExperiment(config) {
        const id = uuidv4();
        const experiment = {
            ...config,
            id,
            status: 'draft'
        };
        this.experiments.set(id, experiment);
        return id;
    }
    async startExperiment(id) {
        const experiment = this.experiments.get(id);
        if (!experiment) {
            throw new Error(`Experiment ${id} not found`);
        }
        if (experiment.status !== 'draft') {
            throw new Error('Can only start experiments in draft status');
        }
        experiment.status = 'running';
        experiment.startDate = new Date();
        this.experiments.set(id, experiment);
        // Simulate experiment running
        this.simulateExperiment(id);
    }
    async stopExperiment(id) {
        const experiment = this.experiments.get(id);
        if (!experiment) {
            throw new Error(`Experiment ${id} not found`);
        }
        if (experiment.status !== 'running') {
            throw new Error('Can only stop running experiments');
        }
        experiment.status = 'completed';
        experiment.endDate = new Date();
        this.experiments.set(id, experiment);
    }
    async getExperimentResults(id) {
        const experiment = this.experiments.get(id);
        return experiment?.results || null;
    }
    // Model Deployment
    async deployModel(modelId, environment) {
        const model = this.models.get(modelId);
        if (!model) {
            throw new Error(`Model ${modelId} not found`);
        }
        if (model.status !== 'active') {
            throw new Error('Can only deploy active models');
        }
        model.deployedAt = new Date();
        this.models.set(modelId, model);
        console.log(`Model ${model.name} deployed to ${environment}`);
    }
    // Model Comparison
    async compareModels(modelIds) {
        const models = modelIds
            .map(id => this.models.get(id))
            .filter(Boolean);
        if (models.length < 2) {
            throw new Error('Need at least 2 models to compare');
        }
        // Simple comparison based on accuracy
        const modelComparison = models.map(m => ({
            id: m.id,
            name: m.name,
            metrics: m.metrics
        }));
        const bestModel = modelComparison.reduce((best, current) => {
            const bestAccuracy = best.metrics.accuracy || 0;
            const currentAccuracy = current.metrics.accuracy || 0;
            return currentAccuracy > bestAccuracy ? current : best;
        });
        return {
            models: modelComparison,
            bestModel: bestModel.id,
            comparison: {
                accuracyDiff: Math.max(...models.map(m => m.metrics.accuracy || 0)) -
                    Math.min(...models.map(m => m.metrics.accuracy || 0)),
                bestMetric: 'accuracy',
                recommendation: `Model ${bestModel.name} performs best with ${bestModel.metrics.accuracy}% accuracy`
            }
        };
    }
    // Private Methods
    initializeDefaultModels() {
        // Initialize with some default models
        const denialPredictionModel = {
            name: 'Denial Risk Predictor v2.0',
            type: 'classification',
            version: '2.0.0',
            description: 'Predicts claim denial risk using ensemble methods',
            metrics: {
                accuracy: 0.92,
                precision: 0.89,
                recall: 0.94,
                f1Score: 0.91,
                auc: 0.95
            },
            parameters: {
                algorithm: 'RandomForest',
                nEstimators: 100,
                maxDepth: 20,
                minSamplesSplit: 5
            },
            trainingData: {
                size: 50000,
                features: ['provider_history', 'claim_amount', 'diagnosis_code', 'procedure_code']
            },
            status: 'active',
            author: 'ML Team',
            tags: ['production', 'claims', 'risk']
        };
        this.registerModel(denialPredictionModel);
    }
    simulateExperiment(experimentId) {
        setTimeout(() => {
            const experiment = this.experiments.get(experimentId);
            if (experiment && experiment.status === 'running') {
                // Simulate results
                const results = {
                    control: {
                        modelId: experiment.models.control,
                        metrics: {
                            accuracy: 0.88 + Math.random() * 0.05,
                            conversionRate: 0.12 + Math.random() * 0.03
                        },
                        sampleSize: 5000
                    },
                    variant: {
                        modelId: experiment.models.variant,
                        metrics: {
                            accuracy: 0.90 + Math.random() * 0.05,
                            conversionRate: 0.14 + Math.random() * 0.03
                        },
                        sampleSize: 5000
                    },
                    confidence: 0.95,
                    pValue: 0.03
                };
                // Determine winner
                const controlScore = results.control.metrics.accuracy;
                const variantScore = results.variant.metrics.accuracy;
                if (Math.abs(controlScore - variantScore) < 0.02) {
                    results.winner = 'no_difference';
                }
                else {
                    results.winner = controlScore > variantScore ? 'control' : 'variant';
                }
                experiment.results = results;
                this.experiments.set(experimentId, experiment);
            }
        }, 5000); // Simulate 5 second experiment
    }
}
// Export singleton instance
export const modelRegistry = ModelRegistry.getInstance();
// Export helper functions
export const registerModel = (model) => modelRegistry.registerModel(model);
export const getModel = (id) => modelRegistry.getModel(id);
export const compareModels = (modelIds) => modelRegistry.compareModels(modelIds);
export const createABTest = (config) => modelRegistry.createExperiment(config);
