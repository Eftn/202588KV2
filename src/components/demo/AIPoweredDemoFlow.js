import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Sparkles, ChevronRight, Loader, CheckCircle, AlertCircle, TrendingUp, Users, Shield } from 'lucide-react';
import { useDemoStore } from '../../state/demoStore';
import { useNavigate } from 'react-router-dom';
// Styled components
const AIFlowContainer = styled.div `
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 90%;
  max-width: 800px;
  max-height: 80vh;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 16px;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  overflow: hidden;
  z-index: 10000;
`;
const Header = styled.div `
  padding: 24px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: linear-gradient(135deg, 
    ${({ theme }) => theme.colors.primary}10 0%, 
    ${({ theme }) => theme.colors.primary}05 100%
  );
`;
const HeaderTitle = styled.h2 `
  font-size: 24px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;
const HeaderSubtitle = styled.p `
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0;
`;
const Content = styled.div `
  padding: 24px;
  overflow-y: auto;
  max-height: calc(80vh - 200px);
`;
const StateGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;
const StateCard = styled(motion.div) `
  background: ${({ theme, $active }) => $active ? theme.colors.primary + '10' : theme.colors.backgroundLight};
  border: 2px solid ${({ theme, $active, $completed }) => $active ? theme.colors.primary :
    $completed ? theme.colors.successGreen :
        theme.colors.border};
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: ${({ theme }) => theme.colors.shadowMd};
  }
  
  ${({ $completed }) => $completed && `
    &::after {
      content: '';
      position: absolute;
      top: 0;
      right: 0;
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, transparent 50%, #10b981 50%);
      transform: translate(20px, -20px) rotate(45deg);
    }
  `}
`;
const StateIcon = styled.div `
  width: 48px;
  height: 48px;
  background: ${({ theme, $color }) => $color || theme.colors.primary}20;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
  color: ${({ theme, $color }) => $color || theme.colors.primary};
`;
const StateTitle = styled.h3 `
  font-size: 16px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 8px 0;
`;
const StateDescription = styled.p `
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0 0 12px 0;
  line-height: 1.5;
`;
const StateMetrics = styled.div `
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
`;
const Metric = styled.div `
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
  
  span {
    font-weight: 600;
    color: ${({ theme }) => theme.colors.text};
  }
`;
const AIInsightBox = styled(motion.div) `
  background: linear-gradient(135deg, 
    ${({ theme }) => theme.colors.primary}10 0%, 
    ${({ theme }) => theme.colors.primary}05 100%
  );
  border: 1px solid ${({ theme }) => theme.colors.primary}30;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
`;
const InsightHeader = styled.div `
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
`;
const InsightTitle = styled.h4 `
  font-size: 16px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
`;
const InsightContent = styled.div `
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
  line-height: 1.6;
`;
const ActionButtons = styled.div `
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding: 20px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;
const Button = styled.button `
  background: ${({ theme, $primary }) => $primary ? theme.colors.primary : 'transparent'};
  color: ${({ theme, $primary }) => $primary ? theme.colors.white : theme.colors.text};
  border: 1px solid ${({ theme, $primary }) => $primary ? theme.colors.primary : theme.colors.border};
  border-radius: 8px;
  padding: 10px 20px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme, $primary }) => $primary ? theme.colors.primaryDark : theme.colors.backgroundLight};
    transform: translateY(-1px);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
const LoadingOverlay = styled(motion.div) `
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  z-index: 10;
`;
const LoadingText = styled.div `
  font-size: 16px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
