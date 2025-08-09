import React from 'react';
import { RCMDashboard } from '../dashboards/RCMDashboard';
import { showToast } from '../ErrorHandling';

export const RCMDashboardTest: React.FC = () => {
    const runTests = () => {
        console.log('🧪 Starting RCM Dashboard Interactive Tests...');
        
        // Test 1: Toast Notifications
        console.log('Test 1: Toast Notifications');
        showToast({
            type: 'success',
            title: 'Test Success Toast',
            message: 'This is a test success notification'
        });
        
        setTimeout(() => {
            showToast({
                type: 'error',
                title: 'Test Error Toast',
                message: 'This is a test error notification'
            });
        }, 1000);
        
        setTimeout(() => {
            showToast({
                type: 'info',
                title: 'Test Info Toast',
                message: 'This is a test info notification'
            });
        }, 2000);
        
        // Test 2: Claim Click Functionality
        console.log('Test 2: Claim Row Click - Click any claim row to open detail modal');
        
        // Test 3: Modal Interactions
        console.log('Test 3: Modal Features - Test tabs, fix errors, add notes');
        
        // Test 4: Audit Trail
        console.log('Test 4: Audit Trail - Click audit button to view trail with filters');
        
        // Test 5: Bulk Fix
        console.log('Test 5: Bulk Fix - Use floating button to fix all denied claims');
        
        console.log('✅ All tests initiated. Please interact with the dashboard to verify functionality.');
    };
    
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Test Controls */}
            <div className="bg-white shadow-sm border-b border-gray-200 p-4">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <h1 className="text-xl font-semibold text-gray-900">RCM Dashboard Test Mode</h1>
                    <button
                        onClick={runTests}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Run Interactive Tests
                    </button>
                </div>
            </div>
            
            {/* Test Checklist */}
            <div className="max-w-7xl mx-auto p-4">
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                    <h2 className="text-lg font-semibold mb-4">Interactive Test Checklist</h2>
                    <div className="space-y-3">
                        <label className="flex items-center space-x-3">
                            <input type="checkbox" className="h-4 w-4 text-blue-600 rounded" />
                            <span>✅ Claim row click opens detail modal</span>
                        </label>
                        <label className="flex items-center space-x-3">
                            <input type="checkbox" className="h-4 w-4 text-blue-600 rounded" />
                            <span>✅ ClaimDetailModal shows all fields and tabs work</span>
                        </label>
                        <label className="flex items-center space-x-3">
                            <input type="checkbox" className="h-4 w-4 text-blue-600 rounded" />
                            <span>✅ Fix Errors preview shows corrections</span>
                        </label>
                        <label className="flex items-center space-x-3">
                            <input type="checkbox" className="h-4 w-4 text-blue-600 rounded" />
                            <span>✅ Notes can be added to claims</span>
                        </label>
                        <label className="flex items-center space-x-3">
                            <input type="checkbox" className="h-4 w-4 text-blue-600 rounded" />
                            <span>✅ Audit Trail modal opens with filtering</span>
                        </label>
                        <label className="flex items-center space-x-3">
                            <input type="checkbox" className="h-4 w-4 text-blue-600 rounded" />
                            <span>✅ Audit Trail export works (CSV/JSON)</span>
                        </label>
                        <label className="flex items-center space-x-3">
                            <input type="checkbox" className="h-4 w-4 text-blue-600 rounded" />
                            <span>✅ Auto Correction Agent shows preview</span>
                        </label>
                        <label className="flex items-center space-x-3">
                            <input type="checkbox" className="h-4 w-4 text-blue-600 rounded" />
                            <span>✅ Bulk fix shows progress indicator</span>
                        </label>
                        <label className="flex items-center space-x-3">
                            <input type="checkbox" className="h-4 w-4 text-blue-600 rounded" />
                            <span>✅ Real-time updates indicator is visible</span>
                        </label>
                        <label className="flex items-center space-x-3">
                            <input type="checkbox" className="h-4 w-4 text-blue-600 rounded" />
                            <span>✅ Toast notifications appear correctly</span>
                        </label>
                        <label className="flex items-center space-x-3">
                            <input type="checkbox" className="h-4 w-4 text-blue-600 rounded" />
                            <span>✅ Filter buttons update claim counts</span>
                        </label>
                    </div>
                </div>
            </div>
            
            {/* RCM Dashboard */}
            <RCMDashboard />
        </div>
    );
};

// Test Data Generator
export const generateTestClaims = (count: number = 20) => {
    const statuses = ['pending', 'denied', 'approved', 'processing'] as const;
    const payers = ['Blue Cross', 'Aetna', 'United Health', 'Cigna', 'Humana'];
    const denialReasons = [
        'Missing prior authorization',
        'Invalid CPT code combination',
        'Duplicate claim submission',
        'Patient eligibility expired',
        'Missing documentation'
    ];
    const errors = [
        ['CPT code 99213 requires modifier', 'Missing diagnosis pointer'],
        ['Invalid place of service', 'Provider not enrolled'],
        ['Claim exceeds timely filing limit'],
        ['Missing referral documentation', 'Invalid NPI number'],
        []
    ];
    
    return Array.from({ length: count }, (_, i) => ({
        id: `CLM-${String(i + 1).padStart(5, '0')}`,
        patientName: `Patient ${i + 1}`,
        claimNumber: `2024-${String(i + 1).padStart(6, '0')}`,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        amount: Math.floor(Math.random() * 5000) + 500,
        denialReason: Math.random() > 0.5 ? denialReasons[Math.floor(Math.random() * denialReasons.length)] : undefined,
        errors: Math.random() > 0.6 ? errors[Math.floor(Math.random() * errors.length)] : undefined,
        submittedDate: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000).toISOString(),
        payer: payers[Math.floor(Math.random() * payers.length)],
        provider: `Dr. ${['Smith', 'Johnson', 'Williams', 'Brown', 'Jones'][Math.floor(Math.random() * 5)]}`,
        dateOfService: new Date(Date.now() - Math.floor(Math.random() * 60) * 24 * 60 * 60 * 1000).toISOString(),
        diagnosisCodes: ['Z00.00', 'M79.3', 'R07.9'].slice(0, Math.floor(Math.random() * 3) + 1),
        procedureCodes: ['99213', '99214', '99215'].slice(0, Math.floor(Math.random() * 3) + 1),
        notes: Math.random() > 0.7 ? [
            {
                id: '1',
                timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
                user: 'john.doe',
                text: 'Contacted payer for clarification'
            }
        ] : undefined
    }));
};