import React, { useState, useEffect, useCallback } from 'react';
import styled, { keyframes } from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  ChevronRight,
  Monitor,
  Smartphone,
  Tablet,
  Eye,
  MousePointer,
  Info
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDemoStore } from '../../state/demoStore';

// Animation keyframes
const pulse = keyframes`
  0% {
    box-shadow: 0 0 0 0 rgba(0, 102, 204, 0.7);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(0, 102, 204, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(0, 102, 204, 0);
  }
`;

const cursorMove = keyframes`
  0% { transform: translate(0, 0); }
  25% { transform: translate(100px, 50px); }
  50% { transform: translate(200px, 100px); }
  75% { transform: translate(150px, 150px); }
  100% { transform: translate(0, 0); }
`;

// Styled components
const DemoContainer = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  pointer-events: none;
`;

const DemoOverlay = styled(motion.div)`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  pointer-events: auto;
`;

const DemoControls = styled(motion.div)`
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: ${({ theme }) => theme.colors.shadowLg};
  pointer-events: auto;
`;

const ControlButton = styled.button<{ $primary?: boolean }>`
  background: ${({ theme, $primary }) =>
    $primary ? theme.colors.primary : theme.colors.backgroundLight};
  color: ${({ theme, $primary }) =>
    $primary ? theme.colors.white : theme.colors.text};
  border: none;
  border-radius: 8px;
  padding: 8px 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme, $primary }) =>
    $primary ? theme.colors.primaryDark : theme.colors.border};
    transform: translateY(-1px);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const ProgressBar = styled.div`
  width: 200px;
  height: 4px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 2px;
  overflow: hidden;
`;

const ProgressFill = styled.div<{ $progress: number }>`
  height: 100%;
  width: ${({ $progress }) => $progress}%;
  background: ${({ theme }) => theme.colors.primary};
  transition: width 0.3s ease;
`;

const StepIndicator = styled.div`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 14px;
  font-weight: 500;
`;

const Spotlight = styled(motion.div) <{ $x: number; $y: number; $width: number; $height: number }>`
  position: absolute;
  left: ${({ $x }) => $x}px;
  top: ${({ $y }) => $y}px;
  width: ${({ $width }) => $width}px;
  height: ${({ $height }) => $height}px;
  border: 2px solid ${({ theme }) => theme.colors.primary};
  border-radius: 8px;
  pointer-events: none;
  animation: ${pulse} 2s infinite;
`;

const Tooltip = styled(motion.div) <{ $x: number; $y: number }>`
  position: absolute;
  left: ${({ $x }) => $x}px;
  top: ${({ $y }) => $y}px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 16px;
  max-width: 300px;
  box-shadow: ${({ theme }) => theme.colors.shadowLg};
  pointer-events: auto;
`;

const TooltipArrow = styled.div<{ $position: 'top' | 'bottom' | 'left' | 'right' }>`
  position: absolute;
  width: 0;
  height: 0;
  border-style: solid;
  
  ${({ $position }) => {
    switch ($position) {
      case 'top':
        return `
          bottom: 100%;
          left: 50%;
          transform: translateX(-50%);
          border-width: 0 8px 8px 8px;
          border-color: transparent transparent #fff transparent;
        `;
      case 'bottom':
        return `
          top: 100%;
          left: 50%;
          transform: translateX(-50%);
          border-width: 8px 8px 0 8px;
          border-color: #fff transparent transparent transparent;
        `;
      case 'left':
        return `
          right: 100%;
          top: 50%;
          transform: translateY(-50%);
          border-width: 8px 8px 8px 0;
          border-color: transparent #fff transparent transparent;
        `;
      case 'right':
        return `
          left: 100%;
          top: 50%;
          transform: translateY(-50%);
          border-width: 8px 0 8px 8px;
          border-color: transparent transparent transparent #fff;
        `;
    }
  }}
`;

const TooltipTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 8px 0;
`;

const TooltipContent = styled.p`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0 0 12px 0;
  line-height: 1.5;
`;

const TooltipActions = styled.div`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
`;

const VirtualCursor = styled(motion.div)`
  position: absolute;
  width: 20px;
  height: 20px;
  pointer-events: none;
  z-index: 10000;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 0;
    height: 0;
    border-style: solid;
    border-width: 0 0 20px 12px;
    border-color: transparent transparent ${({ theme }) => theme.colors.primary} transparent;
    filter: drop-shadow(2px 2px 4px rgba(0, 0, 0, 0.3));
  }
