/**
 * Script to run the Perception Layer test
 * Can be executed with: npx ts-node src/agents/KokaviyahsGuard/test/runTest.ts
 */

import { testPerceptionLayer } from './testPerceptionLayer';

console.log(`
╔═══════════════════════════════════════════════════════════╗
║          KokaviyahsGuard Perception Layer Test            ║
╚═══════════════════════════════════════════════════════════╝

This test will:
1. Initialize the KokaviyahsConductor
2. Create and register all Perception Layer agents
3. Test each agent's capabilities
4. Demonstrate inter-agent communication
5. Scan for modals in the codebase

Note: Some agents (UIObserver, VisualAnalyzer) require a browser
environment for full functionality. They will operate in limited
mode during this Node.js test.

Starting test...
`);

// Run the test
testPerceptionLayer()
    .then(() => {
        console.log('\n✅ Test completed successfully!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n❌ Test failed:', error);
        process.exit(1);
    });