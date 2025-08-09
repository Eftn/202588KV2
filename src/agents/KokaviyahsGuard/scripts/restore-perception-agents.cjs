const fs = require('fs');
const path = require('path');

// Function to restore ContextMapperAgent
function getContextMapperContent() {
    return `import { BaseAgent, createAgentConfig, SystemLayer } from '../../core/BaseAgent';
import { IAgentMessage, IExecutionContext, AgentLayer, IAgentCapability } from '../../core/types';
import { MessagePriority } from '../../core/types';
import { MessageBuilder, MessageType } from '../../core/AgentProtocol';
import { PerceptionMessageType, IUserContext, IJourneyStep, IContextNode, IUserInteraction, IUserIntent } from './types';

/**
 * ContextMapperAgent implementation
 */
export class ContextMapperAgent extends BaseAgent {
    private currentContext: IUserContext | null = null;
    private journeyHistory: IJourneyStep[] = [];
    private contextGraph: Map<string, IContextNode> = new Map();
    private interactionBuffer: IUserInteraction[] = [];
    private intentHistory: IUserIntent[] = [];
    private sessionStartTime: number = Date.now();
    private pageTransitions: Map<string, Map<string, number>> = new Map();

    constructor() {
        const capabilities: IAgentCapability[] = [
            {
                name: 'mapUserJourney',
                description: 'Map and track user navigation paths through the application',
                version: '1.0.0'
            },
            {
                name: 'captureContext',
                description: 'Capture and maintain current user context including page, modal, and state',
                version: '1.0.0'
            },
            {
                name: 'inferIntent',
                description: 'Infer user intent based on actions and navigation patterns',
                version: '1.0.0'
            },
            {
                name: 'buildContextGraph',
                description: 'Build and maintain a graph of context relationships',
                version: '1.0.0'
            }
        ];

        const config = createAgentConfig(
            'context-mapper-agent',
            'Context Mapper Agent',
            SystemLayer.PERCEPTION,
            'Maps user journey, tracks context, and infers user intent',
            capabilities,
            {
                maxJourneySteps: 1000,
                maxInteractionBuffer: 100,
                intentInferenceThreshold: 3, // Minimum interactions to infer intent
                contextUpdateInterval: 5000,
                sessionTimeout: 1800000 // 30 minutes
            }
        );

        super(config);
    }

    protected async onInitialize(): Promise<void> {
        // Agent-specific initialization
        this.log('info', \`\${this.context.config.name} initializing...\`);
    }

    protected async onProcess(request: any): Promise<any> {
        // Main processing logic
        const { type, data } = request;

        switch (type) {
            case 'MAP_JOURNEY':
                return this.mapUserJourney(data);
            case 'CAPTURE_CONTEXT':
                return this.captureContext(data);
            case 'INFER_INTENT':
                return this.inferIntent(data);
            case 'BUILD_GRAPH':
                return this.buildContextGraph();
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
        // Calculate confidence based on context completeness
        if (!result) return 0;

        let confidence = 0.5; // Base confidence

        // Increase confidence based on data availability
        if (this.currentContext) confidence += 0.2;
        if (this.journeyHistory.length > 0) confidence += 0.1;
        if (this.intentHistory.length > 0) confidence += 0.2;

        return Math.min(confidence, 1.0);
    }

    private async mapUserJourney(data: any): Promise<any> {
        // Implementation for mapping user journey
        const step: IJourneyStep = {
            timestamp: Date.now(),
            page: data.page || 'unknown',
            action: data.action || 'navigate',
            context: this.currentContext
        };

        this.journeyHistory.push(step);

        // Limit history size
        if (this.journeyHistory.length > (this.context.config.settings?.maxJourneySteps || 1000)) {
            this.journeyHistory.shift();
        }

        return {
            success: true,
            journeyLength: this.journeyHistory.length,
            currentStep: step
        };
    }

    private async captureContext(data: any): Promise<any> {
        // Capture current user context
        this.currentContext = {
            userId: data.userId || 'anonymous',
            sessionId: data.sessionId || this.generateSessionId(),
            page: data.page || window.location.pathname,
            modal: data.modal || null,
            userState: data.userState || {},
            timestamp: Date.now()
        };

        return {
            success: true,
            context: this.currentContext
        };
    }

    private async inferIntent(data: any): Promise<any> {
        // Infer user intent based on recent interactions
        const recentInteractions = this.interactionBuffer.slice(-10);
        
        // Simple intent inference logic
        const intent: IUserIntent = {
            type: 'unknown',
            confidence: 0,
            timestamp: Date.now()
        };

        // Analyze patterns in recent interactions
        if (recentInteractions.length >= 3) {
            // Check for form filling pattern
            if (recentInteractions.filter(i => i.type === 'input').length > 2) {
                intent.type = 'form_completion';
                intent.confidence = 0.8;
            }
            // Check for exploration pattern
            else if (recentInteractions.filter(i => i.type === 'click').length > 3) {
                intent.type = 'exploration';
                intent.confidence = 0.7;
            }
            // Check for search pattern
            else if (recentInteractions.some(i => i.type === 'search')) {
                intent.type = 'information_seeking';
                intent.confidence = 0.9;
            }
        }

        if (intent.type !== 'unknown') {
            this.intentHistory.push(intent);
        }

        return {
            success: true,
            intent,
            confidence: intent.confidence
        };
    }

    private buildContextGraph(): any {
        // Build a graph of context relationships
        const nodes: IContextNode[] = [];
        const edges: Array<{ from: string; to: string; weight: number }> = [];

        // Create nodes from journey history
        this.journeyHistory.forEach((step, index) => {
            const nodeId = \`node-\${index}\`;
            nodes.push({
                id: nodeId,
                type: 'page',
                data: step
            });

            // Create edges between consecutive steps
            if (index > 0) {
                edges.push({
                    from: \`node-\${index - 1}\`,
                    to: nodeId,
                    weight: 1
                });
            }
        });

        return {
            success: true,
            graph: {
                nodes,
                edges
            },
            nodeCount: nodes.length,
            edgeCount: edges.length
        };
    }

    private generateSessionId(): string {
        return \`session-\${Date.now()}-\${Math.random().toString(36).substr(2, 9)}\`;
    }

    protected async onShutdown(): Promise<void> {
        // Clean up
        this.journeyHistory = [];
        this.interactionBuffer = [];
        this.intentHistory = [];
        this.contextGraph.clear();
        this.pageTransitions.clear();

        this.log('info', 'ContextMapperAgent shut down');
    }

    protected async onHealthCheck(): Promise<any> {
        return {
            hasContext: this.currentContext !== null,
            journeyLength: this.journeyHistory.length,
            interactionBufferSize: this.interactionBuffer.length,
            intentHistorySize: this.intentHistory.length,
            sessionDuration: Date.now() - this.sessionStartTime
        };
    }
}
`;
}