`;

const DeviceFrame = styled.div<{ $device: 'desktop' | 'tablet' | 'mobile' }>`
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ $device }) =>
    $device === 'desktop' ? '12px' : $device === 'tablet' ? '24px' : '32px'};
  padding: ${({ $device }) =>
    $device === 'desktop' ? '24px' : $device === 'tablet' ? '32px' : '16px'};
  box-shadow: ${({ theme }) => theme.colors.shadowLg};
  
  ${({ $device }) => {
    switch ($device) {
      case 'desktop':
        return `
          width: 90%;
          height: 80%;
          max-width: 1400px;
          max-height: 900px;
        `;
      case 'tablet':
        return `
          width: 768px;
          height: 1024px;
          max-width: 90%;
          max-height: 80%;
        `;
      case 'mobile':
        return `
          width: 375px;
          height: 812px;
          max-width: 90%;
          max-height: 80%;
        `;
    }
  }}
`;

const DemoModeToggle = styled.div`
  position: fixed;
  top: 24px;
  right: 24px;
  display: flex;
  gap: 8px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 8px;
  pointer-events: auto;
`;

const DeviceButton = styled.button<{ $active: boolean }>`
  background: ${({ theme, $active }) =>
    $active ? theme.colors.primary : 'transparent'};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.white : theme.colors.textSecondary};
  border: none;
  border-radius: 4px;
  padding: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme, $active }) =>
    $active ? theme.colors.primaryDark : theme.colors.backgroundLight};
  }
