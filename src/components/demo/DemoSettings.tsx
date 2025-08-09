import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings,
  Play,
  Zap,
  Eye,
  EyeOff,
  RotateCcw,
  CheckCircle,
  Circle,
  X
} from 'lucide-react';
import { useDemoStore, getDemoProgress, demoScenarios } from '../../state/demoStore';

const SettingsContainer = styled.div`
  position: fixed;
  top: 80px;
  right: 24px;
  width: 360px;
  max-height: calc(100vh - 120px);
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  box-shadow: ${({ theme }) => theme.colors.shadowLg};
  z-index: 1050;
  display: flex;
  flex-direction: column;
`;

const Header = styled.div`
  padding: 20px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const Title = styled.h2`
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Subtitle = styled.p`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0;
`;

const Content = styled.div`
  padding: 20px;
  overflow-y: auto;
  flex: 1;
`;

const Section = styled.div`
  margin-bottom: 24px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionTitle = styled.h3`
  font-size: 14px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 12px 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const SettingRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.backgroundLight};
  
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
    $active ? theme.colors.primary : theme.colors.backgroundLight};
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
  padding: 4px 12px;
  background: ${({ theme, $active }) =>
    $active ? theme.colors.primary : theme.colors.backgroundLight};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.white : theme.colors.text};
  border: none;
  border-radius: 4px;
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

export const DemoSettings: React.FC<{ onClose: () => void }> = ({ onClose }) => {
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
      // Reset completed scenarios
      useDemoStore.setState({ completedScenarios: [] });
    }
  };

  const handleScenarioClick = (scenarioId: string) => {
    startDemo(scenarioId);
    onClose();
  };

  return (
    <SettingsContainer>
      <Header>
        <Title>
          <Settings size={20} />
          Demo Settings
        </Title>
        <Subtitle>Customize your interactive demo experience</Subtitle>
      </Header>

      <Content>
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
      </Content>
    </SettingsContainer>
  );
};

// Settings toggle button
const ToggleButton = styled(motion.button)`
  position: fixed;
  bottom: 24px;
  right: 320px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  padding: 12px 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-weight: 600;
  box-shadow: ${({ theme }) => theme.colors.shadowMd};
  z-index: 999;
  
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundLight};
    transform: translateY(-2px);
  }
`;

export const DemoSettingsToggle: React.FC = () => {
  const [showSettings, setShowSettings] = React.useState(false);

  return (
    <>
      <ToggleButton
        onClick={() => setShowSettings(!showSettings)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Settings size={20} />
        Demo Settings
      </ToggleButton>

      {showSettings && (
        <DemoSettings onClose={() => setShowSettings(false)} />
      )}
    </>
  );
};