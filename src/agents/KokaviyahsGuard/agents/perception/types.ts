/**
 * Types and interfaces specific to the Perception Layer agents
 */

import { IAgentMessage } from '../../core/types';
import { PerceptionMessageType } from '../../core/MessageTypes';
export { PerceptionMessageType } from '../../core/MessageTypes';

/**
 * UI State representation
 */
export interface IUIState {
    timestamp: number;
    url: string;
    title: string;
    elements: IUIElement[];
    viewport: {
        width: number;
        height: number;
        scrollX: number;
        scrollY: number;
    };
    performance?: {
        loadTime: number;
        renderTime: number;
        interactionTime: number;
    };
}

/**
 * UI Element representation
 */
export interface IUIElement {
    id: string;
    tagName: string;
    className?: string;
    attributes: Record<string, string>;
    position: {
        x: number;
        y: number;
        width: number;
        height: number;
    };
    visible: boolean;
    interactive: boolean;
    children?: IUIElement[];
    text?: string;
    value?: any;
}

/**
 * User interaction event
 */
export interface IUserInteraction {
    timestamp: number;
    type: 'click' | 'input' | 'scroll' | 'navigation' | 'focus' | 'blur' | 'hover';
    target: {
        id?: string;
        tagName: string;
        className?: string;
        text?: string;
    };
    data?: any;
    position?: { x: number; y: number };
}

/**
 * Visual analysis result
 */
export interface IVisualAnalysis {
    timestamp: number;
    layout: {
        type: string; // grid, flex, table, etc.
        consistency: number; // 0-1 score
        issues: ILayoutIssue[];
    };
    design: {
        patterns: string[];
        colorScheme: string[];
        typography: ITypographyInfo;
    };
    performance: {
        fps: number;
        paintTime: number;
        layoutShifts: number;
        issues: IPerformanceIssue[];
    };
    accessibility: {
        score: number;
        issues: IAccessibilityIssue[];
    };
}

/**
 * Layout issue
 */
export interface ILayoutIssue {
    type: 'overlap' | 'misalignment' | 'spacing' | 'overflow' | 'responsive';
    severity: 'low' | 'medium' | 'high';
    elements: string[]; // element IDs
    description: string;
}

/**
 * Performance issue
 */
export interface IPerformanceIssue {
    type: 'slow-render' | 'memory-leak' | 'excessive-reflow' | 'large-paint';
    severity: 'low' | 'medium' | 'high';
    description: string;
    metrics: Record<string, number>;
}

/**
 * Accessibility issue
 */
export interface IAccessibilityIssue {
    type: string;
    severity: 'low' | 'medium' | 'high';
    wcagLevel: 'A' | 'AA' | 'AAA';
    elements: string[];
    description: string;
}

/**
 * Typography information
 */
export interface ITypographyInfo {
    fonts: string[];
    sizes: number[];
    lineHeights: number[];
    consistency: number; // 0-1 score
}

/**
 * Modal scan result
 */
export interface IModalScanResult {
    timestamp: number;
    modals: IModalInfo[];
    dataFlow: IDataFlowInfo[];
    patterns: IModalPattern[];
    statistics: {
        totalModals: number;
        staticModals: number;
        dynamicModals: number;
        avgDataPoints: number;
    };
}

/**
 * Modal information
 */
export interface IModalInfo {
    id: string;
    name: string;
    type: 'static' | 'dynamic' | 'hybrid';
    filePath: string;
    lineNumber: number;
    dataPoints: IDataPoint[];
    triggers: string[];
    dependencies: string[];
}

/**
 * Data point in a modal
 */
export interface IDataPoint {
    name: string;
    type: string;
    source: 'props' | 'state' | 'api' | 'computed';
    static: boolean;
    dependencies?: string[];
}

/**
 * Data flow information
 */
export interface IDataFlowInfo {
    source: string;
    destination: string;
    dataType: string;
    transformations: string[];
    async: boolean;
}

/**
 * Modal usage pattern
 */
export interface IModalPattern {
    name: string;
    description: string;
    occurrences: number;
    examples: string[];
}

/**
 * User context information
 */
export interface IUserContext {
    timestamp: number;
    currentPage: string;
    currentModal?: string;
    userState: {
        authenticated: boolean;
        role?: string;
        preferences?: Record<string, any>;
    };
    journey: IJourneyStep[];
    intent: IUserIntent;
}

/**
 * Journey step
 */
export interface IJourneyStep {
    timestamp: number;
    page: string;
    action: string;
    duration: number;
    context?: Record<string, any>;
}

/**
 * User intent inference
 */
export interface IUserIntent {
    primary: string;
    confidence: number; // 0-1
    secondary?: string[];
    basedOn: string[]; // what signals were used
}

/**
 * Context graph node
 */
export interface IContextNode {
    id: string;
    type: 'page' | 'modal' | 'action' | 'state';
    name: string;
    properties: Record<string, any>;
    connections: IContextConnection[];
}

/**
 * Context graph connection
 */
export interface IContextConnection {
    to: string;
    type: 'navigation' | 'trigger' | 'data' | 'dependency';
    weight: number;
    metadata?: Record<string, any>;
}

/**
 * UI change detection result
 */
export interface IUIChange {
    timestamp: number;
    type: 'addition' | 'removal' | 'modification' | 'reorder';
    elements: string[];
    description: string;
    impact: 'low' | 'medium' | 'high';
}

// PerceptionMessageType is now imported from MessageTypes.ts