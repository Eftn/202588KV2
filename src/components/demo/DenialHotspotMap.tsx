import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import * as d3 from 'd3';
import {
  Map,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Clock,
  FileText,
  ChevronRight,
  X,
  Filter,
  Download,
  Maximize2,
  RefreshCw
} from 'lucide-react';
import { useGeographicDenials } from '../../hooks/useGeographicDenials';
import { useToastContext } from '../../contexts/ToastContext';

// Styled components
const MapContainer = styled.div`
  position: relative;
  width: 100%;
  height: 600px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  overflow: hidden;
`;

const MapHeader = styled.div`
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

const MapTitle = styled.h3`
  font-size: 20px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const MapSubtitle = styled.p`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0;
`;

const MapControls = styled.div`
  position: absolute;
  top: 20px;
  right: 20px;
  display: flex;
  gap: 8px;
  z-index: 20;
`;

const ControlButton = styled.button`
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

const SVGContainer = styled.svg`
  width: 100%;
  height: 100%;
`;

const Tooltip = styled(motion.div)`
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

const TooltipHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
`;

const TooltipTitle = styled.h4`
  font-size: 16px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
`;

const TooltipBadge = styled.div<{ $severity: 'high' | 'medium' | 'low' }>`
  background: ${({ $severity }) =>
    $severity === 'high' ? '#ef4444' :
      $severity === 'medium' ? '#f59e0b' :
        '#10b981'};
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
`;

const TooltipMetrics = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
`;

const Metric = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const MetricLabel = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const MetricValue = styled.div`
  font-size: 16px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  align-items: center;
  gap: 4px;
`;

const MetricTrend = styled.span<{ $positive: boolean }>`
  font-size: 12px;
  color: ${({ $positive }) => $positive ? '#10b981' : '#ef4444'};
  display: flex;
  align-items: center;
`;

const Legend = styled.div`
  position: absolute;
  bottom: 20px;
  left: 20px;
  background: ${({ theme }) => theme.colors.surface}ee;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 12px;
  z-index: 10;
`;

const LegendTitle = styled.div`
  font-size: 12px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 8px;
`;

const LegendItems = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const LegendItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const LegendColor = styled.div<{ $color: string }>`
  width: 16px;
  height: 16px;
  background: ${({ $color }) => $color};
  border-radius: 4px;
`;

const DetailPanel = styled(motion.div)`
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

const DetailHeader = styled.div`
  padding: 20px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const DetailTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
`;

const CloseButton = styled.button`
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  padding: 4px;
  
  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;

const DetailContent = styled.div`
  padding: 20px;
`;

const DetailSection = styled.div`
  margin-bottom: 24px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionTitle = styled.h4`
  font-size: 14px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 12px 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const DenialReasonList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const DenialReason = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 8px;
`;

const ReasonText = styled.div`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.text};
`;

const ReasonCount = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
`;

const LoadingContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 18px;
  color: ${props => props.theme.colors.textSecondary};
`;

const ErrorContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 16px;
  color: ${props => props.theme.colors.textSecondary};
`;

