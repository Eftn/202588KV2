import React, { useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
// Temporarily disabled due to initialization issues
// import { claimDebugger } from '../utils/claimReviewDebugger';

const Container = styled.div`
  padding: 24px;
  max-width: 800px;
  margin: 0 auto;
`;

const Title = styled.h1`
  font-size: 24px;
  margin-bottom: 24px;
`;

const Button = styled.button`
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

const DebugInfo = styled.pre`
  background: #f3f4f6;
  padding: 16px;
  border-radius: 8px;
  margin-top: 24px;
  overflow-x: auto;
`;

const DirectClaimTest: React.FC = () => {
  const navigate = useNavigate();
  
  useEffect(() => {
    console.log('[DirectClaimTest] Component mounted');
    
    // Debugger temporarily disabled due to initialization issues
    // try {
    //   if (typeof claimDebugger.initialize === 'function') {
    //     claimDebugger.initialize();
    //   }
    //   claimDebugger.log('DirectClaimTest mounted');
    //   claimDebugger.checkRouteAccess();
    // } catch (error) {
    //   console.warn('[DirectClaimTest] Debugger initialization failed:', error);
    // }
    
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
    // claimDebugger.log('Navigation attempt to /claim-review-queue');
    navigate('/claim-review-queue');
  };
  
  const navigateToClaimTest = () => {
    console.log('[DirectClaimTest] Attempting navigation to /claim-review-test');
    // claimDebugger.log('Navigation attempt to /claim-review-test');
    navigate('/claim-review-test');
  };
  
  const checkDebugLogs = () => {
    // const logs = claimDebugger.getLogs();
    const logs = ['Debugger temporarily disabled'];
    console.log('[DirectClaimTest] Debug logs:', logs);
    return logs;
  };
  
  return (
    <Container>
      <Title>Direct Claim Navigation Test</Title>
      
      <div>
        <h2>Navigation Tests</h2>
        <Button onClick={navigateToClaimQueue}>
          Navigate to Claim Review Queue
        </Button>
        <Button onClick={navigateToClaimTest}>
          Navigate to Claim Review Test
        </Button>
      </div>
      
      <div>
        <h2>Debug Information</h2>
        <Button onClick={() => window.location.reload()}>
          Reload Page
        </Button>
        <Button onClick={() => {
          const logs = checkDebugLogs();
          const debugElement = document.getElementById('debug-logs');
          if (debugElement) {
            debugElement.textContent = JSON.stringify(logs, null, 2);
          }
        }}>
          Show Debug Logs
        </Button>
      </div>
      
      <DebugInfo id="debug-logs">
        Click "Show Debug Logs" to display debugging information
      </DebugInfo>
    </Container>
  );
};

export default DirectClaimTest;