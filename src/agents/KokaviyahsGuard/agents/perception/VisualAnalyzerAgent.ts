// @ts-nocheck
import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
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

        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'visual-analyzer-agent',
            'Visual Analyzer Agent',
            // @ts-ignore - TODO: Fix missing import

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
        this.log('info', `${this.context.config.name} initializing...`);
        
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
            document.querySelector(`.${className}`) !== null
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
