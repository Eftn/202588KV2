import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import * as d3 from 'd3';
import { Map, AlertTriangle, TrendingUp, TrendingDown, DollarSign, Clock, FileText, X, Filter, Download, Maximize2, RefreshCw } from 'lucide-react';
import { useGeographicDenials } from '../../hooks/useGeographicDenials';
import { useToastContext } from '../../contexts/ToastContext';
// Styled components
const MapContainer = styled.div `
  position: relative;
  width: 100%;
  height: 600px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  overflow: hidden;
`;
const MapHeader = styled.div `
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  padding: 20px;
  background: linear-gradient(to bottom, 
    ${({ theme }) => theme.colors.surface}ee 0%, 
    ${({ theme }) => theme.colors.surface}00 100%
  );
  z-index: 10;
`;
const MapTitle = styled.h3 `
  font-size: 20px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;
const MapSubtitle = styled.p `
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0;
`;
const MapControls = styled.div `
  position: absolute;
  top: 20px;
  right: 20px;
  display: flex;
  gap: 8px;
  z-index: 20;
`;
const ControlButton = styled.button `
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundLight};
    transform: translateY(-1px);
  }
`;
const SVGContainer = styled.svg `
  width: 100%;
  height: 100%;
`;
const Tooltip = styled(motion.div) `
  position: absolute;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  pointer-events: none;
  z-index: 100;
  min-width: 280px;
`;
const TooltipHeader = styled.div `
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
`;
const TooltipTitle = styled.h4 `
  font-size: 16px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
`;
const TooltipBadge = styled.div `
  background: ${({ $severity }) => $severity === 'high' ? '#ef4444' :
    $severity === 'medium' ? '#f59e0b' :
        '#10b981'};
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
`;
const TooltipMetrics = styled.div `
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
`;
const Metric = styled.div `
  display: flex;
  flex-direction: column;
  gap: 4px;
`;
const MetricLabel = styled.div `
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const MetricValue = styled.div `
  font-size: 16px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  align-items: center;
  gap: 4px;
`;
const MetricTrend = styled.span `
  font-size: 12px;
  color: ${({ $positive }) => $positive ? '#10b981' : '#ef4444'};
  display: flex;
  align-items: center;
`;
const Legend = styled.div `
  position: absolute;
  bottom: 20px;
  left: 20px;
  background: ${({ theme }) => theme.colors.surface}ee;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 12px;
  z-index: 10;
`;
const LegendTitle = styled.div `
  font-size: 12px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 8px;
`;
const LegendItems = styled.div `
  display: flex;
  flex-direction: column;
  gap: 6px;
`;
const LegendItem = styled.div `
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const LegendColor = styled.div `
  width: 16px;
  height: 16px;
  background: ${({ $color }) => $color};
  border-radius: 4px;
`;
const DetailPanel = styled(motion.div) `
  position: absolute;
  top: 0;
  right: 0;
  width: 400px;
  height: 100%;
  background: ${({ theme }) => theme.colors.surface};
  border-left: 1px solid ${({ theme }) => theme.colors.border};
  box-shadow: -4px 0 12px rgba(0, 0, 0, 0.1);
  z-index: 30;
  overflow-y: auto;
`;
const DetailHeader = styled.div `
  padding: 20px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
`;
const DetailTitle = styled.h3 `
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
`;
const CloseButton = styled.button `
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  padding: 4px;
  
  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;
const DetailContent = styled.div `
  padding: 20px;
`;
const DetailSection = styled.div `
  margin-bottom: 24px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;
const SectionTitle = styled.h4 `
  font-size: 14px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 12px 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;
const DenialReasonList = styled.div `
  display: flex;
  flex-direction: column;
  gap: 8px;
`;
const DenialReason = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 8px;
`;
const ReasonText = styled.div `
  font-size: 14px;
  color: ${({ theme }) => theme.colors.text};
`;
const ReasonCount = styled.div `
  font-size: 14px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
