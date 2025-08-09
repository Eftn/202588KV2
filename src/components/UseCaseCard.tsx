import { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FiPlay, FiDownload, FiRefreshCw, FiEye } from 'react-icons/fi';
import { motion } from 'framer-motion';

// Types
export type UseCaseStatus = 'idle' | 'running' | 'completed' | 'error';

export interface UseCaseProps {
  id: string;
  title: string;
  description: string;
  status: UseCaseStatus;
  icon?: React.ReactNode;
  onLaunch: (id: string) => void;
  onViewLogs?: (id: string) => void;
  onExport?: (id: string) => void;
  onReset?: (id: string) => void;
}

// Styled Components
const Card = styled.div`
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  padding: 20px;
  height: 100%;
  display: flex;
  flex-direction: column;
  transition: all 0.2s ease;
  
  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
  }
`;

const CardHeader = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  
  .icon {
    width: 40px;
    height: 40px;
    border-radius: 8px;
    background-color: var(--azure-blue);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    margin-right: 12px;
  }
  
  .title-area {
    flex: 1;
    
    h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
    }
  }
`;

const StatusBadge = styled.div<{ status: UseCaseStatus }>`
  display: inline-flex;
  align-items: center;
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
      case 'running':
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

const Description = styled.p`
  color: var(--slate-gray);
  font-size: 14px;
  margin-bottom: 20px;
  flex: 1;
`;

const CardFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: auto;
`;

const PrimaryButton = styled.button`
  background-color: var(--azure-blue);
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  font-weight: 500;
  display: flex;
  align-items: center;
  
  svg {
    margin-right: 8px;
  }
  
  &:hover {
    background-color: #1a73e8;
  }
  
  &:disabled {
    background-color: #a0c4f1;
    cursor: not-allowed;
  }
`;

const SecondaryActions = styled.div`
  display: flex;
  gap: 8px;
`;

const IconButton = styled.button`
  background: none;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--slate-gray);
  
  &:hover {
    background-color: var(--cool-white);
  }
  
  &:disabled {
    color: #ccc;
    cursor: not-allowed;
  }
`;

const ProgressIndicator = styled(motion.div)`
  height: 4px;
  background-color: var(--azure-blue);
  border-radius: 2px;
  margin-top: 12px;
`;

// Component
const UseCaseCard: React.FC<UseCaseProps> = ({
  id,
  title,
  description,
  status,
  icon,
  onLaunch,
  onViewLogs,
  onExport,
  onReset
}) => {
  const [progress, setProgress] = useState(0);
  
  // Simulate progress when status is running
  useEffect(() => {
    if (status === 'running') {
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 5;
        });
      }, 500);
      
      return () => clearInterval(interval);
    } else {
      setProgress(0);
    }
  }, [status]);
  
  return (
    <Card>
      <CardHeader>
        <div className="icon">
          {icon || <FiPlay />}
        </div>
        <div className="title-area">
          <h3>{title}</h3>
        </div>
        <StatusBadge status={status}>
          {status === 'idle' && 'Ready'}
          {status === 'running' && 'Running'}
          {status === 'completed' && 'Completed'}
          {status === 'error' && 'Error'}
        </StatusBadge>
      </CardHeader>
      
      <Description>{description}</Description>
      
      {status === 'running' && (
        <ProgressIndicator
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5 }}
        />
      )}
      
      <CardFooter>
        <PrimaryButton 
          onClick={() => onLaunch(id)}
          disabled={status === 'running'}
        >
          {status === 'completed' ? 'View Results' : 'Run Demo'}
        </PrimaryButton>
        
        <SecondaryActions>
          {onViewLogs && (
            <IconButton 
              onClick={() => onViewLogs(id)}
              title="View Logs"
            >
              <FiEye />
            </IconButton>
          )}
          
          {onExport && (
            <IconButton 
              onClick={() => onExport(id)}
              title="Export Results"
              disabled={status !== 'completed'}
            >
              <FiDownload />
            </IconButton>
          )}
          
          {onReset && (
            <IconButton 
              onClick={() => onReset(id)}
              title="Reset"
              disabled={status === 'idle' || status === 'running'}
            >
              <FiRefreshCw />
            </IconButton>
          )}
        </SecondaryActions>
      </CardFooter>
    </Card>
  );
};

export default UseCaseCard;