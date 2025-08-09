/**
 * Helper implementations for BaseAgent abstract methods
 * These can be used as defaults or overridden in specific agents
 */

export class AgentImplementationHelper {
    /**
     * Default implementation for onInitialize
     */
    static async defaultOnInitialize(): Promise<void> {
        // Default: no additional initialization needed
        return Promise.resolve();
    }

    /**
     * Default implementation for onProcess
     */
    static async defaultOnProcess(request: any): Promise<any> {
        // Default: return the request as-is
        return request;
    }

    /**
     * Default implementation for validateRequest
     */
    static async defaultValidateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        // Default: all requests are valid
        return { isValid: true };
    }

    /**
     * Default implementation for calculateConfidence
     */
    static defaultCalculateConfidence(result: any): number {
        // Default: 100% confidence
        return 100;
    }
}

/**
 * Mixin to add default implementations to agent classes
 */
export function withDefaultImplementations<T extends new (...args: any[]) => any>(Base: T) {
    return class extends Base {
        protected async onInitialize(): Promise<void> {
            return AgentImplementationHelper.defaultOnInitialize();
        }

        protected async onProcess(request: any): Promise<any> {
            return AgentImplementationHelper.defaultOnProcess(request);
        }

        protected async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
            return AgentImplementationHelper.defaultValidateRequest(request);
        }

        protected calculateConfidence(result: any): number {
            return AgentImplementationHelper.defaultCalculateConfidence(result);
        }
    };
}