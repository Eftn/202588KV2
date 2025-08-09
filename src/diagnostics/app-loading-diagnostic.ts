/**
 * Diagnostic tool to identify why the app isn't loading
 * Run this to trace the exact loading issue
 */

console.log('=== APP LOADING DIAGNOSTIC ===');
console.log('Starting diagnostic at:', new Date().toISOString());

// Check if we're in a browser environment
console.log('Environment:', typeof window !== 'undefined' ? 'Browser' : 'Node.js');

// Test 1: Check for Node.js modules in browser
console.log('\n--- Test 1: Node.js Module Check ---');
try {
    // This will fail in browser
    const events = require('events');
    console.log('❌ Node.js EventEmitter is being loaded (this will fail in browser)');
} catch (error) {
    console.log('✅ Node.js modules not accessible (expected in browser)');
}

// Test 2: Check which BaseAgent classes exist
console.log('\n--- Test 2: BaseAgent Class Check ---');
const baseAgentPaths = [
    '../agents/KokaviyahsGuard/core/BaseAgent',
    '../agents/core/BaseAgent',
    './agents/KokaviyahsGuard/core/BaseAgent',
    './agents/core/BaseAgent'
];

baseAgentPaths.forEach(path => {
    try {
        const module = require(path);
        console.log(`✅ Found BaseAgent at: ${path}`);
        console.log('   Exports:', Object.keys(module));
    } catch (error: any) {
        console.log(`❌ Cannot load BaseAgent from: ${path}`);
        console.log(`   Error: ${error.message}`);
    }
});

// Test 3: Check for global BaseAgent
console.log('\n--- Test 3: Global BaseAgent Check ---');
if (typeof (window as any).BaseAgent !== 'undefined') {
    console.log('✅ BaseAgent is defined globally');
} else {
    console.log('❌ BaseAgent is NOT defined globally');
}

// Test 4: Module loading order
console.log('\n--- Test 4: Module Loading Order ---');
console.log('This diagnostic is running, which means:');
console.log('1. The basic JavaScript environment is working');
console.log('2. The error happens during module imports');
console.log('3. Most likely cause: Node.js dependencies in browser code');

// Test 5: Identify problematic imports
console.log('\n--- Test 5: Problematic Imports ---');
console.log('Known issues:');
console.log('1. src/agents/core/BaseAgent.ts imports EventEmitter from "events" (Node.js only)');
console.log('2. This BaseAgent extends EventEmitter which doesn\'t exist in browser');
console.log('3. Any code importing this BaseAgent will fail in browser');

// Recommendations
console.log('\n--- RECOMMENDATIONS ---');
console.log('1. The ClaimIQ BaseAgent (src/agents/core/BaseAgent.ts) uses Node.js EventEmitter');
console.log('2. This cannot run in the browser without a polyfill or replacement');
console.log('3. Options:');
console.log('   a) Use a browser-compatible EventEmitter (like the one we created)');
console.log('   b) Remove/disable the ClaimIQ agent framework in browser builds');
console.log('   c) Only use KokaviYAH\'s Guard agents which are browser-compatible');

console.log('\n=== END DIAGNOSTIC ===');

export {};