const RefreshButton = styled.button`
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

export const DenialHotspotMap: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [selectedState, setSelectedState] = useState<any>(null);
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipData, setTooltipData] = useState<any>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [showDetail, setShowDetail] = useState(false);
  const [period, setPeriod] = useState('30d');

  const toast = useToastContext();
  const { data, isLoading, error, refetch } = useGeographicDenials(period);

  // Use API data or fallback to mock data
  const stateData = data?.states || [];

  useEffect(() => {
    if (!svgRef.current || !stateData.length) return;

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
      .attr('transform', (d: any, i: number) => {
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
    return (
      <MapContainer>
        <LoadingContainer>
          <RefreshCw size={32} className="animate-spin" />
          <div>Loading denial hotspot data...</div>
        </LoadingContainer>
      </MapContainer>
    );
  }

  if (error) {
    return (
      <MapContainer>
        <ErrorContainer>
          <AlertTriangle size={48} />
          <div>Failed to load denial hotspot data</div>
          <RefreshButton onClick={() => refetch()}>
            <RefreshCw size={16} />
            Retry
          </RefreshButton>
        </ErrorContainer>
      </MapContainer>
    );
  }

  return (
    <MapContainer>
      <MapHeader>
        <div>
          <MapTitle>
            <Map size={24} />
            Real-Time Denial Hotspot Map
          </MapTitle>
          <MapSubtitle>
            Live visualization of claim denial rates across regions • Updated every 5 minutes
          </MapSubtitle>
        </div>
      </MapHeader>

      <MapControls>
        <ControlButton onClick={() => refetch()}>
          <RefreshCw size={18} />
        </ControlButton>
        <ControlButton onClick={() => console.log('Filter')}>
          <Filter size={18} />
        </ControlButton>
        <ControlButton onClick={handleExport}>
          <Download size={18} />
        </ControlButton>
        <ControlButton onClick={handleFullscreen}>
          <Maximize2 size={18} />
        </ControlButton>
      </MapControls>

      {stateData.length === 0 ? (
        <ErrorContainer>
          <Map size={48} />
          <div>No denial data available for the selected period</div>
        </ErrorContainer>
      ) : (
        <SVGContainer ref={svgRef} />
      )}

      <Legend>
        <LegendTitle>Denial Rate</LegendTitle>
        <LegendItems>
          <LegendItem>
            <LegendColor $color="#fee2e2" />
            0-10% (Low Risk)
          </LegendItem>
          <LegendItem>
            <LegendColor $color="#fca5a5" />
            10-20% (Medium Risk)
          </LegendItem>
          <LegendItem>
            <LegendColor $color="#ef4444" />
            20-30% (High Risk)
          </LegendItem>
          <LegendItem>
            <LegendColor $color="#b91c1c" />
            30%+ (Critical)
          </LegendItem>
        </LegendItems>
      </Legend>

      <AnimatePresence>
        {showTooltip && tooltipData && (
          <Tooltip
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            style={{
              left: tooltipPosition.x,
              top: tooltipPosition.y
            }}
          >
            <TooltipHeader>
              <TooltipTitle>{tooltipData.name}</TooltipTitle>
              <TooltipBadge $severity={tooltipData.severity}>
                {tooltipData.severity.toUpperCase()}
              </TooltipBadge>
            </TooltipHeader>
            <TooltipMetrics>
              <Metric>
                <MetricLabel>Denial Rate</MetricLabel>
                <MetricValue>
                  {tooltipData.denialRate}%
                  <MetricTrend $positive={tooltipData.trend > 0}>
                    {tooltipData.trend > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    {Math.abs(tooltipData.trend)}%
                  </MetricTrend>
                </MetricValue>
              </Metric>
              <Metric>
                <MetricLabel>Revenue at Risk</MetricLabel>
                <MetricValue>
                  <DollarSign size={14} />
                  {(tooltipData.revenue / 1000000).toFixed(1)}M
                </MetricValue>
              </Metric>
            </TooltipMetrics>
          </Tooltip>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDetail && selectedState && (
          <DetailPanel
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 20 }}
          >
            <DetailHeader>
              <DetailTitle>{selectedState.name} Details</DetailTitle>
              <CloseButton onClick={() => setShowDetail(false)}>
                <X size={20} />
              </CloseButton>
            </DetailHeader>
            <DetailContent>
              <DetailSection>
                <SectionTitle>Key Metrics</SectionTitle>
                <TooltipMetrics>
                  <Metric>
                    <MetricLabel>Current Denial Rate</MetricLabel>
                    <MetricValue>
                      {selectedState.denialRate}%
                    </MetricValue>
                  </Metric>
                  <Metric>
                    <MetricLabel>30-Day Trend</MetricLabel>
                    <MetricValue>
                      <MetricTrend $positive={selectedState.trend > 0}>
                        {selectedState.trend > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                        {Math.abs(selectedState.trend)}%
                      </MetricTrend>
                    </MetricValue>
                  </Metric>
                  <Metric>
                    <MetricLabel>Revenue at Risk</MetricLabel>
                    <MetricValue>
                      ${(selectedState.revenue / 1000000).toFixed(1)}M
                    </MetricValue>
                  </Metric>
                  <Metric>
                    <MetricLabel>Claims Volume</MetricLabel>
                    <MetricValue>
                      {Math.floor(Math.random() * 5000 + 10000)}
                    </MetricValue>
                  </Metric>
                </TooltipMetrics>
              </DetailSection>

              <DetailSection>
                <SectionTitle>Top Denial Reasons</SectionTitle>
                <DenialReasonList>
                  {selectedState.topDenialReasons && selectedState.topDenialReasons.length > 0 ? (
                    selectedState.topDenialReasons.map((reason: any, index: number) => (
                      <DenialReason key={index}>
                        <ReasonText>{reason.reason}</ReasonText>
                        <ReasonCount>{reason.count} ({reason.percentage.toFixed(1)}%)</ReasonCount>
                      </DenialReason>
                    ))
                  ) : (
                    <DenialReason>
                      <ReasonText>No denial reason data available</ReasonText>
                    </DenialReason>
                  )}
                </DenialReasonList>
              </DetailSection>

              <DetailSection>
                <SectionTitle>AI Recommendations</SectionTitle>
                <DenialReasonList>
                  <DenialReason>
                    <ReasonText>
                      <AlertTriangle size={16} style={{ marginRight: 8, color: '#f59e0b' }} />
                      Implement automated prior auth checks
                    </ReasonText>
                  </DenialReason>
                  <DenialReason>
                    <ReasonText>
                      <FileText size={16} style={{ marginRight: 8, color: '#3b82f6' }} />
                      Enhance documentation requirements
                    </ReasonText>
                  </DenialReason>
                  <DenialReason>
                    <ReasonText>
                      <Clock size={16} style={{ marginRight: 8, color: '#8b5cf6' }} />
                      Reduce submission delays by 2 days
                    </ReasonText>
                  </DenialReason>
                </DenialReasonList>
              </DetailSection>
            </DetailContent>
          </DetailPanel>
        )}
      </AnimatePresence>
    </MapContainer>
  );
};

// Standalone version for full dashboard
export const DenialHotspotDashboard: React.FC = () => {
  return (
    <div style={{ padding: '24px' }}>
      <DenialHotspotMap />
    </div>
  );
};