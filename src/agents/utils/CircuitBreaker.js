/**
 * Circuit Breaker implementation for fault tolerance
 * Prevents cascading failures by temporarily blocking requests to failing services
 */
import { CircuitState, CircuitBreakerError } from '../types';
/**
 * Circuit Breaker class for managing fault tolerance
 */
export class CircuitBreaker {
    constructor(config) {
        Object.defineProperty(this, "config", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: config
        });
        Object.defineProperty(this, "state", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: CircuitState.CLOSED
        });
        Object.defineProperty(this, "failureCount", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "successCount", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "lastFailureTime", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "halfOpenRequests", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
    }
    /**
     * Execute an operation with circuit breaker protection
     * @param operation - The operation to execute
     * @returns The result of the operation
     */
    async execute(operation) {
        // Check if circuit is open
        if (this.state === CircuitState.OPEN) {
            if (this.shouldAttemptReset()) {
                this.state = CircuitState.HALF_OPEN;
                this.halfOpenRequests = 0;
            }
            else {
                throw new CircuitBreakerError('Circuit breaker is OPEN - request blocked', this.state);
            }
        }
        // Check half-open request limit
        if (this.state === CircuitState.HALF_OPEN) {
            if (this.halfOpenRequests >= this.config.halfOpenRequests) {
                throw new CircuitBreakerError('Circuit breaker is HALF_OPEN - max requests reached', this.state);
            }
            this.halfOpenRequests++;
        }
        try {
            const result = await operation();
            this.onSuccess();
            return result;
        }
        catch (error) {
            this.onFailure();
            throw error;
        }
    }
    /**
     * Get the current state of the circuit breaker
     * @returns Current circuit state
     */
    getState() {
        return this.state;
    }
    /**
     * Get circuit breaker statistics
     * @returns Circuit breaker stats
     */
    getStats() {
        return {
            state: this.state,
            failureCount: this.failureCount,
            successCount: this.successCount,
            lastFailureTime: this.lastFailureTime,
            config: this.config
        };
    }
    /**
     * Reset the circuit breaker
     */
    reset() {
        this.state = CircuitState.CLOSED;
        this.failureCount = 0;
        this.successCount = 0;
        this.lastFailureTime = undefined;
        this.halfOpenRequests = 0;
    }
    /**
     * Handle successful operation
     */
    onSuccess() {
        this.failureCount = 0;
        if (this.state === CircuitState.HALF_OPEN) {
            this.successCount++;
            if (this.successCount >= this.config.successThreshold) {
                this.state = CircuitState.CLOSED;
                this.successCount = 0;
                this.halfOpenRequests = 0;
            }
        }
    }
    /**
     * Handle failed operation
     */
    onFailure() {
        this.failureCount++;
        this.lastFailureTime = new Date();
        if (this.failureCount >= this.config.failureThreshold) {
            this.state = CircuitState.OPEN;
        }
        if (this.state === CircuitState.HALF_OPEN) {
            this.state = CircuitState.OPEN;
            this.successCount = 0;
            this.halfOpenRequests = 0;
        }
    }
    /**
     * Check if circuit should attempt reset
     * @returns Whether to attempt reset
     */
    shouldAttemptReset() {
        return (this.lastFailureTime !== undefined &&
            new Date().getTime() - this.lastFailureTime.getTime() > this.config.timeout);
    }
}
