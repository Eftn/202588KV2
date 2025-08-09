import React, { useEffect, useState, useRef } from 'react';
import styled from 'styled-components';
import { useKokaviyahsGuard } from '../hooks/useKokaviyahsGuard';

const StatusBanner = styled.div<{ $active: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: ${props => props.$active ? '#10b981' : '#ef4444'};
  color: white;
  padding: 8px 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  z-index: 9999;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
`;

const StatusIcon = styled.span`
  font-size: 18px;
`;

const StatusDetails = styled.div`
  position: fixed;
  top: 40px;
  right: 20px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  max-width: 300px;
  z-index: 9998;
`;

const CloseButton = styled.button`
  position: absolute;
  top: 8px;
  right: 8px;
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #6b7280;
  padding: 4px;
  line-height: 1;
  
  &:hover {
    color: #111827;
  }
`;

const Backdrop = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.1);
  z-index: 9997;
`;

const DetailRow = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
  font-size: 12px;
  
  &:not(:last-child) {
    border-bottom: 1px solid #f3f4f6;
  }
`;

const Label = styled.span`
  color: #6b7280;
`;

const Value = styled.span`
  color: #111827;
  font-weight: 500;
`;

export const KokaviyahsGuardStatus: React.FC = () => {
  const { isConnected, systemHealth, agentStatuses } = useKokaviyahsGuard();
  const [showDetails, setShowDetails] = useState(false);
  const [authAgentsStatus, setAuthAgentsStatus] = useState<any>({});
  const detailsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check authentication agents specifically
    const checkAuthAgents = async () => {
      try {
        const { kokaviyahsGuard } = await import('../agents/KokaviyahsGuard');
        const status = kokaviyahsGuard.getSystemStatus();
        
        console.log('[KokaviyahsGuardStatus] System Status:', status);
        
        // Check for authentication layer agents
        const authAgents = {
          identityVerification: false,
          accessControl: false,
          requestRouter: false,
          sessionManager: false
        };
        
        if (status.agentStatuses) {
          // Look for authentication agents in the status
          status.agentStatuses.forEach((agentMap: any) => {
            agentMap.forEach((agents: any, layer: string) => {
              if (layer === 'authentication' || layer === 'auth') {
                agents.forEach((agent: any) => {
                  if (agent.name.includes('IdentityVerification')) authAgents.identityVerification = true;
                  if (agent.name.includes('AccessControl')) authAgents.accessControl = true;
                  if (agent.name.includes('RequestRouter')) authAgents.requestRouter = true;
                  if (agent.name.includes('SessionManager')) authAgents.sessionManager = true;
                });
              }
            });
          });
        }
        
        setAuthAgentsStatus(authAgents);
        
        // Log authentication layer status
        console.log('[KokaviyahsGuardStatus] Authentication Agents:', authAgents);
        console.log('[KokaviyahsGuardStatus] Auth Layer Active:', 
          Object.values(authAgents).some(v => v));
        
      } catch (error) {
        console.error('[KokaviyahsGuardStatus] Error checking auth agents:', error);
      }
    };
    
    checkAuthAgents();
    
    // Check every 5 seconds
    const interval = setInterval(checkAuthAgents, 5000);
    return () => clearInterval(interval);
  }, []);

  // Log status changes
  useEffect(() => {
    console.log('[KokaviyahsGuardStatus] Connection status:', isConnected);
    console.log('[KokaviyahsGuardStatus] System health:', systemHealth);
  }, [isConnected, systemHealth]);

  return (
    <>
      <StatusBanner
        $active={isConnected}
        onClick={() => setShowDetails(!showDetails)}
        style={{ cursor: 'pointer' }}
      >
        <StatusIcon>🛡️</StatusIcon>
        <span>KokaviYAH's Guard {isConnected ? 'Active' : 'Inactive'}</span>
        {isConnected && systemHealth && (
          <span style={{ fontSize: '12px', opacity: 0.9 }}>
            ({systemHealth.activeAgents || 0} agents active)
          </span>
        )}
      </StatusBanner>
      
      {showDetails && (
        <>
          <Backdrop onClick={() => setShowDetails(false)} />
          <StatusDetails ref={detailsRef}>
            <CloseButton onClick={() => setShowDetails(false)}>×</CloseButton>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '16px' }}>
              KokaviYAH's Guard Status
            </h3>
          
          <DetailRow>
            <Label>Connection:</Label>
            <Value>{isConnected ? '✅ Connected' : '❌ Disconnected'}</Value>
          </DetailRow>
          
          {systemHealth && (
            <>
              <DetailRow>
                <Label>Total Agents:</Label>
                <Value>{systemHealth.totalAgents || 0}</Value>
              </DetailRow>
              
              <DetailRow>
                <Label>Active Agents:</Label>
                <Value>{systemHealth.activeAgents || 0}</Value>
              </DetailRow>
              
              <DetailRow>
                <Label>Response Time:</Label>
                <Value>{systemHealth.avgResponseTime || 0}ms</Value>
              </DetailRow>
              
              <DetailRow>
                <Label>Error Rate:</Label>
                <Value>{systemHealth.errorRate || 0}%</Value>
              </DetailRow>
            </>
          )}
          
          <h4 style={{ margin: '12px 0 8px 0', fontSize: '14px' }}>
            Authentication Layer
          </h4>
          
          <DetailRow>
            <Label>Identity Verification:</Label>
            <Value>{authAgentsStatus.identityVerification ? '✅' : '❌'}</Value>
          </DetailRow>
          
          <DetailRow>
            <Label>Access Control:</Label>
            <Value>{authAgentsStatus.accessControl ? '✅' : '❌'}</Value>
          </DetailRow>
          
          <DetailRow>
            <Label>Request Router:</Label>
            <Value>{authAgentsStatus.requestRouter ? '✅' : '❌'}</Value>
          </DetailRow>
          
          <DetailRow>
            <Label>Session Manager:</Label>
            <Value>{authAgentsStatus.sessionManager ? '✅' : '❌'}</Value>
          </DetailRow>
          </StatusDetails>
        </>
      )}
    </>
  );
};