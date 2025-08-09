import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import {
  FiTrendingUp,
  FiBarChart2,
  FiPieChart,
  FiActivity,
  FiCalendar,
  FiFilter,
  FiDownload,
  FiRefreshCw,
  FiShare2
} from 'react-icons/fi';
import { Line, Bar, Pie } from 'recharts';
import AnalyticsHeatmap from '../components/AnalyticsHeatmap';
import { PageTransition } from '../components/PageTransition';
import { useToastContext } from '../contexts/ToastContext';
import { exportService } from '../services/exportService';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { SkeletonCard } from '../components/LoadingSkeleton';
import api from '../services/api';
import { DASHBOARD_ROUTES } from '../constants/dashboardConfig';
import { ExportButton } from '../components/ExportButton';
import { ShareButton } from '../components/ShareButton';
import { kokaviyahsGuardDataService } from '../services/KokaviyahsGuardDataService';
import { useMonitoring } from '../contexts/MonitoringContext';

const DashboardContainer = styled.div`
  padding: 32px;
  background: ${props => props.theme.colors.background};
  min-height: 100vh;
`;

const Header = styled.div`
  margin-bottom: 40px;
`;

const Title = styled.h1`
  font-size: 36px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
  letter-spacing: -0.5px;
`;

const Subtitle = styled.p`
  color: ${props => props.theme.colors.textSecondary};
  font-size: 18px;
`;

const ControlsRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  flex-wrap: wrap;
  gap: 16px;
`;

const FilterGroup = styled.div`
  display: flex;
  gap: 12px;
`;

const FilterButton = styled(motion.button) <{ $active?: boolean }>`
  background: ${props => props.$active ? props.theme.colors.primary : props.theme.colors.surface};
  border: 1px solid ${props => props.$active ? props.theme.colors.primary : props.theme.colors.border};
  color: ${props => props.$active ? 'white' : props.theme.colors.text};
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.$active ? props.theme.colors.primaryDark : props.theme.colors.background};
    border-color: ${props => props.theme.colors.primary};
    color: ${props => props.$active ? 'white' : props.theme.colors.primary};
  }
`;

const ActionButton = styled(motion.button)`
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  padding: 10px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.primaryDark};
    transform: translateY(-1px);
  }
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
`;

const MetricCard = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 28px;
  box-shadow: ${props => props.theme.shadows.sm};
  border: 1px solid ${props => props.theme.colors.border};
`;

const MetricHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const MetricTitle = styled.h3`
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const MetricIcon = styled.div<{ $color: string }>`
  width: 44px;
  height: 44px;
  background: ${props => props.$color}15;
  color: ${props => props.$color};
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
`;

const MetricValue = styled.div`
  font-size: 36px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
  line-height: 1;
`;

const MetricChange = styled.div<{ $positive: boolean }>`
  font-size: 14px;
  color: ${props => props.$positive ? props.theme.colors.success : props.theme.colors.errorRed};
  display: flex;
  align-items: center;
  gap: 4px;
  font-weight: 500;
`;

const VisualizationGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
  margin-bottom: 40px;

  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
  }
`;

const HeatmapSection = styled.div`
  margin-bottom: 40px;
`;

const TabContainer = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 32px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
`;

const Tab = styled(motion.button) <{ $active: boolean }>`
  background: none;
  border: none;
  padding: 12px 24px;
  font-size: 15px;
  font-weight: 500;
  color: ${props => props.$active ? props.theme.colors.primary : props.theme.colors.textSecondary};
  cursor: pointer;
  position: relative;
  transition: all 0.2s ease;

  &:hover {
    color: ${props => props.theme.colors.primary};
  }

  ${props => props.$active && `
    &::after {
      content: '';
      position: absolute;
      bottom: -1px;
      left: 0;
      right: 0;
      height: 2px;
      background: ${props.theme.colors.primary};
    }
  `}
`;

const DenialDetailBanner = styled(motion.div)`
  background: ${props => props.theme.colors.primary}10;
  border: 1px solid ${props => props.theme.colors.primary}30;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const DenialDetailInfo = styled.div`
  flex: 1;
`;

const DenialDetailTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0 0 8px 0;
`;

const DenialDetailText = styled.p`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  margin: 0;
`;

const DenialDetailActions = styled.div`
  display: flex;
  gap: 12px;
