// @ts-nocheck
/**
 * Validation Agent
 * 
 * Responsible for:
 * - Validating data against schemas and rules
 * - Ensuring data type correctness
 * - Checking data constraints and dependencies
 * - Providing detailed validation feedback
 */

import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
import { IAgentCapability, IAgentMessage, IExecutionContext, IExecutionResult, AgentLayer, AgentStatus } from '../../core/types';
import { MessagePriority } from '../../core/types';
import {
    ValidationType,
    DataType,
    IValidationRule,
    IValidationSchema,
    IValidationResult,
    IValidationError,
    IValidationWarning,
    DataIntegrityMessageType,
    IValidationMessage,
    IDataIntegrityViolation
} from './types';
import { v4 as uuidv4 } from 'uuid';

export class ValidationAgent extends BaseAgent {
    // Validation schemas registry
    private schemas: Map<string, IValidationSchema> = new Map();

    // Validation statistics
    private stats = {
        totalValidations: 0,
        passedValidations: 0,
        failedValidations: 0,
        warningsIssued: 0,
        schemasRegistered: 0
    };

    // Common validation patterns
    private patterns = {
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        url: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/,
        uuid: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
        alphanumeric: /^[a-zA-Z0-9]+$/,
        numeric: /^[0-9]+$/,
        alpha: /^[a-zA-Z]+$/
    };

    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'validation-agent',
            'ValidationAgent',
            // @ts-ignore - TODO: Fix missing import

            AgentType.DATA_AGENT,
            // @ts-ignore - TODO: Fix missing import

