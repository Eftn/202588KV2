// Performance optimization utilities for real-time data processing

// Debounce function
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  options?: {
    leading?: boolean;
    trailing?: boolean;
    maxWait?: number;
  }
): T & { cancel: () => void; flush: () => void } {
  let timeout: NodeJS.Timeout | null = null;
  let lastArgs: any[] | null = null;
  let lastThis: any;
  let result: any;
  let lastCallTime: number | null = null;
  let lastInvokeTime = 0;
  let maxTimeout: NodeJS.Timeout | null = null;

  const leading = options?.leading ?? false;
  const trailing = options?.trailing ?? true;
  const maxWait = options?.maxWait;

  function invokeFunc(time: number) {
    const args = lastArgs;
    const thisArg = lastThis;

    lastArgs = lastThis = null;
    lastInvokeTime = time;
    result = func.apply(thisArg, args!);
    return result;
  }

  function leadingEdge(time: number) {
    lastInvokeTime = time;
    timeout = setTimeout(timerExpired, wait);
    
    if (maxWait !== undefined) {
      maxTimeout = setTimeout(maxTimerExpired, maxWait);
    }
    
    return leading ? invokeFunc(time) : result;
  }

  function remainingWait(time: number) {
    const timeSinceLastCall = time - (lastCallTime ?? 0);
    const timeSinceLastInvoke = time - lastInvokeTime;
    const timeWaiting = wait - timeSinceLastCall;

    return maxWait !== undefined
      ? Math.min(timeWaiting, maxWait - timeSinceLastInvoke)
      : timeWaiting;
  }

  function shouldInvoke(time: number) {
    const timeSinceLastCall = time - (lastCallTime ?? 0);
    const timeSinceLastInvoke = time - lastInvokeTime;

    return (
      lastCallTime === null ||
      timeSinceLastCall >= wait ||
      timeSinceLastCall < 0 ||
      (maxWait !== undefined && timeSinceLastInvoke >= maxWait)
    );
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

  function trailingEdge(time: number) {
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

  function debounced(this: any, ...args: any[]) {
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

  return debounced as T & { cancel: () => void; flush: () => void };
}

// Throttle function
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  options?: {
    leading?: boolean;
    trailing?: boolean;
  }
): T & { cancel: () => void; flush: () => void } {
  const leading = options?.leading ?? true;
  const trailing = options?.trailing ?? true;

  return debounce(func, wait, {
    leading,
    trailing,
    maxWait: wait
  });
}

// Memoization function
export function memoize<T extends (...args: any[]) => any>(
  func: T,
  options?: {
    maxSize?: number;
    ttl?: number;
    resolver?: (...args: any[]) => string;
    weak?: boolean;
  }
): T & { clear: () => void; delete: (key: string) => boolean } {
  const maxSize = options?.maxSize ?? 100;
  const ttl = options?.ttl;
  const resolver = options?.resolver ?? ((...args) => JSON.stringify(args));
  const weak = options?.weak ?? false;

  const cache = new Map<string, { value: any; timestamp: number }>();
  const keyList: string[] = [];

  function memoized(this: any, ...args: any[]) {
    const key = resolver(...args);
    const now = Date.now();

    // Check cache
    if (cache.has(key)) {
      const cached = cache.get(key)!;
      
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
      const oldestKey = keyList.shift()!;
      cache.delete(oldestKey);
    }

    return result;
  }

  memoized.clear = () => {
    cache.clear();
    keyList.length = 0;
  };

  memoized.delete = (key: string) => {
    const index = keyList.indexOf(key);
    if (index > -1) {
      keyList.splice(index, 1);
    }
    return cache.delete(key);
  };

  return memoized as T & { clear: () => void; delete: (key: string) => boolean };
}

// Request animation frame throttle
export function rafThrottle<T extends (...args: any[]) => any>(
  func: T
): T & { cancel: () => void } {
  let rafId: number | null = null;
  let lastArgs: any[] | null = null;
  let lastThis: any;

  function throttled(this: any, ...args: any[]) {
    lastArgs = args;
    lastThis = this;

    if (rafId === null) {
      rafId = requestAnimationFrame(() => {
        func.apply(lastThis, lastArgs!);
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

  return throttled as T & { cancel: () => void };
}

// Batch processor
export class BatchProcessor<T> {
  private queue: T[] = [];
  private timer: NodeJS.Timeout | null = null;
  private processing = false;

  constructor(
    private processor: (items: T[]) => Promise<void> | void,
    private options: {
      maxBatchSize?: number;
      maxWaitTime?: number;
      processImmediately?: (item: T) => boolean;
    } = {}
  ) {}

  add(item: T): void {
    if (this.options.processImmediately?.(item)) {
      this.processItems([item]);
      return;
    }

    this.queue.push(item);

    if (this.queue.length >= (this.options.maxBatchSize ?? 100)) {
      this.flush();
    } else {
      this.scheduleFlush();
    }
  }

  addMany(items: T[]): void {
    items.forEach(item => this.add(item));
  }

  async flush(): Promise<void> {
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

  private async processItems(items: T[]): Promise<void> {
    if (items.length === 0) return;

    this.processing = true;
    try {
      await this.processor(items);
    } catch (error) {
      console.error('Batch processing error:', error);
      // Re-queue items on error
      this.queue.unshift(...items);
    } finally {
      this.processing = false;
    }
  }

  private scheduleFlush(): void {
    if (this.timer) return;

    const maxWaitTime = this.options.maxWaitTime ?? 1000;
    this.timer = setTimeout(() => {
      this.timer = null;
      this.flush();
    }, maxWaitTime);
  }

  clear(): void {
    this.queue = [];
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  get size(): number {
    return this.queue.length;
  }
}

// Virtual list helper
export interface VirtualListOptions {
  itemHeight: number | ((index: number) => number);
  containerHeight: number;
  itemCount: number;
  overscan?: number;
  scrollTop?: number;
}

export interface VirtualListResult {
  visibleRange: {
    startIndex: number;
    endIndex: number;
  };
  offsetY: number;
  totalHeight: number;
}

export function calculateVirtualList(options: VirtualListOptions): VirtualListResult {
  const {
    itemHeight,
    containerHeight,
    itemCount,
    overscan = 3,
    scrollTop = 0
  } = options;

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
  } else {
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

export function useDebounce<T>(value: T, delay: number): T {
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

export function useThrottle<T>(value: T, delay: number): T {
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

export function useMemoizedCallback<T extends (...args: any[]) => any>(
  callback: T,
  deps: React.DependencyList,
  options?: Parameters<typeof memoize>[1]
): T {
  const memoizedFn = React.useMemo(
    () => memoize(callback, options),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    deps
  );

  React.useEffect(() => {
    return () => {
      memoizedFn.clear();
    };
  }, [memoizedFn]);

  return memoizedFn;
}