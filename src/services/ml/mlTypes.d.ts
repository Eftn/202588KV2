// Type definitions for ML libraries to avoid compilation issues

declare module 'brain.js' {
  export interface NeuralNetworkOptions {
    hiddenLayers?: number[];
    activation?: string;
    iterations?: number;
    errorThresh?: number;
  }

  export class NeuralNetwork<TInput = any, TOutput = any> {
    constructor(options?: NeuralNetworkOptions);
    train(data: Array<{ input: TInput; output: TOutput }>, options?: any): void;
    run(input: TInput): TOutput;
  }
}

declare module 'natural' {
  export class WordTokenizer {
    tokenize(text: string): string[];
  }

  export class SentimentAnalyzer {
    constructor(language: string, stemmer: any, type: string);
    getSentiment(tokens: string[]): number;
  }

  export class BayesClassifier {
    addDocument(text: string, label: string): void;
    train(): void;
    classify(text: string): string;
    getClassifications(text: string): Array<{ label: string; value: number }>;
  }

  export class TfIdf {
    addDocument(text: string): void;
    listTerms(index: number): Array<{ term: string; tfidf: number }>;
  }

  export const PorterStemmer: any;
}

declare module 'simple-statistics' {
  export function mean(data: number[]): number;
  export function standardDeviation(data: number[]): number;
  export function linearRegression(data: Array<[number, number]>): { m: number; b: number };
  export function rSquared(data: Array<[number, number]>, line: { m: number; b: number }): number;
}