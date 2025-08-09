/**
 * Circuit Breaker implementation for fault tolerance
 * Prevents cascading failures by temporarily blocking requests to failing services
 */

import { CircuitState, CircuitBreakerConfig, CircuitBreakerError } from '../types';

/**
 * Circuit Breaker class for managing fault tolerance
 */
export class CircuitBreaker {
    private state: CircuitState = CircuitState.CLOSED;
    private failureCount: number = 0;
    private successCount: number = 0;
    private lastFailureTime?: Date;
    private halfOpenRequests: number = 0;

    constructor(private config: CircuitBreakerConfig) { }

    /**
     * Execute an operation with circuit breaker protection
     * @param operation - The operation to execute
     * @returns The result of the operation
     */
    async execute<T>(operation: () => Promise<T>): Promise<T> {
        // Check if circuit is open
        if (this.state === CircuitState.OPEN) {
            if (this.shouldAttemptReset()) {
                this.state = CircuitState.HALF_OPEN;
                this.halfOpenRequests = 0;
            } else {
                throw new CircuitBreakerError(
                    'Circuit breaker is OPEN - request blocked',
                    this.state
                );
            }
        }

        // Check half-open request limit
        if (this.state === CircuitState.HALF_OPEN) {
            if (this.halfOpenRequests >= this.config.halfOpenRequests) {
                throw new CircuitBreakerError(
                    'Circuit breaker is HALF_OPEN - max requests reached',
                    this.state
                );
            }
            this.halfOpenRequests++;
        }

        try {
            const result = await operation();
            this.onSuccess();
            return result;
        } catch (error) {
            this.onFailure();
            throw error;
        }
    }

    /**
     * Get the current state of the circuit breaker
     * @returns Current circuit state
     */
    getState(): CircuitState {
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
    reset(): void {
        this.state = CircuitState.CLOSED;
        this.failureCount = 0;
        this.successCount = 0;
        this.lastFailureTime = undefined;
        this.halfOpenRequests = 0;
    }

    /**
     * Handle successful operation
     */
    private onSuccess(): void {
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
    private onFailure(): void {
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
    private shouldAttemptReset(): boolean {
        return (
            this.lastFailureTime !== undefined &&
            new Date().getTime() - this.lastFailureTime.getTime() > this.config.timeout
        );
    }
}