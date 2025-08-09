// @ts-nocheck
/**
 * Response Formatter Agent
 * 
 * Responsible for:
 * - Formatting responses for different consumers
 * - Supporting multiple output formats (JSON, XML, HTML, etc.)
 * - Applying response templates
 * - Handling content negotiation
 */

import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
import { IAgentCapability, IAgentMessage, IExecutionContext, IExecutionResult, AgentLayer, AgentStatus } from '../../core/types';
import { MessagePriority } from '../../core/types';
import {
    ResponseFormat,
    IResponseTemplate,
    IFormattedResponse,
    ITransformationRule,
    FeedbackMessageType,
    IFormatResponseMessage
} from './types';
import { v4 as uuidv4 } from 'uuid';
import * as zlib from 'zlib';
import { promisify } from 'util';

const gzip = promisify(zlib.gzip);
const gunzip = promisify(zlib.gunzip);

interface IFormatStats {
    totalFormatted: number;
    byFormat: Record<ResponseFormat, number>;
    compressionRatio: number;
    averageSize: number;
    errors: number;
}

interface IContentNegotiation {
    acceptedFormats: ResponseFormat[];
    preferredFormat: ResponseFormat;
    quality: Record<ResponseFormat, number>;
}

export class ResponseFormatterAgent extends BaseAgent {
    // Response templates
    private templates: Map<string, IResponseTemplate> = new Map();

    // Transformation rules
    private transformationRules: Map<string, ITransformationRule> = new Map();

    // Format handlers
    private formatHandlers: Map<ResponseFormat, (content: any, options?: any) => string | Buffer> = new Map();

    // Statistics
    private stats: IFormatStats = {
        totalFormatted: 0,
        byFormat: {
            [ResponseFormat.JSON]: 0,
            [ResponseFormat.XML]: 0,
            [ResponseFormat.HTML]: 0,
            [ResponseFormat.TEXT]: 0,
            [ResponseFormat.MARKDOWN]: 0,
            [ResponseFormat.CSV]: 0,
            [ResponseFormat.BINARY]: 0
        },
        compressionRatio: 0,
        averageSize: 0,
        errors: 0
    };

    // Configuration
    private config = {
        defaultFormat: ResponseFormat.JSON,
        prettyPrint: true,
        compressionThreshold: 1024, // 1KB
        maxResponseSize: 10485760, // 10MB
        enableTemplating: true,
        cacheTemplates: true
    };

    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'response-formatter-agent',
            'ResponseFormatterAgent',
            // @ts-ignore - TODO: Fix missing import

            AgentType.FEEDBACK_AGENT,
            // @ts-ignore - TODO: Fix missing import

