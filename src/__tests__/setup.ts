import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock matchMedia for tests
window.matchMedia = window.matchMedia || function(query: string): MediaQueryList {
  return {
    matches: false,
    media: query,
    onchange: null,
    addListener: function() {},
    removeListener: function() {},
    addEventListener: function() {},
    removeEventListener: function() {},
    dispatchEvent: function() {
      return true;
    },
  } as MediaQueryList;
};

// Mock IntersectionObserver
class IntersectionObserver {
  observe = vi.fn();
  disconnect = vi.fn();
  unobserve = vi.fn();
}

Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: IntersectionObserver,
});

// Mock ResizeObserver
class ResizeObserver {
  observe = vi.fn();
  disconnect = vi.fn();
  unobserve = vi.fn();
}

Object.defineProperty(window, 'ResizeObserver', {
  writable: true,
  configurable: true,
  value: ResizeObserver,
});

// Mock window.scrollTo
window.scrollTo = vi.fn() as any;

// Mock console methods to avoid cluttering test output
console.error = vi.fn() as any;
console.warn = vi.fn() as any;