import React, { useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlay, FiPause, FiSkipForward, FiX, FiInfo, FiCpu, FiActivity } from 'react-icons/fi';
import useDemoStore from '../state/demoStore';
import io from 'socket.io-client';

const DemoBarContainer = styled(motion.div)`
  position: fixed;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  padding: 1rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  z-index: 1000;
  max-width: 90vw;
`;

const StepInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 300px;
`;

const StepTitle = styled.div`
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const StepDescription = styled.div`
  font-size: 0.75rem;
  color: ${props => props.theme.colors.textSecondary};
`;

const StepProgress = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.5rem;
`;

const ProgressBar = styled.div`
  flex: 1;
  height: 4px;
  background: ${props => props.theme.colors.border};
  border-radius: 2px;
  overflow: hidden;
`;

const ProgressFill = styled(motion.div)`
  height: 100%;
  background: ${props => props.theme.colors.primary};
  border-radius: 2px;
`;

const ProgressText = styled.span`
  font-size: 0.75rem;
  color: ${props => props.theme.colors.textSecondary};
  white-space: nowrap;
`;

const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ControlButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  color: ${props => props.theme.colors.text};
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: ${props => props.theme.colors.primary}20;
    border-color: ${props => props.theme.colors.primary};
    color: ${props => props.theme.colors.primary};
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const CloseButton = styled(ControlButton)`
  margin-left: 0.5rem;
  
  &:hover {
    background: ${props => props.theme.colors.error}20;
    border-color: ${props => props.theme.colors.error};
    color: ${props => props.theme.colors.error};
  }
`;

const AgentIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  color: ${props => props.theme.colors.primary};
  margin-top: 0.25rem;
`;

const PulsingDot = styled(motion.div)`
  width: 8px;
  height: 8px;
  background: ${props => props.theme.colors.primary};
  border-radius: 50%;
`;

export const DemoBar: React.FC = () => {
  const {
    isActive,
    isPlaying,
    currentStep,
    currentScenario,
    togglePlayPause,
    nextStep,
    endDemo,
    previousStep,
    activeUseCase,
    useCaseProgress,
    useCaseStatus,
    activeAgents,
    setActiveUseCase,
    updateUseCaseProgress,
    updateUseCaseStatus,
    updateActiveAgents
  } = useDemoStore();

  // Set up WebSocket listeners for use case progress
  useEffect(() => {
    if (!activeUseCase) return;

    const socket = io('http://localhost:3001', {
      transports: ['websocket'],
      reconnection: true
    });

    // Listen for use case status updates
    socket.on('usecase:status', (data: any) => {
      if (data.useCaseId === activeUseCase) {
        updateUseCaseStatus(data.status);
        if (data.progress !== undefined) {
          updateUseCaseProgress(data.progress);
        }
      }
    });

    // Listen for use case progress updates
    socket.on('usecase:progress', (data: any) => {
      if (data.useCaseId === activeUseCase) {
        updateUseCaseProgress(data.progress);
      }
    });

    // Listen for agent updates
    socket.on('agent:status', (data: any) => {
      // Update agent status in the active agents list
      updateActiveAgents(
        activeAgents.map(agent =>
          agent.id === data.agentId
            ? { ...agent, status: data.status, progress: data.progress || agent.progress }
            : agent
        )
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [activeUseCase, activeAgents, updateUseCaseProgress, updateUseCaseStatus, updateActiveAgents]);

  if (!isActive || (!currentScenario && !activeUseCase)) return null;

  // Determine what to display
  const isUseCaseMode = !!activeUseCase;
  const displayTitle = isUseCaseMode
    ? `Use Case: ${activeUseCase}`
    : `Demo: ${currentScenario}`;

  const displayProgress = isUseCaseMode
    ? useCaseProgress
    : ((currentStep + 1) / 5) * 100;

  const totalSteps = isUseCaseMode
    ? activeAgents.length || 1
    : 5;

  const currentStepDisplay = isUseCaseMode
    ? activeAgents.filter(a => a.status === 'completed').length
    : currentStep + 1;

  // Get active agent info
  const activeAgent = activeAgents.find(a => a.status === 'running' || a.status === 'active');

  return (
    <DemoBarContainer
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 100 }}
      transition={{ duration: 0.3 }}
    >
      <StepInfo>
        <StepTitle>
          {isUseCaseMode ? (
            <>
              <FiCpu size={14} />
              {useCaseStatus === 'running' ? 'Executing' :
                useCaseStatus === 'completed' ? 'Completed' :
                  useCaseStatus === 'error' ? 'Error' : 'Ready'}
            </>
          ) : (
            <>
              <FiInfo size={14} />
              Step {currentStepDisplay}
            </>
          )}
        </StepTitle>
        <StepDescription>
          {displayTitle}
        </StepDescription>
        {isUseCaseMode && activeAgent && (
          <AgentIndicator>
            <PulsingDot
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <FiActivity size={12} />
            {activeAgent.name}
          </AgentIndicator>
        )}
        <StepProgress>
          <ProgressBar>
            <ProgressFill
              initial={{ width: 0 }}
              animate={{ width: `${displayProgress}%` }}
              transition={{ duration: 0.3 }}
            />
          </ProgressBar>
          <ProgressText>
            {isUseCaseMode
              ? `${Math.round(displayProgress)}%`
              : `${currentStepDisplay} / ${totalSteps}`
            }
          </ProgressText>
        </StepProgress>
      </StepInfo>

      <Controls>
        {!isUseCaseMode && (
          <>
            <ControlButton
              onClick={previousStep}
              disabled={currentStep === 0}
              title="Previous Step"
            >
              <FiSkipForward size={16} style={{ transform: 'rotate(180deg)' }} />
            </ControlButton>

            <ControlButton
              onClick={togglePlayPause}
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <FiPause size={16} /> : <FiPlay size={16} />}
            </ControlButton>

            <ControlButton
              onClick={nextStep}
              disabled={currentStep >= totalSteps - 1}
              title="Next Step"
            >
              <FiSkipForward size={16} />
            </ControlButton>
          </>
        )}

        <CloseButton
          onClick={() => {
            if (isUseCaseMode) {
              setActiveUseCase(null);
            }
            endDemo();
          }}
          title={isUseCaseMode ? "Close Progress" : "Exit Demo"}
        >
          <FiX size={16} />
        </CloseButton>
      </Controls>
    </DemoBarContainer>
  );
};

export default DemoBar;