import React, { useEffect, useState, useCallback } from 'react';
import styled from 'styled-components';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiArrowLeft,
  FiDownload,
  FiShare2,
  FiTrendingUp,
  FiTrendingDown,
  FiAlertCircle,
  FiCheckCircle,
  FiClock,
  FiDollarSign,
  FiFileText,
  FiRefreshCw,
  FiActivity,
  FiZap,
  FiShield,
  FiTarget,
  FiTool,
  FiChevronRight,
  FiX,
  FiEye,
  FiPlay,
  FiPause,
  FiSettings,
  FiBarChart2,
  FiFilter
} from 'react-icons/fi';
import { PageTransition } from '../components/PageTransition';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { useToastContext } from '../contexts/ToastContext';
import { kokaviyahsGuardDataService } from '../services/KokaviyahsGuardDataService';
import { masterOrchestrator, AgentStatus, MessageType, MessagePriority } from '../agents/KokaviyahsGuard/core/MasterOrchestrator';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';

// Styled Components
const Container = styled.div`
  padding: 24px;
  max-width: 1600px;
  margin: 0 auto;
  min-height: 100vh;
  background: ${props => props.theme.colors.background};
`;

const Header = styled.div`
  margin-bottom: 32px;
`;

const BackButton = styled(motion.button)`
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

const TitleSection = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
`;

const TitleGroup = styled.div`
  flex: 1;
`;

const Title = styled.h1`
  font-size: 32px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
`;

const Subtitle = styled.p`
  font-size: 16px;
  color: ${props => props.theme.colors.textSecondary};
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const ActionButton = styled(motion.button)`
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

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
`;

const MetricCard = styled(motion.div)`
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

const MetricHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
`;

const MetricLabel = styled.span`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  font-weight: 500;
`;

const MetricIcon = styled.div<{ $color: string }>`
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

const MetricValue = styled.div`
  font-size: 28px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;

const MetricChange = styled.div<{ $positive: boolean }>`
  font-size: 13px;
  color: ${props => props.$positive ? props.theme.colors.success : props.theme.colors.error};
  display: flex;
  align-items: center;
  gap: 4px;
`;

const ContentGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
  margin-bottom: 32px;

  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
  }
`;

const MainContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const Sidebar = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const ChartContainer = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  border: 1px solid ${props => props.theme.colors.border};
  height: 400px;
  position: relative;
`;

const TableContainer = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  border: 1px solid ${props => props.theme.colors.border};
  overflow: hidden;
  max-height: 500px;
  overflow-y: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const TableHeader = styled.th`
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

const TableRow = styled.tr`
  &:hover {
    background: ${props => props.theme.colors.backgroundLight};
  }
`;

const TableCell = styled.td`
  padding: 12px 16px;
  font-size: 14px;
  color: ${props => props.theme.colors.text};
  border-bottom: 1px solid ${props => props.theme.colors.border};
`;

const StatusBadge = styled.span<{ $type: string }>`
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

const KokaviyahsGuardBadge = styled.div`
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

const LiveIndicator = styled.div`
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

const RecommendationCard = styled(motion.div)`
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

const RecommendationHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
`;

const RecommendationTitle = styled.h4`
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: center;
  gap: 8px;
`;

const RecommendationPriority = styled.span<{ $priority: string }>`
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

const RecommendationDescription = styled.p`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 12px;
  line-height: 1.5;
`;

const RecommendationMetrics = styled.div`
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
`;

const RecommendationMetric = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const MetricLabel2 = styled.span`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
`;

const MetricValue2 = styled.span`
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.primary};
`;

const InsightCard = styled.div`
  padding: 16px;
  background: ${props => props.theme.colors.backgroundLight};
  border-radius: 8px;
  border-left: 4px solid ${props => props.theme.colors.primary};
  margin-bottom: 12px;
`;

