/**
 * Retry Manager for handling transient failures with configurable retry strategies
 */

import { RetryPolicy, BackoffStrategy, TimeoutError } from '../types';

/**
 * Retry Manager class for executing operations with retry logic
 */
export class RetryManager {
    /**
     * Execute an operation with retry logic
     * @param operation - The operation to execute
     * @param policy - Retry policy configuration
     * @returns The result of the operation
     */
    async executeWithRetry<T>(
        operation: () => Promise<T>,
        policy: RetryPolicy
    ): Promise<T> {
        let lastError: Error;
        let attempt = 0;

        while (attempt < policy.maxAttempts) {
            attempt++;

            try {
                // Execute with timeout if specified
                if (policy.timeout) {
                    return await this.executeWithTimeout(operation, policy.timeout);
                } else {
                    return await operation();
                }
            } catch (error) {
                lastError = error as Error;

                // Check if error is retryable
                if (!this.isRetryable(error, policy.retryableErrors)) {
                    throw error;
                }

                // Check if we have more attempts
                if (attempt >= policy.maxAttempts) {
                    break;
                }

                // Calculate delay before next attempt
                const delay = this.calculateDelay(
                    attempt,
                    policy.backoffStrategy,
                    policy.initialDelay,
                    policy.maxDelay
                );

                // Wait before retrying
                await this.sleep(delay);
            }
        }

        // All attempts exhausted
        throw new Error(
            `Operation failed after ${policy.maxAttempts} attempts: ${lastError!.message}`
        );
    }

    /**
     * Execute an operation with timeout
     * @param operation - The operation to execute
     * @param timeout - Timeout in milliseconds
     * @returns The result of the operation
     */
    private async executeWithTimeout<T>(
        operation: () => Promise<T>,
        timeout: number
    ): Promise<T> {
        return Promise.race([
            operation(),
            new Promise<T>((_, reject) =>
                setTimeout(
                    () => reject(new TimeoutError(`Operation timed out after ${timeout}ms`, timeout)),
                    timeout
                )
            )
        ]);
    }

    /**
     * Check if an error is retryable
     * @param error - The error to check
     * @param retryableErrors - List of retryable error codes
     * @returns Whether the error is retryable
     */
    private isRetryable(error: any, retryableErrors: string[]): boolean {
        if (!error) return false;

        // Check error code
        if (error.code && retryableErrors.includes(error.code)) {
            return true;
        }

        // Check error name
        if (error.name && retryableErrors.includes(error.name)) {
            return true;
        }

        // Check if error is explicitly marked as retryable
        if (error.retryable === true) {
            return true;
        }

        // Check for common retryable errors
        const commonRetryableErrors = [
            'ECONNRESET',
            'ETIMEDOUT',
            'ENOTFOUND',
            'ECONNREFUSED',
            'TIMEOUT_ERROR',
            'NETWORK_ERROR'
        ];

        return commonRetryableErrors.some(
            code => error.code === code || error.message?.includes(code)
        );
    }

    /**
     * Calculate delay based on backoff strategy
     * @param attempt - Current attempt number
     * @param strategy - Backoff strategy
     * @param initialDelay - Initial delay in milliseconds
     * @param maxDelay - Maximum delay in milliseconds
     * @returns Delay in milliseconds
     */
    private calculateDelay(
        attempt: number,
        strategy: BackoffStrategy,
        initialDelay: number = 1000,
        maxDelay?: number
    ): number {
        let delay: number;

        switch (strategy) {
            case BackoffStrategy.FIXED:
                delay = initialDelay;
                break;

            case BackoffStrategy.LINEAR:
                delay = attempt * initialDelay;
                break;

            case BackoffStrategy.EXPONENTIAL:
                delay = Math.pow(2, attempt - 1) * initialDelay;
                break;

            case BackoffStrategy.FIBONACCI:
                delay = this.fibonacci(attempt) * initialDelay;
                break;

            default:
                delay = initialDelay;
        }

        // Add jitter to prevent thundering herd
        delay = delay * (0.5 + Math.random() * 0.5);

        // Apply max delay cap if specified
        if (maxDelay && delay > maxDelay) {
            delay = maxDelay;
        }

        return Math.floor(delay);
    }

    /**
     * Calculate fibonacci number
     * @param n - The position in fibonacci sequence
     * @returns The fibonacci number
     */
    private fibonacci(n: number): number {
        if (n <= 1) return n;
        let a = 0, b = 1;
        for (let i = 2; i <= n; i++) {
            const temp = a + b;
            a = b;
            b = temp;
        }
        return b;
    }

    /**
     * Sleep for specified duration
     * @param ms - Duration in milliseconds
     */
    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}