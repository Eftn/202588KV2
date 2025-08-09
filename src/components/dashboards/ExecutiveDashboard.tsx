import React, { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { DenialHeatmap } from './executive/DenialHeatmap';
import { StatePayerDrilldown } from './executive/StatePayerDrilldown';
import { PDFExport } from './executive/PDFExport';
import { ShareModal } from './executive/ShareModal';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { FiTrendingUp, FiDollarSign, FiAlertCircle, FiCheckCircle, FiSun, FiMoon, FiCalendar, FiDownload } from 'react-icons/fi';
import { kokaviyahsGuardDataService, DashboardMetric, DenialReason, RevenueData } from '../../services/KokaviyahsGuardDataService';
import { Line } from 'react-chartjs-2';
import { ExportButton } from '../ExportButton';
import { prepareTimeSeriesExportData, getExportFilename } from '../../utils/chartExportUtils';
import { useMonitoring } from '../../contexts/MonitoringContext';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

// Animations
const fadeIn = keyframes`
    from {
        opacity: 0;
        transform: translateY(10px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
`;

const slideIn = keyframes`
    from {
        transform: translateX(-20px);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
`;

const pulse = keyframes`
    0% {
        transform: scale(1);
    }
    50% {
        transform: scale(1.05);
    }
    100% {
        transform: scale(1);
    }
`;

// Styled Components with Dark Mode Support
const DashboardContainer = styled.div<{ $darkMode: boolean }>`
    padding: 24px;
    background: ${props => props.$darkMode 
        ? 'linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%)' 
        : 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)'};
    min-height: 100vh;
    transition: all 0.3s ease;
`;

const DashboardHeader = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
    animation: ${fadeIn} 0.6s ease-out;
`;

const DashboardTitle = styled.h1<{ $darkMode: boolean }>`
    font-size: 32px;
    font-weight: 700;
    color: ${props => props.$darkMode ? '#ffffff' : '#1f2937'};
    margin: 0;
    background: ${props => props.$darkMode 
        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
        : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'};
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
`;

const HeaderActions = styled.div`
    display: flex;
    gap: 12px;
    align-items: center;
`;

const ChartHeaderContainer = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
`;

const ExportButtonWrapper = styled.div`
    margin-left: auto;
`;

const ThemeToggle = styled.button<{ $darkMode: boolean }>`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    background: ${props => props.$darkMode ? '#374151' : 'white'};
    border: 2px solid ${props => props.$darkMode ? '#4b5563' : '#e5e7eb'};
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.3s ease;
    color: ${props => props.$darkMode ? '#fbbf24' : '#6366f1'};
    font-size: 20px;

    &:hover {
        transform: rotate(180deg);
        border-color: ${props => props.$darkMode ? '#fbbf24' : '#6366f1'};
        box-shadow: 0 4px 12px ${props => props.$darkMode ? 'rgba(251, 191, 36, 0.3)' : 'rgba(99, 102, 241, 0.3)'};
    }
`;

const DateRangeSelector = styled.div`
    display: flex;
    gap: 4px;
    background: ${props => props.theme?.colors?.background || '#f3f4f6'};
    padding: 4px;
    border-radius: 12px;
`;

const DateRangeButton = styled.button<{ $darkMode: boolean; $active?: boolean }>`
    padding: 8px 16px;
    background: ${props => props.$active
        ? 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)'
        : props.$darkMode ? 'transparent' : 'transparent'};
    border: none;
    border-radius: 8px;
    font-weight: 500;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.3s ease;
    color: ${props => props.$active
        ? 'white'
        : props.$darkMode ? '#e5e7eb' : '#374151'};

    &:hover {
        background: ${props => props.$active
            ? 'linear-gradient(135deg, #5558e3 0%, #7c4fd8 100%)'
            : props.$darkMode ? '#374151' : '#e5e7eb'};
    }
`;

const ShareButton = styled.button<{ $darkMode: boolean }>`
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
    border: none;
    border-radius: 12px;
    font-weight: 600;
    color: white;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);

    &:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(99, 102, 241, 0.4);
    }
`;

const MetricsGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 24px;
    margin-bottom: 32px;
`;

const MetricCard = styled.div<{ $color: string; $darkMode: boolean }>`
    position: relative;
    overflow: hidden;
    background: ${props => props.$darkMode 
        ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' 
        : 'white'};
    border-radius: 16px;
    box-shadow: ${props => props.$darkMode 
        ? '0 4px 20px rgba(0, 0, 0, 0.5)' 
        : '0 4px 20px rgba(0, 0, 0, 0.08)'};
    transition: all 0.3s ease;
    cursor: pointer;
    animation: ${fadeIn} 0.6s ease-out;
    animation-delay: ${props => props.$color === '#3b82f6' ? '0.1s' : props.$color === '#10b981' ? '0.2s' : props.$color === '#ef4444' ? '0.3s' : '0.4s'};
    animation-fill-mode: both;
    border: 1px solid ${props => props.$darkMode ? '#374151' : 'transparent'};
    
    &:hover {
        transform: translateY(-4px) scale(1.02);
        box-shadow: ${props => `0 8px 30px ${props.$color}30`};
        border-color: ${props => props.$color};
    }

    &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 4px;
        background: linear-gradient(90deg, ${props => props.$color} 0%, ${props => props.$color}dd 100%);
    }
`;

const MetricContent = styled(CardContent)`
    padding: 24px;
`;

const MetricIcon = styled.div<{ $color: string }>`
    position: absolute;
    top: 20px;
    right: 20px;
    width: 56px;
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, ${props => props.$color}20 0%, ${props => props.$color}30 100%);
    border-radius: 16px;
    color: ${props => props.$color};
    font-size: 28px;
    box-shadow: 0 4px 12px ${props => props.$color}20;
