/**
 * KokaviYAH'sGuard Complete Journey Testing Script
 * This script tests all 5 user journeys end-to-end
 */

import { runJourneyTests } from './JourneyTestRunner';
import { masterOrchestrator } from '../core/MasterOrchestrator';

// Add debug logging for journey testing
const enableDebugLogging = () => {
    // Intercept console methods to add KokaviYAH'sGuard context
    const originalLog = console.log;
    const originalError = console.error;

    console.log = (...args) => {
        originalLog('[KokaviYAH\'sGuard]', new Date().toISOString(), ...args);
    };

    console.error = (...args) => {
        originalError('[KokaviYAH\'sGuard ERROR]', new Date().toISOString(), ...args);

        // Send errors to Error Detection Agent
        try {
            masterOrchestrator.sendMessage({
                from: 'TEST_LOGGER',
                to: 'error-detector',
                type: 'ERROR' as any,
                priority: 1,
                payload: {
                    error: args[0],
                    context: 'JOURNEY_TEST_ERROR',
                    timestamp: new Date().toISOString()
                },
                requiresResponse: false
            });
        } catch (e) {
            // Ignore errors in error reporting
        }
    };
};

// Main test execution
async function executeAllJourneyTests() {
    console.log(`
╔══════════════════════════════════════════════════════════════════╗
║                  KokaviYAH'sGuard Journey Testing                ║
║                     Testing All 5 User Journeys                  ║
╚══════════════════════════════════════════════════════════════════╝
  `);

    enableDebugLogging();

    console.log('🛡️  KokaviYAH\'sGuard is protecting your testing process...\n');

    try {
        // Initialize the system
        console.log('📦 Initializing KokaviYAH\'sGuard system...');
        if (!masterOrchestrator.getSystemHealth().totalAgents) {
            await masterOrchestrator.initialize();
        }

        const health = masterOrchestrator.getSystemHealth();
        console.log(`✅ System initialized with ${health.totalAgents} agents`);
        console.log(`   Active agents: ${health.activeAgents}`);
        console.log(`   System uptime: ${health.uptime}s\n`);

        // Run all journey tests
        console.log('🚀 Starting comprehensive journey testing...\n');
        const testResults = await runJourneyTests();

        // Analyze results
        console.log('\n📊 ANALYZING TEST RESULTS...\n');

        let allPassed = true;
        const journeyStatus: Record<string, boolean> = {};

        testResults.forEach((result, journey) => {
            journeyStatus[journey] = result.status === 'passed';
            if (result.status !== 'passed') {
                allPassed = false;
            }
        });

        // Generate final report
        console.log(`
╔══════════════════════════════════════════════════════════════════╗
║                        FINAL TEST REPORT                         ║
╚══════════════════════════════════════════════════════════════════╝

Journey Test Results:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Executive Journey:      ${journeyStatus.executive ? '✅ PASSED' : '❌ FAILED'}
2. RCM Analyst Journey:    ${journeyStatus.rcm ? '✅ PASSED' : '❌ FAILED'}
3. Appeals Nurse Journey:  ${journeyStatus.appeals ? '✅ PASSED' : '❌ FAILED'}
4. Compliance Journey:     ${journeyStatus.compliance ? '✅ PASSED' : '❌ FAILED'}
5. Admin Journey:          ${journeyStatus.admin ? '✅ PASSED' : '❌ FAILED'}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Overall Status: ${allPassed ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}
    `);

        // If any tests failed, trigger recovery
        if (!allPassed) {
            console.log('\n🔧 Triggering KokaviYAH\'sGuard auto-recovery for failed journeys...');

            for (const [journey, passed] of Object.entries(journeyStatus)) {
                if (!passed) {
                    await triggerJourneyRecovery(journey);
                }
            }
        }

        // Performance summary
        console.log('\n📈 PERFORMANCE METRICS:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        let totalResponseTime = 0;
        let totalAgentInteractions = 0;

        testResults.forEach((result, journey) => {
            console.log(`${journey}: ${result.performance.avgResponseTime.toFixed(2)}ms avg | ${result.agentInteractions} agent calls`);
            totalResponseTime += result.performance.avgResponseTime;
            totalAgentInteractions += result.agentInteractions;
        });

        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`Average response time: ${(totalResponseTime / testResults.size).toFixed(2)}ms`);
        console.log(`Total agent interactions: ${totalAgentInteractions}`);

        // KokaviYAH'sGuard summary
        console.log(`
╔══════════════════════════════════════════════════════════════════╗
║                   KokaviYAH'sGuard Summary                       ║
╚══════════════════════════════════════════════════════════════════╝

🛡️  Protection Status: ACTIVE
📊 Agents Utilized: ${health.activeAgents}/${health.totalAgents}
⚡ Performance: ${health.avgResponseTime.toFixed(2)}ms average
🔧 Self-Healing: ${health.errorRate < 5 ? 'HEALTHY' : 'RECOVERING'}
📈 Uptime: ${(health.uptime / 3600).toFixed(2)} hours

${allPassed ?
                '✅ All user journeys are working seamlessly!' :
                '🔧 KokaviYAH\'sGuard is actively fixing the issues...'}
    `);

        return {
            success: allPassed,
            results: testResults,
            summary: journeyStatus
        };

    } catch (error) {
        console.error('💥 Critical error during testing:', error);

        // Trigger emergency recovery
        await triggerEmergencyRecovery(error);

        throw error;
    } finally {
        console.log('\n🛑 Test execution complete.');
    }
}

// Trigger recovery for a specific journey
async function triggerJourneyRecovery(journey: string) {
    console.log(`  🔧 Recovering ${journey} journey...`);

    try {
        await masterOrchestrator.sendMessage({
            from: 'TEST_RUNNER',
            to: 'journey-auto-healer',
            type: 'COMMAND' as any,
            priority: 1,
            payload: {
                action: 'heal_journey',
                journey,
                autoFix: true
            },
            requiresResponse: true
        });

        console.log(`  ✅ Recovery initiated for ${journey}`);
    } catch (error) {
        console.error(`  ❌ Failed to recover ${journey}:`, error);
    }
}

// Emergency recovery for critical failures
async function triggerEmergencyRecovery(error: any) {
    console.log('\n🚨 TRIGGERING EMERGENCY RECOVERY...');

    try {
        // Notify all recovery agents
        await masterOrchestrator.sendMessage({
            from: 'TEST_RUNNER',
            to: 'ALL_AGENTS',
            type: 'COMMAND' as any,
            priority: 1,
            payload: {
                action: 'EMERGENCY_RECOVERY',
                error: error instanceof Error ? {
                    message: error.message,
                    stack: error.stack
                } : error,
                context: 'JOURNEY_TEST_CRITICAL_FAILURE'
            },
            requiresResponse: false
        });

        console.log('✅ Emergency recovery protocol activated');
    } catch (recoveryError) {
        console.error('💥 Emergency recovery failed:', recoveryError);
    }
}

// Execute tests if run directly
if (require.main === module) {
    executeAllJourneyTests()
        .then(result => {
            if (result.success) {
                console.log('\n✨ All journeys tested successfully!');
                process.exit(0);
            } else {
                console.log('\n⚠️  Some journeys need attention.');
                process.exit(1);
            }
        })
        .catch(error => {
            console.error('\n💥 Test execution failed:', error);
            process.exit(2);
        });
}

export { executeAllJourneyTests };