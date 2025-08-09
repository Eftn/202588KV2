import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState, useRef } from 'react';
import styled from 'styled-components';
import { useKokaviyahsGuard } from '../hooks/useKokaviyahsGuard';
const StatusBanner = styled.div `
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
const StatusIcon = styled.span `
  font-size: 18px;
`;
const StatusDetails = styled.div `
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
const CloseButton = styled.button `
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
const Backdrop = styled.div `
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.1);
  z-index: 9997;
`;
const DetailRow = styled.div `
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
  font-size: 12px;
  
  &:not(:last-child) {
    border-bottom: 1px solid #f3f4f6;
  }
`;
const Label = styled.span `
  color: #6b7280;
`;
const Value = styled.span `
  color: #111827;
  font-weight: 500;
`;
export const KokaviyahsGuardStatus = () => {
    const { isConnected, systemHealth, agentStatuses } = useKokaviyahsGuard();
    const [showDetails, setShowDetails] = useState(false);
    const [authAgentsStatus, setAuthAgentsStatus] = useState({});
    const detailsRef = useRef(null);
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
                    status.agentStatuses.forEach((agentMap) => {
                        agentMap.forEach((agents, layer) => {
                            if (layer === 'authentication' || layer === 'auth') {
                                agents.forEach((agent) => {
                                    if (agent.name.includes('IdentityVerification'))
                                        authAgents.identityVerification = true;
                                    if (agent.name.includes('AccessControl'))
                                        authAgents.accessControl = true;
                                    if (agent.name.includes('RequestRouter'))
                                        authAgents.requestRouter = true;
                                    if (agent.name.includes('SessionManager'))
                                        authAgents.sessionManager = true;
                                });
                            }
                        });
                    });
                }
                setAuthAgentsStatus(authAgents);
                // Log authentication layer status
                console.log('[KokaviyahsGuardStatus] Authentication Agents:', authAgents);
                console.log('[KokaviyahsGuardStatus] Auth Layer Active:', Object.values(authAgents).some(v => v));
            }
            catch (error) {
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
    return (_jsxs(_Fragment, { children: [_jsxs(StatusBanner, { "$active": isConnected, onClick: () => setShowDetails(!showDetails), style: { cursor: 'pointer' }, children: [_jsx(StatusIcon, { children: "\uD83D\uDEE1\uFE0F" }), _jsxs("span", { children: ["KokaviYAH's Guard ", isConnected ? 'Active' : 'Inactive'] }), isConnected && systemHealth && (_jsxs("span", { style: { fontSize: '12px', opacity: 0.9 }, children: ["(", systemHealth.activeAgents || 0, " agents active)"] }))] }), showDetails && (_jsxs(_Fragment, { children: [_jsx(Backdrop, { onClick: () => setShowDetails(false) }), _jsxs(StatusDetails, { ref: detailsRef, children: [_jsx(CloseButton, { onClick: () => setShowDetails(false), children: "\u00D7" }), _jsx("h3", { style: { margin: '0 0 12px 0', fontSize: '16px' }, children: "KokaviYAH's Guard Status" }), _jsxs(DetailRow, { children: [_jsx(Label, { children: "Connection:" }), _jsx(Value, { children: isConnected ? '✅ Connected' : '❌ Disconnected' })] }), systemHealth && (_jsxs(_Fragment, { children: [_jsxs(DetailRow, { children: [_jsx(Label, { children: "Total Agents:" }), _jsx(Value, { children: systemHealth.totalAgents || 0 })] }), _jsxs(DetailRow, { children: [_jsx(Label, { children: "Active Agents:" }), _jsx(Value, { children: systemHealth.activeAgents || 0 })] }), _jsxs(DetailRow, { children: [_jsx(Label, { children: "Response Time:" }), _jsxs(Value, { children: [systemHealth.avgResponseTime || 0, "ms"] })] }), _jsxs(DetailRow, { children: [_jsx(Label, { children: "Error Rate:" }), _jsxs(Value, { children: [systemHealth.errorRate || 0, "%"] })] })] })), _jsx("h4", { style: { margin: '12px 0 8px 0', fontSize: '14px' }, children: "Authentication Layer" }), _jsxs(DetailRow, { children: [_jsx(Label, { children: "Identity Verification:" }), _jsx(Value, { children: authAgentsStatus.identityVerification ? '✅' : '❌' })] }), _jsxs(DetailRow, { children: [_jsx(Label, { children: "Access Control:" }), _jsx(Value, { children: authAgentsStatus.accessControl ? '✅' : '❌' })] }), _jsxs(DetailRow, { children: [_jsx(Label, { children: "Request Router:" }), _jsx(Value, { children: authAgentsStatus.requestRouter ? '✅' : '❌' })] }), _jsxs(DetailRow, { children: [_jsx(Label, { children: "Session Manager:" }), _jsx(Value, { children: authAgentsStatus.sessionManager ? '✅' : '❌' })] })] })] }))] }));
};
