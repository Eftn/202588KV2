import React, { useState, useEffect } from 'react';

// INTENTIONAL ISSUES FOR MONITORING AGENTS TO FIND

// Mock API object
const api = {
  updateClaim: (id: string, status: string) => {},
  submitClaim: (data: any) => {},
  deleteUser: (id: number) => {}
};

export const TestDashboardWithIssues: React.FC = () => {
  // Issue 1: Static data (should be from API)
  const revenue = 1234567.89; // Static: $1,234,567.89
  const claimsProcessed = 45.2; // Static: 45.2%
  const complianceScore = 98;
  const lastUpdated = 'January 2024';
  
  // Issue 2: Using 'any' type
  const [data, setData] = useState<any>({
    metrics: [],
    users: []
  });
  
  // Issue 3: Empty useEffect
  useEffect(() => {}, []);
  
  // Issue 4: Missing error handling
  const updateClaimStatus = (claimId: string, status: string) => {
    // No try-catch block
    api.updateClaim(claimId, status);
  };
  
  // Issue 5: Console statement in production
  const handleClick = () => {
    console.log('Button clicked!');
    // TODO: Implement actual functionality
  };
  
  // Issue 6: Missing event handler
  return (
    <div className="dashboard-container">
      <h1>Executive Dashboard - Test Issues</h1>
      
      {/* Issue 7: Static data in JSX */}
      <div className="metrics">
        <div className="metric-card">
          <h3>Total Revenue</h3>
          <p>$1,234,567.89</p>
        </div>
        <div className="metric-card">
          <h3>Claims Processed</h3>
          <p>45.2%</p>
        </div>
        <div className="metric-card">
          <h3>Compliance Score</h3>
          <p>98</p>
        </div>
      </div>
      
      {/* Issue 8: Button without onClick handler */}
      <button>Submit Report</button>
      
      {/* Issue 9: Form without onSubmit handler */}
      <form>
        <input type="text" placeholder="Enter claim ID" />
        <button type="submit">Search</button>
      </form>
      
      {/* Issue 10: Using @ts-ignore */}
      {/* @ts-ignore */}
      <div>{data.unknownProperty}</div>
      
      {/* Issue 11: Empty catch block - implemented as IIFE */}
      <div>
        {(() => {
          try {
            // Some operation
            return null;
          } catch (error) {
            // Empty catch block
          }
          return null;
        })()}
      </div>
    </div>
  );
};

// Issue 12: Missing validation
function submitClaim(claimData: any) {
  // No validation before submission
  api.submitClaim(claimData);
}

// Issue 13: No permission check
function deleteUser(userId: number) {
  // No permission check before deletion
  api.deleteUser(userId);
}

// Issue 14: Hardcoded test data
const mockUsers = [
  { id: 1, name: 'John Doe', role: 'admin' },
  { id: 2, name: 'Jane Smith', role: 'user' }
];

// Issue 15: Missing KPI calculation
const totalRevenue = 1000000; // Should be calculated
const claimsProcessed = 5000; // Should be calculated

// Issue 16: Type assertion
const someData = {} as any;

// Issue 17: FIXME comment
// FIXME: This needs to be implemented properly

// Issue 18: HACK comment
// HACK: Temporary workaround for demo