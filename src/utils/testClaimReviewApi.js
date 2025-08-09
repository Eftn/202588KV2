// Test script for Claim Review API
// Run this in the browser console to test the API functionality

console.log('=== Starting Claim Review API Tests ===');

// Import the API (this assumes the module is available globally)
// In the browser console, you may need to access it differently
const testClaimReviewApi = async () => {
  try {
    // First, let's check if the API is available
    if (typeof window.claimReviewApi === 'undefined') {
      console.log('❌ claimReviewApi not found in window. Trying to import...');
      
      // Try to import it
      const module = await import('/src/services/claimReviewApi.ts');
      window.claimReviewApi = module.claimReviewApi;
      console.log('✅ claimReviewApi imported successfully');
    }
    
    const api = window.claimReviewApi;
    
    console.log('\n1. Testing getClaims()...');
    const claims = await api.getClaims();
    console.log(`✅ Retrieved ${claims.length} claims`);
    console.log('Sample claim:', claims[0]);
    
    console.log('\n2. Testing approveClaim()...');
    const approveResult = await api.approveClaim('CLM-2024-001', 'Test approval');
    console.log('✅ Approve result:', approveResult);
    
    console.log('\n3. Testing declineClaim()...');
    const declineResult = await api.declineClaim('CLM-2024-002', 'Test reason', 'Test notes');
    console.log('✅ Decline result:', declineResult);
    
    console.log('\n4. Testing escalateClaim()...');
    const escalateResult = await api.escalateClaim('CLM-2024-003', 'Test escalation', 'Test notes');
    console.log('✅ Escalate result:', escalateResult);
    
    console.log('\n5. Testing addFeedback()...');
    const feedbackResult = await api.addFeedback('CLM-2024-004', 'Test feedback message');
    console.log('✅ Feedback result:', feedbackResult);
    
    console.log('\n6. Testing bulk operations...');
    const bulkApproveResult = await api.bulkApproveClaims(['CLM-2024-001', 'CLM-2024-002'], 'Bulk test');
    console.log('✅ Bulk approve result:', bulkApproveResult);
    
    console.log('\n7. Checking audit logs...');
    const auditLogs = api.getMockAuditLogs();
    console.log(`✅ Found ${auditLogs.length} audit log entries`);
    console.log('Latest audit log:', auditLogs[auditLogs.length - 1]);
    
    console.log('\n=== All tests completed successfully! ===');
    
    // Display audit logs in a table
    console.log('\nAudit Log Summary:');
    console.table(auditLogs.map(log => ({
      timestamp: new Date(log.timestamp).toLocaleString(),
      action: log.action,
      claimId: log.claimId,
      user: log.user
    })));
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
};

// Make the test function available globally
window.testClaimReviewApi = testClaimReviewApi;

console.log('Test script loaded. Run window.testClaimReviewApi() to start tests.');