import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Settings, Play, Zap, ChevronLeft, RotateCcw, CheckCircle, Circle } from 'lucide-react';
import { useDemoStore, getDemoProgress, demoScenarios } from '../state/demoStore';
import { useNavigate } from 'react-router-dom';

interface RightDrawerPanelProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab?: 'settings' | 'ai-demo' | 'quick-launch';
}

const Overlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 998;
`;

const DrawerContainer = styled(motion.div)`
  position: fixed;
  top: 64px; /* Height of topbar */
  right: 0;
  width: 400px;
  height: calc(100vh - 64px);
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: -4px 0 20px rgba(0, 0, 0, 0.1);
  z-index: 999;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const DrawerHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
`;

const DrawerTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  padding: 8px;
  cursor: pointer;
  color: ${({ theme }) => theme.colors.textSecondary};
  border-radius: 6px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: ${({ theme }) => theme.colors.background};
    color: ${({ theme }) => theme.colors.text};
  }
`;

const TabContainer = styled.div`
  display: flex;
  padding: 0 24px;
  background: ${({ theme }) => theme.colors.background};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const Tab = styled.button<{ $active: boolean }>`
  flex: 1;
  padding: 16px;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  font-size: 14px;
  font-weight: 500;
  color: ${({ theme, $active }) => $active ? theme.colors.primary : theme.colors.textSecondary};
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  ${({ $active, theme }) => $active && `
    border-bottom-color: ${theme.colors.primary};
  `}

  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;