// Function to restore ScoutAgent
function getScoutAgentContent() {
    return `import { BaseAgent, createAgentConfig, SystemLayer } from '../../core/BaseAgent';
import { IAgentMessage, IExecutionContext, AgentLayer, IAgentCapability } from '../../core/types';
import { MessagePriority } from '../../core/types';
import { MessageBuilder, MessageType } from '../../core/AgentProtocol';
import { PerceptionMessageType, IModalScanResult, IModalInfo, IDataFlowInfo, IModalPattern, IDataPoint } from './types';
import * as fs from 'fs';
import * as path from 'path';

/**
 * ScoutAgent implementation
 */
export class ScoutAgent extends BaseAgent {
    private scanResults: IModalScanResult | null = null;
    private filePatterns: RegExp[] = [
        /\\.tsx?$/,
        /\\.jsx?$/
    ];
    private modalPatterns: RegExp[] = [
        /Modal/,
        /Dialog/,
        /Popup/,
        /Overlay/
    ];
    private dataFlowCache: Map<string, IDataFlowInfo[]> = new Map();

    constructor() {
        const capabilities: IAgentCapability[] = [
            {
                name: 'scanModals',
                description: 'Scan codebase for modal implementations',
                version: '1.0.0'
            },
            {
                name: 'analyzeDataFlow',
                description: 'Analyze data flow and dependencies in modals',
                version: '1.0.0'
            },
            {
                name: 'identifyPatterns',
                description: 'Identify common modal usage patterns',
                version: '1.0.0'
            },
            {
                name: 'generateReport',
                description: 'Generate comprehensive modal analysis report',
                version: '1.0.0'
            }
        ];

        const config = createAgentConfig(
            'scout-agent',
            'Scout Agent',
            SystemLayer.PERCEPTION,
            'Scans for modal implementations and analyzes data flow patterns',
            capabilities,
            {
                scanInterval: 30000, // Scan every 30 seconds
                maxFileSizeKB: 500, // Skip files larger than 500KB
                excludePaths: ['node_modules', 'dist', 'build', '.git'],
                includeTests: false
            }
        );

        super(config);
    }

    protected async onInitialize(): Promise<void> {
        // Agent-specific initialization
        this.log('info', \`\${this.context.config.name} initializing...\`);
    }

    protected async onProcess(request: any): Promise<any> {
        // Main processing logic
        const { type, data } = request;

        switch (type) {
            case 'SCAN_MODALS':
                return this.scanModals(data?.directory);
            case 'ANALYZE_DATA_FLOW':
                return this.analyzeDataFlow(data?.modalPath);
            case 'IDENTIFY_PATTERNS':
                return this.identifyPatterns();
            case 'GENERATE_REPORT':
                return this.generateReport();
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
        // Calculate confidence based on scan completeness
        if (!result) return 0;

        let confidence = 0.7; // Base confidence for Scout

        // Increase confidence based on scan results
        if (result.scanComplete) confidence += 0.2;
        if (result.patternsIdentified > 0) confidence += 0.1;

        return Math.min(confidence, 1.0);
    }

    private async scanModals(directory?: string): Promise<IModalScanResult> {
        // Simplified modal scanning logic
        const modals: IModalInfo[] = [];
        const dataFlow: IDataFlowInfo[] = [];
        const patterns: IModalPattern[] = [];

        // Mock scan results for now
        this.scanResults = {
            timestamp: Date.now(),
            modals,
            dataFlow,
            patterns,
            statistics: {
                totalModals: modals.length,
                staticModals: 0,
                dynamicModals: 0,
                avgDataPoints: 0
            }
        };

        return this.scanResults;
    }

    private async analyzeDataFlow(modalPath?: string): Promise<IDataFlowInfo[]> {
        // Analyze data flow in modals
        if (!this.scanResults) {
            await this.scanModals();
        }

        const flows: IDataFlowInfo[] = [];

        // Mock data flow analysis
        flows.push({
            source: 'props',
            destination: 'modal-state',
            dataType: 'object',
            transformations: [],
            async: false
        });

        return flows;
    }

    private identifyPatterns(): IModalPattern[] {
        if (!this.scanResults) {
            return [];
        }

        const patterns: IModalPattern[] = [];

        // Mock pattern identification
        patterns.push({
            name: 'form-modal',
            description: 'Modal used for form submission',
            occurrences: 5,
            examples: ['CreateUserModal', 'EditProfileModal']
        });

        return patterns;
    }

    private generateReport(): IModalScanResult | null {
        if (!this.scanResults) {
            this.log('warn', 'No scan results available for report generation');
            return null;
        }

        return this.scanResults;
    }

    protected async onShutdown(): Promise<void> {
        // Clear caches
        this.dataFlowCache.clear();
        this.scanResults = null;

        this.log('info', 'Scout Agent shut down');
    }

    protected async onHealthCheck(): Promise<any> {
        return {
            hasScanResults: this.scanResults !== null,
            lastScan: this.scanResults?.timestamp,
            modalCount: this.scanResults?.modals.length || 0,
            patternCount: this.scanResults?.patterns.length || 0,
            dataFlowCacheSize: this.dataFlowCache.size
        };
    }
}
`;
}

