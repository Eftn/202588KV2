// Performance optimization utilities for real-time data processing
// Debounce function
export function debounce(func, wait, options) {
    let timeout = null;
    let lastArgs = null;
    let lastThis;
    let result;
    let lastCallTime = null;
    let lastInvokeTime = 0;
    let maxTimeout = null;
    const leading = options?.leading ?? false;
    const trailing = options?.trailing ?? true;
    const maxWait = options?.maxWait;
    function invokeFunc(time) {
        const args = lastArgs;
        const thisArg = lastThis;
        lastArgs = lastThis = null;
        lastInvokeTime = time;
        result = func.apply(thisArg, args);
        return result;
    }
    function leadingEdge(time) {
        lastInvokeTime = time;
        timeout = setTimeout(timerExpired, wait);
        if (maxWait !== undefined) {
            maxTimeout = setTimeout(maxTimerExpired, maxWait);
        }
        return leading ? invokeFunc(time) : result;
    }
    function remainingWait(time) {
        const timeSinceLastCall = time - (lastCallTime ?? 0);
        const timeSinceLastInvoke = time - lastInvokeTime;
        const timeWaiting = wait - timeSinceLastCall;
        return maxWait !== undefined
            ? Math.min(timeWaiting, maxWait - timeSinceLastInvoke)
            : timeWaiting;
    }
    function shouldInvoke(time) {
        const timeSinceLastCall = time - (lastCallTime ?? 0);
        const timeSinceLastInvoke = time - lastInvokeTime;
        return (lastCallTime === null ||
            timeSinceLastCall >= wait ||
            timeSinceLastCall < 0 ||
            (maxWait !== undefined && timeSinceLastInvoke >= maxWait));
    }
    function timerExpired() {
        const time = Date.now();
        if (shouldInvoke(time)) {
            return trailingEdge(time);
        }
        timeout = setTimeout(timerExpired, remainingWait(time));
    }
    function maxTimerExpired() {
        if (timeout) {
            clearTimeout(timeout);
        }
        const time = Date.now();
        if (trailing && lastArgs) {
            invokeFunc(time);
        }
        timeout = lastArgs = lastThis = maxTimeout = null;
    }
    function trailingEdge(time) {
        timeout = null;
        if (maxTimeout) {
            clearTimeout(maxTimeout);
            maxTimeout = null;
        }
        if (trailing && lastArgs) {
            return invokeFunc(time);
        }
        lastArgs = lastThis = null;
        return result;
    }
    function cancel() {
        if (timeout !== null) {
            clearTimeout(timeout);
        }
        if (maxTimeout !== null) {
            clearTimeout(maxTimeout);
        }
        lastInvokeTime = 0;
        lastArgs = lastCallTime = lastThis = timeout = maxTimeout = null;
    }
    function flush() {
        return timeout === null ? result : trailingEdge(Date.now());
    }
    function debounced(...args) {
        const time = Date.now();
        const isInvoking = shouldInvoke(time);
        lastArgs = args;
        lastThis = this;
        lastCallTime = time;
        if (isInvoking) {
            if (timeout === null) {
                return leadingEdge(lastCallTime);
            }
            if (maxWait !== undefined) {
                timeout = setTimeout(timerExpired, wait);
                return invokeFunc(lastCallTime);
            }
        }
        if (timeout === null) {
            timeout = setTimeout(timerExpired, wait);
        }
        return result;
    }
    debounced.cancel = cancel;
    debounced.flush = flush;
    return debounced;
}
// Throttle function
export function throttle(func, wait, options) {
    const leading = options?.leading ?? true;
    const trailing = options?.trailing ?? true;
    return debounce(func, wait, {
        leading,
        trailing,
        maxWait: wait
    });
}
// Memoization function
export function memoize(func, options) {
    const maxSize = options?.maxSize ?? 100;
    const ttl = options?.ttl;
    const resolver = options?.resolver ?? ((...args) => JSON.stringify(args));
    const weak = options?.weak ?? false;
    const cache = new Map();
    const keyList = [];
    function memoized(...args) {
        const key = resolver(...args);
        const now = Date.now();
        // Check cache
        if (cache.has(key)) {
            const cached = cache.get(key);
            // Check TTL
            if (!ttl || now - cached.timestamp < ttl) {
                // Move to end (LRU)
                const index = keyList.indexOf(key);
                if (index > -1) {
                    keyList.splice(index, 1);
                    keyList.push(key);
                }
                return cached.value;
            }
        }
        // Call function
        const result = func.apply(this, args);
        // Store in cache
        cache.set(key, { value: result, timestamp: now });
        keyList.push(key);
        // Evict oldest if over size limit
        if (keyList.length > maxSize) {
            const oldestKey = keyList.shift();
            cache.delete(oldestKey);
        }
        return result;
    }
    memoized.clear = () => {
        cache.clear();
        keyList.length = 0;
    };
    memoized.delete = (key) => {
        const index = keyList.indexOf(key);
        if (index > -1) {
            keyList.splice(index, 1);
        }
        return cache.delete(key);
    };
    return memoized;
}
// Request animation frame throttle
export function rafThrottle(func) {
    let rafId = null;
    let lastArgs = null;
    let lastThis;
    function throttled(...args) {
        lastArgs = args;
        lastThis = this;
        if (rafId === null) {
            rafId = requestAnimationFrame(() => {
                func.apply(lastThis, lastArgs);
                rafId = null;
            });
        }
    }
    throttled.cancel = () => {
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        lastArgs = null;
    };
    return throttled;
}
// Batch processor
export class BatchProcessor {
    constructor(processor, options = {}) {
        Object.defineProperty(this, "processor", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: processor
        });
        Object.defineProperty(this, "options", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: options
        });
        Object.defineProperty(this, "queue", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "timer", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "processing", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
    }
    add(item) {
        if (this.options.processImmediately?.(item)) {
            this.processItems([item]);
            return;
        }
        this.queue.push(item);
        if (this.queue.length >= (this.options.maxBatchSize ?? 100)) {
            this.flush();
        }
        else {
            this.scheduleFlush();
        }
    }
    addMany(items) {
        items.forEach(item => this.add(item));
    }
    async flush() {
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
        if (this.queue.length === 0 || this.processing) {
            return;
        }
        const items = [...this.queue];
        this.queue = [];
        await this.processItems(items);
    }
    async processItems(items) {
        if (items.length === 0)
            return;
        this.processing = true;
        try {
            await this.processor(items);
        }
        catch (error) {
            console.error('Batch processing error:', error);
            // Re-queue items on error
            this.queue.unshift(...items);
        }
        finally {
            this.processing = false;
        }
    }
    scheduleFlush() {
        if (this.timer)
            return;
        const maxWaitTime = this.options.maxWaitTime ?? 1000;
        this.timer = setTimeout(() => {
            this.timer = null;
            this.flush();
        }, maxWaitTime);
    }
    clear() {
        this.queue = [];
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
    }
    get size() {
        return this.queue.length;
    }
}
export function calculateVirtualList(options) {
    const { itemHeight, containerHeight, itemCount, overscan = 3, scrollTop = 0 } = options;
    const getItemHeight = typeof itemHeight === 'function' ? itemHeight : () => itemHeight;
    // Calculate visible range
    let accumulatedHeight = 0;
    let startIndex = 0;
    let endIndex = 0;
    let offsetY = 0;
    // Find start index
    for (let i = 0; i < itemCount; i++) {
        const height = getItemHeight(i);
        if (accumulatedHeight + height > scrollTop) {
            startIndex = Math.max(0, i - overscan);
            offsetY = accumulatedHeight;
            break;
        }
        accumulatedHeight += height;
    }
    // Find end index
    accumulatedHeight = offsetY;
    for (let i = startIndex; i < itemCount; i++) {
        if (accumulatedHeight > scrollTop + containerHeight) {
            endIndex = Math.min(itemCount - 1, i + overscan);
            break;
        }
        accumulatedHeight += getItemHeight(i);
    }
    if (endIndex === 0) {
        endIndex = itemCount - 1;
    }
    // Calculate total height
    let totalHeight = 0;
    if (typeof itemHeight === 'number') {
        totalHeight = itemHeight * itemCount;
    }
    else {
        for (let i = 0; i < itemCount; i++) {
            totalHeight += getItemHeight(i);
        }
    }
    return {
        visibleRange: {
            startIndex,
            endIndex
        },
        offsetY,
        totalHeight
    };
}
// React hooks
import * as React from 'react';
export function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = React.useState(value);
    React.useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);
        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);
    return debouncedValue;
}
export function useThrottle(value, delay) {
    const [throttledValue, setThrottledValue] = React.useState(value);
    const lastRan = React.useRef(Date.now());
    React.useEffect(() => {
        const handler = setTimeout(() => {
            if (Date.now() - lastRan.current >= delay) {
                setThrottledValue(value);
                lastRan.current = Date.now();
            }
        }, delay - (Date.now() - lastRan.current));
        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);
    return throttledValue;
}
export function useMemoizedCallback(callback, deps, options) {
    const memoizedFn = React.useMemo(() => memoize(callback, options), 
    // eslint-disable-next-line react-hooks/exhaustive-deps
    deps);
    React.useEffect(() => {
        return () => {
            memoizedFn.clear();
        };
    }, [memoizedFn]);
    return memoizedFn;
}