`;

const MetricValue = styled.div<{ $darkMode: boolean }>`
    font-size: 36px;
    font-weight: 800;
    color: ${props => props.$darkMode ? '#ffffff' : '#1f2937'};
    margin-bottom: 8px;
    letter-spacing: -0.5px;
`;

const MetricLabel = styled.div<{ $darkMode: boolean }>`
    font-size: 15px;
    color: ${props => props.$darkMode ? '#9ca3af' : '#6b7280'};
    margin-bottom: 12px;
    font-weight: 500;
`;

const MetricChange = styled.div<{ $positive: boolean }>`
    font-size: 15px;
    font-weight: 600;
    color: ${props => props.$positive ? '#10b981' : '#ef4444'};
    display: flex;
    align-items: center;
    gap: 4px;
    
    &::before {
        content: ${props => props.$positive ? '"↑"' : '"↓"'};
        font-size: 18px;
    }
`;

const ChartsGrid = styled.div`
    display: grid;
    grid-template-columns: 1fr;
    gap: 24px;
    margin-bottom: 24px;
`;

const TwoColumnGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
    gap: 24px;
`;

const StyledCard = styled(Card)<{ $darkMode: boolean }>`
    background: ${props => props.$darkMode 
        ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' 
        : 'white'};
    border-radius: 16px;
    box-shadow: ${props => props.$darkMode 
        ? '0 4px 20px rgba(0, 0, 0, 0.5)' 
        : '0 4px 20px rgba(0, 0, 0, 0.08)'};
    border: 1px solid ${props => props.$darkMode ? '#374151' : 'transparent'};
    transition: all 0.3s ease;
    animation: ${fadeIn} 0.8s ease-out;
    
    &:hover {
        box-shadow: ${props => props.$darkMode 
            ? '0 8px 30px rgba(0, 0, 0, 0.6)' 
            : '0 8px 30px rgba(0, 0, 0, 0.12)'};
    }
`;

const LoadingSpinner = styled.div`
    display: inline-block;
    width: 24px;
    height: 24px;
    border: 3px solid rgba(99, 102, 241, 0.2);
    border-radius: 50%;
    border-top-color: #6366f1;
    animation: spin 1s ease-in-out infinite;

    @keyframes spin {
        to { transform: rotate(360deg); }
    }
`;

const DataUpdateIndicator = styled.div<{ $visible: boolean }>`
    position: fixed;
    top: 24px;
    right: 24px;
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    padding: 12px 20px;
    border-radius: 12px;
    font-size: 14px;
    font-weight: 600;
    opacity: ${props => props.$visible ? 1 : 0};
    transform: ${props => props.$visible ? 'translateY(0)' : 'translateY(-20px)'};
    transition: all 0.3s ease;
    z-index: 1000;
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
    animation: ${props => props.$visible ? pulse : 'none'} 2s ease-in-out infinite;
`;