`;
const preloadedStates = [
    {
        id: 'high-denial-rate',
        title: 'High Denial Rate Scenario',
        description: 'Experience how AI identifies and prevents claim denials in real-time',
        icon: _jsx(AlertCircle, { size: 24 }),
        color: '#ef4444',
        metrics: [
            { label: 'Denial Rate', value: '28%' },
            { label: 'At Risk', value: '$2.3M' }
        ],
        route: '/revenue-intelligence-hub',
        data: {
            denialRate: 28,
            revenue: 2300000,
            topDenialReasons: ['Missing documentation', 'Prior authorization', 'Medical necessity'],
            aiRecommendations: ['Implement pre-submission checks', 'Automate documentation gathering']
        }
    },
    {
        id: 'optimal-performance',
        title: 'Optimal Performance State',
        description: 'See how a well-optimized claims process operates with AI assistance',
        icon: _jsx(TrendingUp, { size: 24 }),
        color: '#10b981',
        metrics: [
            { label: 'Approval Rate', value: '94%' },
            { label: 'Saved', value: '$5.1M' }
        ],
        route: '/claims-trend-engine',
        data: {
            approvalRate: 94,
            savedRevenue: 5100000,
            processingTime: '2.3 days',
            aiContribution: 'Prevented 1,247 denials this month'
        }
    },
    {
        id: 'agent-productivity',
        title: 'Agent Productivity Focus',
        description: 'Monitor and improve agent performance with AI-powered insights',
        icon: _jsx(Users, { size: 24 }),
        color: '#3b82f6',
        metrics: [
            { label: 'Agents', value: '45' },
            { label: 'Efficiency', value: '+23%' }
        ],
        route: '/ai-control-center',
        data: {
            totalAgents: 45,
            averageProductivity: 87,
            topPerformers: ['Agent Smith', 'Agent Johnson', 'Agent Williams'],
            improvementAreas: ['Documentation accuracy', 'Response time']
        }
    },
    {
        id: 'compliance-audit',
        title: 'Compliance Audit Mode',
        description: 'Ensure regulatory compliance with comprehensive audit trails',
        icon: _jsx(Shield, { size: 24 }),
        color: '#8b5cf6',
        metrics: [
            { label: 'Compliance', value: '98%' },
            { label: 'Audits', value: '127' }
        ],
        route: '/audit-risk-monitor',
        data: {
            complianceScore: 98,
            recentAudits: 127,
            flaggedIssues: 3,
            nextAuditDate: '2025-02-15'
        }
    }
];
// AI insights based on selected state
const getAIInsight = (stateId) => {
    const insights = {
        'high-denial-rate': 'Based on historical patterns, implementing automated documentation checks could reduce your denial rate by 15% within 30 days. The AI has identified 3 critical intervention points in your current workflow.',
        'optimal-performance': 'Your claims process is performing exceptionally well. The AI suggests maintaining current protocols while exploring opportunities for further automation in prior authorization workflows.',
        'agent-productivity': 'AI analysis shows that providing real-time guidance during claim processing could boost agent productivity by an additional 18%. Consider implementing the suggested training modules.',
        'compliance-audit': 'All systems are operating within regulatory parameters. The AI recommends scheduling proactive reviews for Q2 2025 based on upcoming regulatory changes.'
    };
    return insights[stateId] || 'Analyzing patterns and generating insights...';
};
export const AIPoweredDemoFlow = ({ onClose }) => {
    const navigate = useNavigate();
    const { startDemo } = useDemoStore();
    const [selectedState, setSelectedState] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [completedStates, setCompletedStates] = useState([]);
    const handleStateSelect = (stateId) => {
        setSelectedState(stateId);
    };
    const handleStartDemo = async () => {
        if (!selectedState)
            return;
        setIsLoading(true);
        const state = preloadedStates.find(s => s.id === selectedState);
        if (state) {
            // Simulate AI processing
            await new Promise(resolve => setTimeout(resolve, 2000));
            // Store demo data in session
            sessionStorage.setItem('demoState', JSON.stringify(state.data));
            // Mark as completed
            setCompletedStates([...completedStates, state.id]);
            // Navigate to the appropriate dashboard
            navigate(state.route);
            // Start the demo
            startDemo('aiPoweredFlow');
            setIsLoading(false);
            onClose();
        }
    };
    const selectedStateData = preloadedStates.find(s => s.id === selectedState);
    return (_jsxs(AIFlowContainer, { children: [_jsx(AnimatePresence, { children: isLoading && (_jsxs(LoadingOverlay, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, children: [_jsx(motion.div, { animate: { rotate: 360 }, transition: { duration: 1, repeat: Infinity, ease: 'linear' }, children: _jsx(Loader, { size: 48, color: "#0066cc" }) }), _jsx(LoadingText, { children: "AI is preparing your personalized demo..." })] })) }), _jsxs(Header, { children: [_jsxs(HeaderTitle, { children: [_jsx(Brain, { size: 28 }), "AI-Powered Demo Experience"] }), _jsx(HeaderSubtitle, { children: "Select a scenario to see how ClaimIQ's AI transforms your workflow" })] }), _jsxs(Content, { children: [_jsx(StateGrid, { children: preloadedStates.map((state) => (_jsxs(StateCard, { "$active": selectedState === state.id, "$completed": completedStates.includes(state.id), onClick: () => handleStateSelect(state.id), whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: [_jsx(StateIcon, { "$color": state.color, children: state.icon }), _jsx(StateTitle, { children: state.title }), _jsx(StateDescription, { children: state.description }), _jsx(StateMetrics, { children: state.metrics.map((metric, index) => (_jsxs(Metric, { children: [metric.label, ": ", _jsx("span", { children: metric.value })] }, index))) }), completedStates.includes(state.id) && (_jsx(motion.div, { initial: { scale: 0 }, animate: { scale: 1 }, style: {
                                        position: 'absolute',
                                        top: 8,
                                        right: 8,
                                        color: '#10b981'
                                    }, children: _jsx(CheckCircle, { size: 20 }) }))] }, state.id))) }), selectedState && (_jsxs(AIInsightBox, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3 }, children: [_jsxs(InsightHeader, { children: [_jsx(Sparkles, { size: 20, color: "#0066cc" }), _jsx(InsightTitle, { children: "AI Insight" })] }), _jsx(InsightContent, { children: getAIInsight(selectedState) })] }))] }), _jsxs(ActionButtons, { children: [_jsx(Button, { onClick: onClose, children: "Cancel" }), _jsxs(Button, { "$primary": true, onClick: handleStartDemo, disabled: !selectedState || isLoading, children: ["Start AI Demo", _jsx(ChevronRight, { size: 16 })] })] })] }));
};
// AI Demo Launcher Button
const LauncherButton = styled(motion.button) `
  position: fixed;
  bottom: 24px;
  left: 24px;
  background: linear-gradient(135deg, #0066cc 0%, #0052a3 100%);
  color: white;
  border: none;
  border-radius: 12px;
  padding: 12px 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(0, 102, 204, 0.3);
  z-index: 1000;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 102, 204, 0.4);
  }
`;
export const AIDemoLauncher = () => {
    const [showFlow, setShowFlow] = useState(false);
    return (_jsxs(_Fragment, { children: [_jsxs(LauncherButton, { onClick: () => setShowFlow(true), whileHover: { scale: 1.05 }, whileTap: { scale: 0.95 }, children: [_jsx(Brain, { size: 20 }), "AI Demo Mode"] }), _jsx(AnimatePresence, { children: showFlow && (_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, style: {
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(0, 0, 0, 0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 9999
                    }, onClick: () => setShowFlow(false), children: _jsx(motion.div, { initial: { scale: 0.9, opacity: 0 }, animate: { scale: 1, opacity: 1 }, exit: { scale: 0.9, opacity: 0 }, onClick: (e) => e.stopPropagation(), children: _jsx(AIPoweredDemoFlow, { onClose: () => setShowFlow(false) }) }) })) })] }));
};