const InsightTitle = styled.h5`
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const InsightText = styled.p`
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  line-height: 1.5;
`;

const ActiveAgentPanel = styled(motion.div)`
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

const AgentStatusItem = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const AgentIcon = styled.div`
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

const AgentInfo = styled.div`
  flex: 1;
`;

const AgentName = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;

const AgentStatusText = styled.div`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
`;

const AgentModal = styled(motion.div)`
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

const AgentModalContent = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: 16px;
  padding: 32px;
  max-width: 800px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const ModalTitle = styled.h2`
  font-size: 24px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: center;
  gap: 12px;
`;

const CloseButton = styled.button`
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

const AgentDetails = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 32px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const DetailSection = styled.div`
  background: ${props => props.theme.colors.backgroundLight};
  border-radius: 12px;
  padding: 20px;
`;

const DetailTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const DetailList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const DetailItem = styled.li`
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

const ImpactGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;

const ImpactCard = styled.div`
  background: ${props => props.theme.colors.backgroundLight};
  border-radius: 8px;
  padding: 16px;
  text-align: center;
`;

const ImpactValue = styled.div`
  font-size: 24px;
  font-weight: 700;
  color: ${props => props.theme.colors.primary};
  margin-bottom: 4px;
`;

const ImpactLabel = styled.div`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
`;

const ModalActionButtons = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 32px;
`;

const ModalActionButton = styled(motion.button)`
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

const ProcessingOptions = styled.div`
  background: ${props => props.theme.colors.backgroundLight};
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
`;

const OptionGroup = styled.div`
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const OptionLabel = styled.label`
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

