// Claim Review Queue Debugger Utility
// IMPORTANT: This debugger must be manually initialized after React Router is ready
// to avoid "Cannot read properties of undefined" errors
export class ClaimReviewDebugger {
    constructor() {
        Object.defineProperty(this, "logs", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        console.log('[ClaimReviewDebugger] Initialized');
    }
    static getInstance() {
        if (!ClaimReviewDebugger.instance) {
            ClaimReviewDebugger.instance = new ClaimReviewDebugger();
        }
        return ClaimReviewDebugger.instance;
    }
    log(message, data) {
        const timestamp = new Date().toISOString();
        const logEntry = `[${timestamp}] ${message}`;
        this.logs.push(logEntry);
        if (data) {
            console.log(`[ClaimReviewDebugger] ${message}`, data);
        }
        else {
            console.log(`[ClaimReviewDebugger] ${message}`);
        }
    }
    checkRouteAccess() {
        this.log('Checking route access...');
        // Check current location
        const currentPath = window.location.pathname;
        this.log(`Current path: ${currentPath}`);
        // Check authentication
        const authData = localStorage.getItem('authToken');
        const userData = localStorage.getItem('userData');
        this.log(`Auth token present: ${!!authData}`);
        this.log(`User data present: ${!!userData}`);
        if (userData) {
            try {
                const user = JSON.parse(userData);
                this.log(`User role: ${user.role}`);
                this.log(`User permissions:`, user.permissions);
            }
            catch (e) {
                this.log('Failed to parse user data');
            }
        }
        // Check for route protection
        const protectedRoutes = ['/claim-review-queue', '/claim-review-test'];
        if (protectedRoutes.includes(currentPath)) {
            this.log(`Accessing protected route: ${currentPath}`);
        }
    }
    checkSidebarState() {
        this.log('Checking sidebar state...');
        // Look for sidebar elements
        const sidebar = document.querySelector('[class*="sidebar"]');
        const sidebarExpanded = sidebar?.classList.toString().includes('expanded');
        this.log(`Sidebar found: ${!!sidebar}`);
        this.log(`Sidebar expanded: ${sidebarExpanded}`);
        // Check for Operations menu
        const operationsMenu = Array.from(document.querySelectorAll('*')).find(el => el.textContent?.includes('Operations'));
        this.log(`Operations menu found: ${!!operationsMenu}`);
        // Check for Claim Review Queue link
        const claimReviewLink = Array.from(document.querySelectorAll('a')).find(el => el.href?.includes('claim-review-queue'));
        this.log(`Claim Review Queue link found: ${!!claimReviewLink}`);
        if (claimReviewLink) {
            this.log(`Claim Review Queue link href: ${claimReviewLink.href}`);
        }
    }
    getLogs() {
        return this.logs;
    }
    clearLogs() {
        this.logs = [];
    }
    // Helper to inject debugging into React Router
    injectRouterDebugging() {
        this.log('Injecting router debugging...');
        // Override history.pushState to log navigation attempts
        const originalPushState = window.history.pushState;
        window.history.pushState = function (...args) {
            console.log('[ClaimReviewDebugger] Navigation attempt:', args);
            return originalPushState.apply(window.history, args);
        };
        // Listen for popstate events
        window.addEventListener('popstate', (event) => {
            console.log('[ClaimReviewDebugger] Popstate event:', window.location.pathname);
        });
    }
}
// Export singleton instance
export const claimDebugger = ClaimReviewDebugger.getInstance();

// Add a manual initialization method
claimDebugger.initialize = function() {
    console.log('[ClaimReviewDebugger] Manual initialization started');
    
    try {
        this.injectRouterDebugging();
        console.log('[ClaimReviewDebugger] Router debugging injected successfully');
    } catch (e) {
        console.warn('[ClaimReviewDebugger] Failed to inject router debugging:', e);
    }
    
    // Check initial state
    try {
        this.checkRouteAccess();
        this.checkSidebarState();
    } catch (e) {
        console.warn('[ClaimReviewDebugger] Failed to check initial state:', e);
    }
};

// Make debugger available globally for console access, but don't auto-initialize
if (typeof window !== 'undefined') {
    window.claimDebugger = claimDebugger;
    console.log('[ClaimReviewDebugger] Available globally as window.claimDebugger');
    console.log('[ClaimReviewDebugger] Call claimDebugger.initialize() to start debugging');
}