`;

const AnalyticsDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('denial');
  const [dateRange, setDateRange] = useState('7d');
  const [isExporting, setIsExporting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [analyticsData, setAnalyticsData] = useState<any>({});
  const [heatmapData, setHeatmapData] = useState<any[]>([]);
  const [performanceData, setPerformanceData] = useState<any>({});
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [loading, setLoading] = useState(false);

  const toast = useToastContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  
  // Use monitoring context for real-time updates
  const { latestResults, isRunning, activeAgents } = useMonitoring();

  // Check if we're in denial detail view
  const isDenialDetail = location.pathname === '/analytics/denial-detail';
  const denialPayer = searchParams.get('payer');
  const denialState = searchParams.get('state');
  const denialReason = searchParams.get('reason');
  
  // Debug logging for denial detail view
  console.log('[AnalyticsDashboard] Current view:', {
    isDenialDetail,
    pathname: location.pathname,
    state: location.state,
    searchParams: Object.fromEntries(searchParams),
    denialPayer,
    denialState,
    denialReason
  });

  // Get data from KokaviyahsGuardDataService
  useEffect(() => {
    // Get initial data instantly
    const initialData = kokaviyahsGuardDataService.getAnalyticsData();
    setAnalyticsData(initialData);
    setHeatmapData(initialData.heatmapData || []);
    setPerformanceData(initialData.performanceData || {});
    
    // Subscribe to real-time updates
    const unsubscribe = kokaviyahsGuardDataService.subscribeToAnalyticsData((data) => {
      console.log('[AnalyticsDashboard] Received real-time update:', data);
      setAnalyticsData(data);
      setHeatmapData(data.heatmapData || []);
      setPerformanceData(data.performanceData || {});
      setLastUpdate(new Date());
    });

    return () => unsubscribe();
  }, []);

  // React to monitoring system updates
  useEffect(() => {
    if (latestResults.size > 0) {
      console.log('[AnalyticsDashboard] Monitoring system detected updates');
      
      // Check if analytics dashboard monitoring found issues
      const analyticsResult = latestResults.get('analytics');
      if (analyticsResult) {
        console.log('[AnalyticsDashboard] Analytics monitoring result:', analyticsResult);
        
        // If monitoring found static data issues, refresh the data
        if (analyticsResult.issuesFound.some(issue => issue.type === 'static_data')) {
          console.log('[AnalyticsDashboard] Static data issues detected, refreshing...');
          const freshData = kokaviyahsGuardDataService.getAnalyticsData();
          setAnalyticsData(freshData);
          setHeatmapData(freshData.heatmapData || []);
          setPerformanceData(freshData.performanceData || {});
          setLastUpdate(new Date());
        }
      }
    }
  }, [latestResults]);

  // Calculate metrics from dynamic data
  const metrics = React.useMemo(() => {
    const data = analyticsData.metrics || {};
    
    return [
      {
        title: 'Total Claims Analyzed',
        value: data.totalClaims?.toLocaleString() || '15,234',
        change: data.claimsChange || '+12.5%',
        positive: data.claimsChangePositive !== false,
        icon: <FiBarChart2 />,
        color: '#0066CC',
        onClick: () => {
          toast.info('Opening claims analysis', 'Loading detailed view...');
          navigate('/claims-processing?view=analytics');
        }
      },
      {
        title: 'Denial Rate',
        value: data.denialRate || '23.5%',
        change: data.denialRateChange || '-2.3%',
        positive: data.denialRateChangePositive !== false,
        icon: <FiTrendingUp />,
        color: '#10B981',
        onClick: () => {
          toast.info('Opening denial analytics', 'Loading denial patterns...');
          navigate('/analytics?view=denials&metric=rate');
        }
      },
      {
        title: 'Appeal Success Rate',
        value: data.appealSuccessRate || '67.8%',
        change: data.appealSuccessChange || '+5.1%',
        positive: data.appealSuccessChangePositive !== false,
        icon: <FiPieChart />,
        color: '#8B5CF6',
        onClick: () => {
          toast.info('Opening appeal analytics', 'Loading success metrics...');
          navigate('/appeals-management?view=analytics');
        }
      },
      {
        title: 'Avg Processing Time',
        value: data.avgProcessingTime || '4.2 days',
        change: data.processingTimeChange || '-18%',
        positive: data.processingTimeChangePositive !== false,
        icon: <FiActivity />,
        color: '#F59E0B',
        onClick: () => {
          toast.info('Opening performance metrics', 'Loading processing times...');
          navigate('/analytics?view=performance&metric=processing-time');
        }
      }
    ];
  }, [analyticsData, navigate, toast]);

  const heatmapTabs = [
    { id: 'denial', label: 'Denial Patterns' },
    { id: 'appeals', label: 'Appeal Outcomes' },
    { id: 'performance', label: 'Agent Performance' },
    { id: 'compliance', label: 'Compliance Metrics' }
  ];

  const handleCellClick = (data: any) => {
    console.log('[AnalyticsDashboard] Cell clicked:', data);
    toast.info('Drilling down...', `Analyzing ${data.category} at ${data.subcategory}`);

    // Navigate based on the active tab - using DASHBOARD_ROUTES
    switch (activeTab) {
      case 'denial':
        // Navigate to claims processing with filters
        navigate(`${DASHBOARD_ROUTES.claims}?denialReason=${encodeURIComponent(data.category)}&payer=${encodeURIComponent(data.subcategory)}`);
        break;
      case 'appeals':
        // Navigate to appeals management with filters
        navigate(`${DASHBOARD_ROUTES.appeals}?category=${encodeURIComponent(data.category)}&payer=${encodeURIComponent(data.subcategory)}`);
        break;
      case 'performance':
        // Navigate to AI agents dashboard
        navigate(`${DASHBOARD_ROUTES.aiAgents}?metric=${encodeURIComponent(data.category)}`);
        break;
      case 'compliance':
        // Navigate to compliance dashboard
        navigate(`${DASHBOARD_ROUTES.compliance}?category=${encodeURIComponent(data.category)}&subcategory=${encodeURIComponent(data.subcategory)}`);
        break;
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    toast.info('Refreshing analytics...', 'Fetching latest data');

    try {
      // Force refresh from data service
      const freshData = kokaviyahsGuardDataService.getAnalyticsData();
      setAnalyticsData(freshData);
      setHeatmapData(freshData.heatmapData || []);
      setPerformanceData(freshData.performanceData || {});
      setLastUpdate(new Date());
      
      toast.success('Analytics refreshed', 'All data updated successfully');
    } catch (error) {
      toast.error('Refresh failed', 'Unable to update analytics data');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);

    try {
      // Prepare export data based on current view
      const exportData = {
        title: 'Analytics Report',
        data: {
          metrics: metrics,
          heatmapData: heatmapData || [],
          performanceData: performanceData || {},
          filters: {
            dateRange,
            activeTab,
            generatedAt: new Date().toISOString()
          }
        },
        metadata: {
          exportedBy: localStorage.getItem('userEmail') || 'User',
          exportDate: new Date().toISOString(),
          reportType: 'analytics',
          filters: {
            dateRange,
            activeTab
          }
        }
      };

      // For now, export as JSON (can be enhanced to support Excel/PDF)
      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: 'application/json'
      });

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `analytics_report_${dateRange}_${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success('Export Successful', 'Analytics report has been downloaded');
    } catch (error) {
      toast.error('Export Error', 'Failed to export analytics data');
      console.error('Export error:', error);
    } finally {
      setIsExporting(false);
    }
  };

  // If this is a denial detail view, we should not be here - redirect to the proper component
  if (isDenialDetail && location.state) {
    console.log('[AnalyticsDashboard] REDIRECTING to DenialDetailView with state:', location.state);
    // This component should not handle denial details anymore
    return null;
  }

  return (
    <PageTransition>
      <DashboardContainer>
        <Header>
          <Title>Predictive Analytics Hub</Title>
          <Subtitle>AI-Powered Insights & Trend Forecasting Platform</Subtitle>
        </Header>

        {isDenialDetail && (
          <DenialDetailBanner
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <DenialDetailInfo>
              <DenialDetailTitle>
                Denial Detail Analysis: {location.state?.payer || denialPayer || 'Unknown Payer'} - {location.state?.state || denialState || 'Unknown State'}
              </DenialDetailTitle>
              <DenialDetailText>
                Analyzing {location.state?.denialRate ? `${location.state.denialRate}% denial rate` : denialReason || 'denials'} • Volume: {location.state?.volume || 'N/A'} • Click Export PDF to download report • Share with team for collaboration
              </DenialDetailText>
            </DenialDetailInfo>
            <DenialDetailActions>
              <ExportButton
                data={{
                  headers: ['Metric', 'Value', 'Change', 'Status'],
                  rows: metrics.map(m => [
                    m.title,
                    m.value,
                    m.change,
                    m.positive ? 'Improving' : 'Declining'
                  ]),
                  metadata: {
                    dateRange,
                    activeTab,
                    denialDetail: {
                      payer: denialPayer,
                      state: denialState,
                      reason: denialReason
                    }
                  }
                }}
                filename={`denial_analysis_${denialPayer}_${denialState}`}
                title="Denial Analysis Report"
                formats={['pdf', 'xlsx', 'csv']}
                variant="primary"
                size="medium"
              />
              <ShareButton
                content={{
                  title: `Denial Analysis: ${denialPayer} - ${denialState}`,
                  description: `Detailed analysis of ${denialReason} denials for ${denialPayer} in ${denialState}`,
                  metadata: {
                    dateRange,
                    activeTab,
                    denialDetail: {
                      payer: denialPayer,
                      state: denialState,
                      reason: denialReason
                    }
                  },
                  url: window.location.href
                }}
                channels={['email', 'slack', 'teams', 'copy']}
                variant="secondary"
                size="medium"
              />
            </DenialDetailActions>
          </DenialDetailBanner>
        )}

        <ControlsRow>
          <FilterGroup>
            <FilterButton
              $active={dateRange === '7d'}
              onClick={() => setDateRange('7d')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <FiCalendar />
              Last 7 Days
            </FilterButton>
            <FilterButton
              $active={dateRange === '30d'}
              onClick={() => setDateRange('30d')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <FiCalendar />
              Last 30 Days
            </FilterButton>
            <FilterButton
              $active={dateRange === '90d'}
              onClick={() => setDateRange('90d')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <FiCalendar />
              Last 90 Days
            </FilterButton>
            <FilterButton
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => toast.info('Advanced filters', 'Opening filter panel...')}
            >
              <FiFilter />
              More Filters
            </FilterButton>
          </FilterGroup>
          <FilterGroup>
            <ActionButton
              onClick={handleRefresh}
              disabled={isRefreshing}
              whileHover={{ scale: isRefreshing ? 1 : 1.05 }}
              whileTap={{ scale: isRefreshing ? 1 : 0.95 }}
              style={{ opacity: isRefreshing ? 0.7 : 1, marginRight: '8px' }}
            >
              <FiRefreshCw className={isRefreshing ? 'spinning' : ''} />
              {isRefreshing ? 'Refreshing...' : 'Refresh'}
            </ActionButton>
            {!isDenialDetail && (
              <>
                <ExportButton
                  data={{
                    headers: ['Metric', 'Value', 'Change', 'Status'],
                    rows: metrics.map(m => [
                      m.title,
                      m.value,
                      m.change,
                      m.positive ? 'Improving' : 'Declining'
                    ]),
                    metadata: {
                      dateRange,
                      activeTab
                    }
                  }}
                  filename="analytics_report"
                  title="Analytics Report"
                  formats={['pdf', 'xlsx', 'csv']}
                  variant="secondary"
                  size="medium"
                />
                <ShareButton
                  content={{
                    title: 'Analytics Dashboard Report',
                    description: 'Comprehensive analytics report with key metrics and insights',
                    metadata: {
                      dateRange,
                      activeTab
                    },
                    url: window.location.href
                  }}
                  channels={['email', 'slack', 'copy']}
                  variant="secondary"
                  size="medium"
                />
              </>
            )}
          </FilterGroup>
        </ControlsRow>

        <MetricsGrid>
          {loading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : (
            metrics.map((metric, index) => (
              <MetricCard
                key={metric.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -4, cursor: 'pointer' }}
                onClick={metric.onClick}
              >
                <MetricHeader>
                  <MetricTitle>{metric.title}</MetricTitle>
                  <MetricIcon $color={metric.color}>
                    {metric.icon}
                  </MetricIcon>
                </MetricHeader>
                <MetricValue>{metric.value}</MetricValue>
                <MetricChange $positive={metric.positive}>
                  <FiTrendingUp style={{ transform: metric.positive ? 'none' : 'rotate(180deg)' }} />
                  {metric.change} from last period
                </MetricChange>
              </MetricCard>
            ))
          )}
        </MetricsGrid>

        <HeatmapSection>
          <TabContainer>
            {heatmapTabs.map(tab => (
              <Tab
                key={tab.id}
                $active={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {tab.label}
              </Tab>
            ))}
          </TabContainer>

          {loading ? (
            <div style={{ height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <SkeletonCard />
            </div>
          ) : (
            <AnalyticsHeatmap
              title={heatmapTabs.find(t => t.id === activeTab)?.label}
              metric={activeTab as any}
              onCellClick={handleCellClick}
            />
          )}
        </HeatmapSection>

        <VisualizationGrid>
          {/* Additional visualizations can be added here */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            style={{
              background: 'white',
              borderRadius: '12px',
              padding: '24px',
              border: '1px solid #e5e7eb',
              textAlign: 'center',
              color: '#6b7280'
            }}
          >
            <FiBarChart2 size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
            <p>Additional charts and visualizations coming soon</p>
          </motion.div>
        </VisualizationGrid>
      </DashboardContainer>

      {/* Real-time Update Banner */}
      <div style={{
        position: 'fixed',
        top: '60px',
        right: '20px',
        backgroundColor: '#10b981',
        color: 'white',
        padding: '10px 20px',
        borderRadius: '8px',
        fontSize: '14px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        zIndex: 1000,
        maxWidth: '300px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
        <span className="inline-block w-2 h-2 bg-white rounded-full animate-pulse"></span>
        Data updated in real-time by KokaviYAH'sGuard
        <span style={{ fontSize: '12px', opacity: 0.8 }}>
          Last: {lastUpdate.toLocaleTimeString()}
        </span>
        {isRunning && activeAgents.size > 0 && (
          <span style={{ fontSize: '11px', opacity: 0.7, display: 'block' }}>
            ({activeAgents.size} agents monitoring)
          </span>
        )}
      </div>
    </PageTransition>
  );
};

export default AnalyticsDashboard;