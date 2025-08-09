// Test file to diagnose BaseAgent loading issue
console.log('[test-baseagent] Starting test...');

// Test 1: Can we import BaseAgent directly?
try {
    console.log('[test-baseagent] Attempting to import BaseAgent...');
    const { BaseAgent } = require('./agents/KokaviyahsGuard/core/BaseAgent');
    console.log('[test-baseagent] ✓ BaseAgent imported successfully:', typeof BaseAgent);
} catch (error) {
    console.error('[test-baseagent] ✗ Failed to import BaseAgent:', error);
}

// Test 2: Can we import from the main KokaviyahsGuard module?
try {
    console.log('[test-baseagent] Attempting to import from KokaviyahsGuard index...');
    const kokaviyahsGuard = require('./agents/KokaviyahsGuard');
    console.log('[test-baseagent] ✓ KokaviyahsGuard imported successfully');
} catch (error) {
    console.error('[test-baseagent] ✗ Failed to import KokaviyahsGuard:', error);
}

// Test 3: Check what's in the global scope
console.log('[test-baseagent] Checking global scope...');
console.log('[test-baseagent] typeof window.BaseAgent:', typeof (window as any).BaseAgent);
console.log('[test-baseagent] typeof globalThis.BaseAgent:', typeof (globalThis as any).BaseAgent);

export {};