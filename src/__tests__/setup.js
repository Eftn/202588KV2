import '@testing-library/jest-dom';
import { vi } from 'vitest';
// Mock matchMedia for tests
window.matchMedia = window.matchMedia || function (query) {
    return {
        matches: false,
        media: query,
        onchange: null,
        addListener: function () { },
        removeListener: function () { },
        addEventListener: function () { },
        removeEventListener: function () { },
        dispatchEvent: function () {
            return true;
        },
    };
};
// Mock IntersectionObserver
class IntersectionObserver {
    constructor() {
        Object.defineProperty(this, "observe", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: vi.fn()
        });
        Object.defineProperty(this, "disconnect", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: vi.fn()
        });
        Object.defineProperty(this, "unobserve", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: vi.fn()
        });
    }
}
Object.defineProperty(window, 'IntersectionObserver', {
    writable: true,
    configurable: true,
    value: IntersectionObserver,
});
// Mock ResizeObserver
class ResizeObserver {
    constructor() {
        Object.defineProperty(this, "observe", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: vi.fn()
        });
        Object.defineProperty(this, "disconnect", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: vi.fn()
        });
        Object.defineProperty(this, "unobserve", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: vi.fn()
        });
    }
}
Object.defineProperty(window, 'ResizeObserver', {
    writable: true,
    configurable: true,
    value: ResizeObserver,
});
// Mock window.scrollTo
window.scrollTo = vi.fn();
// Mock console methods to avoid cluttering test output
console.error = vi.fn();
console.warn = vi.fn();