            AgentCategory.DATA_INTEGRITY,
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.DATA_INTEGRITY,
            [
                {
                    name: 'validate_data',
                    description: 'Validate data against a schema',
                    version: '1.0.0',
                    inputSchema: {
                        data: 'any',
                        schema: 'string|IValidationSchema'
                    },
                    outputSchema: {
                        valid: 'boolean',
                        errors: 'IValidationError[]',
                        warnings: 'IValidationWarning[]'
                    }
                },
                {
                    name: 'register_schema',
                    description: 'Register a validation schema',
                    version: '1.0.0',
                    inputSchema: {
                        schema: 'IValidationSchema'
                    },
                    outputSchema: {
                        success: 'boolean',
                        schemaId: 'string'
                    }
                },
                {
                    name: 'validate_field',
                    description: 'Validate a single field',
                    version: '1.0.0',
                    inputSchema: {
                        value: 'any',
                        rule: 'IValidationRule'
                    },
                    outputSchema: {
                        valid: 'boolean',
                        error: 'IValidationError'
                    }
                }
            ]
        );

        super(config);

        // Initialize default schemas
        // @ts-ignore - TODO: Fix property access

        this.initializeDefaultSchemas();
    }
    protected async onInitialize(): Promise<void> {
        this.log('info', 'Validation Agent initializing...');

        // Additional initialization if needed

        this.log('info', `Validation Agent initialized with ${this.schemas.size} schemas`);
    }

    protected async onExecute(context: IExecutionContext, ...args: any[]): Promise<any> {
        // Return validation statistics
        return {
            stats: this.stats,
            schemasAvailable: Array.from(this.schemas.keys()),
            successRate: this.stats.totalValidations > 0
                ? (this.stats.passedValidations / this.stats.totalValidations) * 100
                : 0
        };
    }

    protected async onMessage(message: IAgentMessage): Promise<void> {
        switch (message.type) {
            case DataIntegrityMessageType.VALIDATE_DATA:
                await this.handleValidateData(message as IValidationMessage);
                break;

            default:
                this.log('warn', `Unhandled message type: ${message.type}`);
        }
    }

    /**
     * Handle data validation request
     */
    private async handleValidateData(message: IValidationMessage): Promise<void> {
        const { data, schema, options } = message.payload.data;

        try {
            // Get schema
            const validationSchema = typeof schema === 'string'
                ? this.schemas.get(schema)
                : schema;

            if (!validationSchema) {
                await this.sendMessage(
                    message.from,
                    DataIntegrityMessageType.VALIDATION_FAILED,
                    {
                        valid: false,
                        errors: [{
                            field: '_schema',
                            rule: ValidationType.CUSTOM,
                            message: `Schema not found: ${schema}`
                        }]
                    },
                    MessagePriority.HIGH
                );
                return;
            }

            // Perform validation
            const result = await this.validateData(data, validationSchema, options);

            // Update statistics
            this.stats.totalValidations++;
            if (result.valid) {
                this.stats.passedValidations++;
            } else {
                this.stats.failedValidations++;
            }
            if (result.warnings && result.warnings.length > 0) {
                this.stats.warningsIssued += result.warnings.length;
            }

            // Check for integrity violations
            if (!result.valid && result.errors) {
                const violations = this.detectIntegrityViolations(result.errors);
                if (violations.length > 0) {
                    await this.sendMessage(
                        'broadcast',
                        DataIntegrityMessageType.DATA_INTEGRITY_VIOLATION,
                        { violations },
                        MessagePriority.HIGH
                    );
                }
            }

            // Send response
            await this.sendMessage(
                message.from,
                result.valid
                    ? DataIntegrityMessageType.VALIDATION_PASSED
                    : DataIntegrityMessageType.VALIDATION_FAILED,
                result,
                MessagePriority.NORMAL
            );

        } catch (error) {
            this.log('error', 'Validation error', error);
            await this.sendMessage(
                message.from,
                DataIntegrityMessageType.VALIDATION_FAILED,
                {
                    valid: false,
                    errors: [{
                        field: '_validation',
                        rule: ValidationType.CUSTOM,
                        message: 'Internal validation error'
                    }]
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Validate data against schema
     */
    private async validateData(
        data: any,
        schema: IValidationSchema,
        options?: any
    ): Promise<IValidationResult> {
        const errors: IValidationError[] = [];
        const warnings: IValidationWarning[] = [];

        // Check for unknown fields if strict mode
        if (schema.strict && typeof data === 'object' && data !== null) {
            const schemaFields = new Set(schema.rules.map(r => r.field));
            const dataFields = Object.keys(data);

            for (const field of dataFields) {
                if (!schemaFields.has(field)) {
                    errors.push({
                        field,
                        rule: ValidationType.CUSTOM,
                        message: `Unknown field: ${field}`,
                        value: data[field]
                    });
                }
            }
        }

        // Validate each rule
        for (const rule of schema.rules) {
            const fieldValue = this.getFieldValue(data, rule.field);
            const validationResult = this.validateField(fieldValue, rule, data);

            if (!validationResult.valid) {
                errors.push(validationResult.error!);
            }

            if (validationResult.warning) {
                warnings.push(validationResult.warning);
            }
        }

        // Check dependencies
        const dependencyErrors = this.validateDependencies(data, schema);
        errors.push(...dependencyErrors);

        return {
            valid: errors.length === 0,
            errors: errors.length > 0 ? errors : undefined,
            warnings: warnings.length > 0 ? warnings : undefined
        };
    }

    /**
     * Validate a single field
     */
    private validateField(
        value: any,
        rule: IValidationRule,
        fullData: any
    ): { valid: boolean; error?: IValidationError; warning?: IValidationWarning } {
        // Check required
        if (rule.required && (value === undefined || value === null || value === '')) {
            return {
                valid: false,
                error: {
                    field: rule.field,
                    rule: ValidationType.REQUIRED,
                    message: rule.message || `${rule.field} is required`,
                    value
                }
            };
        }

        // Skip further validation if not required and empty
        if (!rule.required && (value === undefined || value === null)) {
            return { valid: true };
        }

        // Type validation
        if (rule.dataType && !this.validateType(value, rule.dataType)) {
            return {
                valid: false,
                error: {
                    field: rule.field,
                    rule: ValidationType.TYPE,
                    message: rule.message || `${rule.field} must be of type ${rule.dataType}`,
                    value
                }
            };
        }

        // Additional validations based on rule type
        switch (rule.type) {
            case ValidationType.LENGTH:
                return this.validateLength(value, rule);

            case ValidationType.RANGE:
                return this.validateRange(value, rule);

            case ValidationType.PATTERN:
                return this.validatePattern(value, rule);

            case ValidationType.FORMAT:
                return this.validateFormat(value, rule);

            case ValidationType.CUSTOM:
                return this.validateCustom(value, rule, fullData);

            default:
                return { valid: true };
        }
    }

    /**
     * Validate data type
     */
    private validateType(value: any, dataType: DataType): boolean {
        switch (dataType) {
            case DataType.STRING:
                return typeof value === 'string';

            case DataType.NUMBER:
                return typeof value === 'number' && !isNaN(value);

            case DataType.BOOLEAN:
                return typeof value === 'boolean';

            case DataType.ARRAY:
                return Array.isArray(value);

            case DataType.OBJECT:
                return typeof value === 'object' && value !== null && !Array.isArray(value);

            case DataType.DATE:
                return value instanceof Date || !isNaN(Date.parse(value));

            case DataType.EMAIL:
                return typeof value === 'string' && this.patterns.email.test(value);

            case DataType.URL:
                return typeof value === 'string' && this.patterns.url.test(value);

            case DataType.UUID:
                return typeof value === 'string' && this.patterns.uuid.test(value);

            case DataType.JSON:
                try {
                    JSON.parse(value);
                    return true;
                } catch {
                    return false;
                }

            default:
                return true;
        }
    }

    /**
     * Validate length constraints
     */
    private validateLength(
        value: any,
        rule: IValidationRule
    ): { valid: boolean; error?: IValidationError } {
        const length = typeof value === 'string' ? value.length :
            Array.isArray(value) ? value.length : 0;

        if (rule.options?.min !== undefined && length < rule.options.min) {
            return {
                valid: false,
                error: {
                    field: rule.field,
                    rule: ValidationType.LENGTH,
                    message: rule.message || `${rule.field} must be at least ${rule.options.min} characters`,
                    value
                }
            };
        }

        if (rule.options?.max !== undefined && length > rule.options.max) {
            return {
                valid: false,
                error: {
                    field: rule.field,
                    rule: ValidationType.LENGTH,
                    message: rule.message || `${rule.field} must be at most ${rule.options.max} characters`,
                    value
                }
            };
        }

        return { valid: true };
    }

    /**
     * Validate range constraints
     */
    private validateRange(
        value: any,
        rule: IValidationRule
    ): { valid: boolean; error?: IValidationError } {
        const numValue = Number(value);

        if (isNaN(numValue)) {
            return {
                valid: false,
                error: {
                    field: rule.field,
                    rule: ValidationType.RANGE,
                    message: rule.message || `${rule.field} must be a number`,
                    value
                }
            };
        }

        if (rule.options?.min !== undefined && numValue < rule.options.min) {
            return {
                valid: false,
                error: {
                    field: rule.field,
                    rule: ValidationType.RANGE,
                    message: rule.message || `${rule.field} must be at least ${rule.options.min}`,
                    value
                }
            };
        }

        if (rule.options?.max !== undefined && numValue > rule.options.max) {
            return {
                valid: false,
                error: {
                    field: rule.field,
                    rule: ValidationType.RANGE,
                    message: rule.message || `${rule.field} must be at most ${rule.options.max}`,
                    value
                }
            };
        }

        return { valid: true };
    }

    /**
     * Validate pattern constraints
     */
    private validatePattern(
        value: any,
        rule: IValidationRule
    ): { valid: boolean; error?: IValidationError } {
        if (!rule.options?.pattern) {
            return { valid: true };
        }

        const pattern = new RegExp(rule.options.pattern);
        const valid = pattern.test(String(value));

        return valid ? { valid: true } : {
            valid: false,
            error: {
                field: rule.field,
                rule: ValidationType.PATTERN,
                message: rule.message || `${rule.field} does not match required pattern`,
                value
            }
        };
    }

    /**
     * Validate format constraints
     */
    private validateFormat(
        value: any,
        rule: IValidationRule
    ): { valid: boolean; error?: IValidationError; warning?: IValidationWarning } {
        if (!rule.options?.format) {
            return { valid: true };
        }

        // Check predefined formats
        const format = rule.options.format;
        let valid = true;
        let warning: IValidationWarning | undefined;

        switch (format) {
            case 'email':
                valid = this.patterns.email.test(String(value));
                break;

            case 'url':
                valid = this.patterns.url.test(String(value));
                break;

            case 'uuid':
                valid = this.patterns.uuid.test(String(value));
                break;

            case 'date':
                valid = !isNaN(Date.parse(String(value)));
                break;

            default:
                warning = {
                    field: rule.field,
                    message: `Unknown format: ${format}`
                };
        }

        return valid ? { valid: true, warning } : {
            valid: false,
            error: {
                field: rule.field,
                rule: ValidationType.FORMAT,
                message: rule.message || `${rule.field} must be a valid ${format}`,
                value
            }
        };
    }

    /**
     * Validate custom constraints
     */
    private validateCustom(
        value: any,
        rule: IValidationRule,
        fullData: any
    ): { valid: boolean; error?: IValidationError } {
        if (!rule.options?.custom) {
            return { valid: true };
        }

        try {
            const valid = rule.options.custom(value, fullData);
            return valid ? { valid: true } : {
                valid: false,
                error: {
                    field: rule.field,
                    rule: ValidationType.CUSTOM,
                    message: rule.message || `${rule.field} failed custom validation`,
                    value
                }
            };
        } catch (error) {
            return {
                valid: false,
                error: {
                    field: rule.field,
                    rule: ValidationType.CUSTOM,
                    message: `Custom validation error: ${error}`,
                    value
                }
            };
        }
    }

    /**
     * Validate field dependencies
     */
    private validateDependencies(data: any, schema: IValidationSchema): IValidationError[] {
        const errors: IValidationError[] = [];

        for (const rule of schema.rules) {
            if (rule.options?.dependencies) {
                const fieldValue = this.getFieldValue(data, rule.field);

                // Check if field has value
                if (fieldValue !== undefined && fieldValue !== null && fieldValue !== '') {
                    // Check if all dependencies are present
                    for (const dep of rule.options.dependencies) {
                        const depValue = this.getFieldValue(data, dep);
                        if (depValue === undefined || depValue === null || depValue === '') {
                            errors.push({
                                field: dep,
                                rule: ValidationType.DEPENDENCY,
                                message: `${dep} is required when ${rule.field} is provided`
                            });
                        }
                    }
                }
            }
        }

        return errors;
    }

    /**
     * Get field value from data (supports nested fields)
     */
    private getFieldValue(data: any, field: string): any {
        if (!data || typeof data !== 'object') {
            return undefined;
        }

        const parts = field.split('.');
        let value = data;

        for (const part of parts) {
            value = value[part];
            if (value === undefined) {
                break;
            }
        }

        return value;
    }

    /**
     * Detect data integrity violations
     */
    private detectIntegrityViolations(errors: IValidationError[]): IDataIntegrityViolation[] {
        const violations: IDataIntegrityViolation[] = [];

        // Check for critical field violations
        const criticalFields = ['password', 'email', 'ssn', 'creditCard', 'apiKey'];

        for (const error of errors) {
            const isCritical = criticalFields.some(cf =>
                error.field.toLowerCase().includes(cf.toLowerCase())
            );

            if (isCritical) {
                violations.push({
                    type: 'validation',
                    severity: 'high',
                    field: error.field,
                    description: `Critical field validation failed: ${error.message}`,
                    recommendation: 'Review and correct the data before proceeding'
                });
            }
        }

        // Check for multiple failures (possible attack)
        if (errors.length > 10) {
            violations.push({
                type: 'validation',
                severity: 'medium',
                description: `Multiple validation failures detected (${errors.length} errors)`,
                evidence: errors.slice(0, 5),
                recommendation: 'Investigate potential malicious input'
            });
        }

        return violations;
    }

    protected async onShutdown(): Promise<void> {
        this.log('info', 'Validation Agent shutting down', {
            stats: this.stats
        });
    }

    protected async onHealthCheck(): Promise<any> {
        return {
            schemasRegistered: this.schemas.size,
            stats: this.stats,
            successRate: this.stats.totalValidations > 0
                ? (this.stats.passedValidations / this.stats.totalValidations) * 100
                : 100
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