// Function to restore UIObserverAgent
function getUIObserverContent() {
    return `import { BaseAgent, createAgentConfig, SystemLayer } from '../../core/BaseAgent';
import { IAgentMessage, IExecutionContext, AgentLayer, IAgentCapability } from '../../core/types';
import { MessagePriority } from '../../core/types';
import { MessageBuilder, MessageType } from '../../core/AgentProtocol';
import { PerceptionMessageType, IUIState, IUserInteraction } from './types';

/**
 * UIObserverAgent implementation
 */
export class UIObserverAgent extends BaseAgent {
    private currentUIState: IUIState | null = null;
    private previousUIState: IUIState | null = null;
    private interactionHistory: IUserInteraction[] = [];
    private mutationObserver: MutationObserver | null = null;
    private interactionListeners: Map<string, EventListener> = new Map();
    private changeDetectionInterval: NodeJS.Timeout | null = null;

    constructor() {
        const capabilities: IAgentCapability[] = [
            {
                name: 'captureUIState',
                description: 'Capture current UI state including DOM structure and visual hierarchy',
                version: '1.0.0'
            },
            {
                name: 'trackInteraction',
                description: 'Track and record user interactions with the UI',
                version: '1.0.0'
            },
            {
                name: 'detectChanges',
                description: 'Detect and report UI state changes and mutations',
                version: '1.0.0'
            },
            {
                name: 'generateUIMap',
                description: 'Generate a hierarchical map of UI elements',
                version: '1.0.0'
            }
        ];

        const config = createAgentConfig(
            'ui-observer-agent',
            'UI Observer Agent',
            SystemLayer.PERCEPTION,
            'Captures real-time UI state and tracks user interactions',
            capabilities,
            {
                captureInterval: 1000, // Capture UI state every second
                maxInteractionHistory: 1000,
                trackMouseMovement: false, // Can be enabled for detailed tracking
                capturePerformanceMetrics: true
            }
        );

        super(config);
    }

    protected async onInitialize(): Promise<void> {
        // Agent-specific initialization
        this.log('info', \`\${this.context.config.name} initializing...\`);
        
        // Initialize UI observation
        this.initializeObservers();
        
        // Capture initial UI state
        await this.captureUIState();
    }

    protected async onProcess(request: any): Promise<any> {
        // Main processing logic
        const { type, data } = request;

        switch (type) {
            case 'CAPTURE_UI_STATE':
                return this.captureUIState();
            case 'TRACK_INTERACTION':
                return this.trackInteraction(data);
            case 'DETECT_CHANGES':
                return this.detectChanges();
            case 'GENERATE_UI_MAP':
                return this.generateUIMap();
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
        // Calculate confidence based on UI state completeness
        if (!result) return 0;

        let confidence = 0.8; // Base confidence for UI Observer

        // Increase confidence based on data quality
        if (result.elementCount > 0) confidence += 0.1;
        if (result.interactionsCaptured) confidence += 0.1;

        return Math.min(confidence, 1.0);
    }

    private initializeObservers(): void {
        // Initialize mutation observer for DOM changes
        if (typeof MutationObserver !== 'undefined') {
            this.mutationObserver = new MutationObserver((mutations) => {
                this.handleMutations(mutations);
            });

            // Start observing
            this.mutationObserver.observe(document.body, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeOldValue: true
            });
        }

        // Initialize interaction listeners
        this.setupInteractionListeners();
    }

    private setupInteractionListeners(): void {
        // Click listener
        const clickListener = (event: Event) => {
            this.trackInteraction({
                type: 'click',
                target: (event.target as HTMLElement)?.tagName,
                timestamp: Date.now()
            });
        };
        document.addEventListener('click', clickListener);
        this.interactionListeners.set('click', clickListener);

        // Input listener
        const inputListener = (event: Event) => {
            this.trackInteraction({
                type: 'input',
                target: (event.target as HTMLElement)?.tagName,
                timestamp: Date.now()
            });
        };
        document.addEventListener('input', inputListener);
        this.interactionListeners.set('input', inputListener);
    }

    private async captureUIState(): Promise<any> {
        // Capture current UI state
        const elements = document.querySelectorAll('*');
        const visibleElements = Array.from(elements).filter(el => {
            const rect = el.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0;
        });

        this.previousUIState = this.currentUIState;
        this.currentUIState = {
            timestamp: Date.now(),
            elementCount: visibleElements.length,
            viewport: {
                width: window.innerWidth,
                height: window.innerHeight
            },
            activeElement: document.activeElement?.tagName || null,
            modals: this.detectModals()
        };

        return {
            success: true,
            state: this.currentUIState,
            elementCount: visibleElements.length
        };
    }

    private trackInteraction(interaction: IUserInteraction): any {
        // Add to interaction history
        this.interactionHistory.push(interaction);

        // Limit history size
        if (this.interactionHistory.length > (this.context.config.settings?.maxInteractionHistory || 1000)) {
            this.interactionHistory.shift();
        }

        return {
            success: true,
            interaction,
            historySize: this.interactionHistory.length
        };
    }

    private detectChanges(): any {
        if (!this.currentUIState || !this.previousUIState) {
            return { success: false, error: 'Insufficient state data' };
        }

        const changes = {
            elementCountDiff: this.currentUIState.elementCount - this.previousUIState.elementCount,
            viewportChanged: this.currentUIState.viewport.width !== this.previousUIState.viewport.width ||
                           this.currentUIState.viewport.height !== this.previousUIState.viewport.height,
            activeElementChanged: this.currentUIState.activeElement !== this.previousUIState.activeElement
        };

        return {
            success: true,
            changes,
            hasChanges: Object.values(changes).some(v => v !== 0 && v !== false)
        };
    }

    private generateUIMap(): any {
        // Generate a hierarchical map of UI elements
        const map = this.buildElementTree(document.body);

        return {
            success: true,
            map,
            nodeCount: this.countNodes(map)
        };
    }

    private buildElementTree(element: Element): any {
        const children = Array.from(element.children).map(child => 
            this.buildElementTree(child)
        );

        return {
            tag: element.tagName,
            id: element.id || undefined,
            className: element.className || undefined,
            children: children.length > 0 ? children : undefined
        };
    }

    private countNodes(tree: any): number {
        let count = 1;
        if (tree.children) {
            tree.children.forEach((child: any) => {
                count += this.countNodes(child);
            });
        }
        return count;
    }

    private detectModals(): string[] {
        // Detect open modals
        const modalSelectors = [
            '.modal.show',
            '[role="dialog"]:not([hidden])',
            '.MuiDialog-root',
            '.ant-modal-wrap:not([style*="display: none"])'
        ];

        const modals: string[] = [];
        modalSelectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(el => {
                modals.push(el.id || el.className || 'unnamed-modal');
            });
        });

        return modals;
    }

    private handleMutations(mutations: MutationRecord[]): void {
        // Handle DOM mutations
        const significantChange = mutations.some(mutation => 
            mutation.type === 'childList' && mutation.addedNodes.length > 0
        );

        if (significantChange) {
            this.captureUIState();
        }
    }

    protected async onShutdown(): Promise<void> {
        // Clean up observers and listeners
        if (this.mutationObserver) {
            this.mutationObserver.disconnect();
        }

        this.interactionListeners.forEach((listener, event) => {
            document.removeEventListener(event, listener);
        });

        if (this.changeDetectionInterval) {
            clearInterval(this.changeDetectionInterval);
        }

        this.log('info', 'UIObserverAgent shut down');
    }

    protected async onHealthCheck(): Promise<any> {
        return {
            hasUIState: this.currentUIState !== null,
            lastCapture: this.currentUIState?.timestamp,
            interactionCount: this.interactionHistory.length,
            observersActive: this.mutationObserver !== null
        };
    }
}
`;
}

