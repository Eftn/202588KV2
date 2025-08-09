import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { FiCheckCircle, FiXCircle, FiAlertCircle, FiPlay, FiRefreshCw } from 'react-icons/fi';
import { useToastContext } from '../contexts/ToastContext';
import { claimReviewApi } from '../services/claimReviewApi';
const Container = styled.div `
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
`;
const Header = styled.div `
  margin-bottom: 32px;
`;
const Title = styled.h1 `
  font-size: 28px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
`;
const TestSection = styled.div `
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
  border: 1px solid ${props => props.theme.colors.border};
`;
const TestTitle = styled.h2 `
  font-size: 20px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 16px;
`;
const TestList = styled.div `
  display: flex;
  flex-direction: column;
  gap: 12px;
`;
const TestItem = styled.div `
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: ${props => {
    switch (props.$status) {
        case 'passed': return '#d1fae5';
        case 'failed': return '#fee2e2';
        case 'running': return '#dbeafe';
        default: return props.theme.colors.backgroundLight;
    }
}};
  border-radius: 8px;
  font-size: 14px;
  color: ${props => {
    switch (props.$status) {
        case 'passed': return '#065f46';
        case 'failed': return '#991b1b';
        case 'running': return '#1e40af';
        default: return props.theme.colors.text;
    }
}};
`;
const TestIcon = styled.div `
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
`;
const TestName = styled.span `
  flex: 1;
  font-weight: 500;
`;
const TestResult = styled.span `
  font-size: 12px;
  opacity: 0.8;
`;
const ButtonGroup = styled.div `
  display: flex;
  gap: 12px;
  margin-top: 24px;
`;
const Button = styled.button `
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.primaryDark};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;
const ResultsSection = styled.div `
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  border: 1px solid ${props => props.theme.colors.border};
`;
const ResultsTitle = styled.h3 `
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 16px;
`;
const LogContainer = styled.pre `
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  padding: 16px;
  font-family: monospace;
  font-size: 12px;
  max-height: 400px;
  overflow-y: auto;
  white-space: pre-wrap;
  word-wrap: break-word;
