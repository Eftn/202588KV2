import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FiCpu, FiArrowRight, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
// Styled Components
const CanvasOverlay = styled(motion.div) `
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;
const CanvasContainer = styled(motion.div) `
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  width: 800px;
  max-width: 90vw;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;
const CanvasHeader = styled.div `
  padding: 16px 24px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  
  h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
  }
  
  button {
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    color: var(--slate-gray);
    
    &:hover {
      color: var(--charcoal-black);
    }
  }
`;
const CanvasContent = styled.div `
  padding: 24px;
  overflow-y: auto;
  flex: 1;
`;
const AgentList = styled.div `
  display: flex;
  flex-direction: column;
  gap: 16px;
`;
const AgentCard = styled.div `
  background-color: white;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  
  ${props => props.status === 'active' && `
    border-color: var(--azure-blue);
    box-shadow: 0 0 0 1px var(--azure-blue);
  `}
  
  ${props => props.status === 'completed' && `
    border-color: var(--success-green);
  `}
  
  ${props => props.status === 'error' && `
    border-color: var(--high-volume-red);
  `}
`;
const AgentHeader = styled.div `
  display: flex;
  align-items: center;
  gap: 12px;
`;
const AgentIcon = styled.div `
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  
  ${props => {
    switch (props.status) {
        case 'idle':
            return `
          background-color: #f0f0f0;
          color: var(--slate-gray);
        `;
        case 'active':
            return `
          background-color: var(--azure-blue);
          color: white;
        `;
        case 'completed':
            return `
          background-color: var(--success-green);
          color: white;
        `;
        case 'error':
            return `
          background-color: var(--high-volume-red);
          color: white;
        `;
        default:
            return '';
    }
}}
`;
const AgentInfo = styled.div `
  flex: 1;
  
  h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
  }
  
  p {
    margin: 4px 0 0;
    color: var(--slate-gray);
    font-size: 14px;
  }
`;
const AgentStatus = styled.div `
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  
  ${props => {
    switch (props.status) {
        case 'idle':
            return `
          background-color: #f0f0f0;
          color: var(--slate-gray);
        `;
        case 'active':
            return `
          background-color: var(--info-blue);
          color: white;
        `;
        case 'completed':
            return `
          background-color: var(--success-green);
          color: white;
        `;
        case 'error':
            return `
          background-color: var(--high-volume-red);
          color: white;
        `;
        default:
            return '';
    }
}}
`;
const AgentProgress = styled.div `
  height: 4px;
  background-color: #f0f0f0;
  border-radius: 2px;
  overflow: hidden;
`;
const ProgressBar = styled(motion.div) `
  height: 100%;
  background-color: var(--azure-blue);
  border-radius: 2px;
`;
const AgentLogs = styled.div `
  background-color: #f8f9fb;
  border-radius: 4px;
  padding: 12px;
  font-family: monospace;
  font-size: 12px;
  max-height: 120px;
  overflow-y: auto;
  
  .log-entry {
    margin-bottom: 4px;
    
    &:last-child {
      margin-bottom: 0;
    }
    
    .timestamp {
      color: var(--slate-gray);
      margin-right: 8px;
    }
  }
`;
const AgentFlow = styled.div `
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 16px 0;
  
  .flow-line {
    flex: 1;
    height: 2px;
    background-color: #e0e0e0;
    position: relative;
  }
  
  .flow-arrow {
    position: absolute;
    top: 50%;
    right: 0;
    transform: translate(50%, -50%);
    color: var(--slate-gray);
  }
`;
// Component
const AgentCanvas = ({ agents, title, onClose }) => {
    const [expandedAgents, setExpandedAgents] = useState([]);
    const toggleAgentExpanded = (agentId) => {
        setExpandedAgents(prev => prev.includes(agentId)
            ? prev.filter(id => id !== agentId)
            : [...prev, agentId]);
    };
    // Auto-expand active agents
    useEffect(() => {
        const activeAgentIds = agents
            .filter(agent => agent.status === 'active')
            .map(agent => agent.id);
        setExpandedAgents(prev => {
            const newExpanded = [...prev];
            activeAgentIds.forEach(id => {
                if (!newExpanded.includes(id)) {
                    newExpanded.push(id);
                }
            });
            return newExpanded;
        });
    }, [agents]);
    return (_jsx(CanvasOverlay, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, children: _jsxs(CanvasContainer, { initial: { y: 20, opacity: 0 }, animate: { y: 0, opacity: 1 }, exit: { y: 20, opacity: 0 }, transition: { delay: 0.1 }, children: [_jsxs(CanvasHeader, { children: [_jsxs("h2", { children: [title, " - Agent Canvas"] }), _jsx("button", { onClick: onClose, children: "\u00D7" })] }), _jsx(CanvasContent, { children: _jsx(AgentList, { children: agents.map((agent, index) => (_jsxs("div", { children: [_jsxs(AgentCard, { status: agent.status, onClick: () => toggleAgentExpanded(agent.id), children: [_jsxs(AgentHeader, { children: [_jsx(AgentIcon, { status: agent.status, children: agent.status === 'completed' ? (_jsx(FiCheckCircle, {})) : agent.status === 'error' ? (_jsx(FiAlertCircle, {})) : (_jsx(FiCpu, {})) }), _jsxs(AgentInfo, { children: [_jsx("h3", { children: agent.name }), _jsx("p", { children: agent.description })] }), _jsxs(AgentStatus, { status: agent.status, children: [agent.status === 'idle' && 'Waiting', agent.status === 'active' && 'Processing', agent.status === 'completed' && 'Completed', agent.status === 'error' && 'Error'] })] }), agent.status === 'active' && agent.progress !== undefined && (_jsx(AgentProgress, { children: _jsx(ProgressBar, { initial: { width: 0 }, animate: { width: `${agent.progress}%` }, transition: { duration: 0.5 } }) })), expandedAgents.includes(agent.id) && agent.logs && agent.logs.length > 0 && (_jsx(AgentLogs, { children: agent.logs.map((log, i) => (_jsxs("div", { className: "log-entry", children: [_jsx("span", { className: "timestamp", children: new Date().toISOString().slice(11, 19) }), log] }, i))) }))] }), index < agents.length - 1 && (_jsx(AgentFlow, { children: _jsx("div", { className: "flow-line", children: _jsx(FiArrowRight, { className: "flow-arrow" }) }) }))] }, agent.id))) }) })] }) }));
};
export default AgentCanvas;
