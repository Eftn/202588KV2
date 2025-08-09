#!/usr/bin/env node

/**
 * Interactive Flow Test Runner for ClaimIQ
 * This script helps automate and validate the complete interactive flow
 */

const { exec } = require('child_process');
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

// Test configuration
const config = {
    frontendUrl: 'http://localhost:3000',
    backendUrl: 'http://localhost:3001',
    testTimeout: 30000,
    retryAttempts: 3,
    retryDelay: 2000
};

// Color codes for console output
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m'
};

// Test results tracking
const testResults = {
    passed: 0,
    failed: 0,
    skipped: 0,
    errors: []
};

// Utility functions
function log(message, color = colors.reset) {
    console.log(`${color}${message}${colors.reset}`);
}

function logSection(title) {
    console.log('\n' + '='.repeat(50));
    log(title, colors.cyan);
    console.log('='.repeat(50));
}

function logTest(name, status) {
    const statusSymbol = status === 'pass' ? '✓' : status === 'fail' ? '✗' : '○';
    const statusColor = status === 'pass' ? colors.green : status === 'fail' ? colors.red : colors.yellow;
    log(`  ${statusSymbol} ${name}`, statusColor);
}

async function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// HTTP request helper
function makeRequest(url, options = {}) {
    return new Promise((resolve, reject) => {
        const urlObj = new URL(url);
        const client = urlObj.protocol === 'https:' ? https : http;

        const req = client.request(url, options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    try {
                        resolve({ status: res.statusCode, data: JSON.parse(data) });
                    } catch {
                        resolve({ status: res.statusCode, data });
                    }
                } else {
                    reject(new Error(`HTTP ${res.statusCode}: ${data}`));
                }
            });
        });

        req.on('error', reject);

        if (options.body) {
            req.write(JSON.stringify(options.body));
        }

        req.end();
    });
}

// Test functions
async function checkService(name, url) {
    try {
        await makeRequest(url);
        logTest(`${name} is running`, 'pass');
        testResults.passed++;
        return true;
    } catch (error) {
        logTest(`${name} is not accessible`, 'fail');
        testResults.failed++;
        testResults.errors.push(`${name}: ${error.message}`);
        return false;
    }
}

async function testEndpoint(name, url, options = {}) {
    try {
        const response = await makeRequest(url, options);
        logTest(name, 'pass');
        testResults.passed++;
        return response;
    } catch (error) {
        logTest(name, 'fail');
        testResults.failed++;
        testResults.errors.push(`${name}: ${error.message}`);
        return null;
    }
}

async function testWebSocket(url) {
    return new Promise((resolve) => {
        try {
            const WebSocket = require('ws');
            const ws = new WebSocket(url);

            ws.on('open', () => {
                logTest('WebSocket connection', 'pass');
                testResults.passed++;
                ws.close();
                resolve(true);
            });

            ws.on('error', (error) => {
                logTest('WebSocket connection', 'fail');
                testResults.failed++;
                testResults.errors.push(`WebSocket: ${error.message}`);
                resolve(false);
            });

            setTimeout(() => {
                ws.close();
                resolve(false);
            }, 5000);
        } catch (error) {
            logTest('WebSocket connection', 'fail');
            testResults.failed++;
            testResults.errors.push(`WebSocket: ${error.message}`);
            resolve(false);
        }
    });
}