`;

// Demo step interface
interface DemoStep {
  id: string;
  title: string;
  description: string;
  action: string;
  target: {
    selector: string;
    x: number;
    y: number;
    width: number;
    height: number;
  };
  tooltipPosition: 'top' | 'bottom' | 'left' | 'right';
  route?: string;
  delay?: number;
  cursor?: {
    startX: number;
    startY: number;
    endX: number;
    endY: number;
    duration: number;
  };
}

// Demo scenarios
const demoScenarios = {
  claimsProcessing: [
    {
      id: 'welcome',
      title: 'Welcome to Claims Processing',
      description: 'Let\'s walk through processing a high-priority claim from submission to approval.',
      action: 'Click Next to begin',
      target: { selector: '.claim-queue', x: 100, y: 200, width: 400, height: 300 },
      tooltipPosition: 'right' as const
    },
    {
      id: 'select-claim',
      title: 'Select a High Priority Claim',
      description: 'Click on the highlighted claim to view its details. Notice the risk indicators and SLA status.',
      action: 'Click the claim',
      target: { selector: '.claim-item-high', x: 120, y: 250, width: 360, height: 80 },
      tooltipPosition: 'right' as const,
      cursor: { startX: 50, startY: 290, endX: 300, endY: 290, duration: 1000 }
    },
    {
      id: 'review-details',
      title: 'Review Claim Details',
      description: 'The AI has analyzed this claim and identified potential issues. Review the denial risk factors.',
      action: 'Review the analysis',
      target: { selector: '.claim-details', x: 500, y: 200, width: 600, height: 400 },
      tooltipPosition: 'left' as const,
      delay: 1500
    },
    {
      id: 'ai-recommendation',
      title: 'AI Recommendation',
      description: 'Based on historical data, the AI recommends requesting additional documentation to prevent denial.',
      action: 'View AI insights',
      target: { selector: '.ai-insights', x: 520, y: 450, width: 560, height: 120 },
      tooltipPosition: 'top' as const
    },
    {
      id: 'take-action',
      title: 'Take Action',
      description: 'Click "Request Documentation" to automatically generate and send the request to the provider.',
      action: 'Click the button',
      target: { selector: '.action-button', x: 900, y: 600, width: 160, height: 40 },
      tooltipPosition: 'left' as const,
      cursor: { startX: 980, startY: 620, endX: 980, endY: 620, duration: 500 }
    }
  ],
  executiveDashboard: [
    {
      id: 'overview',
      title: 'Executive Dashboard Overview',
      description: 'Get real-time insights into your organization\'s claims performance and financial metrics.',
      action: 'Explore the dashboard',
      target: { selector: '.dashboard', x: 0, y: 100, width: 1400, height: 800 },
      tooltipPosition: 'bottom' as const
    },
    {
      id: 'kpi-cards',
      title: 'Key Performance Indicators',
      description: 'Monitor critical metrics like denial rate, revenue recovery, and processing efficiency.',
      action: 'Review KPIs',
      target: { selector: '.kpi-section', x: 100, y: 150, width: 1200, height: 150 },
      tooltipPosition: 'bottom' as const
    },
    {
      id: 'denial-trends',
      title: 'Denial Rate Trends',
      description: 'This chart shows your denial rate has decreased by 15% over the last quarter thanks to AI interventions.',
      action: 'Analyze trends',
      target: { selector: '.denial-chart', x: 100, y: 350, width: 600, height: 300 },
      tooltipPosition: 'right' as const
    },
    {
      id: 'ai-insights',
      title: 'AI-Powered Insights',
      description: 'The AI has identified 3 critical areas requiring immediate attention to prevent revenue loss.',
      action: 'View insights',
      target: { selector: '.ai-panel', x: 750, y: 350, width: 550, height: 300 },
      tooltipPosition: 'left' as const
    }
  ],
  complianceAudit: [
    {
      id: 'compliance-overview',
      title: 'Compliance Dashboard',
      description: 'Ensure your organization meets all regulatory requirements with real-time compliance monitoring.',
      action: 'Start audit review',
      target: { selector: '.compliance-dashboard', x: 0, y: 100, width: 1400, height: 800 },
      tooltipPosition: 'bottom' as const
    },
    {
      id: 'audit-trail',
      title: 'Audit Trail',
      description: 'Every action is logged with complete details for compliance reporting and investigation.',
      action: 'View audit logs',
      target: { selector: '.audit-trail', x: 100, y: 200, width: 600, height: 400 },
      tooltipPosition: 'right' as const
    },
    {
      id: 'compliance-score',
      title: 'Compliance Score',
      description: 'Your organization maintains a 98% compliance score across all regulatory frameworks.',
      action: 'Check compliance status',
      target: { selector: '.compliance-score', x: 750, y: 200, width: 550, height: 200 },
      tooltipPosition: 'left' as const
    }
  ]
};

// Main component
export const SoftwareDemoMode: React.FC = () => {
  const navigate = useNavigate();
  const {
    isActive,
    currentScenario,
    currentStep,
    isPlaying,
    device = 'desktop',
    setDevice,
    nextStep,
    previousStep,
    togglePlayPause,
    resetDemo,
    endDemo
  } = useDemoStore();

  const [showCursor, setShowCursor] = useState(false);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });

  const scenario = currentScenario ? demoScenarios[currentScenario as keyof typeof demoScenarios] : null;
  const step = scenario?.[currentStep] || null;

  // Auto-advance when playing
  useEffect(() => {
    if (!isPlaying || !step) return;

    const timer = setTimeout(() => {
      if (currentStep < scenario!.length - 1) {
        nextStep();
      } else {
        togglePlayPause();
      }
    }, (step as any)?.delay || 5000);

    return () => clearTimeout(timer);
  }, [isPlaying, currentStep, step, nextStep, togglePlayPause, scenario]);

  // Animate cursor
  useEffect(() => {
    if (!step || !isPlaying) return;

    const stepCursor = (step as any).cursor;
    if (!stepCursor) return;

    setShowCursor(true);
    setCursorPosition({ x: stepCursor.startX, y: stepCursor.startY });

    const timer = setTimeout(() => {
      setCursorPosition({ x: stepCursor.endX, y: stepCursor.endY });
    }, 500);

    const hideTimer = setTimeout(() => {
      setShowCursor(false);
    }, stepCursor.duration + 1000);

    return () => {
      clearTimeout(timer);
      clearTimeout(hideTimer);
    };
  }, [step, isPlaying]);

  // Navigate to route if specified
  useEffect(() => {
    if (!step) return;

    const stepRoute = (step as any).route;
    if (stepRoute) {
      navigate(stepRoute);
    }
  }, [step, navigate]);

  const handleSkip = useCallback(() => {
    endDemo();
  }, [endDemo]);

  if (!isActive || !scenario || !step) return null;

  const progress = ((currentStep + 1) / scenario.length) * 100;

  return (
    <DemoContainer>
      <DemoOverlay
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleSkip}
      />

      {/* Device Frame (optional) */}
      {device !== 'desktop' && (
        <DeviceFrame $device={device as 'desktop' | 'tablet' | 'mobile'}>
          {/* Content would be rendered here */}
        </DeviceFrame>
      )}

      {/* Device Toggle */}
      {setDevice && (
        <DemoModeToggle>
          <DeviceButton
            $active={device === 'desktop'}
            onClick={() => setDevice('desktop')}
            title="Desktop view"
          >
            <Monitor size={20} />
          </DeviceButton>
          <DeviceButton
            $active={device === 'tablet'}
            onClick={() => setDevice('tablet')}
            title="Tablet view"
          >
            <Tablet size={20} />
          </DeviceButton>
          <DeviceButton
            $active={device === 'mobile'}
            onClick={() => setDevice('mobile')}
            title="Mobile view"
          >
            <Smartphone size={20} />
          </DeviceButton>
        </DemoModeToggle>
      )}

      {/* Spotlight */}
      <AnimatePresence>
        <Spotlight
          key={step.id}
          $x={step.target.x}
          $y={step.target.y}
          $width={step.target.width}
          $height={step.target.height}
          initial={{ opacity: 0, scale: 1.2 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.3 }}
        />
      </AnimatePresence>

      {/* Tooltip */}
      <AnimatePresence mode="wait">
        <Tooltip
          key={step.id}
          $x={step.tooltipPosition === 'left' ? step.target.x - 320 :
            step.tooltipPosition === 'right' ? step.target.x + step.target.width + 20 :
              step.target.x + (step.target.width / 2) - 150}
          $y={step.tooltipPosition === 'top' ? step.target.y - 120 :
            step.tooltipPosition === 'bottom' ? step.target.y + step.target.height + 20 :
              step.target.y + (step.target.height / 2) - 60}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
        >
          <TooltipArrow $position={step.tooltipPosition} />
          <TooltipTitle>{step.title}</TooltipTitle>
          <TooltipContent>{step.description}</TooltipContent>
          <TooltipActions>
            <ControlButton onClick={previousStep} disabled={currentStep === 0}>
              Previous
            </ControlButton>
            <ControlButton $primary onClick={nextStep}>
              {currentStep === scenario.length - 1 ? 'Finish' : step.action}
            </ControlButton>
          </TooltipActions>
        </Tooltip>
      </AnimatePresence>

      {/* Virtual Cursor */}
      <AnimatePresence>
        {showCursor && (
          <VirtualCursor
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              x: cursorPosition.x,
              y: cursorPosition.y
            }}
            exit={{ opacity: 0 }}
            transition={{
              x: { duration: ((step as any).cursor?.duration || 500) / 1000 },
              y: { duration: ((step as any).cursor?.duration || 500) / 1000 }
            }}
          />
        )}
      </AnimatePresence>

      {/* Demo Controls */}
      <DemoControls
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
      >
        <ControlButton onClick={togglePlayPause}>
          {isPlaying ? <Pause size={16} /> : <Play size={16} />}
          {isPlaying ? 'Pause' : 'Play'}
        </ControlButton>

        <ProgressBar>
          <ProgressFill $progress={progress} />
        </ProgressBar>

        <StepIndicator>
          Step {currentStep + 1} of {scenario.length}
        </StepIndicator>

        <ControlButton onClick={resetDemo}>
          <RotateCcw size={16} />
          Restart
        </ControlButton>

        <ControlButton onClick={handleSkip}>
          <SkipForward size={16} />
          Skip Demo
        </ControlButton>
      </DemoControls>
    </DemoContainer>
  );
};

// Demo launcher component
const LauncherContainer = styled.div`
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 1000;
`;

const LauncherButton = styled(motion.button)`
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.white};
  border: none;
  border-radius: 12px;
  padding: 12px 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-weight: 600;
  box-shadow: ${({ theme }) => theme.colors.shadowLg};
  
  &:hover {
    background: ${({ theme }) => theme.colors.primaryDark};
    transform: translateY(-2px);
  }