const DenialDetailView: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToastContext();
  const [isLoading, setIsLoading] = useState(false);
  const [denialData, setDenialData] = useState<any>(null);
  const [trendData, setTrendData] = useState<any[]>([]);
  const [denialReasons, setDenialReasons] = useState<any[]>([]);
  const [claims, setClaims] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [activeAgents, setActiveAgents] = useState<Set<string>>(new Set());
  const [agentProgress, setAgentProgress] = useState<Map<string, number>>(new Map());
  const [implementationStatus, setImplementationStatus] = useState<Map<string, string>>(new Map());
  const [selectedAgent, setSelectedAgent] = useState<any>(null);
  const [agentOptions, setAgentOptions] = useState({
    autoProcess: true,
    updateMetrics: true,
    notifyOnComplete: true,
    processAllClaims: false,
    generateReports: true
  });
  const [agentConfig, setAgentConfig] = useState<any>(null);
  const [agentMetrics, setAgentMetrics] = useState<any>(null);

  // Extract state data from navigation
  const { payer, state: stateName, denialRate, volume, source } = location.state || {};

  // Fetch data from KokaviYAH'sGuard
  const fetchDenialDetails = useCallback(async () => {
    setIsLoading(true);
    try {
      // Fetch claims for this specific cell
      const claimsData = await kokaviyahsGuardDataService.fetchClaimsForCell(stateName, payer);
      
      // Add real-time updates to claims
      const updatedClaims = claimsData.map((claim: any, index: number) => ({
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
      const avgClaimValue = claimsData.reduce((sum: number, claim: any) => sum + claim.amount, 0) / claimsData.length;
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
      
    } catch (error) {
      console.error('[DenialDetailView] Error:', error);
      toast.error('Failed to load denial details', 'Please try again');
    } finally {
      setIsLoading(false);
    }
  }, [payer, stateName, denialRate, volume, toast]);

  // Subscribe to real-time updates
  useEffect(() => {
    if (!payer || !stateName) return;

    // Initial fetch
    fetchDenialDetails();

    // Subscribe to updates
    const unsubscribeCallback = (data: any) => {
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

  const handleAgentClick = async (rec: any) => {
    setSelectedAgent(rec);
    
    // Fetch dynamic agent configuration
    try {
      // Get agent configuration from KokaviyahsGuardDataService
      const agents = kokaviyahsGuardDataService.getData('aiAgents') || [];
      const agentData = agents.find((agent: any) => agent.name === rec.aiAgent);
      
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
      } else {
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
      
    } catch (error) {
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
  const getAgentCapabilities = (agentName: string): string[] => {
    const capabilities: Record<string, string[]> = {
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
  
  const getAgentDataUpdates = (agentName: string): string[] => {
    const updates: Record<string, string[]> = {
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
  
  const getAgentProcessingOptions = (agentName: string): any => {
    const options: Record<string, any> = {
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
  
  const fetchAgentMetrics = async (agentName: string): Promise<any> => {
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

  const handleImplement = async (rec: any) => {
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
        toast.success(
          `${claimsToReview.length} claims sent to review queue`,
          `AI analysis by ${rec.aiAgent} complete`
        );
        
        // Update recommendation status
        setRecommendations(prev => prev.map(r =>
          r.id === rec.id ? { ...r, implemented: true } : r
        ));
        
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
      
    } catch (error) {
      console.error('Failed to send to review queue:', error);
      toast.error(`Failed to process claims`, 'Please try again');
    }
  };

  if (!payer || !stateName) {
    return (
      <Container>
        <Card>
          <CardContent>
            <p>No denial detail data available. Please navigate from the heatmap.</p>
            <BackButton onClick={() => navigate(-1)}>
              <FiArrowLeft />
              Go Back
            </BackButton>
          </CardContent>
        </Card>
      </Container>
    );
  }

  return (
    <PageTransition>
      <Container>
        <Header>
          <BackButton
            onClick={() => navigate(-1)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <FiArrowLeft />
            Back to Analytics
          </BackButton>

          <TitleSection>
            <TitleGroup>
              <Title>Denial Analysis: {payer} - {stateName}</Title>
              <Subtitle>
                AI-powered denial insights with real-time recommendations from ClaimIQ
              </Subtitle>
            </TitleGroup>
            <ActionButtons>
              <KokaviyahsGuardBadge>
                <FiShield />
                ClaimIQ AI Active
              </KokaviyahsGuardBadge>
              <ActionButton
                className="secondary"
                onClick={handleRefresh}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={isLoading}
              >
                <FiRefreshCw />
                {isLoading ? 'Loading...' : 'Refresh'}
              </ActionButton>
              <ActionButton
                className="secondary"
                onClick={handleShare}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <FiShare2 />
                Share
              </ActionButton>
              <ActionButton
                onClick={handleExport}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <FiDownload />
                Export PDF
              </ActionButton>
            </ActionButtons>
          </TitleSection>
        </Header>

        <MetricsGrid>
          <MetricCard
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <MetricHeader>
              <MetricLabel>Denial Rate</MetricLabel>
              <MetricIcon $color="#ef4444">
                <FiAlertCircle />
              </MetricIcon>
            </MetricHeader>
            <MetricValue>{denialRate}%</MetricValue>
            <MetricChange $positive={denialData?.denialTrend === 'decreasing'}>
              {denialData?.denialTrend === 'decreasing' ? <FiTrendingDown /> : <FiTrendingUp />}
              3.6% from last month
            </MetricChange>
          </MetricCard>

          <MetricCard
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <MetricHeader>
              <MetricLabel>Total Denials</MetricLabel>
              <MetricIcon $color="#f59e0b">
                <FiFileText />
              </MetricIcon>
            </MetricHeader>
            <MetricValue>
              {denialData?.totalDenials?.toLocaleString() || '...'}
            </MetricValue>
            <MetricChange $positive={false}>
              <FiActivity />
              Volume: {volume?.toLocaleString()} claims
            </MetricChange>
          </MetricCard>

          <MetricCard
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <MetricHeader>
              <MetricLabel>Financial Impact</MetricLabel>
              <MetricIcon $color="#8b5cf6">
                <FiDollarSign />
              </MetricIcon>
            </MetricHeader>
            <MetricValue>
              ${denialData?.totalValue?.toLocaleString() || '...'}
            </MetricValue>
            <MetricChange $positive={true}>
              <FiZap />
              {denialData?.appealSuccessRate || 72}% recoverable
            </MetricChange>
          </MetricCard>

          <MetricCard
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <MetricHeader>
              <MetricLabel>Avg Resolution Time</MetricLabel>
              <MetricIcon $color="#10b981">
                <FiClock />
              </MetricIcon>
            </MetricHeader>
            <MetricValue>
              {denialData?.avgProcessingTime?.toFixed(1) || '...'} days
            </MetricValue>
            <MetricChange $positive={true}>
              <FiTrendingDown />
              -14% improvement
            </MetricChange>
          </MetricCard>
        </MetricsGrid>

        <ContentGrid>
          <MainContent>
            <Card>
              <CardHeader>
                <CardTitle>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Recent Denied Claims</span>
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>
                      Last update: {lastUpdate.toLocaleTimeString()}
                    </span>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <TableContainer>
                  <Table>
                    <thead>
                      <tr>
                        <TableHeader>Claim ID</TableHeader>
                        <TableHeader>Amount</TableHeader>
                        <TableHeader>Denial Reason</TableHeader>
                        <TableHeader>Days Pending</TableHeader>
                        <TableHeader>Appeal Status</TableHeader>
                        <TableHeader>AI Recommendation</TableHeader>
                      </tr>
                    </thead>
                    <tbody>
                      {claims.slice(0, 10).map((claim: any, index: number) => (
                        <TableRow key={index}>
                          <TableCell>{claim.claimId}</TableCell>
                          <TableCell>${claim.amount.toLocaleString()}</TableCell>
                          <TableCell>{claim.denialReason}</TableCell>
                          <TableCell>{claim.processingDays}d</TableCell>
                          <TableCell>
                            <StatusBadge $type={
                              claim.appealStatus === 'In Progress' ? 'medium' : 
                              claim.appealStatus === 'Pending' ? 'high' : 'low'
                            }>
                              {claim.appealStatus}
                            </StatusBadge>
                          </TableCell>
                          <TableCell style={{ fontSize: '12px', color: '#6366f1' }}>
                            {claim.aiRecommendation}
                          </TableCell>
                        </TableRow>
                      ))}
                    </tbody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <span>Denial Trend Analysis</span>
                    <LiveIndicator>Live Data</LiveIndicator>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ChartContainer>
                  {trendData.length > 0 && (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trendData}>
                        <defs>
                          <linearGradient id="colorDenialRate" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Area 
                          type="monotone" 
                          dataKey="rate" 
                          stroke="#ef4444" 
                          fillOpacity={1} 
                          fill="url(#colorDenialRate)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </ChartContainer>
              </CardContent>
            </Card>
          </MainContent>

          <Sidebar>
            <Card>
              <CardHeader>
                <CardTitle>ClaimIQ's AI Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                {recommendations.map((rec: any) => (
                  <RecommendationCard
                    key={rec.id}
                    onClick={() => !rec.implemented && !activeAgents.has(rec.id) && handleAgentClick(rec)}
                    whileHover={{ scale: rec.implemented || activeAgents.has(rec.id) ? 1 : 1.01 }}
                    whileTap={{ scale: rec.implemented || activeAgents.has(rec.id) ? 1 : 0.99 }}
                    style={{
                      opacity: rec.implemented ? 0.7 : 1,
                      cursor: rec.implemented || activeAgents.has(rec.id) ? 'default' : 'pointer'
                    }}
                  >
                    <RecommendationHeader>
                      <RecommendationTitle>
                        {rec.implemented ? <FiCheckCircle /> : <FiTarget />}
                        {rec.title}
                      </RecommendationTitle>
                      <RecommendationPriority $priority={rec.priority}>
                        {rec.implemented ? 'ACTIVE' : rec.priority}
                      </RecommendationPriority>
                    </RecommendationHeader>
                    <RecommendationDescription>
                      {rec.description}
                    </RecommendationDescription>
                    
                    {activeAgents.has(rec.id) && (
                      <div style={{ margin: '16px 0' }}>
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: '8px'
                        }}>
                          <span style={{ fontSize: '12px', color: '#6366f1' }}>
                            {implementationStatus.get(rec.id) || 'Processing...'}
                          </span>
                          <span style={{ fontSize: '12px', color: '#6366f1' }}>
                            {agentProgress.get(rec.id) || 0}%
                          </span>
                        </div>
                        <div style={{
                          width: '100%',
                          height: '4px',
                          background: '#e5e7eb',
                          borderRadius: '2px',
                          overflow: 'hidden'
                        }}>
                          <div style={{
                            width: `${agentProgress.get(rec.id) || 0}%`,
                            height: '100%',
                            background: '#6366f1',
                            transition: 'width 0.5s ease'
                          }} />
                        </div>
                      </div>
                    )}
                    
                    {!activeAgents.has(rec.id) && (
                      <RecommendationMetrics>
                        <RecommendationMetric>
                          <MetricLabel2>Potential Impact</MetricLabel2>
                          <MetricValue2>{rec.impact}</MetricValue2>
                        </RecommendationMetric>
                        <RecommendationMetric>
                          <MetricLabel2>Confidence</MetricLabel2>
                          <MetricValue2>{rec.confidence}%</MetricValue2>
                        </RecommendationMetric>
                        <RecommendationMetric>
                          <MetricLabel2>Time to Deploy</MetricLabel2>
                          <MetricValue2>{rec.timeToImplement}</MetricValue2>
                        </RecommendationMetric>
                      </RecommendationMetrics>
                    )}
                    
                    <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FiTool style={{ color: rec.implemented ? '#10b981' : '#6366f1', fontSize: '14px' }} />
                      <span style={{ fontSize: '12px', color: rec.implemented ? '#10b981' : '#6366f1' }}>
                        {rec.implemented ? `Active: ${rec.aiAgent}` : `Powered by ${rec.aiAgent}`}
                      </span>
                    </div>
                  </RecommendationCard>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>AI Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <InsightCard>
                  <InsightTitle>
                    <FiTrendingUp />
                    Denial Pattern Analysis
                  </InsightTitle>
                  <InsightText>
                    {denialData?.denialTrend === 'increasing'
                      ? `Denial rate trending upward. Primary drivers: authorization issues (35%) and documentation gaps (25%).`
                      : `Denial rate improving. Continue current authorization and documentation practices.`
                    }
                  </InsightText>
                </InsightCard>

                <InsightCard>
                  <InsightTitle>
                    <FiDollarSign />
                    Revenue Recovery Opportunity
                  </InsightTitle>
                  <InsightText>
                    Based on {denialData?.appealSuccessRate || 72}% appeal success rate, potential recovery of
                    ${Math.round((denialData?.totalValue || 0) * 0.72).toLocaleString()} through optimized appeals.
                  </InsightText>
                </InsightCard>

                <InsightCard>
                  <InsightTitle>
                    <FiActivity />
                    Performance Benchmark
                  </InsightTitle>
                  <InsightText>
                    First-pass resolution at {denialData?.firstPassResolution || 68}% is below industry
                    benchmark of 75%. AI automation could improve this by 15-20%.
                  </InsightText>
                </InsightCard>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Denial Reasons Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div style={{ height: '300px' }}>
                  {denialReasons.length > 0 && (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={denialReasons}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={(entry) => `${entry.reason}: ${entry.percentage}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="percentage"
                        >
                          {denialReasons.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </CardContent>
            </Card>
          </Sidebar>
        </ContentGrid>
        
        {/* Active Agents Panel */}
        <AnimatePresence>
          {activeAgents.size > 0 && (
            <ActiveAgentPanel
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              transition={{ duration: 0.3 }}
            >
              <div style={{ marginBottom: '12px', fontSize: '14px', fontWeight: 600 }}>
                Active ClaimIQ AI Agents
              </div>
              {Array.from(activeAgents).map(agentId => {
                const rec = recommendations.find(r => r.id === agentId);
                if (!rec) return null;
                
                return (
                  <AgentStatusItem key={agentId}>
                    <AgentIcon>
                      <FiActivity />
                    </AgentIcon>
                    <AgentInfo>
                      <AgentName>{rec.aiAgent}</AgentName>
                      <AgentStatusText>{implementationStatus.get(agentId) || 'Processing...'}</AgentStatusText>
                      <div style={{ marginTop: '4px' }}>
                        <div style={{
                          width: '100%',
                          height: '3px',
                          background: '#e5e7eb',
                          borderRadius: '2px',
                          overflow: 'hidden'
                        }}>
                          <div style={{
                            width: `${agentProgress.get(agentId) || 0}%`,
                            height: '100%',
                            background: 'linear-gradient(90deg, #6366f1 0%, #8b5cf6 100%)',
                            transition: 'width 0.5s ease'
                          }} />
                        </div>
                      </div>
                    </AgentInfo>
                  </AgentStatusItem>
                );
              })}
            </ActiveAgentPanel>
          )}
        </AnimatePresence>

        {/* Agent Control Modal */}
        <AnimatePresence>
          {selectedAgent && (
            <AgentModal
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseModal}
            >
              <AgentModalContent
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
              >
                <ModalHeader>
                  <ModalTitle>
                    <FiShield style={{ color: '#6366f1' }} />
                    Configure {selectedAgent.aiAgent}
                    {agentConfig?.version && (
                      <span style={{ fontSize: '14px', color: '#6b7280', marginLeft: '8px' }}>
                        v{agentConfig.version}
                      </span>
                    )}
                  </ModalTitle>
                  <CloseButton onClick={handleCloseModal}>
                    <FiX size={20} />
                  </CloseButton>
                </ModalHeader>

                {/* Agent Performance Banner */}
                {agentConfig?.performance && (
                  <div style={{
                    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                    borderRadius: '8px',
                    padding: '16px',
                    marginBottom: '24px',
                    color: 'white'
                  }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '16px' }}>
                      <div>
                        <div style={{ fontSize: '12px', opacity: 0.9 }}>Success Rate</div>
                        <div style={{ fontSize: '20px', fontWeight: 700 }}>{agentConfig.performance.successRate}%</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', opacity: 0.9 }}>Avg Response</div>
                        <div style={{ fontSize: '20px', fontWeight: 700 }}>{agentConfig.performance.avgProcessingTime}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', opacity: 0.9 }}>Claims Processed</div>
                        <div style={{ fontSize: '20px', fontWeight: 700 }}>{agentConfig.performance.claimsProcessed?.toLocaleString()}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', opacity: 0.9 }}>Uptime</div>
                        <div style={{ fontSize: '20px', fontWeight: 700 }}>{agentConfig.performance.uptime}</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Real-time Metrics */}
                {agentMetrics && (
                  <div style={{
                    background: '#f9fafb',
                    borderRadius: '8px',
                    padding: '16px',
                    marginBottom: '24px',
                    border: '1px solid #e5e7eb'
                  }}>
                    <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FiActivity style={{ color: '#10b981' }} />
                      Real-time Status
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', fontSize: '13px' }}>
                      <div>
                        <span style={{ color: '#6b7280' }}>Current Load:</span>
                        <span style={{ marginLeft: '8px', fontWeight: 600 }}>{agentMetrics.currentLoad}%</span>
                      </div>
                      <div>
                        <span style={{ color: '#6b7280' }}>Queue Size:</span>
                        <span style={{ marginLeft: '8px', fontWeight: 600 }}>{agentMetrics.queueSize}</span>
                      </div>
                      <div>
                        <span style={{ color: '#6b7280' }}>Processing Rate:</span>
                        <span style={{ marginLeft: '8px', fontWeight: 600 }}>{agentMetrics.processingRate}/min</span>
                      </div>
                      <div>
                        <span style={{ color: '#6b7280' }}>Error Rate:</span>
                        <span style={{ marginLeft: '8px', fontWeight: 600, color: agentMetrics.errorRate > 1 ? '#ef4444' : '#10b981' }}>
                          {agentMetrics.errorRate}%
                        </span>
                      </div>
                      <div>
                        <span style={{ color: '#6b7280' }}>Connections:</span>
                        <span style={{ marginLeft: '8px', fontWeight: 600 }}>{agentMetrics.activeConnections}</span>
                      </div>
                      <div>
                        <span style={{ color: '#6b7280' }}>Last Error:</span>
                        <span style={{ marginLeft: '8px', fontWeight: 600, fontSize: '11px' }}>{agentMetrics.lastError}</span>
                      </div>
                    </div>
                  </div>
                )}

                <AgentDetails>
                  <DetailSection>
                    <DetailTitle>
                      <FiTarget />
                      Agent Capabilities
                    </DetailTitle>
                    <DetailList>
                      {agentConfig?.capabilities?.map((capability: string, index: number) => (
                        <DetailItem key={index}>{capability}</DetailItem>
                      )) || (
                        <>
                          <DetailItem>Loading agent capabilities...</DetailItem>
                        </>
                      )}
                    </DetailList>
                  </DetailSection>

                  <DetailSection>
                    <DetailTitle>
                      <FiBarChart2 />
                      Data Updates & Metrics
                    </DetailTitle>
                    <DetailList>
                      {agentConfig?.dataUpdates?.map((update: string, index: number) => (
                        <DetailItem key={index}>{update}</DetailItem>
                      )) || (
                        <>
                          <DetailItem>Loading data update information...</DetailItem>
                        </>
                      )}
                    </DetailList>
                  </DetailSection>
                </AgentDetails>

                <ImpactGrid>
                  <ImpactCard>
                    <ImpactValue>{selectedAgent.impact}</ImpactValue>
                    <ImpactLabel>Potential Recovery</ImpactLabel>
                  </ImpactCard>
                  <ImpactCard>
                    <ImpactValue>{selectedAgent.confidence}%</ImpactValue>
                    <ImpactLabel>Confidence Score</ImpactLabel>
                  </ImpactCard>
                  <ImpactCard>
                    <ImpactValue>{selectedAgent.timeToImplement}</ImpactValue>
                    <ImpactLabel>Time to Deploy</ImpactLabel>
                  </ImpactCard>
                  <ImpactCard>
                    <ImpactValue>
                      {selectedAgent.aiAgent === 'PredictiveAnalyticsAgent' ? '35%' :
                       selectedAgent.aiAgent === 'DataSynthesisAgent' ? '25%' :
                       selectedAgent.aiAgent === 'PatternRecognitionAgent' ? '20%' : '15%'}
                    </ImpactValue>
                    <ImpactLabel>Denial Reduction</ImpactLabel>
                  </ImpactCard>
                </ImpactGrid>

                <ProcessingOptions>
                  <DetailTitle>
                    <FiSettings />
                    Processing Configuration
                  </DetailTitle>
                  
                  {/* Standard Options */}
                  <OptionGroup>
                    <OptionLabel>
                      <input
                        type="checkbox"
                        checked={agentOptions.autoProcess}
                        onChange={(e) => setAgentOptions(prev => ({ ...prev, autoProcess: e.target.checked }))}
                      />
                      Automatically process new claims as they arrive
                    </OptionLabel>
                  </OptionGroup>
                  <OptionGroup>
                    <OptionLabel>
                      <input
                        type="checkbox"
                        checked={agentOptions.updateMetrics}
                        onChange={(e) => setAgentOptions(prev => ({ ...prev, updateMetrics: e.target.checked }))}
                      />
                      Update dashboard metrics in real-time
                    </OptionLabel>
                  </OptionGroup>
                  <OptionGroup>
                    <OptionLabel>
                      <input
                        type="checkbox"
                        checked={agentOptions.notifyOnComplete}
                        onChange={(e) => setAgentOptions(prev => ({ ...prev, notifyOnComplete: e.target.checked }))}
                      />
                      Send notifications when claims are processed
                    </OptionLabel>
                  </OptionGroup>
                  <OptionGroup>
                    <OptionLabel>
                      <input
                        type="checkbox"
                        checked={agentOptions.processAllClaims}
                        onChange={(e) => setAgentOptions(prev => ({ ...prev, processAllClaims: e.target.checked }))}
                      />
                      Process all existing claims (not just new ones)
                    </OptionLabel>
                  </OptionGroup>
                  <OptionGroup>
                    <OptionLabel>
                      <input
                        type="checkbox"
                        checked={agentOptions.generateReports}
                        onChange={(e) => setAgentOptions(prev => ({ ...prev, generateReports: e.target.checked }))}
                      />
                      Generate detailed reports after processing
                    </OptionLabel>
                  </OptionGroup>
                  
                  {/* Agent-Specific Options */}
                  {agentConfig?.processingOptions?.customOptions?.map((option: any, index: number) => (
                    <OptionGroup key={index}>
                      <OptionLabel>
                        {option.type === 'checkbox' ? (
                          <>
                            <input
                              type="checkbox"
                              checked={agentOptions[option.key] || false}
                              onChange={(e) => setAgentOptions(prev => ({ ...prev, [option.key]: e.target.checked }))}
                            />
                            {option.label}
                          </>
                        ) : option.type === 'number' ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%' }}>
                            <span style={{ flex: 1 }}>{option.label}:</span>
                            <input
                              type="number"
                              value={agentOptions[option.key] || option.min}
                              onChange={(e) => setAgentOptions(prev => ({ ...prev, [option.key]: parseInt(e.target.value) }))}
                              min={option.min}
                              max={option.max}
                              style={{
                                width: '100px',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                border: '1px solid #e5e7eb'
                              }}
                            />
                          </div>
                        ) : option.type === 'slider' ? (
                          <div style={{ width: '100%' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                              <span>{option.label}:</span>
                              <span style={{ fontWeight: 600 }}>{(agentOptions[option.key] || option.min).toFixed(2)}</span>
                            </div>
                            <input
                              type="range"
                              value={agentOptions[option.key] || option.min}
                              onChange={(e) => setAgentOptions(prev => ({ ...prev, [option.key]: parseFloat(e.target.value) }))}
                              min={option.min}
                              max={option.max}
                              step={0.05}
                              style={{ width: '100%' }}
                            />
                          </div>
                        ) : null}
                      </OptionLabel>
                    </OptionGroup>
                  ))}
                </ProcessingOptions>

                <ModalActionButtons>
                  <ModalActionButton
                    className="secondary"
                    onClick={handleCloseModal}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <FiX />
                    Cancel
                  </ModalActionButton>
                  <ModalActionButton
                    className="secondary"
                    onClick={() => {
                      // Preview mode - show what would happen
                      toast.info('Preview Mode', 'Showing simulation of agent actions');
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <FiEye />
                    Preview
                  </ModalActionButton>
                  <ModalActionButton
                    onClick={() => handleImplement(selectedAgent)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <FiPlay />
                    Activate Agent
                  </ModalActionButton>
                </ModalActionButtons>
              </AgentModalContent>
            </AgentModal>
          )}
        </AnimatePresence>
      </Container>
    </PageTransition>
  );
};

export default DenialDetailView;
