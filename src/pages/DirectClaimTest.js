import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { claimDebugger } from '../utils/claimReviewDebugger';
const Container = styled.div `
  padding: 24px;
  max-width: 800px;
  margin: 0 auto;
`;
const Title = styled.h1 `
  font-size: 24px;
  margin-bottom: 24px;
`;
const Button = styled.button `
  padding: 12px 24px;
  margin: 8px;
  border: none;
  border-radius: 6px;
  background: #3b82f6;
  color: white;
  cursor: pointer;
  font-size: 16px;
  
  &:hover {
    background: #2563eb;
  }
`;
const DebugInfo = styled.pre `
  background: #f3f4f6;
  padding: 16px;
  border-radius: 8px;
  margin-top: 24px;
  overflow-x: auto;
`;
const DirectClaimTest = () => {
    const navigate = useNavigate();
    useEffect(() => {
        console.log('[DirectClaimTest] Component mounted');
        claimDebugger.log('DirectClaimTest mounted');
        claimDebugger.checkRouteAccess();
        // Log current auth state
        const authToken = localStorage.getItem('authToken');
        const userData = localStorage.getItem('userData');
        console.log('[DirectClaimTest] Auth state:', {
            hasToken: !!authToken,
            hasUserData: !!userData,
            userData: userData ? JSON.parse(userData) : null
        });
    }, []);
    const navigateToClaimQueue = () => {
        console.log('[DirectClaimTest] Attempting navigation to /claim-review-queue');
        claimDebugger.log('Navigation attempt to /claim-review-queue');
        navigate('/claim-review-queue');
    };
    const navigateToClaimTest = () => {
        console.log('[DirectClaimTest] Attempting navigation to /claim-review-test');
        claimDebugger.log('Navigation attempt to /claim-review-test');
        navigate('/claim-review-test');
    };
    const checkDebugLogs = () => {
        const logs = claimDebugger.getLogs();
        console.log('[DirectClaimTest] Debug logs:', logs);
        return logs;
    };
    return (_jsxs(Container, { children: [_jsx(Title, { children: "Direct Claim Navigation Test" }), _jsxs("div", { children: [_jsx("h2", { children: "Navigation Tests" }), _jsx(Button, { onClick: navigateToClaimQueue, children: "Navigate to Claim Review Queue" }), _jsx(Button, { onClick: navigateToClaimTest, children: "Navigate to Claim Review Test" })] }), _jsxs("div", { children: [_jsx("h2", { children: "Debug Information" }), _jsx(Button, { onClick: () => window.location.reload(), children: "Reload Page" }), _jsx(Button, { onClick: () => {
                            const logs = checkDebugLogs();
                            const debugElement = document.getElementById('debug-logs');
                            if (debugElement) {
                                debugElement.textContent = JSON.stringify(logs, null, 2);
                            }
                        }, children: "Show Debug Logs" })] }), _jsx(DebugInfo, { id: "debug-logs", children: "Click \"Show Debug Logs\" to display debugging information" })] }));
};
export default DirectClaimTest;