const ModalOverlay = styled.div`
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    animation: ${fadeIn} 0.3s ease-out;
`;

const ModalContent = styled.div<{ $darkMode: boolean }>`
    background: ${props => props.$darkMode 
        ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' 
        : 'white'};
    padding: 32px;
    border-radius: 20px;
    max-width: 600px;
    width: 90%;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    animation: ${slideIn} 0.3s ease-out;
    border: 1px solid ${props => props.$darkMode ? '#374151' : 'transparent'};
`;

const ModalHeader = styled.div`
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 24px;
`;

const ModalIcon = styled.div<{ $color: string }>`
    width: 56px;
    height: 56px;
    background: linear-gradient(135deg, ${props => props.$color} 0%, ${props => props.$color}dd 100%);
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 28px;
    box-shadow: 0 4px 12px ${props => props.$color}40;
`;

const ModalTitle = styled.h2<{ $darkMode: boolean }>`
    color: ${props => props.$darkMode ? 'white' : '#1f2937'};
    font-size: 24px;
    font-weight: 700;
    margin: 0;
`;

const ModalButton = styled.button<{ $color: string }>`
    background: linear-gradient(135deg, ${props => props.$color} 0%, ${props => props.$color}dd 100%);
    color: white;
    border: none;
    padding: 14px 28px;
    border-radius: 12px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    width: 100%;
    transition: all 0.3s ease;
    box-shadow: 0 4px 12px ${props => props.$color}40;
    margin-top: 24px;

    &:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px ${props => props.$color}50;
    }
`;

const DenialBar = styled.div<{ $darkMode: boolean }>`
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 16px;
    border-radius: 12px;
    background: ${props => props.$darkMode ? '#374151' : '#f9fafb'};
    transition: all 0.3s ease;
    cursor: pointer;
    border: 2px solid transparent;

    &:hover {
        transform: translateX(8px);
        background: ${props => props.$darkMode ? '#4b5563' : '#f3f4f6'};
        border-color: ${props => props.$darkMode ? '#6366f1' : '#6366f1'};
        box-shadow: 0 4px 12px rgba(99, 102, 241, 0.2);
    }
`;

const ClaimsModal = styled(ModalContent)`
    max-width: 900px;
`;

const ClaimsTable = styled.table`
    width: 100%;
    border-collapse: collapse;
    margin-top: 20px;
`;

const ClaimsTableHeader = styled.th<{ $darkMode: boolean }>`
    background: ${props => props.$darkMode ? '#374151' : '#f3f4f6'};
    color: ${props => props.$darkMode ? '#e5e7eb' : '#374151'};
    padding: 12px;
    text-align: left;
    font-weight: 600;
    font-size: 14px;
    border-bottom: 2px solid ${props => props.$darkMode ? '#4b5563' : '#e5e7eb'};
`;

const ClaimsTableRow = styled.tr<{ $darkMode: boolean }>`
    border-bottom: 1px solid ${props => props.$darkMode ? '#374151' : '#e5e7eb'};
    
    &:hover {
        background: ${props => props.$darkMode ? '#374151' : '#f9fafb'};
    }
`;

const ClaimsTableCell = styled.td<{ $darkMode: boolean }>`
    padding: 12px;
    color: ${props => props.$darkMode ? '#e5e7eb' : '#374151'};
    font-size: 14px;
`;

interface MetricDetailModal extends DashboardMetric {
    trend?: number[];
}

