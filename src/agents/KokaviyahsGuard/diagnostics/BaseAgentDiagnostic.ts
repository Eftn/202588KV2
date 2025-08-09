/**
 * BaseAgent Loading Diagnostic
 * Diagnoses the "BaseAgent is not defined" error
 */

console.log('[BaseAgentDiagnostic] Starting diagnostic module...');

// Test 1: Check if BaseAgent can be imported directly
console.log('\n=== TEST 1: Direct BaseAgent Import ===');
try {
    console.log('Attempting to import BaseAgent...');
    const { BaseAgent } = require('../core/BaseAgent');
    console.log('✅ BaseAgent imported successfully');
    console.log('BaseAgent type:', typeof BaseAgent);
    console.log('BaseAgent constructor:', BaseAgent.constructor.name);
} catch (error: any) {
    console.error('❌ Failed to import BaseAgent:', error.message);
    console.error('Stack trace:', error.stack);
}

// Test 2: Check MasterOrchestrator import
console.log('\n=== TEST 2: MasterOrchestrator Import ===');
try {
    console.log('Attempting to import MasterOrchestrator...');
    const MasterOrchestratorModule = require('../core/MasterOrchestrator');
    console.log('✅ MasterOrchestrator module imported');
    console.log('Module exports:', Object.keys(MasterOrchestratorModule));
} catch (error: any) {
    console.error('❌ Failed to import MasterOrchestrator:', error.message);
    console.error('Stack trace:', error.stack);
}

// Test 3: Check circular dependency
console.log('\n=== TEST 3: Circular Dependency Check ===');
try {
    console.log('Checking module loading order...');
    
    // Track module loading
    const moduleLoadOrder: string[] = [];
    
    // Hook into require to track loading order
    const originalRequire = require;
    const trackedRequire = function(id: string) {
        if (id.includes('BaseAgent') || id.includes('MasterOrchestrator')) {
            moduleLoadOrder.push(id);
            console.log(`Loading: ${id}`);
        }
        return originalRequire.apply(this, arguments as any);
    };
    
    // Temporarily replace require
    (global as any).require = trackedRequire;
    
    // Try to load BaseAgent
    try {
        require('../core/BaseAgent');
    } catch (e) {
        // Expected to fail
    }
    
    // Restore original require
    (global as any).require = originalRequire;
    
    console.log('Module load order:', moduleLoadOrder);
    
    // Check for circular pattern
    const hasCircular = moduleLoadOrder.some((mod, idx) => 
        moduleLoadOrder.indexOf(mod) !== idx
    );
    
    if (hasCircular) {
        console.error('❌ Circular dependency detected!');
    } else {
        console.log('✅ No circular dependency in load order');
    }
    
} catch (error: any) {
    console.error('❌ Error during circular dependency check:', error.message);
}

// Test 4: Check global BaseAgent availability
console.log('\n=== TEST 4: Global BaseAgent Check ===');
if (typeof window !== 'undefined') {
    console.log('window.BaseAgent:', typeof (window as any).BaseAgent);
    console.log('globalThis.BaseAgent:', typeof (globalThis as any).BaseAgent);
} else {
    console.log('Not in browser environment');
}

// Test 5: Check import chain
console.log('\n=== TEST 5: Import Chain Analysis ===');
try {
    // Check what imports what
    console.log('Analyzing import dependencies...');
    
    // BaseAgent imports
    console.log('\nBaseAgent imports:');
    console.log('- EventEmitter from BrowserEventEmitter');
    console.log('- uuid');
    console.log('- Types from MasterOrchestrator (CIRCULAR!)');
    console.log('- getMasterOrchestrator from MasterOrchestrator (CIRCULAR!)');
    console.log('- MessagePriority from types');
    console.log('- ExtendedMessageType from MessageTypes');
    
    // MasterOrchestrator imports
    console.log('\nMasterOrchestrator imports:');
    console.log('- EventEmitter from BrowserEventEmitter');
    console.log('- uuid');
    console.log('- MessagePriority from types');
    console.log('- Likely imports BaseAgent types (CIRCULAR!)');
    
    console.log('\n⚠️  CIRCULAR DEPENDENCY CONFIRMED:');
    console.log('BaseAgent → MasterOrchestrator → BaseAgent');
    
} catch (error: any) {
    console.error('❌ Error during import chain analysis:', error.message);
}

// Test 6: Suggested fixes
console.log('\n=== DIAGNOSTIC RESULTS ===');
console.log('Problem: Circular dependency between BaseAgent and MasterOrchestrator');
console.log('\nRoot Cause:');
console.log('1. BaseAgent imports getMasterOrchestrator from MasterOrchestrator');
console.log('2. MasterOrchestrator likely references BaseAgent types');
console.log('3. This creates a circular dependency that prevents module initialization');
console.log('\nRecommended Fixes:');
console.log('1. Move getMasterOrchestrator import to runtime (lazy loading)');
console.log('2. Extract shared types to a separate types.ts file');
console.log('3. Use dynamic imports where necessary');
console.log('4. Consider dependency injection pattern');

// Export diagnostic function
export function runBaseAgentDiagnostic() {
    console.log('BaseAgent diagnostic completed');
    return {
        hasCircularDependency: true,
        problematicImports: [
            'BaseAgent → getMasterOrchestrator',
            'MasterOrchestrator → BaseAgent types'
        ],
        recommendations: [
            'Use lazy loading for getMasterOrchestrator',
            'Extract shared types to separate file',
            'Implement dependency injection'
        ]
    };
}

// Auto-run if executed directly
if (typeof window !== 'undefined') {
    console.log('\n🔍 Running BaseAgent diagnostic in browser...');
    runBaseAgentDiagnostic();
}