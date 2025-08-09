import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, DollarSign, FileText, Clock, CheckCircle, XCircle, Activity, Zap, RefreshCw, Download, Maximize2 } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js';
// Register ChartJS components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);
// Animations
const pulse = keyframes `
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
const slideIn = keyframes `
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(0);
  }
`;
// Styled components
const CardsContainer = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
`;
const KPICard = styled(motion.div) `
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: 28px;
  position: relative;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: ${({ theme }) => theme.shadows.sm};
  ${({ $isExpanded }) => $isExpanded && `
    grid-column: 1 / -1;
    height: 400px;
  `}
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: ${({ theme }) => theme.shadows.lg};
    border-color: ${({ $color, theme }) => $color || theme.colors.primary}40;
  }
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 4px;
    background: linear-gradient(90deg,
      ${({ $color, theme }) => $color || theme.colors.primary} 0%,
      ${({ theme }) => theme.colors.accentCyan} 100%
    );
  }
`;
const CardHeader = styled.div `
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 16px;
`;
const CardIcon = styled.div `
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg,
    ${({ $color }) => $color ? `${$color}20` : '#1e3a5f20'} 0%,
    ${({ $color }) => $color ? `${$color}10` : '#00bcd410'} 100%
  );
  color: ${({ $color, theme }) => $color || theme.colors.primary};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 2px 8px ${({ $color }) => $color ? `${$color}20` : 'rgba(30, 58, 95, 0.1)'};
`;
const CardActions = styled.div `
  display: flex;
  gap: 8px;
`;
const ActionButton = styled.button `
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundLight};
    color: ${({ theme }) => theme.colors.text};
  }
`;
const CardContent = styled.div `
  flex: 1;
`;
const CardTitle = styled.h3 `
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0 0 12px 0;
  text-transform: uppercase;
  letter-spacing: 0.75px;
`;
const CardValue = styled.div `
  font-size: 36px;
  font-weight: 700;
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.primary} 0%, ${({ theme }) => theme.colors.accentCyan} 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0 0 8px 0;
  display: flex;
  align-items: baseline;
  gap: 12px;
`;
const ValueChange = styled.span `
  font-size: 14px;
  font-weight: 600;
  color: ${({ $positive, theme }) => $positive ? theme.colors.success : theme.colors.error};
  display: flex;
  align-items: center;
  gap: 4px;
  background: ${({ $positive, theme }) => $positive ? theme.colors.success : theme.colors.error}10;
  padding: 4px 8px;
  border-radius: ${({ theme }) => theme.borderRadius.sm};
`;
const CardSubtext = styled.div `
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
  display: flex;
  align-items: center;
  gap: 4px;
`;
const SparklineContainer = styled.div `
  height: 60px;
  margin-top: 16px;
  position: relative;
`;
const ExpandedContent = styled(motion.div) `
  margin-top: 24px;
  height: calc(100% - 120px);
`;
const ChartContainer = styled.div `
  height: 100%;
  position: relative;
`;
const LiveIndicator = styled.div `
  position: absolute;
  top: 24px;
  right: 24px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.success};
  font-weight: 600;
  background: ${({ theme }) => theme.colors.surface};
  padding: 6px 12px;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  border: 1px solid ${({ theme }) => theme.colors.success}30;
  box-shadow: 0 2px 8px ${({ theme }) => theme.colors.success}20;
  
  &::before {
    content: '';
    width: 8px;
    height: 8px;
    background: ${({ theme }) => theme.colors.success};
    border-radius: 50%;
    animation: ${pulse} 2s infinite;
    box-shadow: 0 0 8px ${({ theme }) => theme.colors.success};
  }
`;
const ProgressBar = styled.div `
  width: 100%;
  height: 10px;
  background: ${({ theme }) => theme.colors.gray100};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  overflow: hidden;
  margin-top: 16px;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.05);
`;
const ProgressFill = styled(motion.div) `
  height: 100%;
  background: linear-gradient(90deg,
    ${({ $color, theme }) => $color || theme.colors.primary} 0%,
    ${({ theme }) => theme.colors.accentCyan} 100%
  );
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  box-shadow: 0 2px 4px ${({ $color, theme }) => $color || theme.colors.primary}40;
`;
// Mock real-time data
const generateSparklineData = (baseValue, variance = 10) => {
    return Array.from({ length: 12 }, () => baseValue + (Math.random() - 0.5) * variance);
};
const initialKPIData = [
    {
        id: 'total-claims',
        title: 'Total Claims',
        value: 12847,
        change: 5.2,
        changeType: 'percentage',
        positive: true,
        icon: _jsx(FileText, { size: 28 }),
        color: '#1e3a5f',
        subtext: 'vs last month',
        sparklineData: generateSparklineData(12000, 1000),
        unit: ''
    },
    {
        id: 'denial-rate',
        title: 'Denial Rate',
        value: '18.3%',
        change: -2.1,
        changeType: 'percentage',
        positive: true,
        icon: _jsx(XCircle, { size: 28 }),
        color: '#dc3545',
        subtext: 'improvement',
        sparklineData: generateSparklineData(20, 3),
        target: 15
    },
    {
        id: 'revenue-recovered',
        title: 'Revenue Recovered',
        value: '$5.2M',
        change: 850000,
        changeType: 'absolute',
        positive: true,
        icon: _jsx(DollarSign, { size: 28 }),
        color: '#00a86b',
        subtext: 'this quarter',
        sparklineData: generateSparklineData(5000000, 500000),
        unit: '$'
    },
    {
        id: 'processing-time',
        title: 'Avg Processing Time',
        value: '2.3',
        change: -0.5,
        changeType: 'absolute',
        positive: true,
        icon: _jsx(Clock, { size: 28 }),
        color: '#7B68EE',
        subtext: 'days faster',
        sparklineData: generateSparklineData(2.5, 0.5),
        unit: 'days'
    },
    {
        id: 'approval-rate',
        title: 'Approval Rate',
        value: '81.7%',
        change: 3.4,
        changeType: 'percentage',
        positive: true,
        icon: _jsx(CheckCircle, { size: 28 }),
        color: '#00bcd4',
        subtext: 'automated approvals',
        sparklineData: generateSparklineData(80, 5),
        target: 85
    },
    {
        id: 'active-agents',
        title: 'Active AI Agents',
        value: 24,
        change: 4,
        changeType: 'absolute',
        positive: true,
        icon: _jsx(Zap, { size: 28 }),
        color: '#ffb000',
        subtext: 'processing claims',
        sparklineData: generateSparklineData(20, 4)
    }
];
export const KPICards = () => {
    const [kpiData, setKpiData] = useState(initialKPIData);
    const [expandedCard, setExpandedCard] = useState(null);
    const [isRefreshing, setIsRefreshing] = useState(false);
    // Simulate real-time updates
    useEffect(() => {
        const interval = setInterval(() => {
            setKpiData(prevData => prevData.map(kpi => {
                // Simulate small changes in values
                let newValue = kpi.value;
                let newChange = kpi.change;
                if (typeof kpi.value === 'number') {
                    const variance = kpi.value * 0.001;
                    newValue = Math.round(kpi.value + (Math.random() - 0.5) * variance);
                }
                newChange = kpi.change + (Math.random() - 0.5) * 0.2;
                // Update sparkline data
                const newSparklineData = kpi.sparklineData ? [
                    ...kpi.sparklineData.slice(1),
                    kpi.sparklineData[kpi.sparklineData.length - 1] + (Math.random() - 0.5) * 10
                ] : undefined;
                return {
                    ...kpi,
                    value: newValue,
                    change: newChange,
                    sparklineData: newSparklineData
                };
            }));
        }, 5000);
        return () => clearInterval(interval);
    }, []);
    const handleRefresh = async () => {
        setIsRefreshing(true);
        await new Promise(resolve => setTimeout(resolve, 1000));
        setIsRefreshing(false);
    };
    const handleExpand = (cardId) => {
        setExpandedCard(expandedCard === cardId ? null : cardId);
    };
    const handleExport = (cardId) => {
        console.log('Exporting data for:', cardId);
    };
    const renderSparkline = (data, color) => {
        const chartData = {
            labels: data.map((_, i) => i.toString()),
            datasets: [
                {
                    data: data,
                    borderColor: color,
                    borderWidth: 2,
                    fill: true,
                    backgroundColor: `${color}20`,
                    tension: 0.4,
                    pointRadius: 0,
                    pointHoverRadius: 0
                }
            ]
        };
        const options = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: { enabled: false }
            },
            scales: {
                x: { display: false },
                y: { display: false }
            }
        };
        return _jsx(Line, { data: chartData, options: options });
    };
    const renderExpandedChart = (kpi) => {
        const chartData = {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [
                {
                    label: kpi.title,
                    data: generateSparklineData(typeof kpi.value === 'number' ? kpi.value : 50, typeof kpi.value === 'number' ? kpi.value * 0.1 : 10),
                    borderColor: kpi.color,
                    backgroundColor: `${kpi.color}20`,
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }
            ]
        };
        const options = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    cornerRadius: 8
                }
            },
            scales: {
                x: {
                    grid: { display: false }
                },
                y: {
                    grid: { color: 'rgba(0, 0, 0, 0.05)' }
                }
            }
        };
        return _jsx(Line, { data: chartData, options: options });
    };
    return (_jsxs(_Fragment, { children: [_jsxs(LiveIndicator, { children: [_jsx(Activity, { size: 12 }), "LIVE"] }), _jsx(CardsContainer, { children: _jsx(AnimatePresence, { children: kpiData.map((kpi, index) => (_jsxs(KPICard, { "$color": kpi.color, "$isExpanded": expandedCard === kpi.id, initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: index * 0.1 }, whileHover: { scale: expandedCard === kpi.id ? 1 : 1.02 }, onClick: () => handleExpand(kpi.id), children: [_jsxs(CardHeader, { children: [_jsx(CardIcon, { "$color": kpi.color, children: kpi.icon }), _jsxs(CardActions, { children: [_jsx(ActionButton, { onClick: (e) => {
                                                    e.stopPropagation();
                                                    handleRefresh();
                                                }, children: _jsx(RefreshCw, { size: 16, className: isRefreshing ? 'spinning' : '' }) }), _jsx(ActionButton, { onClick: (e) => {
                                                    e.stopPropagation();
                                                    handleExport(kpi.id);
                                                }, children: _jsx(Download, { size: 16 }) }), _jsx(ActionButton, { onClick: (e) => {
                                                    e.stopPropagation();
                                                    handleExpand(kpi.id);
                                                }, children: _jsx(Maximize2, { size: 16 }) })] })] }), _jsxs(CardContent, { children: [_jsx(CardTitle, { children: kpi.title }), _jsxs(CardValue, { children: [kpi.value, _jsxs(ValueChange, { "$positive": kpi.positive, children: [kpi.positive ? _jsx(TrendingUp, { size: 16 }) : _jsx(TrendingDown, { size: 16 }), kpi.changeType === 'percentage' ? `${Math.abs(kpi.change).toFixed(1)}%` :
                                                        kpi.changeType === 'absolute' && kpi.unit === '$' ? `$${(Math.abs(kpi.change) / 1000000).toFixed(1)}M` :
                                                            Math.abs(kpi.change).toFixed(1)] })] }), _jsx(CardSubtext, { children: kpi.subtext }), kpi.target && (_jsx(ProgressBar, { children: _jsx(ProgressFill, { "$color": kpi.color, initial: { width: 0 }, animate: { width: `${(parseFloat(kpi.value.toString()) / kpi.target) * 100}%` }, transition: { duration: 1, ease: 'easeOut' } }) })), !expandedCard && kpi.sparklineData && (_jsx(SparklineContainer, { children: renderSparkline(kpi.sparklineData, kpi.color) }))] }), expandedCard === kpi.id && (_jsx(ExpandedContent, { initial: { opacity: 0, height: 0 }, animate: { opacity: 1, height: 'auto' }, exit: { opacity: 0, height: 0 }, children: _jsx(ChartContainer, { children: renderExpandedChart(kpi) }) }))] }, kpi.id))) }) })] }));
};
// Standalone KPI Dashboard
export const KPIDashboard = () => {
    return (_jsxs("div", { style: { padding: '24px' }, children: [_jsx("h1", { style: { marginBottom: '24px' }, children: "Key Performance Indicators" }), _jsx(KPICards, {})] }));
};