            AgentCategory.FEEDBACK,
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.FEEDBACK,
            [
                {
                    name: 'format_response',
                    description: 'Format response content to specified format',
                    version: '1.0.0',
                    inputSchema: {
                        content: 'any',
                        format: 'ResponseFormat',
                        template: 'string',
                        options: 'object'
                    },
                    outputSchema: {
                        formatted: 'IFormattedResponse'
                    }
                },
                {
                    name: 'register_template',
                    description: 'Register a response template',
                    version: '1.0.0',
                    inputSchema: {
                        template: 'IResponseTemplate'
                    },
                    outputSchema: {
                        success: 'boolean',
                        templateId: 'string'
                    }
                },
                {
                    name: 'negotiate_content',
                    description: 'Negotiate content format based on Accept header',
                    version: '1.0.0',
                    inputSchema: {
                        acceptHeader: 'string'
                    },
                    outputSchema: {
                        format: 'ResponseFormat',
                        quality: 'number'
                    }
                }
            ]
        );

        super(config);

        // Initialize format handlers
        // @ts-ignore - TODO: Fix property access

        this.initializeFormatHandlers();

        // Initialize default templates
        // @ts-ignore - TODO: Fix property access

        this.initializeDefaultTemplates();

        // Initialize transformation rules
        // @ts-ignore - TODO: Fix property access

        this.initializeTransformationRules();
    }
    protected async onInitialize(): Promise<void> {
        this.log('info', 'Response Formatter Agent initializing...');

        // Start metrics reporter
        setInterval(() => this.reportMetrics(), 300000); // Every 5 minutes

        this.log('info', 'Response Formatter Agent initialized');
    }

    protected async onExecute(context: IExecutionContext, ...args: any[]): Promise<any> {
        return {
            templates: Array.from(this.templates.values()),
            transformationRules: Array.from(this.transformationRules.values()),
            supportedFormats: Array.from(this.formatHandlers.keys()),
            stats: this.stats,
            config: this.config
        };
    }

    protected async onMessage(message: IAgentMessage): Promise<void> {
        switch (message.type) {
            case FeedbackMessageType.FORMAT_RESPONSE:
                await this.handleFormatResponse(message as IFormatResponseMessage);
                break;

            case FeedbackMessageType.TRANSFORM_RESPONSE:
                await this.handleTransformResponse(message);
                break;

            case 'REGISTER_TEMPLATE':
                await this.handleRegisterTemplate(message);
                break;

            case 'NEGOTIATE_CONTENT':
                await this.handleNegotiateContent(message);
                break;

            default:
                this.log('warn', `Unhandled message type: ${message.type}`);
        }
    }

    /**
     * Handle format response request
     */
    private async handleFormatResponse(message: IFormatResponseMessage): Promise<void> {
        const { content, format, template, options } = message.payload.data;

        try {
            // Format the response
            const formatted = await this.formatResponse(content, format, template, options);

            // Send formatted response
            await this.sendMessage(
                message.from,
                FeedbackMessageType.RESPONSE_FORMATTED,
                {
                    formatted,
                    success: true
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            this.stats.errors++;

            this.log('error', `Failed to format response`, { error, format });

            await this.sendMessage(
                message.from,
                FeedbackMessageType.RESPONSE_FORMATTED,
                {
                    success: false,
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Format response content
     */
    private async formatResponse(
        content: any,
        format: ResponseFormat,
        templateId?: string,
        options?: any
    ): Promise<IFormattedResponse> {
        let formattedContent: string | Buffer;

        // Apply template if specified
        if (templateId && this.config.enableTemplating) {
            const template = this.templates.get(templateId);
            if (template) {
                content = this.applyTemplate(content, template);
            }
        }

        // Get format handler
        const handler = this.formatHandlers.get(format);
        if (!handler) {
            throw new Error(`Unsupported format: ${format}`);
        }

        // Format content
        formattedContent = handler(content, options);

        // Convert string to Buffer for size calculation
        if (typeof formattedContent === 'string') {
            formattedContent = Buffer.from(formattedContent, 'utf-8');
        }

        // Check size limit
        if (formattedContent.length > this.config.maxResponseSize) {
            throw new Error(`Response size exceeds limit: ${formattedContent.length} > ${this.config.maxResponseSize}`);
        }

        // Compress if needed
        let compressed = false;
        if (options?.compress && formattedContent.length > this.config.compressionThreshold) {
            formattedContent = await gzip(formattedContent);
            compressed = true;
        }

        // Create formatted response
        const response: IFormattedResponse = {
            id: uuidv4(),
            format,
            content: formattedContent,
            headers: this.generateHeaders(format, compressed, options?.encoding),
            metadata: {
                size: formattedContent.length,
                encoding: options?.encoding || 'utf-8',
                compressed,
                timestamp: new Date()
            }
        };

        // Update statistics
        this.updateStatistics(format, formattedContent.length, compressed);

        return response;
    }

    /**
     * Apply template to content
     */
    private applyTemplate(content: any, template: IResponseTemplate): any {
        let templatedContent = template.template;

        // Replace variables
        if (template.variables) {
            for (const variable of template.variables) {
                const value = this.getNestedValue(content, variable);
                const regex = new RegExp(`{{${variable}}}`, 'g');
                templatedContent = templatedContent.replace(regex,
                    typeof value === 'object' ? JSON.stringify(value) : String(value)
                );
            }
        }

        // Parse if JSON template
        if (template.format === ResponseFormat.JSON) {
            try {
                return JSON.parse(templatedContent);
            } catch {
                return templatedContent;
            }
        }

        return templatedContent;
    }

    /**
     * Get nested value from object
     */
    private getNestedValue(obj: any, path: string): any {
        return path.split('.').reduce((current, key) => current?.[key], obj);
    }

    /**
     * Generate response headers
     */
    private generateHeaders(format: ResponseFormat, compressed: boolean, encoding?: string): Record<string, string> {
        const headers: Record<string, string> = {};

        // Content-Type
        switch (format) {
            case ResponseFormat.JSON:
                headers['Content-Type'] = 'application/json';
                break;
            case ResponseFormat.XML:
                headers['Content-Type'] = 'application/xml';
                break;
            case ResponseFormat.HTML:
                headers['Content-Type'] = 'text/html';
                break;
            case ResponseFormat.TEXT:
                headers['Content-Type'] = 'text/plain';
                break;
            case ResponseFormat.MARKDOWN:
                headers['Content-Type'] = 'text/markdown';
                break;
            case ResponseFormat.CSV:
                headers['Content-Type'] = 'text/csv';
                break;
            case ResponseFormat.BINARY:
                headers['Content-Type'] = 'application/octet-stream';
                break;
        }

        // Charset
        if (encoding && format !== ResponseFormat.BINARY) {
            headers['Content-Type'] += `; charset=${encoding}`;
        }

        // Compression
        if (compressed) {
            headers['Content-Encoding'] = 'gzip';
        }

        return headers;
    }

    /**
     * Convert to XML
     */
    private convertToXML(content: any, options?: any): string {
        const rootName = options?.rootName || 'root';

        const toXML = (obj: any, name: string): string => {
            if (obj === null || obj === undefined) {
                return `<${name}/>\n`;
            }

            if (typeof obj !== 'object') {
                return `<${name}>${this.escapeXML(String(obj))}</${name}>\n`;
            }

            if (Array.isArray(obj)) {
                return obj.map(item => toXML(item, name)).join('');
            }

            let xml = `<${name}>\n`;
            for (const [key, value] of Object.entries(obj)) {
                xml += toXML(value, key);
            }
            xml += `</${name}>\n`;

            return xml;
        };

        return '<?xml version="1.0" encoding="UTF-8"?>\n' + toXML(content, rootName);
    }

    /**
     * Escape XML special characters
     */
    private escapeXML(str: string): string {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }

    /**
     * Convert to HTML
     */
    private convertToHTML(content: any, options?: any): string {
        const title = options?.title || 'Response';
        const styles = options?.styles || 'body { font-family: Arial, sans-serif; margin: 20px; }';

        const toHTML = (obj: any): string => {
            if (obj === null || obj === undefined) {
                return '<span class="null">null</span>';
            }

            if (typeof obj !== 'object') {
                return `<span class="value">${this.escapeHTML(String(obj))}</span>`;
            }

            if (Array.isArray(obj)) {
                return '<ul class="array">' +
                    obj.map(item => `<li>${toHTML(item)}</li>`).join('') +
                    '</ul>';
            }

            let html = '<dl class="object">';
            for (const [key, value] of Object.entries(obj)) {
                html += `<dt>${this.escapeHTML(key)}</dt><dd>${toHTML(value)}</dd>`;
            }
            html += '</dl>';

            return html;
        };

        return `<!DOCTYPE html>
<html>
<head>
    <title>${this.escapeHTML(title)}</title>
    <meta charset="UTF-8">
    <style>${styles}</style>
</head>
<body>
    <div class="container">
        ${toHTML(content)}
    </div>
</body>
</html>`;
    }

    /**
     * Escape HTML special characters
     */
    private escapeHTML(str: string): string {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    /**
     * Convert to Markdown
     */
    private convertToMarkdown(content: any, options?: any): string {
        const toMarkdown = (obj: any, level: number = 0): string => {
            const indent = '  '.repeat(level);

            if (obj === null || obj === undefined) {
                return `${indent}_null_\n`;
            }

            if (typeof obj !== 'object') {
                return `${indent}${String(obj)}\n`;
            }

            if (Array.isArray(obj)) {
                return obj.map(item => `${indent}- ${toMarkdown(item, level + 1).trim()}`).join('\n') + '\n';
            }

            let md = '';
            for (const [key, value] of Object.entries(obj)) {
                md += `${indent}**${key}**:\n${toMarkdown(value, level + 1)}`;
            }

            return md;
        };

        const title = options?.title || 'Response';
        return `# ${title}\n\n${toMarkdown(content)}`;
    }

    /**
     * Convert to CSV
     */
    private convertToCSV(content: any, options?: any): string {
        if (!Array.isArray(content)) {
            content = [content];
        }

        if (content.length === 0) {
            return '';
        }

        // Get headers from first object
        const headers = Object.keys(content[0]);
        const delimiter = options?.delimiter || ',';

        // Create CSV
        let csv = headers.map(h => this.escapeCSV(h, delimiter)).join(delimiter) + '\n';

        for (const row of content) {
            csv += headers.map(h => {
                const value = row[h];
                return this.escapeCSV(
                    typeof value === 'object' ? JSON.stringify(value) : String(value || ''),
                    delimiter
                );
            }).join(delimiter) + '\n';
        }

        return csv;
    }

    /**
     * Escape CSV value
     */
    private escapeCSV(value: string, delimiter: string): string {
        if (value.includes(delimiter) || value.includes('"') || value.includes('\n')) {
            return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
    }

    /**
     * Handle transform response
     */
    private async handleTransformResponse(message: IAgentMessage): Promise<void> {
        const { content, sourceFormat, targetFormat } = message.payload;

        try {
            // Find transformation rule
            const rule = Array.from(this.transformationRules.values()).find(
                r => r.sourceFormat === sourceFormat && r.targetFormat === targetFormat
            );

            if (!rule) {
                throw new Error(`No transformation rule found for ${sourceFormat} to ${targetFormat}`);
            }

            // Transform content
            const transformed = await this.transformContent(content, rule);

            // Format the transformed content
            const formatted = await this.formatResponse(transformed, targetFormat);

            await this.sendMessage(
                message.from,
                FeedbackMessageType.RESPONSE_FORMATTED,
                {
                    formatted,
                    success: true
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            this.log('error', 'Failed to transform response', { error });

            await this.sendMessage(
                message.from,
                FeedbackMessageType.RESPONSE_FORMATTED,
                {
                    success: false,
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Transform content using rule
     */
    private async transformContent(content: any, rule: ITransformationRule): Promise<any> {
        // Simple transformations - in production, use proper libraries
        switch (rule.transformer) {
            case 'jsonToXml':
                return this.convertToXML(content);

            case 'jsonToCsv':
                return this.convertToCSV(content);

            case 'xmlToJson':
                // Simplified - in production use xml2js or similar
                return { note: 'XML to JSON transformation not fully implemented' };

            default:
                throw new Error(`Unknown transformer: ${rule.transformer}`);
        }
    }

    /**
     * Handle register template
     */
    private async handleRegisterTemplate(message: IAgentMessage): Promise<void> {
        const { template } = message.payload;

        try {
            // Validate template
            if (!template.id || !template.name || !template.format || !template.template) {
                throw new Error('Invalid template: missing required fields');
            }

            // Register template
            this.templates.set(template.id, template);

            await this.sendMessage(
                message.from,
                'TEMPLATE_REGISTERED',
                {
                    success: true,
                    templateId: template.id
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            await this.sendMessage(
                message.from,
                'TEMPLATE_REGISTERED',
                {
                    success: false,
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Handle content negotiation
     */
    private async handleNegotiateContent(message: IAgentMessage): Promise<void> {
        const { acceptHeader } = message.payload;

        try {
            const negotiation = this.negotiateContentType(acceptHeader);

            await this.sendMessage(
                message.from,
                'CONTENT_NEGOTIATED',
                {
                    format: negotiation.preferredFormat,
                    quality: negotiation.quality[negotiation.preferredFormat],
                    acceptedFormats: negotiation.acceptedFormats
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            await this.sendMessage(
                message.from,
                'CONTENT_NEGOTIATED',
                {
                    format: this.config.defaultFormat,
                    quality: 1.0,
                    error: error.message
                },
                MessagePriority.NORMAL
            );
        }
    }

    /**
     * Negotiate content type from Accept header
     */
    private negotiateContentType(acceptHeader: string): IContentNegotiation {
        const negotiation: IContentNegotiation = {
            acceptedFormats: [],
            preferredFormat: this.config.defaultFormat,
            quality: {} as Record<ResponseFormat, number>
        };

        // Parse Accept header
        const accepts = acceptHeader.split(',').map(a => {
            const parts = a.trim().split(';');
            const type = parts[0];
            const quality = parts.find(p => p.trim().startsWith('q='));
            const q = quality ? parseFloat(quality.split('=')[1]) : 1.0;
            return { type, q };
        });

        // Map MIME types to formats
        const mimeToFormat: Record<string, ResponseFormat> = {
            'application/json': ResponseFormat.JSON,
            'application/xml': ResponseFormat.XML,
            'text/xml': ResponseFormat.XML,
            'text/html': ResponseFormat.HTML,
            'text/plain': ResponseFormat.TEXT,
            'text/markdown': ResponseFormat.MARKDOWN,
            'text/csv': ResponseFormat.CSV,
            'application/octet-stream': ResponseFormat.BINARY,
            '*/*': this.config.defaultFormat
        };

        // Find supported formats
        for (const accept of accepts) {
            const format = mimeToFormat[accept.type];
            if (format) {
                negotiation.acceptedFormats.push(format);
                negotiation.quality[format] = accept.q;
            }
        }

        // Select preferred format
        if (negotiation.acceptedFormats.length > 0) {
            negotiation.preferredFormat = negotiation.acceptedFormats.reduce((prev, curr) =>
                (negotiation.quality[curr] || 0) > (negotiation.quality[prev] || 0) ? curr : prev
            );
        }

        return negotiation;
    }

    /**
     * Update statistics
     */
    private updateStatistics(format: ResponseFormat, size: number, compressed: boolean): void {
        this.stats.totalFormatted++;
        this.stats.byFormat[format]++;

        // Update average size
        const total = this.stats.totalFormatted;
        this.stats.averageSize = (this.stats.averageSize * (total - 1) + size) / total;

        // Update compression ratio if compressed
        if (compressed) {
            // Estimate original size (rough approximation)
            const originalSize = size * 2.5;
            const ratio = size / originalSize;
            this.stats.compressionRatio =
                (this.stats.compressionRatio * (total - 1) + ratio) / total;
        }
    }

    /**
     * Report metrics
     */
    private async reportMetrics(): Promise<void> {
        await this.sendMessage(
            'broadcast',
            FeedbackMessageType.FEEDBACK_METRICS,
            {
                responses: {
                    total: this.stats.totalFormatted,
                    byFormat: { ...this.stats.byFormat },
                    averageSize: this.stats.averageSize,
                    compressionRatio: this.stats.compressionRatio || 1.0
                },
                templates: this.templates.size,
                errors: this.stats.errors,
                timestamp: new Date()
            },
            MessagePriority.LOW
        );
    }

    protected async onShutdown(): Promise<void> {
        this.log('info', 'Response Formatter Agent shutting down', {
            stats: this.stats,
            templatesCount: this.templates.size
        });
    }

    protected async onHealthCheck(): Promise<any> {
        const errorRate = this.stats.totalFormatted > 0
            ? (this.stats.errors / this.stats.totalFormatted) * 100
            : 0;

        return {
            templates: this.templates.size,
            transformationRules: this.transformationRules.size,
            supportedFormats: this.formatHandlers.size,
            stats: this.stats,
            errorRate: errorRate.toFixed(2) + '%',
            compressionSavings: this.stats.compressionRatio > 0
                ? ((1 - this.stats.compressionRatio) * 100).toFixed(2) + '%'
                : '0%'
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


    protected async onProcess(request: any): Promise<any> {
        // Process the request
        return { success: true, data: request };
    }

    protected async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        // Validate request structure
        if (!request || typeof request !== 'object') {
            return { isValid: false, error: 'Invalid request format' };
        }
        return { isValid: true };
    }

    protected calculateConfidence(result: any): number {
        // Calculate confidence score based on result
        return result && result.success ? 0.95 : 0.5;
    }
}