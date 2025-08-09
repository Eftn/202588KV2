/**
 * Browser-compatible EventEmitter
 * A simple implementation that works in browsers without Node.js dependencies
 */
export class BrowserEventEmitter {
    constructor() {
        Object.defineProperty(this, "events", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "maxListeners", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 10
        });
    }
    /**
     * Add an event listener
     */
    on(event, listener) {
        if (!this.events.has(event)) {
            this.events.set(event, []);
        }
        const listeners = this.events.get(event);
        if (listeners.length >= this.maxListeners) {
            console.warn(`Warning: Possible memory leak. ${listeners.length} listeners added for event "${event}"`);
        }
        listeners.push(listener);
        return this;
    }
    /**
     * Add a one-time event listener
     */
    once(event, listener) {
        const onceWrapper = (...args) => {
            this.off(event, onceWrapper);
            listener(...args);
        };
        return this.on(event, onceWrapper);
    }
    /**
     * Remove an event listener
     */
    off(event, listener) {
        const listeners = this.events.get(event);
        if (!listeners)
            return this;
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
    removeAllListeners(event) {
        if (event) {
            this.events.delete(event);
        }
        else {
            this.events.clear();
        }
        return this;
    }
    /**
     * Emit an event
     */
    emit(event, ...args) {
        const listeners = this.events.get(event);
        if (!listeners || listeners.length === 0) {
            return false;
        }
        // Create a copy to avoid issues if listeners modify the array
        const listenersCopy = [...listeners];
        for (const listener of listenersCopy) {
            try {
                listener(...args);
            }
            catch (error) {
                console.error(`Error in event listener for "${event}":`, error);
            }
        }
        return true;
    }
    /**
     * Get the number of listeners for an event
     */
    listenerCount(event) {
        const listeners = this.events.get(event);
        return listeners ? listeners.length : 0;
    }
    /**
     * Get all event names
     */
    eventNames() {
        return Array.from(this.events.keys());
    }
    /**
     * Set the maximum number of listeners
     */
    setMaxListeners(n) {
        this.maxListeners = n;
        return this;
    }
    /**
     * Get the maximum number of listeners
     */
    getMaxListeners() {
        return this.maxListeners;
    }
    /**
     * Alias for on() - for Node.js EventEmitter compatibility
     */
    addListener(event, listener) {
        return this.on(event, listener);
    }
    /**
     * Alias for off() - for Node.js EventEmitter compatibility
     */
    removeListener(event, listener) {
        return this.off(event, listener);
    }
    /**
     * Get listeners for an event
     */
    listeners(event) {
        const listeners = this.events.get(event);
        return listeners ? [...listeners] : [];
    }
    /**
     * Get raw listeners (same as listeners for our implementation)
     */
    rawListeners(event) {
        return this.listeners(event);
    }
    /**
     * Prepend a listener to the beginning of the listeners array
     */
    prependListener(event, listener) {
        if (!this.events.has(event)) {
            this.events.set(event, []);
        }
        const listeners = this.events.get(event);
        listeners.unshift(listener);
        return this;
    }
    /**
     * Prepend a one-time listener
     */
    prependOnceListener(event, listener) {
        const onceWrapper = (...args) => {
            this.off(event, onceWrapper);
            listener(...args);
        };
        return this.prependListener(event, onceWrapper);
    }
}
// Alias for compatibility
export const EventEmitter = BrowserEventEmitter;