export const ExecutiveDashboard: React.FC = () => {
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [metrics, setMetrics] = useState<DashboardMetric[]>([]);
    const [denialReasons, setDenialReasons] = useState<DenialReason[]>([]);
    const [revenueData, setRevenueData] = useState<RevenueData[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showUpdateIndicator, setShowUpdateIndicator] = useState(false);
    const [darkMode, setDarkMode] = useState(false);
    const [showMetricDetail, setShowMetricDetail] = useState<MetricDetailModal | null>(null);
    const [dateRange, setDateRange] = useState<'24h' | '7d' | '30d' | '90d'>('30d');
    const [selectedDenialReason, setSelectedDenialReason] = useState<DenialReason | null>(null);
    const [denialClaims, setDenialClaims] = useState<any[]>([]);
    const [loadingClaims, setLoadingClaims] = useState(false);
    
    // Use monitoring context for real-time updates
    const { latestResults, isRunning, activeAgents } = useMonitoring();

    // Function to filter data based on date range
    const filterDataByDateRange = (data: any[], dateField: string = 'date') => {
        const now = new Date();
        const cutoffDate = new Date();
        
        switch (dateRange) {
            case '24h':
                cutoffDate.setHours(now.getHours() - 24);
                break;
            case '7d':
                cutoffDate.setDate(now.getDate() - 7);
                break;
            case '30d':
                cutoffDate.setDate(now.getDate() - 30);
                break;
            case '90d':
                cutoffDate.setDate(now.getDate() - 90);
                break;
        }
        
        return data.filter(item => {
            const itemDate = new Date(item[dateField]);
            return itemDate >= cutoffDate;
        });
    };

    useEffect(() => {
        console.log('[KokaviYAH\'sGuard UI Analysis] Starting enhanced dashboard with modern UI...');
        
        // Initialize KokaviYAH'sGuard data
        const initializeData = () => {
            const allData = kokaviyahsGuardDataService.getAllDashboardData();
            
            setMetrics(allData.metrics);
            setDenialReasons(allData.denialReasons);
            setRevenueData(allData.revenueData);
            setIsLoading(false);
            
            console.log('[KokaviYAH\'sGuard] Data initialized with', allData.metrics.length, 'metrics');
        };

        // Subscribe to real-time updates
        const handleMetricsUpdate = (data: DashboardMetric[]) => {
            setMetrics(data);
            showDataUpdateNotification();
        };

        const handleDenialReasonsUpdate = (data: DenialReason[]) => {
            setDenialReasons(data);
        };

        const handleRevenueUpdate = (data: RevenueData[]) => {
            setRevenueData(data);
        };

        // Initial data load
        initializeData();

        // Subscribe to updates
        kokaviyahsGuardDataService.subscribe('metrics', handleMetricsUpdate);
        kokaviyahsGuardDataService.subscribe('denialReasons', handleDenialReasonsUpdate);
        kokaviyahsGuardDataService.subscribe('revenue', handleRevenueUpdate);

        // Cleanup
        return () => {
            kokaviyahsGuardDataService.unsubscribe('metrics', handleMetricsUpdate);
            kokaviyahsGuardDataService.unsubscribe('denialReasons', handleDenialReasonsUpdate);
            kokaviyahsGuardDataService.unsubscribe('revenue', handleRevenueUpdate);
        };
    }, []);

    // React to monitoring system updates
    useEffect(() => {
        if (latestResults.size > 0) {
            console.log('[ExecutiveDashboard] Monitoring system detected updates');
            
            // Check if executive dashboard monitoring found issues
            const executiveResult = latestResults.get('executive');
            if (executiveResult) {
                console.log('[ExecutiveDashboard] Executive monitoring result:', executiveResult);
                
                // If monitoring found static data issues, refresh the data
                if (executiveResult.issuesFound.some(issue => issue.type === 'static_data')) {
                    console.log('[ExecutiveDashboard] Static data issues detected, refreshing...');
                    const allData = kokaviyahsGuardDataService.getAllDashboardData();
                    setMetrics(allData.metrics);
                    setDenialReasons(allData.denialReasons);
                    setRevenueData(allData.revenueData);
                    showDataUpdateNotification();
                }
            }
        }
    }, [latestResults]);

    // Re-filter data when date range changes
    useEffect(() => {
        console.log('[KokaviYAH\'sGuard] Date range changed to:', dateRange);
        showDataUpdateNotification();
    }, [dateRange]);

    const showDataUpdateNotification = () => {
        setShowUpdateIndicator(true);
        setTimeout(() => setShowUpdateIndicator(false), 3000);
    };

    const handlePDFExport = () => {
        console.log('[KokaviYAH\'sGuard] PDF Export triggered');
        // The actual export is handled by the PDFExport component
    };
    
    const handleMetricClick = (metric: DashboardMetric) => {
        console.log('[KokaviYAH\'sGuard] Metric clicked:', metric.label);
        
        // Generate trend data for the modal
        const trend = Array.from({ length: 12 }, () => 
            Math.floor(Math.random() * 50000) + (typeof metric.value === 'string' ? parseInt(metric.value.replace(/[^0-9]/g, '')) : metric.value) - 25000
        );
        
        setShowMetricDetail({ ...metric, trend });
    };

    const getIconComponent = (iconName: string) => {
        switch (iconName) {
            case 'FiDollarSign': return <FiDollarSign />;
            case 'FiCheckCircle': return <FiCheckCircle />;
            case 'FiAlertCircle': return <FiAlertCircle />;
            case 'FiTrendingUp': return <FiTrendingUp />;
            default: return <FiTrendingUp />;
        }
    };

    // Filter revenue data based on date range
    const filteredRevenueData = filterDataByDateRange(revenueData);

    // Prepare revenue chart data
    const revenueChartData = {
        labels: filteredRevenueData.map(d => d.date),
        datasets: [
            {
                label: 'Revenue',
                data: filteredRevenueData.map(d => d.revenue),
                borderColor: darkMode ? '#818cf8' : '#6366f1',
                backgroundColor: darkMode ? 'rgba(129, 140, 248, 0.1)' : 'rgba(99, 102, 241, 0.1)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: darkMode ? '#818cf8' : '#6366f1',
                pointBorderColor: darkMode ? '#1a1a2e' : '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                backgroundColor: darkMode ? '#1a1a2e' : 'rgba(0, 0, 0, 0.8)',
                titleColor: darkMode ? '#ffffff' : '#ffffff',
                bodyColor: darkMode ? '#e5e7eb' : '#ffffff',
                borderColor: darkMode ? '#374151' : 'transparent',
                borderWidth: darkMode ? 1 : 0,
                padding: 12,
                cornerRadius: 8,
                displayColors: false,
                callbacks: {
                    label: (context: any) => {
                        return `Revenue: $${(context.parsed.y / 1000000).toFixed(2)}M`;
                    }
                }
            }
        },
        scales: {
            y: {
                grid: {
                    color: darkMode ? '#374151' : '#f3f4f6',
                    drawBorder: false
                },
                ticks: {
                    color: darkMode ? '#9ca3af' : '#6b7280',
                    callback: (value: any) => `$${(value / 1000000).toFixed(1)}M`
                }
            },
            x: {
                grid: {
                    display: false
                },
                ticks: {
                    color: darkMode ? '#9ca3af' : '#6b7280'
                }
            }
        }
    };

    if (isLoading) {
        return (
            <DashboardContainer $darkMode={darkMode} className="dashboard-container">
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                    <LoadingSpinner />
                </div>
            </DashboardContainer>
        );
    }

    return (
        <DashboardContainer $darkMode={darkMode}>
            <DashboardHeader>
                <DashboardTitle $darkMode={darkMode}>Executive Dashboard</DashboardTitle>
                <HeaderActions>
                    <DateRangeSelector>
                        <DateRangeButton
                            $darkMode={darkMode}
                            $active={dateRange === '24h'}
                            onClick={() => setDateRange('24h')}
                        >
                            24 hours
                        </DateRangeButton>
                        <DateRangeButton
                            $darkMode={darkMode}
                            $active={dateRange === '7d'}
                            onClick={() => setDateRange('7d')}
                        >
                            7 days
                        </DateRangeButton>
                        <DateRangeButton
                            $darkMode={darkMode}
                            $active={dateRange === '30d'}
                            onClick={() => setDateRange('30d')}
                        >
                            30 days
                        </DateRangeButton>
                        <DateRangeButton
                            $darkMode={darkMode}
                            $active={dateRange === '90d'}
                            onClick={() => setDateRange('90d')}
                        >
                            90 days
                        </DateRangeButton>
                    </DateRangeSelector>
                    <ThemeToggle $darkMode={darkMode} onClick={() => setDarkMode(!darkMode)}>
                        {darkMode ? <FiSun /> : <FiMoon />}
                    </ThemeToggle>
                    <PDFExport onExport={handlePDFExport} darkMode={darkMode} />
                    <ShareButton $darkMode={darkMode} onClick={() => setIsShareModalOpen(true)}>
                        Share Dashboard
                    </ShareButton>
                </HeaderActions>
            </DashboardHeader>

            <DataUpdateIndicator $visible={showUpdateIndicator}>
                ✨ Data updated in real-time by KokaviYAH'sGuard
                {isRunning && activeAgents.size > 0 && (
                    <span style={{ marginLeft: '8px', fontSize: '12px', opacity: 0.8 }}>
                        ({activeAgents.size} agents monitoring)
                    </span>
                )}
            </DataUpdateIndicator>

            <MetricsGrid>
                {metrics.map((metric, index) => (
                    <MetricCard
                        key={index}
                        $color={metric.color}
                        $darkMode={darkMode}
                        onClick={() => handleMetricClick(metric)}
                    >
                        <MetricContent>
                            <MetricIcon $color={metric.color}>
                                {getIconComponent(metric.icon)}
                            </MetricIcon>
                            <MetricValue $darkMode={darkMode}>{metric.value}</MetricValue>
                            <MetricLabel $darkMode={darkMode}>{metric.label}</MetricLabel>
                            <MetricChange $positive={metric.positive}>
                                {metric.change} vs last month
                            </MetricChange>
                        </MetricContent>
                    </MetricCard>
                ))}
            </MetricsGrid>

            <ChartsGrid>
                {/* Denial Heatmap - Full Width */}
                <div style={{
                    width: '100%',
                    marginBottom: '24px',
                    minHeight: '500px',
                    height: 'auto',
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    <DenialHeatmap />
                </div>

                <TwoColumnGrid>
                    <StatePayerDrilldown />

                    <StyledCard $darkMode={darkMode}>
                        <CardHeader>
                            <ChartHeaderContainer>
                                <CardTitle className={darkMode ? 'text-white' : ''}>Revenue Trend</CardTitle>
                                <ExportButtonWrapper>
                                    <ExportButton
                                        data={prepareTimeSeriesExportData(
                                            'Revenue Trend',
                                            revenueData.map(d => ({
                                                date: d.date,
                                                revenue: d.revenue
                                            }))
                                        )}
                                        filename={getExportFilename('revenue_trend')}
                                        formats={['csv', 'excel']}
                                        size="small"
                                    />
                                </ExportButtonWrapper>
                            </ChartHeaderContainer>
                        </CardHeader>
                        <CardContent>
                            <div style={{ height: '300px' }}>
                                {revenueData.length > 0 ? (
                                    <Line data={revenueChartData} options={chartOptions} />
                                ) : (
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                                        <LoadingSpinner />
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </StyledCard>
                </TwoColumnGrid>

                <StyledCard $darkMode={darkMode}>
                    <CardHeader>
                        <ChartHeaderContainer>
                            <CardTitle className={darkMode ? 'text-white' : ''}>Top Denial Reasons</CardTitle>
                            <ExportButtonWrapper>
                                <ExportButton
                                    data={{
                                        title: 'Top Denial Reasons',
                                        headers: ['Reason', 'Count', 'Percentage', 'Trend'],
                                        rows: denialReasons.map(item => [
                                            item.reason,
                                            item.count,
                                            `${item.percentage}%`,
                                            item.trend || 'stable'
                                        ])
                                    }}
                                    filename={getExportFilename('top_denial_reasons')}
                                    formats={['csv', 'excel']}
                                    size="small"
                                />
                            </ExportButtonWrapper>
                        </ChartHeaderContainer>
                    </CardHeader>
                    <CardContent>
                        <div style={{ display: 'grid', gap: '16px' }}>
                            {denialReasons.slice(0, 5).map((item, index) => (
                                <DenialBar
                                    key={index}
                                    $darkMode={darkMode}
                                    onClick={async () => {
                                        console.log('[KokaviYAH\'sGuard] Denial reason clicked:', item.reason);
                                        setSelectedDenialReason(item);
                                        setLoadingClaims(true);
                                        
                                        // Simulate fetching claims for this denial reason
                                        setTimeout(() => {
                                            const mockClaims = Array.from({ length: 8 }, (_, i) => ({
                                                claimId: `CLM-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
                                                patientId: `PAT-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
                                                amount: Math.floor(Math.random() * 10000) + 1000,
                                                dateSubmitted: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString(),
                                                dateDenied: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
                                                payer: ['BCBS', 'UHC', 'Aetna', 'Cigna', 'Humana'][Math.floor(Math.random() * 5)],
                                                provider: `Provider ${Math.floor(Math.random() * 100)}`,
                                                status: 'Denied'
                                            }));
                                            setDenialClaims(mockClaims);
                                            setLoadingClaims(false);
                                        }, 500);
                                    }}
                                >
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                            <span style={{ 
                                                fontWeight: 600,
                                                color: darkMode ? '#e5e7eb' : '#374151'
                                            }}>
                                                {item.reason}
                                                {item.trend === 'up' && <span style={{ color: '#ef4444', marginLeft: '8px' }}>↑</span>}
                                                {item.trend === 'down' && <span style={{ color: '#10b981', marginLeft: '8px' }}>↓</span>}
                                            </span>
                                            <span style={{ 
                                                color: darkMode ? '#9ca3af' : '#6b7280',
                                                fontWeight: 500
                                            }}>{item.count} ({item.percentage}%)</span>
                                        </div>
                                        <div style={{ 
                                            height: '8px', 
                                            backgroundColor: darkMode ? '#1f2937' : '#e5e7eb', 
                                            borderRadius: '4px', 
                                            overflow: 'hidden' 
                                        }}>
                                            <div
                                                style={{
                                                    height: '100%',
                                                    width: `${item.percentage}%`,
                                                    background: item.trend === 'up' 
                                                        ? 'linear-gradient(90deg, #ef4444 0%, #dc2626 100%)' 
                                                        : 'linear-gradient(90deg, #6366f1 0%, #8b5cf6 100%)',
                                                    transition: 'width 0.5s ease'
                                                }}
                                            />
                                        </div>
                                    </div>
                                </DenialBar>
                            ))}
                        </div>
                    </CardContent>
                </StyledCard>
            </ChartsGrid>

            {/* Metric Detail Modal */}
            {showMetricDetail && (
                <ModalOverlay onClick={() => setShowMetricDetail(null)}>
                    <ModalContent $darkMode={darkMode} onClick={e => e.stopPropagation()}>
                        <ModalHeader>
                            <ModalIcon $color={showMetricDetail.color}>
                                {getIconComponent(showMetricDetail.icon)}
                            </ModalIcon>
                            <ModalTitle $darkMode={darkMode}>
                                {showMetricDetail.label} Details
                            </ModalTitle>
                        </ModalHeader>
                        <div style={{ color: darkMode ? '#e0e0e0' : '#4b5563' }}>
                            <p style={{ marginBottom: '16px', fontSize: '18px' }}>
                                Current Value: <strong style={{ color: darkMode ? 'white' : '#1f2937' }}>{showMetricDetail.value}</strong>
                            </p>
                            <p style={{ marginBottom: '16px' }}>
                                Change: <span style={{ color: showMetricDetail.positive ? '#10b981' : '#ef4444', fontWeight: 'bold' }}>
                                    {showMetricDetail.change}
                                </span> compared to last month
                            </p>
                            <p style={{ marginBottom: '24px' }}>
                                This metric shows the {showMetricDetail.label.toLowerCase()} for your organization. 
                                {showMetricDetail.positive ? ' The positive trend indicates strong performance.' : ' The negative trend requires attention.'}
                            </p>
                            {showMetricDetail.trend && (
                                <div style={{ height: '200px', marginBottom: '24px' }}>
                                    <Line 
                                        data={{
                                            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                                            datasets: [{
                                                label: showMetricDetail.label,
                                                data: showMetricDetail.trend.slice(0, 6),
                                                borderColor: showMetricDetail.color,
                                                backgroundColor: `${showMetricDetail.color}20`,
                                                tension: 0.4,
                                                fill: true
                                            }]
                                        }}
                                        options={{
                                            responsive: true,
                                            maintainAspectRatio: false,
                                            plugins: {
                                                legend: { display: false }
                                            }
                                        }}
                                    />
                                </div>
                            )}
                            <ModalButton
                                $color={showMetricDetail.color}
                                onClick={() => setShowMetricDetail(null)}
                            >
                                Close Details
                            </ModalButton>
                        </div>
                    </ModalContent>
                </ModalOverlay>
            )}

            {/* Denial Reason Claims Modal */}
            {selectedDenialReason && (
                <ModalOverlay onClick={() => setSelectedDenialReason(null)}>
                    <ClaimsModal $darkMode={darkMode} onClick={e => e.stopPropagation()}>
                        <ModalHeader>
                            <ModalIcon $color="#ef4444">
                                <FiAlertCircle />
                            </ModalIcon>
                            <ModalTitle $darkMode={darkMode}>
                                Claims for: {selectedDenialReason.reason}
                            </ModalTitle>
                        </ModalHeader>
                        
                        <div style={{ marginBottom: '20px' }}>
                            <div style={{ display: 'flex', gap: '20px', marginBottom: '16px' }}>
                                <div>
                                    <span style={{ color: darkMode ? '#9ca3af' : '#6b7280', fontSize: '14px' }}>Total Claims</span>
                                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: darkMode ? 'white' : '#1f2937' }}>
                                        {selectedDenialReason.count}
                                    </div>
                                </div>
                                <div>
                                    <span style={{ color: darkMode ? '#9ca3af' : '#6b7280', fontSize: '14px' }}>Percentage</span>
                                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ef4444' }}>
                                        {selectedDenialReason.percentage}%
                                    </div>
                                </div>
                                <div>
                                    <span style={{ color: darkMode ? '#9ca3af' : '#6b7280', fontSize: '14px' }}>Trend</span>
                                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: selectedDenialReason.trend === 'up' ? '#ef4444' : '#10b981' }}>
                                        {selectedDenialReason.trend === 'up' ? '↑' : selectedDenialReason.trend === 'down' ? '↓' : '→'}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {loadingClaims ? (
                            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
                                <LoadingSpinner />
                            </div>
                        ) : (
                            <ClaimsTable>
                                <thead>
                                    <tr>
                                        <ClaimsTableHeader $darkMode={darkMode}>Claim ID</ClaimsTableHeader>
                                        <ClaimsTableHeader $darkMode={darkMode}>Patient ID</ClaimsTableHeader>
                                        <ClaimsTableHeader $darkMode={darkMode}>Amount</ClaimsTableHeader>
                                        <ClaimsTableHeader $darkMode={darkMode}>Payer</ClaimsTableHeader>
                                        <ClaimsTableHeader $darkMode={darkMode}>Provider</ClaimsTableHeader>
                                        <ClaimsTableHeader $darkMode={darkMode}>Date Submitted</ClaimsTableHeader>
                                        <ClaimsTableHeader $darkMode={darkMode}>Date Denied</ClaimsTableHeader>
                                    </tr>
                                </thead>
                                <tbody>
                                    {denialClaims.map((claim, index) => (
                                        <ClaimsTableRow key={index} $darkMode={darkMode}>
                                            <ClaimsTableCell $darkMode={darkMode}>{claim.claimId}</ClaimsTableCell>
                                            <ClaimsTableCell $darkMode={darkMode}>{claim.patientId}</ClaimsTableCell>
                                            <ClaimsTableCell $darkMode={darkMode}>${claim.amount.toLocaleString()}</ClaimsTableCell>
                                            <ClaimsTableCell $darkMode={darkMode}>{claim.payer}</ClaimsTableCell>
                                            <ClaimsTableCell $darkMode={darkMode}>{claim.provider}</ClaimsTableCell>
                                            <ClaimsTableCell $darkMode={darkMode}>{claim.dateSubmitted}</ClaimsTableCell>
                                            <ClaimsTableCell $darkMode={darkMode}>{claim.dateDenied}</ClaimsTableCell>
                                        </ClaimsTableRow>
                                    ))}
                                </tbody>
                            </ClaimsTable>
                        )}

                        <ModalButton
                            $color="#6366f1"
                            onClick={() => setSelectedDenialReason(null)}
                            style={{ marginTop: '24px' }}
                        >
                            Close
                        </ModalButton>
                    </ClaimsModal>
                </ModalOverlay>
            )}

            <ShareModal
                isOpen={isShareModalOpen}
                onClose={() => setIsShareModalOpen(false)}
                dashboardTitle="Executive Dashboard"
            />
        </DashboardContainer>
    );
};