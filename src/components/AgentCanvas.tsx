import { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FiCpu, FiActivity, FiArrowRight, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';

// Types
export interface Agent {
  id: string;
  name: string;
  status: 'idle' | 'active' | 'completed' | 'error';
  description: string;
  progress?: number;
  logs?: string[];
}

export interface AgentCanvasProps {
  agents: Agent[];
  title: string;
  onClose: () => void;
}

// Styled Components
const CanvasOverlay = styled(motion.div)`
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

const CanvasContainer = styled(motion.div)`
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

const CanvasHeader = styled.div`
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

const CanvasContent = styled.div`
  padding: 24px;
  overflow-y: auto;
  flex: 1;
`;

const AgentList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const AgentCard = styled.div<{ status: string }>`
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

const AgentHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const AgentIcon = styled.div<{ status: string }>`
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

const AgentInfo = styled.div`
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

const AgentStatus = styled.div<{ status: string }>`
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

const AgentProgress = styled.div`
  height: 4px;
  background-color: #f0f0f0;
  border-radius: 2px;
  overflow: hidden;
`;

const ProgressBar = styled(motion.div)`
  height: 100%;
  background-color: var(--azure-blue);
  border-radius: 2px;
`;

const AgentLogs = styled.div`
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

const AgentFlow = styled.div`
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
const AgentCanvas: React.FC<AgentCanvasProps> = ({ agents, title, onClose }) => {
  const [expandedAgents, setExpandedAgents] = useState<string[]>([]);
  
  const toggleAgentExpanded = (agentId: string) => {
    setExpandedAgents(prev => 
      prev.includes(agentId) 
        ? prev.filter(id => id !== agentId)
        : [...prev, agentId]
    );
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
  
  return (
    <CanvasOverlay
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <CanvasContainer
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 20, opacity: 0 }}
        transition={{ delay: 0.1 }}
      >
        <CanvasHeader>
          <h2>{title} - Agent Canvas</h2>
          <button onClick={onClose}>&times;</button>
        </CanvasHeader>
        
        <CanvasContent>
          <AgentList>
            {agents.map((agent, index) => (
              <div key={agent.id}>
                <AgentCard 
                  status={agent.status}
                  onClick={() => toggleAgentExpanded(agent.id)}
                >
                  <AgentHeader>
                    <AgentIcon status={agent.status}>
                      {agent.status === 'completed' ? (
                        <FiCheckCircle />
                      ) : agent.status === 'error' ? (
                        <FiAlertCircle />
                      ) : (
                        <FiCpu />
                      )}
                    </AgentIcon>
                    
                    <AgentInfo>
                      <h3>{agent.name}</h3>
                      <p>{agent.description}</p>
                    </AgentInfo>
                    
                    <AgentStatus status={agent.status}>
                      {agent.status === 'idle' && 'Waiting'}
                      {agent.status === 'active' && 'Processing'}
                      {agent.status === 'completed' && 'Completed'}
                      {agent.status === 'error' && 'Error'}
                    </AgentStatus>
                  </AgentHeader>
                  
                  {agent.status === 'active' && agent.progress !== undefined && (
                    <AgentProgress>
                      <ProgressBar
                        initial={{ width: 0 }}
                        animate={{ width: `${agent.progress}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </AgentProgress>
                  )}
                  
                  {expandedAgents.includes(agent.id) && agent.logs && agent.logs.length > 0 && (
                    <AgentLogs>
                      {agent.logs.map((log, i) => (
                        <div key={i} className="log-entry">
                          <span className="timestamp">{new Date().toISOString().slice(11, 19)}</span>
                          {log}
                        </div>
                      ))}
                    </AgentLogs>
                  )}
                </AgentCard>
                
                {index < agents.length - 1 && (
                  <AgentFlow>
                    <div className="flow-line">
                      <FiArrowRight className="flow-arrow" />
                    </div>
                  </AgentFlow>
                )}
              </div>
            ))}
          </AgentList>
        </CanvasContent>
      </CanvasContainer>
    </CanvasOverlay>
  );
};

export default AgentCanvas;