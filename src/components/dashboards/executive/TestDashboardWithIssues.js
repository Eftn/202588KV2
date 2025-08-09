import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
// INTENTIONAL ISSUES FOR MONITORING AGENTS TO FIND
// Mock API object
const api = {
    updateClaim: (id, status) => { },
    submitClaim: (data) => { },
    deleteUser: (id) => { }
};
export const TestDashboardWithIssues = () => {
    // Issue 1: Static data (should be from API)
    const revenue = 1234567.89; // Static: $1,234,567.89
    const claimsProcessed = 45.2; // Static: 45.2%
    const complianceScore = 98;
    const lastUpdated = 'January 2024';
    // Issue 2: Using 'any' type
    const [data, setData] = useState({
        metrics: [],
        users: []
    });
    // Issue 3: Empty useEffect
    useEffect(() => { }, []);
    // Issue 4: Missing error handling
    const updateClaimStatus = (claimId, status) => {
        // No try-catch block
        api.updateClaim(claimId, status);
    };
    // Issue 5: Console statement in production
    const handleClick = () => {
        console.log('Button clicked!');
        // TODO: Implement actual functionality
    };
    // Issue 6: Missing event handler
    return (_jsxs("div", { className: "dashboard-container", children: [_jsx("h1", { children: "Executive Dashboard - Test Issues" }), _jsxs("div", { className: "metrics", children: [_jsxs("div", { className: "metric-card", children: [_jsx("h3", { children: "Total Revenue" }), _jsx("p", { children: "$1,234,567.89" })] }), _jsxs("div", { className: "metric-card", children: [_jsx("h3", { children: "Claims Processed" }), _jsx("p", { children: "45.2%" })] }), _jsxs("div", { className: "metric-card", children: [_jsx("h3", { children: "Compliance Score" }), _jsx("p", { children: "98" })] })] }), _jsx("button", { children: "Submit Report" }), _jsxs("form", { children: [_jsx("input", { type: "text", placeholder: "Enter claim ID" }), _jsx("button", { type: "submit", children: "Search" })] }), _jsx("div", { children: data.unknownProperty }), _jsx("div", { children: (() => {
                    try {
                        // Some operation
                        return null;
                    }
                    catch (error) {
                        // Empty catch block
                    }
                    return null;
                })() })] }));
};
// Issue 12: Missing validation
function submitClaim(claimData) {
    // No validation before submission
    api.submitClaim(claimData);
}
// Issue 13: No permission check
function deleteUser(userId) {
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
const someData = {};