`;

const DemoMenu = styled(motion.div)`
  position: absolute;
  bottom: 100%;
  right: 0;
  margin-bottom: 12px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  padding: 8px;
  min-width: 280px;
  box-shadow: ${({ theme }) => theme.colors.shadowLg};
`;

const DemoMenuItem = styled.button`
  width: 100%;
  background: transparent;
  border: none;
  border-radius: 8px;
  padding: 12px 16px;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundLight};
  }
`;

const DemoMenuTitle = styled.div`
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 4px;
`;

const DemoMenuDescription = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const DemoLauncher: React.FC = () => {
  const [showMenu, setShowMenu] = useState(false);
  const { startDemo } = useDemoStore();

  const demos = [
    {
      id: 'claimsProcessing',
      title: 'Claims Processing Workflow',
      description: 'Walk through processing a high-priority claim'
    },
    {
      id: 'executiveDashboard',
      title: 'Executive Dashboard Tour',
      description: 'Explore KPIs and AI-powered insights'
    },
    {
      id: 'complianceAudit',
      title: 'Compliance & Audit Trail',
      description: 'Review compliance monitoring features'
    }
  ];

  const handleStartDemo = (scenarioId: string) => {
    startDemo(scenarioId);
    setShowMenu(false);
  };

  return (
    <LauncherContainer>
      <AnimatePresence>
        {showMenu && (
          <DemoMenu
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
          >
            {demos.map(demo => (
              <DemoMenuItem
                key={demo.id}
                onClick={() => handleStartDemo(demo.id)}
              >
                <DemoMenuTitle>{demo.title}</DemoMenuTitle>
                <DemoMenuDescription>{demo.description}</DemoMenuDescription>
              </DemoMenuItem>
            ))}
          </DemoMenu>
        )}
      </AnimatePresence>

      <LauncherButton
        onClick={() => setShowMenu(!showMenu)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Eye size={20} />
        Interactive Demo
      </LauncherButton>
    </LauncherContainer>
  );
};