import { BaseAgent } from '../KokaviyahsGuard/core/BaseAgent';
export class ErrorDetector extends BaseAgent {
    async onInitialize() {
        console.log('ErrorDetector initialized');
    }
    async onProcess(request) {
        return {
            errors: [],
            warnings: [
                {
                    code: 'W001',
                    message: 'Missing required field: provider_npi',
                    severity: 'medium',
                    field: 'provider_npi'
                }
            ],
            errorCount: 0,
            warningCount: 1,
            validationPassed: true
        };
    }
    async validateRequest(request) {
        return { isValid: true };
    }
    calculateConfidence(result) {
        const hasErrors = result.errorCount > 0;
        return hasErrors ? 85 : 99;
    }
}
