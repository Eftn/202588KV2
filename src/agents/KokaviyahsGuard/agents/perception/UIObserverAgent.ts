// @ts-nocheck
import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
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

        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'ui-observer-agent',
            'UI Observer Agent',
            // @ts-ignore - TODO: Fix missing import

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
        this.log('info', `${this.context.config.name} initializing...`);
        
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
