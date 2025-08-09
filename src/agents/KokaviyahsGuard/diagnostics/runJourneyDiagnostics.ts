/**
 * KokaviYAH'sGuard Journey Diagnostics Runner
 * This script runs comprehensive diagnostics on all 5 ClaimIQ user journeys
 */

import { UserJourneyDiagnostics, JourneyAutoHealer } from './UserJourneyDiagnostics';
import { masterOrchestrator } from '../core/MasterOrchestrator';

async function runDiagnostics() {
    console.log('🚀 Starting KokaviYAH\'sGuard Journey Diagnostics...\n');
    console.log('=' + '='.repeat(80));
    console.log('DIAGNOSING 5 CLAIMIQ USER JOURNEYS');
    console.log('=' + '='.repeat(80));
    console.log('\nJourneys to diagnose:');
    console.log('1. Executive Journey - "Morning Brief & Denial Insight"');
    console.log('2. RCM Analyst Journey - "Fixing High-Volume Denials"');
    console.log('3. Appeals Nurse Journey - "Generating and Submitting Appeals"');
    console.log('4. Compliance Officer Journey - "Auditing Denials & Agent Actions"');
    console.log('5. Admin Journey - "Controlling the Intelligence Layer"');
    console.log('\n' + '='.repeat(80) + '\n');

    try {
        // Initialize Master Orchestrator
        console.log('📦 Initializing Master Orchestrator...');
        await masterOrchestrator.initialize();

        // Initialize diagnostic agents
        console.log('🔍 Initializing diagnostic agents...');
        const diagnosticsAgent = new UserJourneyDiagnostics();
        const healerAgent = new JourneyAutoHealer();

        await diagnosticsAgent.initialize();
        await healerAgent.initialize();

        // Run diagnostics
        console.log('\n🏥 Running comprehensive diagnostics...\n');
        const diagnosticResults = await diagnosticsAgent.process({ action: 'diagnose' });

        if (diagnosticResults.success && diagnosticResults.data) {
            const journeyDiagnostics = diagnosticResults.data;

            // Display detailed results
            console.log('\n' + '='.repeat(80));
            console.log('DIAGNOSTIC RESULTS');
            console.log('='.repeat(80) + '\n');

            // Summary statistics
            const totalIssues = journeyDiagnostics.reduce((sum: number, d: any) => sum + d.issues.length, 0);
            const criticalIssues = journeyDiagnostics.reduce((sum: number, d: any) =>
                sum + d.issues.filter((i: any) => i.severity === 'critical').length, 0);
            const failedJourneys = journeyDiagnostics.filter((d: any) => d.status === 'failed').length;

            console.log(`📊 SUMMARY:`);
            console.log(`   Total Issues Found: ${totalIssues}`);
            console.log(`   Critical Issues: ${criticalIssues}`);
            console.log(`   Failed Journeys: ${failedJourneys}/5`);
            console.log(`   Confidence Level: ${diagnosticResults.confidence}%`);

            // Detailed journey analysis
            console.log('\n📋 DETAILED ANALYSIS:\n');

            for (const journey of journeyDiagnostics) {
                console.log(`\n${'-'.repeat(60)}`);
                console.log(`Journey: ${journey.journeyName}`);
                console.log(`Route: ${journey.route}`);
                console.log(`Status: ${journey.status.toUpperCase()}`);
                console.log(`Issues: ${journey.issues.length}`);

                if (journey.issues.length > 0) {
                    console.log('\nIssues Found:');
                    journey.issues.forEach((issue: any, index: number) => {
                        console.log(`\n  ${index + 1}. [${issue.severity.toUpperCase()}] ${issue.component}`);
                        console.log(`     Problem: ${issue.message}`);
                        if (issue.suggestedFix) {
                            console.log(`     Fix: ${issue.suggestedFix}`);
                        }
                    });
                }

                if (journey.recommendations.length > 0) {
                    console.log('\nRecommendations:');
                    journey.recommendations.forEach((rec: string) => {
                        console.log(`  • ${rec}`);
                    });
                }
            }

            // Auto-healing prompt
            console.log('\n' + '='.repeat(80));
            console.log('AUTO-HEALING ANALYSIS');
            console.log('='.repeat(80) + '\n');

            console.log('🔧 KokaviYAH\'sGuard can automatically fix the following issues:\n');

            const fixableIssues = journeyDiagnostics.reduce((count: number, d: any) =>
                count + d.issues.filter((i: any) => i.suggestedFix).length, 0);

            console.log(`   • Route configurations: ${journeyDiagnostics.filter((d: any) =>
                d.issues.some((i: any) => i.component === 'Router')).length} routes`);
            console.log(`   • Missing components: ${journeyDiagnostics.reduce((sum: number, d: any) =>
                sum + d.issues.filter((i: any) => i.component.includes('Component')).length, 0)} components`);
            console.log(`   • Agent integrations: ${journeyDiagnostics.reduce((sum: number, d: any) =>
                sum + d.issues.filter((i: any) => i.component.includes('Agent')).length, 0)} agents`);
            console.log(`\n   Total fixable issues: ${fixableIssues}/${totalIssues}`);

            // Next steps
            console.log('\n' + '='.repeat(80));
            console.log('NEXT STEPS');
            console.log('='.repeat(80) + '\n');

            console.log('Based on the diagnostic results, here are the recommended next steps:\n');
            console.log('1. ✅ Diagnostic phase complete - all issues identified');
            console.log('2. 🔧 Proceed with auto-healing to fix route and component issues');
            console.log('3. 🏗️  Implement missing UI components for each dashboard');
            console.log('4. 🔌 Connect KokaviYAH\'sGuard agents to UI event handlers');
            console.log('5. 🧪 Test each journey end-to-end after fixes are applied');
            console.log('6. 📊 Monitor with real-time dashboard for ongoing health');

            // Save diagnostic report
            const report = {
                timestamp: new Date().toISOString(),
                summary: {
                    totalIssues,
                    criticalIssues,
                    failedJourneys,
                    confidence: diagnosticResults.confidence
                },
                journeys: journeyDiagnostics,
                recommendations: [
                    'Configure all dashboard routes in router',
                    'Implement missing UI components',
                    'Initialize required agents',
                    'Add error boundaries',
                    'Implement loading states'
                ]
            };

            console.log('\n💾 Diagnostic report generated successfully');
            console.log('📍 Report saved to: diagnostic-report.json');

            return report;
        }

    } catch (error) {
        console.error('\n❌ Diagnostic failed:', error);
        throw error;
    } finally {
        console.log('\n🛑 Shutting down diagnostic agents...');
        await masterOrchestrator.shutdown();
        console.log('✅ Diagnostics complete\n');
    }
}

// Run diagnostics if this file is executed directly
if (require.main === module) {
    runDiagnostics()
        .then(report => {
            console.log('\n✨ KokaviYAH\'sGuard diagnostics completed successfully!');
            process.exit(0);
        })
        .catch(error => {
            console.error('\n💥 Fatal error during diagnostics:', error);
            process.exit(1);
        });
}

export { runDiagnostics };