// Main test runner
async function runTests() {
    log('\nClaimIQ Interactive Flow Test Runner', colors.blue);
    log('=====================================\n', colors.blue);

    // 1. Check services
    logSection('1. Service Health Checks');
    const frontendOk = await checkService('Frontend', config.frontendUrl);
    const backendOk = await checkService('Backend API', `${config.backendUrl}/api/health`);

    if (!frontendOk || !backendOk) {
        log('\n⚠️  Critical services are not running. Please start them first.', colors.red);
        return;
    }

    // 2. Test API endpoints
    logSection('2. API Endpoint Tests');

    // Claims API
    await testEndpoint('GET /api/claims', `${config.backendUrl}/api/claims?limit=5`);
    await testEndpoint('GET /api/claims/:id', `${config.backendUrl}/api/claims/1`);

    // Appeals API
    await testEndpoint('GET /api/appeals', `${config.backendUrl}/api/appeals?limit=5`);

    // Analytics API
    await testEndpoint('GET /api/analytics/metrics', `${config.backendUrl}/api/analytics/metrics`);
    await testEndpoint('GET /api/analytics/aggregations', `${config.backendUrl}/api/analytics/aggregations?groupBy=status`);

    // Use Cases API
    await testEndpoint('GET /api/usecases', `${config.backendUrl}/api/usecases`);

    // 3. Test WebSocket
    logSection('3. WebSocket Connection Test');
    await testWebSocket(`ws://localhost:3001`);

    // 4. Test Use Case Execution
    logSection('4. Use Case Execution Test');
    const useCaseResponse = await testEndpoint(
        'POST /api/usecases/score-generator/execute',
        `${config.backendUrl}/api/usecases/score-generator/execute`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' } }
    );

    if (useCaseResponse) {
        await delay(2000);
        await testEndpoint(
            'GET /api/usecases/score-generator/status',
            `${config.backendUrl}/api/usecases/score-generator/status`
        );
    }

    // 5. Test Data Integrity
    logSection('5. Data Integrity Tests');

    const claimsData = await testEndpoint('Claims data structure', `${config.backendUrl}/api/claims?limit=1`);
    if (claimsData && claimsData.data.data && claimsData.data.data.length > 0) {
        const claim = claimsData.data.data[0];
        const requiredFields = ['id', 'claimNumber', 'patientName', 'amount', 'status'];
        const hasAllFields = requiredFields.every(field => field in claim);

        if (hasAllFields) {
            logTest('Claims data structure validation', 'pass');
            testResults.passed++;
        } else {
            logTest('Claims data structure validation', 'fail');
            testResults.failed++;
            testResults.errors.push('Claims data missing required fields');
        }
    }

    // 6. Performance Tests
    logSection('6. Performance Tests');

    const startTime = Date.now();
    const perfTest = await makeRequest(`${config.backendUrl}/api/claims?limit=100`);
    const responseTime = Date.now() - startTime;

    if (perfTest && responseTime < 1000) {
        logTest(`API response time (${responseTime}ms)`, 'pass');
        testResults.passed++;
    } else {
        logTest(`API response time (${responseTime}ms) - Too slow`, 'fail');
        testResults.failed++;
    }

    // 7. Error Handling Tests
    logSection('7. Error Handling Tests');

    const errorResponse = await testEndpoint(
        'Invalid endpoint handling',
        `${config.backendUrl}/api/invalid-endpoint`,
        { expectedError: true }
    );

    const invalidId = await testEndpoint(
        'Invalid ID handling',
        `${config.backendUrl}/api/claims/999999`,
        { expectedError: true }
    );

    // Generate test report
    generateReport();
}

function generateReport() {
    logSection('Test Summary');

    const total = testResults.passed + testResults.failed + testResults.skipped;
    const passRate = total > 0 ? ((testResults.passed / total) * 100).toFixed(1) : 0;

    log(`Total Tests: ${total}`, colors.blue);
    log(`Passed: ${testResults.passed}`, colors.green);
    log(`Failed: ${testResults.failed}`, colors.red);
    log(`Skipped: ${testResults.skipped}`, colors.yellow);
    log(`Pass Rate: ${passRate}%`, passRate >= 80 ? colors.green : colors.red);

    if (testResults.errors.length > 0) {
        log('\nErrors:', colors.red);
        testResults.errors.forEach(error => {
            log(`  - ${error}`, colors.red);
        });
    }

    // Save report to file
    const reportPath = path.join(__dirname, 'test-report.json');
    const report = {
        timestamp: new Date().toISOString(),
        results: testResults,
        passRate: passRate,
        environment: {
            node: process.version,
            platform: process.platform
        }
    };

    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    log(`\nDetailed report saved to: ${reportPath}`, colors.cyan);

    // Exit with appropriate code
    process.exit(testResults.failed > 0 ? 1 : 0);
}

// Check if ws module is installed
try {
    require('ws');
} catch {
    log('Installing required dependencies...', colors.yellow);
    exec('npm install ws', (error) => {
        if (error) {
            log('Failed to install dependencies. Please run: npm install ws', colors.red);
            process.exit(1);
        } else {
            runTests();
        }
    });
    return;
}

// Run tests
runTests().catch(error => {
    log(`\nUnexpected error: ${error.message}`, colors.red);
    process.exit(1);
});