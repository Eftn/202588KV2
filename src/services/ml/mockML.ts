// Mock implementations of ML libraries to avoid native compilation issues

export const brain = {
  NeuralNetwork: class NeuralNetwork<TInput = any, TOutput = any> {
    private options: any;
    
    constructor(options?: any) {
      this.options = options;
    }
    
    train(data: Array<{ input: TInput; output: TOutput }>, options?: any): void {
      // Mock training
      console.log('Mock training neural network with', data.length, 'samples');
    }
    
    run(input: TInput): TOutput {
      // Mock prediction - return random values
      if (Array.isArray(input)) {
        return [Math.random()] as any;
      }
      return Math.random() as any;
    }
  }
};

export const natural = {
  WordTokenizer: class WordTokenizer {
    tokenize(text: string): string[] {
      return text.toLowerCase().split(/\s+/);
    }
  },
  
  SentimentAnalyzer: class SentimentAnalyzer {
    constructor(language: string, stemmer: any, type: string) {}
    
    getSentiment(tokens: string[]): number {
      // Mock sentiment analysis
      const positiveWords = ['good', 'great', 'excellent', 'amazing', 'wonderful'];
      const negativeWords = ['bad', 'terrible', 'awful', 'horrible', 'poor'];
      
      let score = 0;
      tokens.forEach(token => {
        if (positiveWords.includes(token)) score += 1;
        if (negativeWords.includes(token)) score -= 1;
      });
      
      return score;
    }
  },
  
  BayesClassifier: class BayesClassifier {
    private documents: Array<{ text: string; label: string }> = [];
    
    addDocument(text: string, label: string): void {
      this.documents.push({ text, label });
    }
    
    train(): void {
      console.log('Mock training classifier with', this.documents.length, 'documents');
    }
    
    classify(text: string): string {
      // Mock classification
      return Math.random() > 0.5 ? 'success' : 'failure';
    }
    
    getClassifications(text: string): Array<{ label: string; value: number }> {
      // Mock classification probabilities
      const successProb = Math.random();
      return [
        { label: 'success', value: successProb },
        { label: 'failure', value: 1 - successProb }
      ];
    }
  },
  
  TfIdf: class TfIdf {
    private documents: string[] = [];
    
    addDocument(text: string): void {
      this.documents.push(text);
    }
    
    listTerms(index: number): Array<{ term: string; tfidf: number }> {
      // Mock TF-IDF terms
      const doc = this.documents[index] || '';
      const words = doc.split(/\s+/);
      const uniqueWords = [...new Set(words)];
      
      return uniqueWords.map(term => ({
        term,
        tfidf: Math.random()
      })).sort((a, b) => b.tfidf - a.tfidf);
    }
  },
  
  PorterStemmer: {
    stem: (word: string) => word.toLowerCase()
  }
};

export const ss = {
  mean: (data: number[]): number => {
    return data.reduce((sum, val) => sum + val, 0) / data.length;
  },
  
  standardDeviation: (data: number[]): number => {
    const avg = ss.mean(data);
    const squareDiffs = data.map(value => Math.pow(value - avg, 2));
    const avgSquareDiff = ss.mean(squareDiffs);
    return Math.sqrt(avgSquareDiff);
  },
  
  linearRegression: (data: Array<[number, number]>): { m: number; b: number } => {
    // Simple linear regression
    const n = data.length;
    const sumX = data.reduce((sum, [x]) => sum + x, 0);
    const sumY = data.reduce((sum, [, y]) => sum + y, 0);
    const sumXY = data.reduce((sum, [x, y]) => sum + x * y, 0);
    const sumX2 = data.reduce((sum, [x]) => sum + x * x, 0);
    
    const m = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const b = (sumY - m * sumX) / n;
    
    return { m, b };
  },
  
  rSquared: (data: Array<[number, number]>, line: { m: number; b: number }): number => {
    // Mock R-squared calculation
    return 0.85 + Math.random() * 0.1;
  }
};