const DrawerContent = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 24px;
`;

const drawerVariants = {
  hidden: { x: '100%' },
  visible: {
    x: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30
    }
  },
  exit: {
    x: '100%',
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30
    }
  }
};

export const RightDrawerPanel: React.FC<RightDrawerPanelProps> = ({
  isOpen,
  onClose,
  activeTab = 'settings'
}) => {
  const [currentTab, setCurrentTab] = useState(activeTab);
  const drawerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    setCurrentTab(activeTab);
  }, [activeTab]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const getTabTitle = () => {
    switch (currentTab) {
      case 'settings':
        return 'Demo Settings';
      case 'ai-demo':
        return 'AI Demo Mode';
      case 'quick-launch':
        return 'Quick Launch';
      default:
        return 'Settings';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <Overlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleOverlayClick}
          />
          <DrawerContainer
            ref={drawerRef}
            variants={drawerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <DrawerHeader>
              <DrawerTitle>{getTabTitle()}</DrawerTitle>
              <CloseButton onClick={onClose} aria-label="Close drawer">
                <X size={20} />
              </CloseButton>
            </DrawerHeader>

            <TabContainer>
              <Tab
                $active={currentTab === 'settings'}
                onClick={() => setCurrentTab('settings')}
              >
                <Settings size={16} />
                Settings
              </Tab>
              <Tab
                $active={currentTab === 'ai-demo'}
                onClick={() => setCurrentTab('ai-demo')}
              >
                <Zap size={16} />
                AI Demo
              </Tab>
              <Tab
                $active={currentTab === 'quick-launch'}
                onClick={() => setCurrentTab('quick-launch')}
              >
                <Play size={16} />
                Quick Launch
              </Tab>
            </TabContainer>

            <DrawerContent>
              {currentTab === 'settings' && <DemoSettingsContent onClose={onClose} />}
              {currentTab === 'ai-demo' && <AIDemoContent />}
              {currentTab === 'quick-launch' && <QuickLaunchContent onClose={onClose} />}
            </DrawerContent>
          </DrawerContainer>
        </>
      )}
    </AnimatePresence>
  );
};

// Demo Settings Content
const DemoSettingsContent: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const {
    showTooltips,
    autoPlay,
    playbackSpeed,
    completedScenarios,
    setShowTooltips,
    setAutoPlay,
    setPlaybackSpeed,
    startDemo
  } = useDemoStore();

  const progress = getDemoProgress();

  const handleResetProgress = () => {
    if (window.confirm('Are you sure you want to reset all demo progress?')) {
      useDemoStore.setState({ completedScenarios: [] });
    }
  };

  const handleScenarioClick = (scenarioId: string) => {
    startDemo(scenarioId);
    onClose();
  };

  return (
    <SettingsContainer>
      <ProgressSection>
        <ProgressText>
          <ProgressLabel>Overall Progress</ProgressLabel>
          <ProgressValue>{progress.percentage}%</ProgressValue>
        </ProgressText>
        <ProgressBar>
          <ProgressFill $percentage={progress.percentage} />
        </ProgressBar>
        <ProgressText>
          <ProgressLabel>Completed</ProgressLabel>
          <ProgressValue>{progress.completed} of {progress.total} demos</ProgressValue>
        </ProgressText>
      </ProgressSection>

      <Section>
        <SectionTitle>Preferences</SectionTitle>

        <SettingRow>
          <SettingLabel>
            <SettingName>Show Tooltips</SettingName>
            <SettingDescription>Display helpful hints during demos</SettingDescription>
          </SettingLabel>
          <Toggle
            $active={showTooltips}
            onClick={() => setShowTooltips(!showTooltips)}
            aria-label="Toggle tooltips"
          />
        </SettingRow>

        <SettingRow>
          <SettingLabel>
            <SettingName>Auto-play</SettingName>
            <SettingDescription>Automatically advance through steps</SettingDescription>
          </SettingLabel>
          <Toggle
            $active={autoPlay}
            onClick={() => setAutoPlay(!autoPlay)}
            aria-label="Toggle auto-play"
          />
        </SettingRow>

        <SettingRow>
          <SettingLabel>
            <SettingName>Playback Speed</SettingName>
            <SettingDescription>Control demo animation speed</SettingDescription>
          </SettingLabel>
          <SpeedControl>
            <SpeedButton
              $active={playbackSpeed === 0.5}
              onClick={() => setPlaybackSpeed(0.5)}
            >
              0.5x
            </SpeedButton>
            <SpeedButton
              $active={playbackSpeed === 1}
              onClick={() => setPlaybackSpeed(1)}
            >
              1x
            </SpeedButton>
            <SpeedButton
              $active={playbackSpeed === 1.5}
              onClick={() => setPlaybackSpeed(1.5)}
            >
              1.5x
            </SpeedButton>
            <SpeedButton
              $active={playbackSpeed === 2}
              onClick={() => setPlaybackSpeed(2)}
            >
              2x
            </SpeedButton>
          </SpeedControl>
        </SettingRow>
      </Section>

      <Section>
        <SectionTitle>Available Demos</SectionTitle>
        <ScenarioList>
          {demoScenarios.slice(0, 6).map(scenario => {
            const isCompleted = completedScenarios.includes(scenario.id);
            return (
              <ScenarioItem
                key={scenario.id}
                $completed={isCompleted}
                onClick={() => handleScenarioClick(scenario.id)}
              >
                <ScenarioIcon $completed={isCompleted}>
                  {isCompleted ? <CheckCircle size={20} /> : <Circle size={20} />}
                </ScenarioIcon>
                <ScenarioInfo>
                  <ScenarioTitle>{scenario.name}</ScenarioTitle>
                  <ScenarioDuration>{scenario.estimatedTime}</ScenarioDuration>
                </ScenarioInfo>
                <Play size={16} color="#666" />
              </ScenarioItem>
            );
          })}
        </ScenarioList>
      </Section>

      <Section>
        <ResetButton onClick={handleResetProgress}>
          <RotateCcw size={16} />
          Reset All Progress
        </ResetButton>
      </Section>
    </SettingsContainer>
  );
};

// AI Demo Content
const AIDemoContent: React.FC = () => {
  const { startDemo } = useDemoStore();
  const navigate = useNavigate();

  const aiScenarios = [
    {
      id: 'high-denial-rate',
      title: 'High Denial Rate Scenario',
      description: 'Experience how AI identifies and prevents claim denials in real-time',
      metrics: { denialRate: '28%', atRisk: '$2.3M' }
    },
    {
      id: 'optimal-performance',
      title: 'Optimal Performance State',
      description: 'See how a well-optimized claims process operates with AI assistance',
      metrics: { approvalRate: '94%', saved: '$5.1M' }
    },
    {
      id: 'agent-productivity',
      title: 'Agent Productivity Focus',
      description: 'Monitor and improve agent performance with AI-powered insights',
      metrics: { agents: '45', efficiency: '+23%' }
    }
  ];

  const handleStartAIDemo = (scenarioId: string) => {
    startDemo(scenarioId);
    navigate('/revenue-intelligence-hub');
  };

  return (
    <AIContainer>
      <AIHeader>
        <AITitle>AI-Powered Demo Experience</AITitle>
        <AIDescription>
          Select a scenario to see how ClaimIQ's AI transforms your workflow
        </AIDescription>
      </AIHeader>

      <AIScenarioList>
        {aiScenarios.map(scenario => (
          <AIScenarioCard key={scenario.id} onClick={() => handleStartAIDemo(scenario.id)}>
            <AIScenarioTitle>{scenario.title}</AIScenarioTitle>
            <AIScenarioDescription>{scenario.description}</AIScenarioDescription>
            <AIMetrics>
              {Object.entries(scenario.metrics).map(([key, value]) => (
                <AIMetric key={key}>
                  <span>{key}:</span> {value}
                </AIMetric>
              ))}
            </AIMetrics>
          </AIScenarioCard>
        ))}
      </AIScenarioList>
    </AIContainer>
  );
};

// Quick Launch Content
const QuickLaunchContent: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const navigate = useNavigate();

  const quickLaunchItems = [
    {
      id: 'claim-score',
      title: 'ClaimIQ Score Generator',
      description: 'Generate claim scores and insights',
      route: '/ai-control-center'
    },
    {
      id: 'coding-accuracy',
      title: 'Coding Accuracy Reviewer',
      description: 'Review and validate coding accuracy',
      route: '/claims-trend-engine'
    },
    {
      id: 'eligibility',
      title: 'Eligibility Analyzer',
      description: 'Analyze patient eligibility',
      route: '/claimops-command-center'
    },
    {
      id: 'appeal-drafter',
      title: 'Appeal Auto-Drafter',
      description: 'Generate appeal drafts',
      route: '/clinical-appeals-studio'
    },
    {
      id: 'review-report',
      title: 'Final Review Report Agent',
      description: 'Generate comprehensive review reports',
      route: '/insights-exports-lab'
    }
  ];

  const handleQuickLaunch = (route: string) => {
    navigate(route);
    onClose();
  };

  return (
    <QuickLaunchContainer>
      <QuickLaunchList>
        {quickLaunchItems.map(item => (
          <QuickLaunchItem key={item.id} onClick={() => handleQuickLaunch(item.route)}>
            <QuickLaunchIcon>
              <Play size={20} />
            </QuickLaunchIcon>
            <QuickLaunchInfo>
              <QuickLaunchTitle>{item.title}</QuickLaunchTitle>
              <QuickLaunchDescription>{item.description}</QuickLaunchDescription>
            </QuickLaunchInfo>
            <ChevronLeft size={20} style={{ transform: 'rotate(180deg)' }} />
          </QuickLaunchItem>
        ))}
      </QuickLaunchList>
    </QuickLaunchContainer>
  );
};

// Styled components for settings content
const SettingsContainer = styled.div``;

const Section = styled.div`
  margin-bottom: 32px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 20px 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const SettingRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  
  &:last-child {
    border-bottom: none;
  }
