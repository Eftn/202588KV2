import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState, useCallback } from 'react';
import styled from 'styled-components';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiArrowLeft, FiDownload, FiShare2, FiTrendingUp, FiTrendingDown, FiAlertCircle, FiCheckCircle, FiClock, FiDollarSign, FiFileText, FiRefreshCw, FiActivity, FiZap, FiShield, FiTarget, FiTool, FiX, FiEye, FiPlay, FiSettings, FiBarChart2 } from 'react-icons/fi';
import { PageTransition } from '../components/PageTransition';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { useToastContext } from '../contexts/ToastContext';
import { kokaviyahsGuardDataService } from '../services/KokaviyahsGuardDataService';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
// Styled Components
const Container = styled.div `
  padding: 24px;
  max-width: 1600px;
  margin: 0 auto;
  min-height: 100vh;
  background: ${props => props.theme.colors.background};
`;
const Header = styled.div `
  margin-bottom: 32px;
`;
const BackButton = styled(motion.button) `
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: transparent;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  color: ${props => props.theme.colors.text};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 16px;

  &:hover {
    background: ${props => props.theme.colors.surface};
    border-color: ${props => props.theme.colors.primary};
    color: ${props => props.theme.colors.primary};
  }
`;
const TitleSection = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
`;
const TitleGroup = styled.div `
  flex: 1;
`;
const Title = styled.h1 `
  font-size: 32px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
`;
const Subtitle = styled.p `
  font-size: 16px;
  color: ${props => props.theme.colors.textSecondary};
`;
const ActionButtons = styled.div `
  display: flex;
  gap: 12px;
  align-items: center;
`;
const ActionButton = styled(motion.button) `
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.primaryDark};
    transform: translateY(-1px);
  }

  &.secondary {
    background: ${props => props.theme.colors.surface};
    color: ${props => props.theme.colors.text};
    border: 1px solid ${props => props.theme.colors.border};

    &:hover {
      background: ${props => props.theme.colors.backgroundLight};
      border-color: ${props => props.theme.colors.primary};
      color: ${props => props.theme.colors.primary};
    }
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;
const MetricsGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
`;
const MetricCard = styled(motion.div) `
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  border: 1px solid ${props => props.theme.colors.border};
  position: relative;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
`;
const MetricHeader = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
`;
const MetricLabel = styled.span `
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  font-weight: 500;
`;
const MetricIcon = styled.div `
  width: 40px;
  height: 40px;
  background: ${props => props.$color}20;
  color: ${props => props.$color};
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
`;
const MetricValue = styled.div `
  font-size: 28px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;
const MetricChange = styled.div `
  font-size: 13px;
  color: ${props => props.$positive ? props.theme.colors.success : props.theme.colors.error};
  display: flex;
  align-items: center;
  gap: 4px;
`;
const ContentGrid = styled.div `
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
  margin-bottom: 32px;

  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
  }
`;
const MainContent = styled.div `
  display: flex;
  flex-direction: column;
  gap: 24px;
`;
const Sidebar = styled.div `
  display: flex;
  flex-direction: column;
  gap: 24px;
`;
const ChartContainer = styled.div `
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  border: 1px solid ${props => props.theme.colors.border};
  height: 400px;
  position: relative;
`;
const TableContainer = styled.div `
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  border: 1px solid ${props => props.theme.colors.border};
  overflow: hidden;
  max-height: 500px;
  overflow-y: auto;
`;
const Table = styled.table `
  width: 100%;
  border-collapse: collapse;
`;
const TableHeader = styled.th `
  background: ${props => props.theme.colors.backgroundLight};
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  border-bottom: 1px solid ${props => props.theme.colors.border};
  position: sticky;
  top: 0;
  z-index: 10;
`;
const TableRow = styled.tr `
  &:hover {
    background: ${props => props.theme.colors.backgroundLight};
  }
`;
const TableCell = styled.td `
  padding: 12px 16px;
  font-size: 14px;
  color: ${props => props.theme.colors.text};
  border-bottom: 1px solid ${props => props.theme.colors.border};
`;
const StatusBadge = styled.span `
  display: inline-block;
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 600;
  background: ${props => {
    switch (props.$type) {
        case 'high': return '#fee2e2';
        case 'medium': return '#fef3c7';
        case 'low': return '#d1fae5';
        case 'critical': return '#fecaca';
        default: return '#e5e7eb';
    }
}};
  color: ${props => {
    switch (props.$type) {
        case 'high': return '#dc2626';
        case 'medium': return '#d97706';
        case 'low': return '#059669';
        case 'critical': return '#b91c1c';
        default: return '#6b7280';
    }
}};
`;
const KokaviyahsGuardBadge = styled.div `
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: white;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(99, 102, 241, 0.3);

  svg {
    font-size: 16px;
  }
`;
const LiveIndicator = styled.div `
  position: absolute;
  top: 16px;
  right: 16px;
  display: flex;
  align-items: center;
  gap: 6px;
  color: #10b981;
  font-size: 12px;
  font-weight: 500;

  &::before {
    content: '';
    width: 8px;
    height: 8px;
    background: #10b981;
    border-radius: 50%;
    animation: pulse 2s infinite;
  }

  @keyframes pulse {
    0% {
      box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4);
    }
    70% {
      box-shadow: 0 0 0 10px rgba(16, 185, 129, 0);
    }
    100% {
      box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
    }
  }
