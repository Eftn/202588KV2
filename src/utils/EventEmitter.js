// Browser-compatible EventEmitter implementation
export class EventEmitter {
    constructor() {
        Object.defineProperty(this, "events", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        // Alias methods for compatibility
        Object.defineProperty(this, "addListener", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: this.on
        });
        Object.defineProperty(this, "removeListener", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: this.off
        });
    }
    on(event, listener) {
        if (!this.events.has(event)) {
            this.events.set(event, new Set());
        }
        this.events.get(event).add(listener);
        return this;
    }
    once(event, listener) {
        const onceWrapper = (...args) => {
            listener(...args);
            this.off(event, onceWrapper);
        };
        return this.on(event, onceWrapper);
    }
    off(event, listener) {
        const listeners = this.events.get(event);
        if (listeners) {
            listeners.delete(listener);
            if (listeners.size === 0) {
                this.events.delete(event);
            }
        }
        return this;
    }
    emit(event, ...args) {
        const listeners = this.events.get(event);
        if (!listeners || listeners.size === 0) {
            return false;
        }
        listeners.forEach(listener => {
            try {
                listener(...args);
            }
            catch (error) {
                console.error(`Error in event listener for "${event}":`, error);
            }
        });
        return true;
    }
    removeAllListeners(event) {
        if (event) {
            this.events.delete(event);
        }
        else {
            this.events.clear();
        }
        return this;
    }
    listenerCount(event) {
        const listeners = this.events.get(event);
        return listeners ? listeners.size : 0;
    }
    eventNames() {
        return Array.from(this.events.keys());
    }
    listeners(event) {
        const listeners = this.events.get(event);
        return listeners ? Array.from(listeners) : [];
    }
}
