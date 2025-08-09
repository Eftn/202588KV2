import * as tf from '@tensorflow/tfjs';
import { brain, natural } from './mockML';
// Denial Prediction Model
export class DenialPredictionModel {
    constructor() {
        Object.defineProperty(this, "model", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "network", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "isLoaded", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        this.initializeModel();
    }
    async initializeModel() {
        // Create a simple neural network for denial prediction
        this.model = tf.sequential({
            layers: [
                tf.layers.dense({ inputShape: [10], units: 64, activation: 'relu' }),
                tf.layers.dropout({ rate: 0.2 }),
                tf.layers.dense({ units: 32, activation: 'relu' }),
                tf.layers.dropout({ rate: 0.2 }),
                tf.layers.dense({ units: 16, activation: 'relu' }),
                tf.layers.dense({ units: 1, activation: 'sigmoid' })
            ]
        });
        this.model.compile({
            optimizer: tf.train.adam(0.001),
            loss: 'binaryCrossentropy',
            metrics: ['accuracy']
        });
        // Initialize Brain.js network for simpler predictions
        this.network = new brain.NeuralNetwork({
            hiddenLayers: [20, 10],
            activation: 'sigmoid'
        });
        this.isLoaded = true;
    }
    async predictDenialRisk(claimData) {
        // Normalize input data
        const normalizedData = this.normalizeClaimData(claimData);
        // Create tensor from normalized data
        const inputTensor = tf.tensor2d([normalizedData], [1, 10]);
        // Make prediction
        const prediction = this.model.predict(inputTensor);
        const riskScore = (await prediction.data())[0];
        // Clean up tensors
        inputTensor.dispose();
        prediction.dispose();
        // Determine risk level
        const riskLevel = riskScore < 0.3 ? 'low' : riskScore < 0.7 ? 'medium' : 'high';
        // Analyze contributing factors
        const factors = this.analyzeRiskFactors(claimData, riskScore);
        // Generate recommendations
        const recommendations = this.generateRecommendations(riskLevel, factors);
        return {
            riskScore: Math.round(riskScore * 100),
            riskLevel,
            factors,
            recommendations
        };
    }
    normalizeClaimData(data) {
        return [
            data.claimAmount / 10000, // Normalize amount
            this.encodeProviderType(data.providerType),
            this.encodeDiagnosisRisk(data.diagnosisCode),
            this.encodeProcedureComplexity(data.procedureCode),
            data.patientAge / 100,
            Math.min(data.priorDenials / 5, 1),
            data.documentationScore / 100,
            Math.min(data.timeSinceSubmission / 30, 1),
            this.encodePayerType(data.payerType),
            data.urgencyLevel / 5
        ];
    }
    encodeProviderType(type) {
        const types = {
            'hospital': 0.8,
            'clinic': 0.5,
            'specialist': 0.6,
            'emergency': 0.9,
            'other': 0.4
        };
        return types[type.toLowerCase()] || 0.5;
    }
    encodeDiagnosisRisk(code) {
        // Simplified risk scoring based on diagnosis code patterns
        if (code.startsWith('Z'))
            return 0.2; // Preventive care
        if (code.startsWith('E'))
            return 0.8; // Emergency conditions
        if (code.startsWith('C'))
            return 0.9; // Cancer-related
        return 0.5;
    }
    encodeProcedureComplexity(code) {
        const firstDigit = parseInt(code[0]);
        return Math.min(firstDigit / 9, 1);
    }
    encodePayerType(type) {
        const types = {
            'medicare': 0.3,
            'medicaid': 0.4,
            'commercial': 0.6,
            'self-pay': 0.9,
            'other': 0.5
        };
        return types[type.toLowerCase()] || 0.5;
    }
    analyzeRiskFactors(data, riskScore) {
        const factors = [];
        if (data.priorDenials > 2) {
            factors.push({ factor: 'Multiple prior denials', impact: 25 });
        }
        if (data.documentationScore < 70) {
            factors.push({ factor: 'Incomplete documentation', impact: 30 });
        }
        if (data.timeSinceSubmission > 15) {
            factors.push({ factor: 'Delayed submission', impact: 20 });
        }
        if (data.claimAmount > 5000) {
            factors.push({ factor: 'High claim amount', impact: 15 });
        }
        if (data.urgencyLevel < 2) {
            factors.push({ factor: 'Non-urgent procedure', impact: 10 });
        }
        return factors.sort((a, b) => b.impact - a.impact);
    }
    generateRecommendations(riskLevel, factors) {
        const recommendations = [];
        if (riskLevel === 'high' || riskLevel === 'medium') {
            recommendations.push('Request pre-authorization before submission');
        }
        const hasDocIssue = factors.some(f => f.factor.includes('documentation'));
        if (hasDocIssue) {
            recommendations.push('Complete all required documentation fields');
            recommendations.push('Attach supporting medical records');
        }
        const hasTimingIssue = factors.some(f => f.factor.includes('Delayed'));
        if (hasTimingIssue) {
            recommendations.push('Submit claims within 7 days of service');
        }
        if (riskLevel === 'high') {
            recommendations.push('Consider peer-to-peer review');
            recommendations.push('Prepare appeal documentation proactively');
        }
        return recommendations;
    }
}
// Appeal Success Prediction Model
export class AppealSuccessModel {
    constructor() {
        Object.defineProperty(this, "classifier", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "network", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.classifier = new natural.BayesClassifier();
        this.network = new brain.NeuralNetwork({
            hiddenLayers: [15, 10, 5],
            activation: 'sigmoid'
        });
        this.trainModel();
    }
    trainModel() {
        // Train NLP classifier with sample appeal reasons
        const trainingData = [
            { text: 'medical necessity documented with clinical evidence', label: 'success' },
            { text: 'missing prior authorization not obtained', label: 'failure' },
            { text: 'procedure aligned with clinical guidelines', label: 'success' },
            { text: 'experimental treatment not covered', label: 'failure' },
            { text: 'peer review supports medical necessity', label: 'success' },
            { text: 'out of network provider used', label: 'failure' },
            { text: 'emergency care provided immediate treatment', label: 'success' },
            { text: 'cosmetic procedure not medically necessary', label: 'failure' }
        ];
        trainingData.forEach(item => {
            this.classifier.addDocument(item.text, item.label);
        });
        this.classifier.train();
        // Train neural network with numerical features
        const networkTrainingData = [
            { input: [0.9, 0.8, 0.7, 0.9, 0.8], output: [0.9] }, // High success
            { input: [0.3, 0.2, 0.4, 0.3, 0.2], output: [0.1] }, // Low success
            { input: [0.7, 0.6, 0.8, 0.7, 0.6], output: [0.7] }, // Medium success
            { input: [0.5, 0.9, 0.6, 0.8, 0.7], output: [0.8] }, // High success
            { input: [0.2, 0.3, 0.2, 0.4, 0.3], output: [0.2] } // Low success
        ];
        this.network.train(networkTrainingData, {
            iterations: 1000,
            errorThresh: 0.005
        });
    }
    async predictAppealSuccess(appealData) {
        // Analyze appeal letter with NLP
        const textClassification = this.classifier.classify(appealData.appealLetter);
        const textProbabilities = this.classifier.getClassifications(appealData.appealLetter);
        // Calculate numerical features
        const features = [
            appealData.supportingDocs / 10,
            appealData.clinicalEvidence ? 0.9 : 0.3,
            appealData.peerReview ? 0.8 : 0.4,
            Math.max(0, 1 - (appealData.previousAppeals * 0.2)),
            appealData.timelinessScore / 100
        ];
        // Get neural network prediction
        const networkPrediction = this.network.run(features)[0];
        // Combine predictions
        const textSuccessProb = textProbabilities.find(p => p.label === 'success')?.value || 0;
        const successProbability = (networkPrediction * 0.6 + textSuccessProb * 0.4);
        // Calculate confidence based on prediction certainty
        const confidence = Math.abs(successProbability - 0.5) * 2;
        // Analyze strengths and weaknesses
        const { strengths, weaknesses } = this.analyzeAppeal(appealData);
        // Generate suggestions
        const suggestions = this.generateSuggestions(weaknesses, successProbability);
        return {
            successProbability: Math.round(successProbability * 100),
            confidence: Math.round(confidence * 100),
            strengths,
            weaknesses,
            suggestions
        };
    }
    analyzeAppeal(data) {
        const strengths = [];
        const weaknesses = [];
        if (data.clinicalEvidence) {
            strengths.push('Strong clinical evidence provided');
        }
        else {
            weaknesses.push('Lacking clinical evidence');
        }
        if (data.peerReview) {
            strengths.push('Peer review supports appeal');
        }
        if (data.supportingDocs >= 5) {
            strengths.push('Comprehensive documentation');
        }
        else if (data.supportingDocs < 3) {
            weaknesses.push('Insufficient supporting documentation');
        }
        if (data.previousAppeals > 1) {
            weaknesses.push('Multiple previous appeals may reduce success rate');
        }
        if (data.timelinessScore > 80) {
            strengths.push('Timely appeal submission');
        }
        else if (data.timelinessScore < 50) {
            weaknesses.push('Delayed appeal submission');
        }
        return { strengths, weaknesses };
    }
    generateSuggestions(weaknesses, successProb) {
        const suggestions = [];
        if (successProb < 0.5) {
            suggestions.push('Consider requesting a peer-to-peer review');
        }
        if (weaknesses.includes('Lacking clinical evidence')) {
            suggestions.push('Obtain additional clinical documentation from treating physician');
            suggestions.push('Include relevant medical literature supporting treatment');
        }
        if (weaknesses.includes('Insufficient supporting documentation')) {
            suggestions.push('Gather additional medical records and test results');
            suggestions.push('Include detailed treatment history');
        }
        if (weaknesses.includes('Delayed appeal submission')) {
            suggestions.push('Submit future appeals within 30 days of denial');
        }
        if (suggestions.length === 0 && successProb > 0.7) {
            suggestions.push('Appeal appears strong - proceed with submission');
        }
        return suggestions;
    }
}
// NLP Analyzer for claim text analysis
export class ClaimNLPAnalyzer {
    constructor() {
        Object.defineProperty(this, "tokenizer", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "sentiment", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "tfidf", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.tokenizer = new natural.WordTokenizer();
        this.sentiment = new natural.SentimentAnalyzer('English', natural.PorterStemmer, 'afinn');
        this.tfidf = new natural.TfIdf();
    }
    analyzeClaimNarrative(text) {
        // Tokenize text
        const tokens = this.tokenizer.tokenize(text.toLowerCase());
        // Analyze sentiment
        const sentiment = this.sentiment.getSentiment(tokens);
        // Extract keywords using TF-IDF
        this.tfidf.addDocument(text);
        const keywords = this.extractKeywords(text);
        // Detect urgency
        const urgency = this.detectUrgency(tokens);
        // Extract medical terms
        const medicalTerms = this.extractMedicalTerms(tokens);
        // Identify risk indicators
        const riskIndicators = this.identifyRiskIndicators(tokens);
        return {
            sentiment,
            keywords,
            urgency,
            medicalTerms,
            riskIndicators
        };
    }
    extractKeywords(text) {
        const keywords = [];
        this.tfidf.listTerms(0).forEach(item => {
            if (item.tfidf > 0.1) {
                keywords.push({ term: item.term, tfidf: item.tfidf });
            }
        });
        return keywords
            .sort((a, b) => b.tfidf - a.tfidf)
            .slice(0, 10)
            .map(k => k.term);
    }
    detectUrgency(tokens) {
        const urgentWords = ['emergency', 'urgent', 'immediate', 'critical', 'acute', 'severe'];
        const urgentCount = tokens.filter(token => urgentWords.includes(token)).length;
        if (urgentCount >= 2)
            return 'high';
        if (urgentCount === 1)
            return 'medium';
        return 'low';
    }
    extractMedicalTerms(tokens) {
        const medicalPatterns = [
            /.*itis$/, // inflammation
            /.*ectomy$/, // surgical removal
            /.*oscopy$/, // examination
            /.*ology$/, // study of
            /.*pathy$/, // disease
        ];
        const medicalTerms = tokens.filter(token => {
            return medicalPatterns.some(pattern => pattern.test(token)) ||
                this.isCommonMedicalTerm(token);
        });
        return [...new Set(medicalTerms)];
    }
    isCommonMedicalTerm(term) {
        const commonTerms = [
            'diagnosis', 'treatment', 'surgery', 'medication', 'therapy',
            'examination', 'procedure', 'symptom', 'condition', 'disease',
            'patient', 'physician', 'hospital', 'clinic', 'emergency'
        ];
        return commonTerms.includes(term);
    }
    identifyRiskIndicators(tokens) {
        const riskWords = [
            'denied', 'rejection', 'incomplete', 'missing', 'incorrect',
            'delay', 'expired', 'unauthorized', 'excluded', 'limitation'
        ];
        return tokens.filter(token => riskWords.includes(token));
    }
}
// Export singleton instances
export const denialPredictionModel = new DenialPredictionModel();
export const appealSuccessModel = new AppealSuccessModel();
export const claimNLPAnalyzer = new ClaimNLPAnalyzer();