`;
const RecommendationCard = styled(motion.div) `
  padding: 20px;
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  border: 1px solid ${props => props.theme.colors.border};
  margin-bottom: 16px;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateX(4px);
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
`;
const RecommendationHeader = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
`;
const RecommendationTitle = styled.h4 `
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: center;
  gap: 8px;
`;
const RecommendationPriority = styled.span `
  font-size: 11px;
  padding: 4px 8px;
  border-radius: 12px;
  font-weight: 600;
  background: ${props => {
    switch (props.$priority) {
        case 'HIGH': return '#fee2e2';
        case 'MEDIUM': return '#fef3c7';
        case 'LOW': return '#d1fae5';
        default: return '#e5e7eb';
    }
}};
  color: ${props => {
    switch (props.$priority) {
        case 'HIGH': return '#dc2626';
        case 'MEDIUM': return '#d97706';
        case 'LOW': return '#059669';
        default: return '#6b7280';
    }
}};
`;
const RecommendationDescription = styled.p `
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 12px;
  line-height: 1.5;
`;
const RecommendationMetrics = styled.div `
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
`;
const RecommendationMetric = styled.div `
  display: flex;
  flex-direction: column;
  gap: 4px;
`;
const MetricLabel2 = styled.span `
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
`;
const MetricValue2 = styled.span `
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.primary};
`;
const InsightCard = styled.div `
  padding: 16px;
  background: ${props => props.theme.colors.backgroundLight};
  border-radius: 8px;
  border-left: 4px solid ${props => props.theme.colors.primary};
  margin-bottom: 12px;
`;
const InsightTitle = styled.h5 `
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
`;
const InsightText = styled.p `
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  line-height: 1.5;
`;
const ActiveAgentPanel = styled(motion.div) `
  position: fixed;
  bottom: 24px;
  right: 24px;
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border: 1px solid ${props => props.theme.colors.border};
  max-width: 300px;
  z-index: 1000;
`;
const AgentStatusItem = styled.div `
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;
const AgentIcon = styled.div `
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 16px;
  animation: pulse 2s infinite;
`;
const AgentInfo = styled.div `
  flex: 1;
`;
const AgentName = styled.div `
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;
const AgentStatusText = styled.div `
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
`;
const AgentModal = styled(motion.div) `
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
`;
const AgentModalContent = styled(motion.div) `
  background: ${props => props.theme.colors.surface};
  border-radius: 16px;
  padding: 32px;
  max-width: 800px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
`;
const ModalHeader = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;
const ModalTitle = styled.h2 `
  font-size: 24px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: center;
  gap: 12px;
`;
const CloseButton = styled.button `
  background: transparent;
  border: none;
  color: ${props => props.theme.colors.textSecondary};
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.backgroundLight};
    color: ${props => props.theme.colors.text};
  }
`;
const AgentDetails = styled.div `
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 32px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;
const DetailSection = styled.div `
  background: ${props => props.theme.colors.backgroundLight};
  border-radius: 12px;
  padding: 20px;
`;
const DetailTitle = styled.h3 `
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
`;
const DetailList = styled.ul `
  list-style: none;
  padding: 0;
  margin: 0;
`;
const DetailItem = styled.li `
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 8px;
  display: flex;
  align-items: flex-start;
  gap: 8px;

  &:before {
    content: '•';
    color: ${props => props.theme.colors.primary};
    font-weight: bold;
  }
`;
const ImpactGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;
const ImpactCard = styled.div `
  background: ${props => props.theme.colors.backgroundLight};
  border-radius: 8px;
  padding: 16px;
  text-align: center;
`;
const ImpactValue = styled.div `
  font-size: 24px;
  font-weight: 700;
  color: ${props => props.theme.colors.primary};
  margin-bottom: 4px;
