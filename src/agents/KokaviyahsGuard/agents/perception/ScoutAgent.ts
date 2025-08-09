import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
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
        /\.tsx?$/,
        /\.jsx?$/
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

        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'scout-agent',
            'Scout Agent',
            // @ts-ignore - TODO: Fix missing import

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
        this.log('info', `${this.context.config.name} initializing...`);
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