// Function to restore VisualAnalyzerAgent
function getVisualAnalyzerContent() {
    return `import { BaseAgent, createAgentConfig, SystemLayer } from '../../core/BaseAgent';
import { IAgentMessage, IExecutionContext, AgentLayer, IAgentCapability } from '../../core/types';
import { MessagePriority } from '../../core/types';
import { MessageBuilder, MessageType } from '../../core/AgentProtocol';
import { PerceptionMessageType, IVisualAnalysis, IUIState } from './types';

/**
 * VisualAnalyzerAgent implementation
 */
export class VisualAnalyzerAgent extends BaseAgent {
    private currentAnalysis: IVisualAnalysis | null = null;
    private uiState: IUIState | null = null;
    private performanceObserver: PerformanceObserver | null = null;
    private layoutShiftScore: number = 0;
    private paintTimings: number[] = [];

    constructor() {
        const capabilities: IAgentCapability[] = [
            {
                name: 'analyzeLayout',
                description: 'Analyze UI layouts and identify structural patterns',
                version: '1.0.0'
            },
            {
                name: 'detectPatterns',
                description: 'Detect and classify UI design patterns',
                version: '1.0.0'
            },
            {
                name: 'checkConsistency',
                description: 'Check visual consistency across UI elements',
                version: '1.0.0'
            },
            {
                name: 'measurePerformance',
                description: 'Measure UI performance metrics and identify issues',
                version: '1.0.0'
            }
        ];

        const config = createAgentConfig(
            'visual-analyzer-agent',
            'Visual Analyzer Agent',
            SystemLayer.PERCEPTION,
            'Analyzes UI layouts, design patterns, and visual performance',
            capabilities,
            {
                analysisInterval: 5000, // Analyze every 5 seconds
                performanceThresholds: {
                    fps: 30,
                    paintTime: 100,
                    layoutShift: 0.1
                },
                accessibilityChecks: true
            }
        );

        super(config);
    }

    protected async onInitialize(): Promise<void> {
        // Agent-specific initialization
        this.log('info', \`\${this.context.config.name} initializing...\`);
        
        // Initialize performance observer
        this.initializePerformanceObserver();
    }

    protected async onProcess(request: any): Promise<any> {
        // Main processing logic
        const { type, data } = request;

        switch (type) {
            case 'ANALYZE_LAYOUT':
                return this.analyzeLayout(data);
            case 'DETECT_PATTERNS':
                return this.detectPatterns(data);
            case 'CHECK_CONSISTENCY':
                return this.checkConsistency(data);
            case 'MEASURE_PERFORMANCE':
                return this.measurePerformance();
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
        // Calculate confidence based on analysis completeness
        if (!result) return 0;

        let confidence = 0.75; // Base confidence for Visual Analyzer

        // Increase confidence based on analysis quality
        if (result.patternsDetected > 0) confidence += 0.15;
        if (result.performanceMetrics) confidence += 0.1;

        return Math.min(confidence, 1.0);
    }

    private initializePerformanceObserver(): void {
        if (typeof PerformanceObserver !== 'undefined') {
            try {
                this.performanceObserver = new PerformanceObserver((list) => {
                    for (const entry of list.getEntries()) {
                        if (entry.entryType === 'layout-shift') {
                            this.layoutShiftScore += (entry as any).value;
                        } else if (entry.entryType === 'paint') {
                            this.paintTimings.push(entry.startTime);
                        }
                    }
                });

                // Observe layout shifts and paint timings
                this.performanceObserver.observe({ 
                    entryTypes: ['layout-shift', 'paint', 'largest-contentful-paint'] 
                });
            } catch (error) {
                this.log('warn', 'Failed to initialize performance observer', { error });
            }
        }
    }

    private async analyzeLayout(data: any): Promise<any> {
        // Analyze UI layout
        const analysis = {
            timestamp: Date.now(),
            gridSystem: this.detectGridSystem(),
            spacing: this.analyzeSpacing(),
            alignment: this.checkAlignment(),
            responsive: this.checkResponsiveness()
        };

        this.currentAnalysis = {
            ...analysis,
            type: 'layout',
            confidence: 0.85
        };

        return {
            success: true,
            analysis,
            patternsDetected: 1
        };
    }

    private async detectPatterns(data: any): Promise<any> {
        // Detect UI design patterns
        const patterns = {
            navigation: this.detectNavigationPattern(),
            forms: this.detectFormPatterns(),
            cards: this.detectCardPatterns(),
            modals: this.detectModalPatterns()
        };

        return {
            success: true,
            patterns,
            patternsDetected: Object.values(patterns).filter(p => p !== null).length
        };
    }

    private async checkConsistency(data: any): Promise<any> {
        // Check visual consistency
        const consistency = {
            colors: this.checkColorConsistency(),
            typography: this.checkTypographyConsistency(),
            spacing: this.checkSpacingConsistency(),
            components: this.checkComponentConsistency()
        };

        const score = Object.values(consistency).reduce((acc, val) => acc + (val ? 1 : 0), 0) / 4;

        return {
            success: true,
            consistency,
            score,
            isConsistent: score > 0.8
        };
    }

    private async measurePerformance(): Promise<any> {
        // Measure UI performance
        const metrics = {
            layoutShift: this.layoutShiftScore,
            paintTimings: this.paintTimings,
            fps: this.calculateFPS(),
            renderTime: this.calculateRenderTime()
        };

        const thresholds = this.context.config.settings?.performanceThresholds || {
            fps: 30,
            paintTime: 100,
            layoutShift: 0.1
        };

        const issues = [];
        if (metrics.fps < thresholds.fps) {
            issues.push('Low FPS detected');
        }
        if (metrics.layoutShift > thresholds.layoutShift) {
            issues.push('High layout shift detected');
        }

        return {
            success: true,
            metrics,
            performanceMetrics: true,
            issues
        };
    }

    private detectGridSystem(): string | null {
        // Detect if a grid system is being used
        const gridClasses = ['grid', 'row', 'col', 'container'];
        const gridElements = gridClasses.some(className =>
            document.querySelector(\`.\${className}\`) !== null
        );

        return gridElements ? 'grid-based' : null;
    }

    private analyzeSpacing(): any {
        // Analyze spacing patterns
        const elements = document.querySelectorAll('*');
        const margins = new Set<number>();
        const paddings = new Set<number>();

        Array.from(elements).slice(0, 100).forEach(el => {
            const style = window.getComputedStyle(el);
            margins.add(parseInt(style.marginTop) || 0);
            margins.add(parseInt(style.marginBottom) || 0);
            paddings.add(parseInt(style.paddingTop) || 0);
            paddings.add(parseInt(style.paddingBottom) || 0);
        });

        return {
            uniqueMargins: margins.size,
            uniquePaddings: paddings.size,
            consistent: margins.size < 10 && paddings.size < 10
        };
    }

    private checkAlignment(): any {
        // Check element alignment
        const elements = document.querySelectorAll('*');
        const alignments = new Map<number, number>();

        Array.from(elements).slice(0, 100).forEach(el => {
            const rect = el.getBoundingClientRect();
            const left = Math.round(rect.left);
            alignments.set(left, (alignments.get(left) || 0) + 1);
        });

        const alignedGroups = Array.from(alignments.values()).filter(count => count > 3);

        return {
            alignedGroups: alignedGroups.length,
            wellAligned: alignedGroups.length > 0
        };
    }

    private checkResponsiveness(): boolean {
        // Check if the design is responsive
        const viewport = window.innerWidth;
        const hasMediaQueries = Array.from(document.styleSheets).some(sheet => {
            try {
                return sheet.cssRules && Array.from(sheet.cssRules).some(rule =>
                    rule instanceof CSSMediaRule
                );
            } catch {
                return false;
            }
        });

        return hasMediaQueries || viewport < 768;
    }

    private detectNavigationPattern(): string | null {
        // Detect navigation pattern
        const navElements = document.querySelectorAll('nav, [role="navigation"], .nav, .navbar');
        if (navElements.length === 0) return null;

        const firstNav = navElements[0];
        const rect = firstNav.getBoundingClientRect();

        if (rect.top < 100) return 'top-navigation';
        if (rect.left < 100) return 'side-navigation';
        return 'other-navigation';
    }

    private detectFormPatterns(): string | null {
        // Detect form patterns
        const forms = document.querySelectorAll('form');
        if (forms.length === 0) return null;

        const hasInlineValidation = Array.from(forms).some(form =>
            form.querySelector('.error, .invalid, [aria-invalid="true"]') !== null
        );

        return hasInlineValidation ? 'inline-validation' : 'standard-form';
    }

    private detectCardPatterns(): string | null {
        // Detect card patterns
        const cards = document.querySelectorAll('.card, [class*="card"], [role="article"]');
        return cards.length > 2 ? 'card-layout' : null;
    }

    private detectModalPatterns(): string | null {
        // Detect modal patterns
        const modals = document.querySelectorAll('.modal, [role="dialog"], [aria-modal="true"]');
        return modals.length > 0 ? 'modal-present' : null;
    }

    private checkColorConsistency(): boolean {
        // Check color consistency
        const elements = document.querySelectorAll('*');
        const colors = new Set<string>();

        Array.from(elements).slice(0, 100).forEach(el => {
            const style = window.getComputedStyle(el);
            colors.add(style.color);
            colors.add(style.backgroundColor);
        });

        return colors.size < 20; // Reasonable number of unique colors
    }

    private checkTypographyConsistency(): boolean {
        // Check typography consistency
        const elements = document.querySelectorAll('*');
        const fonts = new Set<string>();
        const sizes = new Set<string>();

        Array.from(elements).slice(0, 100).forEach(el => {
            const style = window.getComputedStyle(el);
            fonts.add(style.fontFamily);
            sizes.add(style.fontSize);
        });

        return fonts.size < 5 && sizes.size < 10;
    }

    private checkSpacingConsistency(): boolean {
        // Already analyzed in analyzeSpacing
        const spacing = this.analyzeSpacing();
        return spacing.consistent;
    }

    private checkComponentConsistency(): boolean {
        // Check component consistency
        const buttons = document.querySelectorAll('button, [role="button"]');
        if (buttons.length < 2) return true;

        const buttonStyles = Array.from(buttons).map(btn => {
            const style = window.getComputedStyle(btn);
            return {
                height: style.height,
                padding: style.padding,
                borderRadius: style.borderRadius
            };
        });

        // Check if most buttons have similar styles
        const firstStyle = buttonStyles[0];
        const consistent = buttonStyles.filter(style =>
            style.height === firstStyle.height &&
            style.padding === firstStyle.padding
        ).length / buttonStyles.length;

        return consistent > 0.8;
    }

    private calculateFPS(): number {
        // Simple FPS calculation (would need more sophisticated approach in production)
        return 60; // Placeholder
    }

    private calculateRenderTime(): number {
        // Calculate render time
        const paintTiming = performance.getEntriesByType('paint')[0];
        return paintTiming ? paintTiming.startTime : 0;
    }

    protected async onShutdown(): Promise<void> {
        // Clean up
        if (this.performanceObserver) {
            this.performanceObserver.disconnect();
        }

        this.log('info', 'VisualAnalyzerAgent shut down');
    }

    protected async onHealthCheck(): Promise<any> {
        return {
            hasAnalysis: this.currentAnalysis !== null,
            lastAnalysis: this.currentAnalysis?.timestamp,
            layoutShiftScore: this.layoutShiftScore,
            paintTimingCount: this.paintTimings.length
        };
    }
}
`;
}

// Main restoration logic
const agentsDir = path.join(__dirname, '..', 'agents', 'perception');

const agentsToRestore = [
    {
        name: 'ContextMapperAgent.ts',
        content: getContextMapperContent()
    },
    {
        name: 'ScoutAgent.ts',
        content: getScoutAgentContent()
    },
    {
        name: 'UIObserverAgent.ts',
        content: getUIObserverContent()
    },
    {
        name: 'VisualAnalyzerAgent.ts',
        content: getVisualAnalyzerContent()
    }
];

console.log('Starting perception agents restoration...');

agentsToRestore.forEach(agent => {
    const filePath = path.join(agentsDir, agent.name);
    
    try {
        fs.writeFileSync(filePath, agent.content, 'utf8');
        console.log(`✓ Restored ${agent.name}`);
    } catch (error) {
        console.error(`✗ Failed to restore ${agent.name}:`, error.message);
    }
});

console.log('\nPerception agents restoration complete!');