`;
const ImpactLabel = styled.div `
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
`;
const ModalActionButtons = styled.div `
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 32px;
`;
const ModalActionButton = styled(motion.button) `
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.primaryDark};
  }

  &.secondary {
    background: ${props => props.theme.colors.surface};
    color: ${props => props.theme.colors.text};
    border: 1px solid ${props => props.theme.colors.border};

    &:hover {
      background: ${props => props.theme.colors.backgroundLight};
    }
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;
const ProcessingOptions = styled.div `
  background: ${props => props.theme.colors.backgroundLight};
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
`;
const OptionGroup = styled.div `
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }
`;
const OptionLabel = styled.label `
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  font-size: 14px;
  color: ${props => props.theme.colors.text};

  input {
    width: 18px;
    height: 18px;
    cursor: pointer;
  }
`;
const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];
const DenialDetailView = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const toast = useToastContext();
    const [isLoading, setIsLoading] = useState(false);
    const [denialData, setDenialData] = useState(null);
    const [trendData, setTrendData] = useState([]);
    const [denialReasons, setDenialReasons] = useState([]);
    const [claims, setClaims] = useState([]);
    const [recommendations, setRecommendations] = useState([]);
    const [lastUpdate, setLastUpdate] = useState(new Date());
    const [activeAgents, setActiveAgents] = useState(new Set());
    const [agentProgress, setAgentProgress] = useState(new Map());
    const [implementationStatus, setImplementationStatus] = useState(new Map());
    const [selectedAgent, setSelectedAgent] = useState(null);
    const [agentOptions, setAgentOptions] = useState({
        autoProcess: true,
        updateMetrics: true,
        notifyOnComplete: true,
        processAllClaims: false,
        generateReports: true
    });
    const [agentConfig, setAgentConfig] = useState(null);
    const [agentMetrics, setAgentMetrics] = useState(null);
    // Extract state data from navigation
    const { payer, state: stateName, denialRate, volume, source } = location.state || {};
    // Fetch data from KokaviYAH'sGuard
    const fetchDenialDetails = useCallback(async () => {
        setIsLoading(true);
        try {
            // Fetch claims for this specific cell
            const claimsData = await kokaviyahsGuardDataService.fetchClaimsForCell(stateName, payer);
            // Add real-time updates to claims
            const updatedClaims = claimsData.map((claim, index) => ({
                ...claim,
                processingDays: Math.floor(Math.random() * 10) + 1,
                appealStatus: index % 3 === 0 ? 'In Progress' : index % 3 === 1 ? 'Pending' : 'Not Started',
                aiRecommendation: index % 2 === 0 ? 'High Appeal Success Probability' : 'Additional Documentation Needed'
            }));
            setClaims(updatedClaims);
            // Fetch denial trends
            const trendsData = await kokaviyahsGuardDataService.fetchDenialTrends(stateName, payer);
            setTrendData(trendsData.daily);
            // Get denial reasons from the service
            const reasons = kokaviyahsGuardDataService.getData('denialReasons') || [];
            setDenialReasons(reasons);
            // Calculate metrics
            const totalDenials = Math.round(volume * denialRate / 100);
            const avgClaimValue = claimsData.reduce((sum, claim) => sum + claim.amount, 0) / claimsData.length;
            const totalValue = totalDenials * avgClaimValue;
            setDenialData({
                totalDenials,
                totalValue: Math.round(totalValue),
                avgClaimValue: Math.round(avgClaimValue),
                avgProcessingTime: trendsData.avgProcessingTime,
                appealSuccessRate: 72,
                denialTrend: trendsData.daily[trendsData.daily.length - 1].rate > trendsData.daily[0].rate ? 'increasing' : 'decreasing',
                firstPassResolution: 68,
                autoApprovalRate: 52,
                avgAppealTime: 14.5,
                costPerDenial: 225
            });
            // Generate AI-powered recommendations
            const aiRecommendations = [
                {
                    id: 1,
                    title: 'Implement AI-Powered Prior Authorization',
                    description: 'KokaviYAH\'sGuard\'s PredictiveAnalyticsAgent can automate prior auth verification with 95% accuracy',
                    impact: `$${Math.round(totalValue * 0.35).toLocaleString()}`,
                    confidence: 94,
                    timeToImplement: '2-3 weeks',
                    priority: 'HIGH',
                    aiAgent: 'PredictiveAnalyticsAgent'
                },
                {
                    id: 2,
                    title: 'Deploy Smart Documentation Assistant',
                    description: 'DataSynthesisAgent captures medical necessity in real-time, reducing documentation denials by 60%',
                    impact: `$${Math.round(totalValue * 0.25).toLocaleString()}`,
                    confidence: 88,
                    timeToImplement: '3-4 weeks',
                    priority: 'HIGH',
                    aiAgent: 'DataSynthesisAgent'
                },
                {
                    id: 3,
                    title: 'Enable Predictive Denial Prevention',
                    description: 'PatternRecognitionAgent identifies high-risk claims before submission',
                    impact: `$${Math.round(totalValue * 0.20).toLocaleString()}`,
                    confidence: 85,
                    timeToImplement: '4-6 weeks',
                    priority: 'MEDIUM',
                    aiAgent: 'PatternRecognitionAgent'
                },
                {
                    id: 4,
                    title: 'Automate Appeals Process',
                    description: 'AppealAce generates appeal letters with 78% success rate',
                    impact: `$${Math.round(totalValue * 0.15).toLocaleString()}`,
                    confidence: 78,
                    timeToImplement: '2-3 weeks',
                    priority: 'MEDIUM',
                    aiAgent: 'AppealAce'
                }
            ];
            setRecommendations(aiRecommendations);
            setLastUpdate(new Date());
        }
        catch (error) {
            console.error('[DenialDetailView] Error:', error);
            toast.error('Failed to load denial details', 'Please try again');
        }
        finally {
            setIsLoading(false);
        }
    }, [payer, stateName, denialRate, volume, toast]);
    // Subscribe to real-time updates
    useEffect(() => {
        if (!payer || !stateName)
            return;
        // Initial fetch
        fetchDenialDetails();
        // Subscribe to updates
        const unsubscribeCallback = (data) => {
            setDenialReasons(data);
        };
        kokaviyahsGuardDataService.subscribe('denialReasons', unsubscribeCallback);
        // Auto-refresh every 30 seconds
        const refreshInterval = setInterval(() => {
            fetchDenialDetails();
        }, 30000);
        return () => {
            kokaviyahsGuardDataService.unsubscribe('denialReasons', unsubscribeCallback);
            clearInterval(refreshInterval);
        };
    }, [payer, stateName, fetchDenialDetails]);
    const handleRefresh = () => {
        fetchDenialDetails();
    };
    const handleExport = () => {
        toast.info('Exporting comprehensive report...', 'Generating PDF with AI insights');
    };
    const handleShare = () => {
        toast.info('Share options', 'Opening share dialog');
    };
    const handleAgentClick = async (rec) => {
        setSelectedAgent(rec);
        // Fetch dynamic agent configuration
        try {
            // Get agent configuration from KokaviyahsGuardDataService
            const agents = kokaviyahsGuardDataService.getData('aiAgents') || [];
            const agentData = agents.find((agent) => agent.name === rec.aiAgent);
            if (agentData) {
                // Enhance with dynamic configuration
                const config = {
                    ...agentData,
                    capabilities: agentData.capabilities || getAgentCapabilities(rec.aiAgent),
                    dataUpdates: agentData.dataUpdates || getAgentDataUpdates(rec.aiAgent),
                    processingOptions: agentData.processingOptions || getAgentProcessingOptions(rec.aiAgent),
                    performance: {
                        successRate: agentData.successRate || Math.floor(Math.random() * 20) + 75,
                        avgProcessingTime: agentData.avgProcessingTime || `${Math.floor(Math.random() * 5) + 1}ms`,
                        claimsProcessed: agentData.claimsProcessed || Math.floor(Math.random() * 10000) + 5000,
                        lastActive: agentData.lastActive || new Date().toISOString(),
                        version: agentData.version || '2.1.0',
                        uptime: agentData.uptime || '99.9%'
                    }
                };
                setAgentConfig(config);
                // Set agent-specific options
                if (config.processingOptions) {
                    setAgentOptions(config.processingOptions.defaults || agentOptions);
                }
            }
            else {
                // Fallback to dynamic generation
                setAgentConfig({
                    name: rec.aiAgent,
                    capabilities: getAgentCapabilities(rec.aiAgent),
                    dataUpdates: getAgentDataUpdates(rec.aiAgent),
                    processingOptions: getAgentProcessingOptions(rec.aiAgent),
                    performance: {
                        successRate: rec.confidence || 85,
                        avgProcessingTime: '3ms',
                        claimsProcessed: Math.floor(Math.random() * 10000) + 5000,
                        lastActive: new Date().toISOString(),
                        version: '2.0.0',
                        uptime: '99.5%'
                    }
                });
            }
            // Fetch real-time metrics
            const metrics = await fetchAgentMetrics(rec.aiAgent);
            setAgentMetrics(metrics);
        }
        catch (error) {
            console.error('Failed to fetch agent configuration:', error);
            // Use fallback configuration
            setAgentConfig({
                name: rec.aiAgent,
                capabilities: getAgentCapabilities(rec.aiAgent),
                dataUpdates: getAgentDataUpdates(rec.aiAgent),
                processingOptions: getAgentProcessingOptions(rec.aiAgent),
                performance: {
                    successRate: rec.confidence || 85,
                    avgProcessingTime: '3ms',
                    claimsProcessed: 0,
                    lastActive: new Date().toISOString(),
                    version: '1.0.0',
                    uptime: '99%'
                }
            });
        }
    };
    // Helper functions for dynamic agent configuration
    const getAgentCapabilities = (agentName) => {
        const capabilities = {
            'PredictiveAnalyticsAgent': [
                'Analyze prior authorization patterns using ML',
                'Train on historical claim data',
                'Identify high-risk authorization types',
                'Create auto-approval rules',
                'Real-time prediction adjustments',
                'Pattern anomaly detection'
            ],
            'DataSynthesisAgent': [
                'Scan claims for documentation gaps',
                'Generate smart templates',
                'NLP-based information extraction',
                'Auto-populate from clinical notes',
                'Pre-submission validation',
                'Document completeness scoring'
            ],
            'PatternRecognitionAgent': [
                'Historical denial pattern analysis',
                'Predictive denial risk modeling',
                'Denial trigger identification',
                'Prevention rule creation',
                'Risk scoring algorithms',
                'Trend analysis and forecasting'
            ],
            'AppealAce': [
                'Appeal strategy analysis',
                'Custom appeal letter generation',
                'Deadline tracking automation',
                'Success probability scoring',
                'Portal submission integration',
                'Appeal outcome tracking'
            ]
        };
        return capabilities[agentName] || ['Analyze claims', 'Generate insights', 'Automate processes'];
    };
    const getAgentDataUpdates = (agentName) => {
        const updates = {
            'PredictiveAnalyticsAgent': [
                'Authorization approval rates',
                'Risk score distributions',
                'Model accuracy metrics',
                'Processing time improvements',
                'Auto-approval statistics'
            ],
            'DataSynthesisAgent': [
                'Documentation completeness scores',
                'Template usage statistics',
                'Field extraction accuracy',
                'Validation error rates',
                'Time saved metrics'
            ],
            'PatternRecognitionAgent': [
                'Denial pattern trends',
                'Risk prediction accuracy',
                'Prevention rule effectiveness',
                'Pattern discovery insights',
                'Forecast reliability metrics'
            ],
            'AppealAce': [
                'Appeal success rates',
                'Letter effectiveness scores',
                'Deadline compliance rates',
                'Revenue recovery metrics',
                'Appeal turnaround times'
            ]
        };
        return updates[agentName] || ['Claim statuses', 'Performance metrics', 'Processing statistics'];
    };
    const getAgentProcessingOptions = (agentName) => {
        const options = {
            'PredictiveAnalyticsAgent': {
                defaults: {
                    autoProcess: true,
                    updateMetrics: true,
                    notifyOnComplete: true,
                    processAllClaims: false,
                    generateReports: true,
                    enableMLTraining: true,
                    riskThreshold: 0.7
                },
                customOptions: [
                    { key: 'enableMLTraining', label: 'Enable continuous ML model training', type: 'checkbox' },
                    { key: 'riskThreshold', label: 'Risk threshold for auto-approval', type: 'slider', min: 0.5, max: 0.9 }
                ]
            },
            'DataSynthesisAgent': {
                defaults: {
                    autoProcess: true,
                    updateMetrics: true,
                    notifyOnComplete: false,
                    processAllClaims: true,
                    generateReports: true,
                    enableNLP: true,
                    templateGeneration: true
                },
                customOptions: [
                    { key: 'enableNLP', label: 'Enable NLP extraction', type: 'checkbox' },
                    { key: 'templateGeneration', label: 'Auto-generate templates', type: 'checkbox' }
                ]
            },
            'PatternRecognitionAgent': {
                defaults: {
                    autoProcess: true,
                    updateMetrics: true,
                    notifyOnComplete: true,
                    processAllClaims: false,
                    generateReports: true,
                    patternDepth: 30,
                    enableForecasting: true
                },
                customOptions: [
                    { key: 'patternDepth', label: 'Pattern analysis depth (days)', type: 'number', min: 7, max: 90 },
                    { key: 'enableForecasting', label: 'Enable trend forecasting', type: 'checkbox' }
                ]
            },
            'AppealAce': {
                defaults: {
                    autoProcess: false,
                    updateMetrics: true,
                    notifyOnComplete: true,
                    processAllClaims: false,
                    generateReports: true,
                    autoSubmit: false,
                    priorityThreshold: 5000
                },
                customOptions: [
                    { key: 'autoSubmit', label: 'Auto-submit appeals', type: 'checkbox' },
                    { key: 'priorityThreshold', label: 'Priority threshold ($)', type: 'number', min: 1000, max: 50000 }
                ]
            }
        };
        return options[agentName] || { defaults: agentOptions, customOptions: [] };
    };
    const fetchAgentMetrics = async (agentName) => {
        // Simulate fetching real-time metrics
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    currentLoad: Math.floor(Math.random() * 30) + 40,
                    queueSize: Math.floor(Math.random() * 100),
                    processingRate: Math.floor(Math.random() * 50) + 100,
                    errorRate: (Math.random() * 2).toFixed(2),
                    lastError: Math.random() > 0.7 ? 'None' : 'Timeout on claim CLM-2024-' + Math.floor(Math.random() * 1000),
                    activeConnections: Math.floor(Math.random() * 10) + 5
                });
            }, 500);
        });
    };
    const handleCloseModal = () => {
        setSelectedAgent(null);
        setAgentConfig(null);
        setAgentMetrics(null);
    };
    const handleImplement = async (rec) => {
        // Close modal
        setSelectedAgent(null);
        try {
            // Instead of directly activating, send to review queue
            toast.info(`Sending to Review Queue`, 'Claims will be analyzed and queued for approval');
            // Simulate sending claims to review queue
            const claimsToReview = claims.slice(0, 5).map(claim => ({
                ...claim,
                aiAgent: rec.aiAgent,
                aiRecommendation: rec.title,
                confidence: rec.confidence,
                priority: claim.amount > 10000 ? 'high' : claim.amount > 5000 ? 'medium' : 'low',
                riskFactors: [],
                approvalFactors: [],
                investigationPoints: []
            }));
            // Show success message
            setTimeout(() => {
                toast.success(`${claimsToReview.length} claims sent to review queue`, `AI analysis by ${rec.aiAgent} complete`);
                // Update recommendation status
                setRecommendations(prev => prev.map(r => r.id === rec.id ? { ...r, implemented: true } : r));
                // Navigate to review queue after a short delay
                setTimeout(() => {
                    navigate('/claim-review-queue', {
                        state: {
                            fromDenialAnalysis: true,
                            aiAgent: rec.aiAgent,
                            claimsAnalyzed: claimsToReview.length
                        }
                    });
                }, 1500);
            }, 2000);
        }
        catch (error) {
            console.error('Failed to send to review queue:', error);
            toast.error(`Failed to process claims`, 'Please try again');
        }
    };
    if (!payer || !stateName) {
        return (_jsx(Container, { children: _jsx(Card, { children: _jsxs(CardContent, { children: [_jsx("p", { children: "No denial detail data available. Please navigate from the heatmap." }), _jsxs(BackButton, { onClick: () => navigate(-1), children: [_jsx(FiArrowLeft, {}), "Go Back"] })] }) }) }));
    }
    return (_jsx(PageTransition, { children: _jsxs(Container, { children: [_jsxs(Header, { children: [_jsxs(BackButton, { onClick: () => navigate(-1), whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: [_jsx(FiArrowLeft, {}), "Back to Analytics"] }), _jsxs(TitleSection, { children: [_jsxs(TitleGroup, { children: [_jsxs(Title, { children: ["Denial Analysis: ", payer, " - ", stateName] }), _jsx(Subtitle, { children: "AI-powered denial insights with real-time recommendations from ClaimIQ" })] }), _jsxs(ActionButtons, { children: [_jsxs(KokaviyahsGuardBadge, { children: [_jsx(FiShield, {}), "ClaimIQ AI Active"] }), _jsxs(ActionButton, { className: "secondary", onClick: handleRefresh, whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, disabled: isLoading, children: [_jsx(FiRefreshCw, {}), isLoading ? 'Loading...' : 'Refresh'] }), _jsxs(ActionButton, { className: "secondary", onClick: handleShare, whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: [_jsx(FiShare2, {}), "Share"] }), _jsxs(ActionButton, { onClick: handleExport, whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: [_jsx(FiDownload, {}), "Export PDF"] })] })] })] }), _jsxs(MetricsGrid, { children: [_jsxs(MetricCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.1 }, children: [_jsxs(MetricHeader, { children: [_jsx(MetricLabel, { children: "Denial Rate" }), _jsx(MetricIcon, { "$color": "#ef4444", children: _jsx(FiAlertCircle, {}) })] }), _jsxs(MetricValue, { children: [denialRate, "%"] }), _jsxs(MetricChange, { "$positive": denialData?.denialTrend === 'decreasing', children: [denialData?.denialTrend === 'decreasing' ? _jsx(FiTrendingDown, {}) : _jsx(FiTrendingUp, {}), "3.6% from last month"] })] }), _jsxs(MetricCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.2 }, children: [_jsxs(MetricHeader, { children: [_jsx(MetricLabel, { children: "Total Denials" }), _jsx(MetricIcon, { "$color": "#f59e0b", children: _jsx(FiFileText, {}) })] }), _jsx(MetricValue, { children: denialData?.totalDenials?.toLocaleString() || '...' }), _jsxs(MetricChange, { "$positive": false, children: [_jsx(FiActivity, {}), "Volume: ", volume?.toLocaleString(), " claims"] })] }), _jsxs(MetricCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.3 }, children: [_jsxs(MetricHeader, { children: [_jsx(MetricLabel, { children: "Financial Impact" }), _jsx(MetricIcon, { "$color": "#8b5cf6", children: _jsx(FiDollarSign, {}) })] }), _jsxs(MetricValue, { children: ["$", denialData?.totalValue?.toLocaleString() || '...'] }), _jsxs(MetricChange, { "$positive": true, children: [_jsx(FiZap, {}), denialData?.appealSuccessRate || 72, "% recoverable"] })] }), _jsxs(MetricCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.4 }, children: [_jsxs(MetricHeader, { children: [_jsx(MetricLabel, { children: "Avg Resolution Time" }), _jsx(MetricIcon, { "$color": "#10b981", children: _jsx(FiClock, {}) })] }), _jsxs(MetricValue, { children: [denialData?.avgProcessingTime?.toFixed(1) || '...', " days"] }), _jsxs(MetricChange, { "$positive": true, children: [_jsx(FiTrendingDown, {}), "-14% improvement"] })] })] }), _jsxs(ContentGrid, { children: [_jsxs(MainContent, { children: [_jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: _jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' }, children: [_jsx("span", { children: "Recent Denied Claims" }), _jsxs("span", { style: { fontSize: '12px', color: '#6b7280' }, children: ["Last update: ", lastUpdate.toLocaleTimeString()] })] }) }) }), _jsx(CardContent, { children: _jsx(TableContainer, { children: _jsxs(Table, { children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx(TableHeader, { children: "Claim ID" }), _jsx(TableHeader, { children: "Amount" }), _jsx(TableHeader, { children: "Denial Reason" }), _jsx(TableHeader, { children: "Days Pending" }), _jsx(TableHeader, { children: "Appeal Status" }), _jsx(TableHeader, { children: "AI Recommendation" })] }) }), _jsx("tbody", { children: claims.slice(0, 10).map((claim, index) => (_jsxs(TableRow, { children: [_jsx(TableCell, { children: claim.claimId }), _jsxs(TableCell, { children: ["$", claim.amount.toLocaleString()] }), _jsx(TableCell, { children: claim.denialReason }), _jsxs(TableCell, { children: [claim.processingDays, "d"] }), _jsx(TableCell, { children: _jsx(StatusBadge, { "$type": claim.appealStatus === 'In Progress' ? 'medium' :
                                                                                claim.appealStatus === 'Pending' ? 'high' : 'low', children: claim.appealStatus }) }), _jsx(TableCell, { style: { fontSize: '12px', color: '#6366f1' }, children: claim.aiRecommendation })] }, index))) })] }) }) })] }), _jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: _jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }, children: [_jsx("span", { children: "Denial Trend Analysis" }), _jsx(LiveIndicator, { children: "Live Data" })] }) }) }), _jsx(CardContent, { children: _jsx(ChartContainer, { children: trendData.length > 0 && (_jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(AreaChart, { data: trendData, children: [_jsx("defs", { children: _jsxs("linearGradient", { id: "colorDenialRate", x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "5%", stopColor: "#ef4444", stopOpacity: 0.8 }), _jsx("stop", { offset: "95%", stopColor: "#ef4444", stopOpacity: 0 })] }) }), _jsx(CartesianGrid, { strokeDasharray: "3 3" }), _jsx(XAxis, { dataKey: "date" }), _jsx(YAxis, {}), _jsx(Tooltip, {}), _jsx(Area, { type: "monotone", dataKey: "rate", stroke: "#ef4444", fillOpacity: 1, fill: "url(#colorDenialRate)" })] }) })) }) })] })] }), _jsxs(Sidebar, { children: [_jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: "ClaimIQ's AI Recommendations" }) }), _jsx(CardContent, { children: recommendations.map((rec) => (_jsxs(RecommendationCard, { onClick: () => !rec.implemented && !activeAgents.has(rec.id) && handleAgentClick(rec), whileHover: { scale: rec.implemented || activeAgents.has(rec.id) ? 1 : 1.01 }, whileTap: { scale: rec.implemented || activeAgents.has(rec.id) ? 1 : 0.99 }, style: {
                                                    opacity: rec.implemented ? 0.7 : 1,
                                                    cursor: rec.implemented || activeAgents.has(rec.id) ? 'default' : 'pointer'
                                                }, children: [_jsxs(RecommendationHeader, { children: [_jsxs(RecommendationTitle, { children: [rec.implemented ? _jsx(FiCheckCircle, {}) : _jsx(FiTarget, {}), rec.title] }), _jsx(RecommendationPriority, { "$priority": rec.priority, children: rec.implemented ? 'ACTIVE' : rec.priority })] }), _jsx(RecommendationDescription, { children: rec.description }), activeAgents.has(rec.id) && (_jsxs("div", { style: { margin: '16px 0' }, children: [_jsxs("div", { style: {
                                                                    display: 'flex',
                                                                    justifyContent: 'space-between',
                                                                    alignItems: 'center',
                                                                    marginBottom: '8px'
                                                                }, children: [_jsx("span", { style: { fontSize: '12px', color: '#6366f1' }, children: implementationStatus.get(rec.id) || 'Processing...' }), _jsxs("span", { style: { fontSize: '12px', color: '#6366f1' }, children: [agentProgress.get(rec.id) || 0, "%"] })] }), _jsx("div", { style: {
                                                                    width: '100%',
                                                                    height: '4px',
                                                                    background: '#e5e7eb',
                                                                    borderRadius: '2px',
                                                                    overflow: 'hidden'
                                                                }, children: _jsx("div", { style: {
                                                                        width: `${agentProgress.get(rec.id) || 0}%`,
                                                                        height: '100%',
                                                                        background: '#6366f1',
                                                                        transition: 'width 0.5s ease'
                                                                    } }) })] })), !activeAgents.has(rec.id) && (_jsxs(RecommendationMetrics, { children: [_jsxs(RecommendationMetric, { children: [_jsx(MetricLabel2, { children: "Potential Impact" }), _jsx(MetricValue2, { children: rec.impact })] }), _jsxs(RecommendationMetric, { children: [_jsx(MetricLabel2, { children: "Confidence" }), _jsxs(MetricValue2, { children: [rec.confidence, "%"] })] }), _jsxs(RecommendationMetric, { children: [_jsx(MetricLabel2, { children: "Time to Deploy" }), _jsx(MetricValue2, { children: rec.timeToImplement })] })] })), _jsxs("div", { style: { marginTop: '12px', display: 'flex', alignItems: 'center', gap: '8px' }, children: [_jsx(FiTool, { style: { color: rec.implemented ? '#10b981' : '#6366f1', fontSize: '14px' } }), _jsx("span", { style: { fontSize: '12px', color: rec.implemented ? '#10b981' : '#6366f1' }, children: rec.implemented ? `Active: ${rec.aiAgent}` : `Powered by ${rec.aiAgent}` })] })] }, rec.id))) })] }), _jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: "AI Insights" }) }), _jsxs(CardContent, { children: [_jsxs(InsightCard, { children: [_jsxs(InsightTitle, { children: [_jsx(FiTrendingUp, {}), "Denial Pattern Analysis"] }), _jsx(InsightText, { children: denialData?.denialTrend === 'increasing'
                                                                ? `Denial rate trending upward. Primary drivers: authorization issues (35%) and documentation gaps (25%).`
                                                                : `Denial rate improving. Continue current authorization and documentation practices.` })] }), _jsxs(InsightCard, { children: [_jsxs(InsightTitle, { children: [_jsx(FiDollarSign, {}), "Revenue Recovery Opportunity"] }), _jsxs(InsightText, { children: ["Based on ", denialData?.appealSuccessRate || 72, "% appeal success rate, potential recovery of $", Math.round((denialData?.totalValue || 0) * 0.72).toLocaleString(), " through optimized appeals."] })] }), _jsxs(InsightCard, { children: [_jsxs(InsightTitle, { children: [_jsx(FiActivity, {}), "Performance Benchmark"] }), _jsxs(InsightText, { children: ["First-pass resolution at ", denialData?.firstPassResolution || 68, "% is below industry benchmark of 75%. AI automation could improve this by 15-20%."] })] })] })] }), _jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: "Denial Reasons Distribution" }) }), _jsx(CardContent, { children: _jsx("div", { style: { height: '300px' }, children: denialReasons.length > 0 && (_jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(PieChart, { children: [_jsx(Pie, { data: denialReasons, cx: "50%", cy: "50%", labelLine: false, label: (entry) => `${entry.reason}: ${entry.percentage}%`, outerRadius: 80, fill: "#8884d8", dataKey: "percentage", children: denialReasons.map((entry, index) => (_jsx(Cell, { fill: COLORS[index % COLORS.length] }, `cell-${index}`))) }), _jsx(Tooltip, {})] }) })) }) })] })] })] }), _jsx(AnimatePresence, { children: activeAgents.size > 0 && (_jsxs(ActiveAgentPanel, { initial: { opacity: 0, y: 20, scale: 0.9 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: 20, scale: 0.9 }, transition: { duration: 0.3 }, children: [_jsx("div", { style: { marginBottom: '12px', fontSize: '14px', fontWeight: 600 }, children: "Active ClaimIQ AI Agents" }), Array.from(activeAgents).map(agentId => {
                                const rec = recommendations.find(r => r.id === agentId);
                                if (!rec)
                                    return null;
                                return (_jsxs(AgentStatusItem, { children: [_jsx(AgentIcon, { children: _jsx(FiActivity, {}) }), _jsxs(AgentInfo, { children: [_jsx(AgentName, { children: rec.aiAgent }), _jsx(AgentStatusText, { children: implementationStatus.get(agentId) || 'Processing...' }), _jsx("div", { style: { marginTop: '4px' }, children: _jsx("div", { style: {
                                                            width: '100%',
                                                            height: '3px',
                                                            background: '#e5e7eb',
                                                            borderRadius: '2px',
                                                            overflow: 'hidden'
                                                        }, children: _jsx("div", { style: {
                                                                width: `${agentProgress.get(agentId) || 0}%`,
                                                                height: '100%',
                                                                background: 'linear-gradient(90deg, #6366f1 0%, #8b5cf6 100%)',
                                                                transition: 'width 0.5s ease'
                                                            } }) }) })] })] }, agentId));
                            })] })) }), _jsx(AnimatePresence, { children: selectedAgent && (_jsx(AgentModal, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: handleCloseModal, children: _jsxs(AgentModalContent, { initial: { scale: 0.9, y: 20 }, animate: { scale: 1, y: 0 }, exit: { scale: 0.9, y: 20 }, onClick: (e) => e.stopPropagation(), children: [_jsxs(ModalHeader, { children: [_jsxs(ModalTitle, { children: [_jsx(FiShield, { style: { color: '#6366f1' } }), "Configure ", selectedAgent.aiAgent, agentConfig?.version && (_jsxs("span", { style: { fontSize: '14px', color: '#6b7280', marginLeft: '8px' }, children: ["v", agentConfig.version] }))] }), _jsx(CloseButton, { onClick: handleCloseModal, children: _jsx(FiX, { size: 20 }) })] }), agentConfig?.performance && (_jsx("div", { style: {
                                        background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                                        borderRadius: '8px',
                                        padding: '16px',
                                        marginBottom: '24px',
                                        color: 'white'
                                    }, children: _jsxs("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '16px' }, children: [_jsxs("div", { children: [_jsx("div", { style: { fontSize: '12px', opacity: 0.9 }, children: "Success Rate" }), _jsxs("div", { style: { fontSize: '20px', fontWeight: 700 }, children: [agentConfig.performance.successRate, "%"] })] }), _jsxs("div", { children: [_jsx("div", { style: { fontSize: '12px', opacity: 0.9 }, children: "Avg Response" }), _jsx("div", { style: { fontSize: '20px', fontWeight: 700 }, children: agentConfig.performance.avgProcessingTime })] }), _jsxs("div", { children: [_jsx("div", { style: { fontSize: '12px', opacity: 0.9 }, children: "Claims Processed" }), _jsx("div", { style: { fontSize: '20px', fontWeight: 700 }, children: agentConfig.performance.claimsProcessed?.toLocaleString() })] }), _jsxs("div", { children: [_jsx("div", { style: { fontSize: '12px', opacity: 0.9 }, children: "Uptime" }), _jsx("div", { style: { fontSize: '20px', fontWeight: 700 }, children: agentConfig.performance.uptime })] })] }) })), agentMetrics && (_jsxs("div", { style: {
                                        background: '#f9fafb',
                                        borderRadius: '8px',
                                        padding: '16px',
                                        marginBottom: '24px',
                                        border: '1px solid #e5e7eb'
                                    }, children: [_jsxs("div", { style: { fontSize: '14px', fontWeight: 600, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }, children: [_jsx(FiActivity, { style: { color: '#10b981' } }), "Real-time Status"] }), _jsxs("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', fontSize: '13px' }, children: [_jsxs("div", { children: [_jsx("span", { style: { color: '#6b7280' }, children: "Current Load:" }), _jsxs("span", { style: { marginLeft: '8px', fontWeight: 600 }, children: [agentMetrics.currentLoad, "%"] })] }), _jsxs("div", { children: [_jsx("span", { style: { color: '#6b7280' }, children: "Queue Size:" }), _jsx("span", { style: { marginLeft: '8px', fontWeight: 600 }, children: agentMetrics.queueSize })] }), _jsxs("div", { children: [_jsx("span", { style: { color: '#6b7280' }, children: "Processing Rate:" }), _jsxs("span", { style: { marginLeft: '8px', fontWeight: 600 }, children: [agentMetrics.processingRate, "/min"] })] }), _jsxs("div", { children: [_jsx("span", { style: { color: '#6b7280' }, children: "Error Rate:" }), _jsxs("span", { style: { marginLeft: '8px', fontWeight: 600, color: agentMetrics.errorRate > 1 ? '#ef4444' : '#10b981' }, children: [agentMetrics.errorRate, "%"] })] }), _jsxs("div", { children: [_jsx("span", { style: { color: '#6b7280' }, children: "Connections:" }), _jsx("span", { style: { marginLeft: '8px', fontWeight: 600 }, children: agentMetrics.activeConnections })] }), _jsxs("div", { children: [_jsx("span", { style: { color: '#6b7280' }, children: "Last Error:" }), _jsx("span", { style: { marginLeft: '8px', fontWeight: 600, fontSize: '11px' }, children: agentMetrics.lastError })] })] })] })), _jsxs(AgentDetails, { children: [_jsxs(DetailSection, { children: [_jsxs(DetailTitle, { children: [_jsx(FiTarget, {}), "Agent Capabilities"] }), _jsx(DetailList, { children: agentConfig?.capabilities?.map((capability, index) => (_jsx(DetailItem, { children: capability }, index))) || (_jsx(_Fragment, { children: _jsx(DetailItem, { children: "Loading agent capabilities..." }) })) })] }), _jsxs(DetailSection, { children: [_jsxs(DetailTitle, { children: [_jsx(FiBarChart2, {}), "Data Updates & Metrics"] }), _jsx(DetailList, { children: agentConfig?.dataUpdates?.map((update, index) => (_jsx(DetailItem, { children: update }, index))) || (_jsx(_Fragment, { children: _jsx(DetailItem, { children: "Loading data update information..." }) })) })] })] }), _jsxs(ImpactGrid, { children: [_jsxs(ImpactCard, { children: [_jsx(ImpactValue, { children: selectedAgent.impact }), _jsx(ImpactLabel, { children: "Potential Recovery" })] }), _jsxs(ImpactCard, { children: [_jsxs(ImpactValue, { children: [selectedAgent.confidence, "%"] }), _jsx(ImpactLabel, { children: "Confidence Score" })] }), _jsxs(ImpactCard, { children: [_jsx(ImpactValue, { children: selectedAgent.timeToImplement }), _jsx(ImpactLabel, { children: "Time to Deploy" })] }), _jsxs(ImpactCard, { children: [_jsx(ImpactValue, { children: selectedAgent.aiAgent === 'PredictiveAnalyticsAgent' ? '35%' :
                                                        selectedAgent.aiAgent === 'DataSynthesisAgent' ? '25%' :
                                                            selectedAgent.aiAgent === 'PatternRecognitionAgent' ? '20%' : '15%' }), _jsx(ImpactLabel, { children: "Denial Reduction" })] })] }), _jsxs(ProcessingOptions, { children: [_jsxs(DetailTitle, { children: [_jsx(FiSettings, {}), "Processing Configuration"] }), _jsx(OptionGroup, { children: _jsxs(OptionLabel, { children: [_jsx("input", { type: "checkbox", checked: agentOptions.autoProcess, onChange: (e) => setAgentOptions(prev => ({ ...prev, autoProcess: e.target.checked })) }), "Automatically process new claims as they arrive"] }) }), _jsx(OptionGroup, { children: _jsxs(OptionLabel, { children: [_jsx("input", { type: "checkbox", checked: agentOptions.updateMetrics, onChange: (e) => setAgentOptions(prev => ({ ...prev, updateMetrics: e.target.checked })) }), "Update dashboard metrics in real-time"] }) }), _jsx(OptionGroup, { children: _jsxs(OptionLabel, { children: [_jsx("input", { type: "checkbox", checked: agentOptions.notifyOnComplete, onChange: (e) => setAgentOptions(prev => ({ ...prev, notifyOnComplete: e.target.checked })) }), "Send notifications when claims are processed"] }) }), _jsx(OptionGroup, { children: _jsxs(OptionLabel, { children: [_jsx("input", { type: "checkbox", checked: agentOptions.processAllClaims, onChange: (e) => setAgentOptions(prev => ({ ...prev, processAllClaims: e.target.checked })) }), "Process all existing claims (not just new ones)"] }) }), _jsx(OptionGroup, { children: _jsxs(OptionLabel, { children: [_jsx("input", { type: "checkbox", checked: agentOptions.generateReports, onChange: (e) => setAgentOptions(prev => ({ ...prev, generateReports: e.target.checked })) }), "Generate detailed reports after processing"] }) }), agentConfig?.processingOptions?.customOptions?.map((option, index) => (_jsx(OptionGroup, { children: _jsx(OptionLabel, { children: option.type === 'checkbox' ? (_jsxs(_Fragment, { children: [_jsx("input", { type: "checkbox", checked: agentOptions[option.key] || false, onChange: (e) => setAgentOptions(prev => ({ ...prev, [option.key]: e.target.checked })) }), option.label] })) : option.type === 'number' ? (_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: '12px', width: '100%' }, children: [_jsxs("span", { style: { flex: 1 }, children: [option.label, ":"] }), _jsx("input", { type: "number", value: agentOptions[option.key] || option.min, onChange: (e) => setAgentOptions(prev => ({ ...prev, [option.key]: parseInt(e.target.value) })), min: option.min, max: option.max, style: {
                                                                width: '100px',
                                                                padding: '4px 8px',
                                                                borderRadius: '4px',
                                                                border: '1px solid #e5e7eb'
                                                            } })] })) : option.type === 'slider' ? (_jsxs("div", { style: { width: '100%' }, children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }, children: [_jsxs("span", { children: [option.label, ":"] }), _jsx("span", { style: { fontWeight: 600 }, children: (agentOptions[option.key] || option.min).toFixed(2) })] }), _jsx("input", { type: "range", value: agentOptions[option.key] || option.min, onChange: (e) => setAgentOptions(prev => ({ ...prev, [option.key]: parseFloat(e.target.value) })), min: option.min, max: option.max, step: 0.05, style: { width: '100%' } })] })) : null }) }, index)))] }), _jsxs(ModalActionButtons, { children: [_jsxs(ModalActionButton, { className: "secondary", onClick: handleCloseModal, whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: [_jsx(FiX, {}), "Cancel"] }), _jsxs(ModalActionButton, { className: "secondary", onClick: () => {
                                                // Preview mode - show what would happen
                                                toast.info('Preview Mode', 'Showing simulation of agent actions');
                                            }, whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: [_jsx(FiEye, {}), "Preview"] }), _jsxs(ModalActionButton, { onClick: () => handleImplement(selectedAgent), whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: [_jsx(FiPlay, {}), "Activate Agent"] })] })] }) })) })] }) }));
};
export default DenialDetailView;