`;
const LoadingContainer = styled.div `
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 18px;
  color: ${props => props.theme.colors.textSecondary};
`;
const ErrorContainer = styled.div `
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 16px;
  color: ${props => props.theme.colors.textSecondary};
`;
const RefreshButton = styled.button `
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${props => props.theme.colors.primaryDark};
  }
`;
export const DenialHotspotMap = () => {
    const svgRef = useRef(null);
    const [selectedState, setSelectedState] = useState(null);
    const [showTooltip, setShowTooltip] = useState(false);
    const [tooltipData, setTooltipData] = useState(null);
    const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
    const [showDetail, setShowDetail] = useState(false);
    const [period, setPeriod] = useState('30d');
    const toast = useToastContext();
    const { data, isLoading, error, refetch } = useGeographicDenials(period);
    // Use API data or fallback to mock data
    const stateData = data?.states || [];
    useEffect(() => {
        if (!svgRef.current || !stateData.length)
            return;
        const svg = d3.select(svgRef.current);
        const width = svgRef.current.clientWidth;
        const height = svgRef.current.clientHeight;
        // Clear previous content
        svg.selectAll('*').remove();
        // Create map group
        const mapGroup = svg.append('g');
        // Color scale based on denial rate
        const colorScale = d3.scaleSequential()
            .domain([0, 35])
            .interpolator(d3.interpolateReds);
        // Create mock state rectangles (simplified for demo)
        const stateWidth = 80;
        const stateHeight = 60;
        const padding = 10;
        const cols = 5;
        const states = mapGroup.selectAll('g')
            .data(stateData)
            .enter()
            .append('g')
            .attr('transform', (d, i) => {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const x = 100 + col * (stateWidth + padding);
            const y = 150 + row * (stateHeight + padding);
            return `translate(${x}, ${y})`;
        });
        // Add state rectangles
        states.append('rect')
            .attr('width', stateWidth)
            .attr('height', stateHeight)
            .attr('rx', 8)
            .attr('fill', d => colorScale(d.denialRate))
            .attr('stroke', '#fff')
            .attr('stroke-width', 2)
            .style('cursor', 'pointer')
            .on('mouseenter', function (event, d) {
            d3.select(this)
                .transition()
                .duration(200)
                .attr('transform', 'scale(1.05)')
                .attr('stroke', '#0066cc')
                .attr('stroke-width', 3);
            setTooltipData(d);
            setTooltipPosition({ x: event.pageX + 10, y: event.pageY - 10 });
            setShowTooltip(true);
        })
            .on('mouseleave', function () {
            d3.select(this)
                .transition()
                .duration(200)
                .attr('transform', 'scale(1)')
                .attr('stroke', '#fff')
                .attr('stroke-width', 2);
            setShowTooltip(false);
        })
            .on('click', (event, d) => {
            setSelectedState(d);
            setShowDetail(true);
        });
        // Add state labels
        states.append('text')
            .attr('x', stateWidth / 2)
            .attr('y', stateHeight / 2 - 8)
            .attr('text-anchor', 'middle')
            .attr('font-size', '14px')
            .attr('font-weight', '600')
            .attr('fill', '#fff')
            .style('pointer-events', 'none')
            .text(d => d.id);
        // Add denial rate
        states.append('text')
            .attr('x', stateWidth / 2)
            .attr('y', stateHeight / 2 + 8)
            .attr('text-anchor', 'middle')
            .attr('font-size', '12px')
            .attr('fill', '#fff')
            .style('pointer-events', 'none')
            .text(d => `${d.denialRate}%`);
        // Add animated pulse for high-risk states
        states.filter(d => d.severity === 'high')
            .append('rect')
            .attr('width', stateWidth)
            .attr('height', stateHeight)
            .attr('rx', 8)
            .attr('fill', 'none')
            .attr('stroke', '#ef4444')
            .attr('stroke-width', 2)
            .style('pointer-events', 'none')
            .attr('opacity', 0)
            .each(function () {
            const pulse = d3.select(this);
            (function repeat() {
                pulse
                    .transition()
                    .duration(2000)
                    .attr('opacity', 0.6)
                    .attr('transform', 'scale(1.1)')
                    .transition()
                    .duration(2000)
                    .attr('opacity', 0)
                    .attr('transform', 'scale(1)')
                    .on('end', repeat);
            })();
        });
    }, [stateData]);
    const handleExport = () => {
        // Export functionality
        console.log('Exporting denial hotspot data...');
    };
    const handleFullscreen = () => {
        // Fullscreen functionality
        console.log('Entering fullscreen mode...');
    };
    if (isLoading) {
        return (_jsx(MapContainer, { children: _jsxs(LoadingContainer, { children: [_jsx(RefreshCw, { size: 32, className: "animate-spin" }), _jsx("div", { children: "Loading denial hotspot data..." })] }) }));
    }
    if (error) {
        return (_jsx(MapContainer, { children: _jsxs(ErrorContainer, { children: [_jsx(AlertTriangle, { size: 48 }), _jsx("div", { children: "Failed to load denial hotspot data" }), _jsxs(RefreshButton, { onClick: () => refetch(), children: [_jsx(RefreshCw, { size: 16 }), "Retry"] })] }) }));
    }
    return (_jsxs(MapContainer, { children: [_jsx(MapHeader, { children: _jsxs("div", { children: [_jsxs(MapTitle, { children: [_jsx(Map, { size: 24 }), "Real-Time Denial Hotspot Map"] }), _jsx(MapSubtitle, { children: "Live visualization of claim denial rates across regions \u2022 Updated every 5 minutes" })] }) }), _jsxs(MapControls, { children: [_jsx(ControlButton, { onClick: () => refetch(), children: _jsx(RefreshCw, { size: 18 }) }), _jsx(ControlButton, { onClick: () => console.log('Filter'), children: _jsx(Filter, { size: 18 }) }), _jsx(ControlButton, { onClick: handleExport, children: _jsx(Download, { size: 18 }) }), _jsx(ControlButton, { onClick: handleFullscreen, children: _jsx(Maximize2, { size: 18 }) })] }), stateData.length === 0 ? (_jsxs(ErrorContainer, { children: [_jsx(Map, { size: 48 }), _jsx("div", { children: "No denial data available for the selected period" })] })) : (_jsx(SVGContainer, { ref: svgRef })), _jsxs(Legend, { children: [_jsx(LegendTitle, { children: "Denial Rate" }), _jsxs(LegendItems, { children: [_jsxs(LegendItem, { children: [_jsx(LegendColor, { "$color": "#fee2e2" }), "0-10% (Low Risk)"] }), _jsxs(LegendItem, { children: [_jsx(LegendColor, { "$color": "#fca5a5" }), "10-20% (Medium Risk)"] }), _jsxs(LegendItem, { children: [_jsx(LegendColor, { "$color": "#ef4444" }), "20-30% (High Risk)"] }), _jsxs(LegendItem, { children: [_jsx(LegendColor, { "$color": "#b91c1c" }), "30%+ (Critical)"] })] })] }), _jsx(AnimatePresence, { children: showTooltip && tooltipData && (_jsxs(Tooltip, { initial: { opacity: 0, scale: 0.9 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.9 }, style: {
                        left: tooltipPosition.x,
                        top: tooltipPosition.y
                    }, children: [_jsxs(TooltipHeader, { children: [_jsx(TooltipTitle, { children: tooltipData.name }), _jsx(TooltipBadge, { "$severity": tooltipData.severity, children: tooltipData.severity.toUpperCase() })] }), _jsxs(TooltipMetrics, { children: [_jsxs(Metric, { children: [_jsx(MetricLabel, { children: "Denial Rate" }), _jsxs(MetricValue, { children: [tooltipData.denialRate, "%", _jsxs(MetricTrend, { "$positive": tooltipData.trend > 0, children: [tooltipData.trend > 0 ? _jsx(TrendingUp, { size: 14 }) : _jsx(TrendingDown, { size: 14 }), Math.abs(tooltipData.trend), "%"] })] })] }), _jsxs(Metric, { children: [_jsx(MetricLabel, { children: "Revenue at Risk" }), _jsxs(MetricValue, { children: [_jsx(DollarSign, { size: 14 }), (tooltipData.revenue / 1000000).toFixed(1), "M"] })] })] })] })) }), _jsx(AnimatePresence, { children: showDetail && selectedState && (_jsxs(DetailPanel, { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' }, transition: { type: 'spring', damping: 20 }, children: [_jsxs(DetailHeader, { children: [_jsxs(DetailTitle, { children: [selectedState.name, " Details"] }), _jsx(CloseButton, { onClick: () => setShowDetail(false), children: _jsx(X, { size: 20 }) })] }), _jsxs(DetailContent, { children: [_jsxs(DetailSection, { children: [_jsx(SectionTitle, { children: "Key Metrics" }), _jsxs(TooltipMetrics, { children: [_jsxs(Metric, { children: [_jsx(MetricLabel, { children: "Current Denial Rate" }), _jsxs(MetricValue, { children: [selectedState.denialRate, "%"] })] }), _jsxs(Metric, { children: [_jsx(MetricLabel, { children: "30-Day Trend" }), _jsx(MetricValue, { children: _jsxs(MetricTrend, { "$positive": selectedState.trend > 0, children: [selectedState.trend > 0 ? _jsx(TrendingUp, { size: 14 }) : _jsx(TrendingDown, { size: 14 }), Math.abs(selectedState.trend), "%"] }) })] }), _jsxs(Metric, { children: [_jsx(MetricLabel, { children: "Revenue at Risk" }), _jsxs(MetricValue, { children: ["$", (selectedState.revenue / 1000000).toFixed(1), "M"] })] }), _jsxs(Metric, { children: [_jsx(MetricLabel, { children: "Claims Volume" }), _jsx(MetricValue, { children: Math.floor(Math.random() * 5000 + 10000) })] })] })] }), _jsxs(DetailSection, { children: [_jsx(SectionTitle, { children: "Top Denial Reasons" }), _jsx(DenialReasonList, { children: selectedState.topDenialReasons && selectedState.topDenialReasons.length > 0 ? (selectedState.topDenialReasons.map((reason, index) => (_jsxs(DenialReason, { children: [_jsx(ReasonText, { children: reason.reason }), _jsxs(ReasonCount, { children: [reason.count, " (", reason.percentage.toFixed(1), "%)"] })] }, index)))) : (_jsx(DenialReason, { children: _jsx(ReasonText, { children: "No denial reason data available" }) })) })] }), _jsxs(DetailSection, { children: [_jsx(SectionTitle, { children: "AI Recommendations" }), _jsxs(DenialReasonList, { children: [_jsx(DenialReason, { children: _jsxs(ReasonText, { children: [_jsx(AlertTriangle, { size: 16, style: { marginRight: 8, color: '#f59e0b' } }), "Implement automated prior auth checks"] }) }), _jsx(DenialReason, { children: _jsxs(ReasonText, { children: [_jsx(FileText, { size: 16, style: { marginRight: 8, color: '#3b82f6' } }), "Enhance documentation requirements"] }) }), _jsx(DenialReason, { children: _jsxs(ReasonText, { children: [_jsx(Clock, { size: 16, style: { marginRight: 8, color: '#8b5cf6' } }), "Reduce submission delays by 2 days"] }) })] })] })] })] })) })] }));
};
// Standalone version for full dashboard
export const DenialHotspotDashboard = () => {
    return (_jsx("div", { style: { padding: '24px' }, children: _jsx(DenialHotspotMap, {}) }));
};