`;

const SettingLabel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const SettingName = styled.span`
  font-size: 14px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
`;

const SettingDescription = styled.span`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Toggle = styled.button<{ $active: boolean }>`
  position: relative;
  width: 48px;
  height: 24px;
  background: ${({ theme, $active }) =>
    $active ? theme.colors.primary : theme.colors.border};
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.2s ease;
  
  &::after {
    content: '';
    position: absolute;
    top: 2px;
    left: ${({ $active }) => $active ? '26px' : '2px'};
    width: 20px;
    height: 20px;
    background: white;
    border-radius: 50%;
    transition: left 0.2s ease;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }
`;

const SpeedControl = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const SpeedButton = styled.button<{ $active: boolean }>`
  padding: 6px 12px;
  background: ${({ theme, $active }) =>
    $active ? theme.colors.primary : theme.colors.background};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.white : theme.colors.text};
  border: 1px solid ${({ theme, $active }) =>
    $active ? theme.colors.primary : theme.colors.border};
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme, $active }) =>
    $active ? theme.colors.primaryDark : theme.colors.border};
  }
`;

const ProgressSection = styled.div`
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 8px;
  background: ${({ theme }) => theme.colors.border};
  border-radius: 4px;
  overflow: hidden;
  margin: 12px 0;
`;

const ProgressFill = styled.div<{ $percentage: number }>`
  height: 100%;
  width: ${({ $percentage }) => $percentage}%;
  background: ${({ theme }) => theme.colors.primary};
  transition: width 0.3s ease;
`;

const ProgressText = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 14px;
`;

const ProgressLabel = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const ProgressValue = styled.span`
  color: ${({ theme }) => theme.colors.text};
  font-weight: 500;
`;

const ScenarioList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const ScenarioItem = styled.div<{ $completed: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.border};
    transform: translateX(4px);
  }
`;

const ScenarioIcon = styled.div<{ $completed: boolean }>`
  color: ${({ theme, $completed }) =>
    $completed ? theme.colors.successGreen : theme.colors.textSecondary};
`;

const ScenarioInfo = styled.div`
  flex: 1;
`;

const ScenarioTitle = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 2px;
`;

const ScenarioDuration = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const ResetButton = styled.button`
  width: 100%;
  padding: 12px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  color: ${({ theme }) => theme.colors.text};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.border};
    transform: translateY(-1px);
  }
`;

// AI Demo styled components
const AIContainer = styled.div``;

const AIHeader = styled.div`
  margin-bottom: 24px;
`;

const AITitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 8px 0;
`;

const AIDescription = styled.p`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0;
`;

const AIScenarioList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const AIScenarioCard = styled.div`
  background: ${({ theme }) => theme.colors.backgroundLight};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
`;

const AIScenarioTitle = styled.h4`
  font-size: 16px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 8px 0;
`;

const AIScenarioDescription = styled.p`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0 0 12px 0;
`;

const AIMetrics = styled.div`
  display: flex;
  gap: 16px;
`;

const AIMetric = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
  
  span {
    font-weight: 600;
    color: ${({ theme }) => theme.colors.text};
    text-transform: capitalize;
  }
`;

// Quick Launch styled components
const QuickLaunchContainer = styled.div``;

const QuickLaunchList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const QuickLaunchItem = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    transform: translateX(4px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
`;

const QuickLaunchIcon = styled.div`
  width: 40px;
  height: 40px;
  background: ${({ theme }) => theme.colors.primary}10;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.primary};
`;

const QuickLaunchInfo = styled.div`
  flex: 1;
`;

const QuickLaunchTitle = styled.h4`
  font-size: 14px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 4px 0;
`;

const QuickLaunchDescription = styled.p`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0;
`;

export default RightDrawerPanel;