`;
const ClaimReviewQueueTest = () => {
    const toast = useToastContext();
    const [isRunning, setIsRunning] = useState(false);
    const [logs, setLogs] = useState([]);
    const [testCases, setTestCases] = useState([
        { id: 'approve', name: 'User Journey 1: Approve a claim', status: 'pending' },
        { id: 'decline', name: 'User Journey 2: Decline a claim with reason', status: 'pending' },
        { id: 'feedback', name: 'User Journey 3: Request documentation', status: 'pending' },
        { id: 'escalate', name: 'User Journey 4: Escalate to senior review', status: 'pending' },
        { id: 'bulk', name: 'User Journey 5: Bulk operations on multiple claims', status: 'pending' }
    ]);
    const addLog = (message) => {
        const timestamp = new Date().toLocaleTimeString();
        setLogs(prev => [...prev, `[${timestamp}] ${message}`]);
    };
    const updateTestStatus = (id, status, result) => {
        setTestCases(prev => prev.map(test => test.id === id ? { ...test, status, result } : test));
    };
    const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
    const runTests = async () => {
        setIsRunning(true);
        setLogs([]);
        addLog('Starting ClaimReviewQueue end-to-end tests...');
        // Reset all tests to pending
        setTestCases(prev => prev.map(test => ({ ...test, status: 'pending', result: undefined })));
        try {
            // Test 1: Approve a claim
            updateTestStatus('approve', 'running');
            addLog('\n=== Test 1: Approve a claim ===');
            try {
                const claimId = 'TEST-CLM-001';
                addLog(`Approving claim ${claimId}...`);
                const approveResult = await claimReviewApi.approveClaim(claimId, 'Test approval');
                addLog(`✓ Claim approved successfully: ${JSON.stringify(approveResult)}`);
                // Check audit log
                const auditLogs = JSON.parse(localStorage.getItem('claimiq_audit_logs') || '[]');
                const approveLog = auditLogs.find((log) => log.claimId === claimId && log.action === 'APPROVED');
                if (approveLog) {
                    addLog(`✓ Audit log created: ${JSON.stringify(approveLog)}`);
                    updateTestStatus('approve', 'passed', 'Claim approved and audit logged');
                }
                else {
                    throw new Error('Audit log not found');
                }
            }
            catch (error) {
                addLog(`✗ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
                updateTestStatus('approve', 'failed', error instanceof Error ? error.message : 'Unknown error');
            }
            await delay(1000);
            // Test 2: Decline a claim
            updateTestStatus('decline', 'running');
            addLog('\n=== Test 2: Decline a claim with reason ===');
            try {
                const claimId = 'TEST-CLM-002';
                const reason = 'Missing documentation';
                addLog(`Declining claim ${claimId} with reason: ${reason}...`);
                const declineResult = await claimReviewApi.declineClaim(claimId, reason, 'Test decline');
                addLog(`✓ Claim declined successfully: ${JSON.stringify(declineResult)}`);
                // Check audit log
                const auditLogs = JSON.parse(localStorage.getItem('claimiq_audit_logs') || '[]');
                const declineLog = auditLogs.find((log) => log.claimId === claimId && log.action === 'DECLINED');
                if (declineLog && declineLog.reason === reason) {
                    addLog(`✓ Audit log created with reason: ${JSON.stringify(declineLog)}`);
                    updateTestStatus('decline', 'passed', 'Claim declined with reason logged');
                }
                else {
                    throw new Error('Audit log not found or reason missing');
                }
            }
            catch (error) {
                addLog(`✗ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
                updateTestStatus('decline', 'failed', error instanceof Error ? error.message : 'Unknown error');
            }
            await delay(1000);
            // Test 3: Request documentation
            updateTestStatus('feedback', 'running');
            addLog('\n=== Test 3: Request documentation ===');
            try {
                const claimId = 'TEST-CLM-003';
                const feedback = 'Please provide operative report with surgeon signature';
                addLog(`Requesting documentation for claim ${claimId}...`);
                const feedbackResult = await claimReviewApi.addFeedback(claimId, feedback);
                addLog(`✓ Feedback sent successfully: ${JSON.stringify(feedbackResult)}`);
                // Check audit log
                const auditLogs = JSON.parse(localStorage.getItem('claimiq_audit_logs') || '[]');
                const feedbackLog = auditLogs.find((log) => log.claimId === claimId && log.action === 'FEEDBACK_REQUESTED');
                if (feedbackLog && feedbackLog.feedback === feedback) {
                    addLog(`✓ Audit log created with feedback: ${JSON.stringify(feedbackLog)}`);
                    updateTestStatus('feedback', 'passed', 'Documentation request logged');
                }
                else {
                    throw new Error('Audit log not found or feedback missing');
                }
            }
            catch (error) {
                addLog(`✗ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
                updateTestStatus('feedback', 'failed', error instanceof Error ? error.message : 'Unknown error');
            }
            await delay(1000);
            // Test 4: Escalate to senior review
            updateTestStatus('escalate', 'running');
            addLog('\n=== Test 4: Escalate to senior review ===');
            try {
                const claimId = 'TEST-CLM-004';
                const reason = 'High-value claim requires senior review';
                addLog(`Escalating claim ${claimId}...`);
                const escalateResult = await claimReviewApi.escalateClaim(claimId, reason, 'Test escalation');
                addLog(`✓ Claim escalated successfully: ${JSON.stringify(escalateResult)}`);
                // Check audit log
                const auditLogs = JSON.parse(localStorage.getItem('claimiq_audit_logs') || '[]');
                const escalateLog = auditLogs.find((log) => log.claimId === claimId && log.action === 'ESCALATED');
                if (escalateLog && escalateLog.reason === reason) {
                    addLog(`✓ Audit log created with escalation reason: ${JSON.stringify(escalateLog)}`);
                    updateTestStatus('escalate', 'passed', 'Claim escalated to senior review');
                }
                else {
                    throw new Error('Audit log not found or escalation reason missing');
                }
            }
            catch (error) {
                addLog(`✗ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
                updateTestStatus('escalate', 'failed', error instanceof Error ? error.message : 'Unknown error');
            }
            await delay(1000);
            // Test 5: Bulk operations
            updateTestStatus('bulk', 'running');
            addLog('\n=== Test 5: Bulk operations on multiple claims ===');
            try {
                const claimIds = ['TEST-BULK-001', 'TEST-BULK-002', 'TEST-BULK-003'];
                // Test bulk approve
                addLog(`Bulk approving claims: ${claimIds.join(', ')}...`);
                const bulkApproveResult = await claimReviewApi.bulkApproveClaims(claimIds, 'Bulk test approval');
                addLog(`✓ Bulk approve successful: ${bulkApproveResult.processed} claims processed`);
                // Test bulk decline
                const declineIds = ['TEST-BULK-004', 'TEST-BULK-005'];
                addLog(`Bulk declining claims: ${declineIds.join(', ')}...`);
                const bulkDeclineResult = await claimReviewApi.bulkDeclineClaims(declineIds, 'Bulk test reason', 'Bulk test decline');
                addLog(`✓ Bulk decline successful: ${bulkDeclineResult.processed} claims processed`);
                // Test bulk escalate
                const escalateIds = ['TEST-BULK-006', 'TEST-BULK-007'];
                addLog(`Bulk escalating claims: ${escalateIds.join(', ')}...`);
                const bulkEscalateResult = await claimReviewApi.bulkEscalateClaims(escalateIds, 'Bulk escalation reason', 'Bulk test escalation');
                addLog(`✓ Bulk escalate successful: ${bulkEscalateResult.processed} claims processed`);
                // Verify audit logs
                const auditLogs = JSON.parse(localStorage.getItem('claimiq_audit_logs') || '[]');
                const bulkLogs = auditLogs.filter((log) => [...claimIds, ...declineIds, ...escalateIds].includes(log.claimId));
                if (bulkLogs.length === claimIds.length + declineIds.length + escalateIds.length) {
                    addLog(`✓ All bulk operations logged: ${bulkLogs.length} audit entries created`);
                    updateTestStatus('bulk', 'passed', 'All bulk operations completed successfully');
                }
                else {
                    throw new Error(`Expected ${claimIds.length + declineIds.length + escalateIds.length} logs, found ${bulkLogs.length}`);
                }
            }
            catch (error) {
                addLog(`✗ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
                updateTestStatus('bulk', 'failed', error instanceof Error ? error.message : 'Unknown error');
            }
            addLog('\n=== All tests completed ===');
            // Summary
            const passed = testCases.filter(t => t.status === 'passed').length;
            const failed = testCases.filter(t => t.status === 'failed').length;
            addLog(`\nSummary: ${passed} passed, ${failed} failed`);
            if (failed === 0) {
                toast.success('All Tests Passed!', 'All 5 user journeys completed successfully');
            }
            else {
                toast.error('Some Tests Failed', `${failed} out of 5 tests failed`);
            }
        }
        catch (error) {
            addLog(`\n✗ Fatal error: ${error instanceof Error ? error.message : 'Unknown error'}`);
            toast.error('Test Error', 'An unexpected error occurred during testing');
        }
        finally {
            setIsRunning(false);
        }
    };
    const clearLogs = () => {
        setLogs([]);
        setTestCases(prev => prev.map(test => ({ ...test, status: 'pending', result: undefined })));
    };
    const getTestIcon = (status) => {
        switch (status) {
            case 'passed':
                return _jsx(FiCheckCircle, {});
            case 'failed':
                return _jsx(FiXCircle, {});
            case 'running':
                return _jsx(FiRefreshCw, { className: "animate-spin" });
            default:
                return _jsx(FiAlertCircle, {});
        }
    };
    return (_jsxs(Container, { children: [_jsx(Header, { children: _jsx(Title, { children: "ClaimReviewQueue End-to-End Tests" }) }), _jsxs(TestSection, { children: [_jsx(TestTitle, { children: "User Journey Tests" }), _jsx(TestList, { children: testCases.map(test => (_jsxs(TestItem, { "$status": test.status, children: [_jsx(TestIcon, { children: getTestIcon(test.status) }), _jsx(TestName, { children: test.name }), test.result && _jsx(TestResult, { children: test.result })] }, test.id))) }), _jsxs(ButtonGroup, { children: [_jsxs(Button, { onClick: runTests, disabled: isRunning, children: [_jsx(FiPlay, {}), isRunning ? 'Running Tests...' : 'Run All Tests'] }), _jsxs(Button, { onClick: clearLogs, disabled: isRunning, children: [_jsx(FiRefreshCw, {}), "Clear Results"] })] })] }), logs.length > 0 && (_jsxs(ResultsSection, { children: [_jsx(ResultsTitle, { children: "Test Logs" }), _jsx(LogContainer, { children: logs.join('\n') })] }))] }));
};
export default ClaimReviewQueueTest;
