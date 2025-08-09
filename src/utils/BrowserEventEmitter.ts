/**
 * Browser-compatible EventEmitter
 * A simple implementation that works in browsers without Node.js dependencies
 */

type EventListener = (...args: any[]) => void;

export class BrowserEventEmitter {
    private events: Map<string, EventListener[]> = new Map();
    private maxListeners: number = 10;

    /**
     * Add an event listener
     */
    on(event: string, listener: EventListener): this {
        if (!this.events.has(event)) {
            this.events.set(event, []);
        }
        
        const listeners = this.events.get(event)!;
        if (listeners.length >= this.maxListeners) {
            console.warn(`Warning: Possible memory leak. ${listeners.length} listeners added for event "${event}"`);
        }
        
        listeners.push(listener);
        return this;
    }

    /**
     * Add a one-time event listener
     */
    once(event: string, listener: EventListener): this {
        const onceWrapper = (...args: any[]) => {
            this.off(event, onceWrapper);
            listener(...args);
        };
        return this.on(event, onceWrapper);
    }

    /**
     * Remove an event listener
     */
    off(event: string, listener: EventListener): this {
        const listeners = this.events.get(event);
        if (!listeners) return this;
        
        const index = listeners.indexOf(listener);
        if (index !== -1) {
            listeners.splice(index, 1);
        }
        
        if (listeners.length === 0) {
            this.events.delete(event);
        }
        
        return this;
    }

    /**
     * Remove all listeners for an event, or all events
     */
    removeAllListeners(event?: string): this {
        if (event) {
            this.events.delete(event);
        } else {
            this.events.clear();
        }
        return this;
    }

    /**
     * Emit an event
     */
    emit(event: string, ...args: any[]): boolean {
        const listeners = this.events.get(event);
        if (!listeners || listeners.length === 0) {
            return false;
        }
        
        // Create a copy to avoid issues if listeners modify the array
        const listenersCopy = [...listeners];
        for (const listener of listenersCopy) {
            try {
                listener(...args);
            } catch (error) {
                console.error(`Error in event listener for "${event}":`, error);
            }
        }
        
        return true;
    }

    /**
     * Get the number of listeners for an event
     */
    listenerCount(event: string): number {
        const listeners = this.events.get(event);
        return listeners ? listeners.length : 0;
    }

    /**
     * Get all event names
     */
    eventNames(): string[] {
        return Array.from(this.events.keys());
    }

    /**
     * Set the maximum number of listeners
     */
    setMaxListeners(n: number): this {
        this.maxListeners = n;
        return this;
    }

    /**
     * Get the maximum number of listeners
     */
    getMaxListeners(): number {
        return this.maxListeners;
    }

    /**
     * Alias for on() - for Node.js EventEmitter compatibility
     */
    addListener(event: string, listener: EventListener): this {
        return this.on(event, listener);
    }

    /**
     * Alias for off() - for Node.js EventEmitter compatibility
     */
    removeListener(event: string, listener: EventListener): this {
        return this.off(event, listener);
    }

    /**
     * Get listeners for an event
     */
    listeners(event: string): EventListener[] {
        const listeners = this.events.get(event);
        return listeners ? [...listeners] : [];
    }

    /**
     * Get raw listeners (same as listeners for our implementation)
     */
    rawListeners(event: string): EventListener[] {
        return this.listeners(event);
    }

    /**
     * Prepend a listener to the beginning of the listeners array
     */
    prependListener(event: string, listener: EventListener): this {
        if (!this.events.has(event)) {
            this.events.set(event, []);
        }
        
        const listeners = this.events.get(event)!;
        listeners.unshift(listener);
        return this;
    }

    /**
     * Prepend a one-time listener
     */
    prependOnceListener(event: string, listener: EventListener): this {
        const onceWrapper = (...args: any[]) => {
            this.off(event, onceWrapper);
            listener(...args);
        };
        return this.prependListener(event, onceWrapper);
    }
}

// Alias for compatibility
export const EventEmitter = BrowserEventEmitter;