import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Info,
  Download,
  Maximize2,
  Settings,
  RefreshCw
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut, Radar, Scatter, Bubble } from 'react-chartjs-2';
import * as d3 from 'd3';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Types
export type ChartType = 'line' | 'bar' | 'doughnut' | 'radar' | 'scatter' | 'bubble' | 'heatmap' | 'treemap' | 'sankey';

export interface ChartConfig {
  type: ChartType;
  data: any;
  options?: any;
  title?: string;
  subtitle?: string;
  showLegend?: boolean;
  showControls?: boolean;
  height?: number;
}

export interface MetricCardData {
  label: string;
  value: number | string;
  change?: number;
  trend?: number[];
  target?: number;
  format?: 'number' | 'currency' | 'percentage';
}

// Styled components
const ChartContainer = styled(motion.div)`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: relative;
`;

const ChartHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
`;

const ChartTitleSection = styled.div``;

const ChartTitleText = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
`;

const ChartSubtitle = styled.p`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 4px 0 0;
`;

const ChartControls = styled.div`
  display: flex;
  gap: 8px;
`;

const ControlButton = styled.button`
  background: ${({ theme }) => theme.colors.backgroundLight};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  padding: 6px;
  cursor: pointer;
  color: ${({ theme }) => theme.colors.text};
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.border};
  }
`;

const ChartWrapper = styled.div<{ $height?: number }>`
  position: relative;
  height: ${({ $height }) => $height || 300}px;
`;

const MetricCard = styled(motion.div)`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;
`;

const MetricHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
`;

const MetricLabel = styled.div`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-weight: 500;
`;

const MetricChange = styled.div<{ $positive?: boolean }>`
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 500;
  color: ${({ theme, $positive }) => 
    $positive ? theme.colors.success : theme.colors.error};
`;

const MetricValue = styled.div`
  font-size: 32px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 12px;
`;

const MetricTarget = styled.div`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: 12px;
`;

const MetricTrend = styled.div`
  height: 40px;
  margin: 0 -20px -20px;
`;

const ProgressBar = styled.div`
  height: 4px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 2px;
  overflow: hidden;
  margin-top: 8px;
`;

const ProgressFill = styled(motion.div)<{ $color?: string }>`
  height: 100%;
  background: ${({ theme, $color }) => $color || theme.colors.primary};
  border-radius: 2px;
`;

const HeatmapContainer = styled.div`
  width: 100%;
  height: 100%;
  
  .cell {
    stroke: #fff;
    stroke-width: 1px;
  }
  
  .tooltip {
    position: absolute;
    padding: 8px 12px;
    background: rgba(0, 0, 0, 0.8);
    color: white;
    border-radius: 4px;
    font-size: 12px;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.2s;
  }
`;

// Chart Components
export const LineChart: React.FC<{
  data: any;
  options?: any;
  height?: number;
}> = ({ data, options = {}, height = 300 }) => {
  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom' as const
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        }
      },
      y: {
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      }
    },
    ...options
  };
  
  return (
    <ChartWrapper $height={height}>
      <Line data={data} options={defaultOptions} />
    </ChartWrapper>
  );
};

export const BarChart: React.FC<{
  data: any;
  options?: any;
  height?: number;
}> = ({ data, options = {}, height = 300 }) => {
  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom' as const
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        }
      },
      y: {
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      }
    },
    ...options
  };
  
  return (
    <ChartWrapper $height={height}>
      <Bar data={data} options={defaultOptions} />
    </ChartWrapper>
  );
};

export const DoughnutChart: React.FC<{
  data: any;
  options?: any;
  height?: number;
}> = ({ data, options = {}, height = 300 }) => {
  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'right' as const
      }
    },
    ...options
  };
  
  return (
    <ChartWrapper $height={height}>
      <Doughnut data={data} options={defaultOptions} />
    </ChartWrapper>
  );
};

export const RadarChart: React.FC<{
  data: any;
  options?: any;
  height?: number;
}> = ({ data, options = {}, height = 300 }) => {
  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom' as const
      }
    },
    scales: {
      r: {
        beginAtZero: true
      }
    },
    ...options
  };
  
  return (
    <ChartWrapper $height={height}>
      <Radar data={data} options={defaultOptions} />
    </ChartWrapper>
  );
};

// D3 Heatmap Component
export const Heatmap: React.FC<{
  data: Array<{ x: string; y: string; value: number }>;
  width?: number;
  height?: number;
  colorScale?: [string, string];
}> = ({ data, width = 600, height = 400, colorScale = ['#f0f0f0', '#428bca'] }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (!svgRef.current || !data.length) return;
    
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    
    const margin = { top: 30, right: 30, bottom: 60, left: 60 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;
    
    // Get unique x and y values
    const xValues = Array.from(new Set(data.map(d => d.x)));
    const yValues = Array.from(new Set(data.map(d => d.y)));
    
    // Create scales
    const xScale = d3.scaleBand()
      .domain(xValues)
      .range([0, innerWidth])
      .padding(0.05);
      
    const yScale = d3.scaleBand()
      .domain(yValues)
      .range([0, innerHeight])
      .padding(0.05);
      
    const colorScaleD3 = d3.scaleLinear<string>()
      .domain([0, d3.max(data, d => d.value) || 1])
      .range(colorScale);
    
    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);
    
    // Add cells
    g.selectAll('.cell')
      .data(data)
      .enter().append('rect')
      .attr('class', 'cell')
      .attr('x', d => xScale(d.x) || 0)
      .attr('y', d => yScale(d.y) || 0)
      .attr('width', xScale.bandwidth())
      .attr('height', yScale.bandwidth())
      .attr('fill', d => colorScaleD3(d.value))
      .on('mouseover', function(event, d) {
        if (tooltipRef.current) {
          tooltipRef.current.style.opacity = '1';
          tooltipRef.current.style.left = `${event.pageX + 10}px`;
          tooltipRef.current.style.top = `${event.pageY - 28}px`;
          tooltipRef.current.textContent = `${d.x}, ${d.y}: ${d.value}`;
        }
      })
      .on('mouseout', function() {
        if (tooltipRef.current) {
          tooltipRef.current.style.opacity = '0';
        }
      });
    
    // Add x axis
    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(d3.axisBottom(xScale))
      .selectAll('text')
      .style('text-anchor', 'end')
      .attr('dx', '-.8em')
      .attr('dy', '.15em')
      .attr('transform', 'rotate(-45)');
    
    // Add y axis
    g.append('g')
      .call(d3.axisLeft(yScale));
      
  }, [data, width, height, colorScale]);
  
  return (
    <HeatmapContainer>
      <svg ref={svgRef} width={width} height={height} />
      <div ref={tooltipRef} className="tooltip" />
    </HeatmapContainer>
  );
};

// Metric Card Component
export const MetricCardComponent: React.FC<{
  data: MetricCardData;
  onClick?: () => void;
}> = ({ data, onClick }) => {
  const formatValue = (value: number | string, format?: string) => {
    if (typeof value === 'string') return value;
    
    switch (format) {
      case 'currency':
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(value);
      case 'percentage':
        return `${value.toFixed(1)}%`;
      default:
        return new Intl.NumberFormat('en-US').format(value);
    }
  };
  
  const getChangeIcon = (change?: number) => {
    if (!change) return <Minus size={16} />;
    return change > 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />;
  };
  
  const progress = data.target && typeof data.value === 'number' 
    ? (data.value / data.target) * 100 
    : null;
  
  return (
    <MetricCard
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      <MetricHeader>
        <MetricLabel>{data.label}</MetricLabel>
        {data.change !== undefined && (
          <MetricChange $positive={data.change > 0}>
            {getChangeIcon(data.change)}
            {Math.abs(data.change)}%
          </MetricChange>
        )}
      </MetricHeader>
      
      <MetricValue>{formatValue(data.value, data.format)}</MetricValue>
      
      {data.target && (
        <>
          <MetricTarget>
            Target: {formatValue(data.target, data.format)}
          </MetricTarget>
          {progress !== null && (
            <ProgressBar>
              <ProgressFill
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(progress, 100)}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
                $color={progress >= 100 ? '#10b981' : undefined}
              />
            </ProgressBar>
          )}
        </>
      )}
      
      {data.trend && data.trend.length > 0 && (
        <MetricTrend>
          <LineChart
            data={{
              labels: data.trend.map((_, i) => i),
              datasets: [{
                data: data.trend,
                borderColor: data.change && data.change > 0 ? '#10b981' : '#ef4444',
                borderWidth: 2,
                fill: false,
                pointRadius: 0,
                tension: 0.4
              }]
            }}
            options={{
              plugins: { legend: { display: false } },
              scales: {
                x: { display: false },
                y: { display: false }
              }
            }}
            height={40}
          />
        </MetricTrend>
      )}
    </MetricCard>
  );
};

// Universal Chart Component
export const Chart: React.FC<ChartConfig & {
  onExport?: () => void;
  onFullscreen?: () => void;
  onRefresh?: () => void;
}> = ({
  type,
  data,
  options,
  title,
  subtitle,
  showControls = true,
  height = 300,
  onExport,
  onFullscreen,
  onRefresh
}) => {
  const renderChart = () => {
    switch (type) {
      case 'line':
        return <LineChart data={data} options={options} height={height} />;
      case 'bar':
        return <BarChart data={data} options={options} height={height} />;
      case 'doughnut':
        return <DoughnutChart data={data} options={options} height={height} />;
      case 'radar':
        return <RadarChart data={data} options={options} height={height} />;
      case 'scatter':
        return (
          <ChartWrapper $height={height}>
            <Scatter data={data} options={options} />
          </ChartWrapper>
        );
      case 'bubble':
        return (
          <ChartWrapper $height={height}>
            <Bubble data={data} options={options} />
          </ChartWrapper>
        );
      case 'heatmap':
        return <Heatmap data={data} height={height} />;
      default:
        return null;
    }
  };
  
  return (
    <ChartContainer
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {(title || showControls) && (
        <ChartHeader>
          <ChartTitleSection>
            {title && <ChartTitleText>{title}</ChartTitleText>}
            {subtitle && <ChartSubtitle>{subtitle}</ChartSubtitle>}
          </ChartTitleSection>
          
          {showControls && (
            <ChartControls>
              {onRefresh && (
                <ControlButton onClick={onRefresh} title="Refresh">
                  <RefreshCw size={16} />
                </ControlButton>
              )}
              {onFullscreen && (
                <ControlButton onClick={onFullscreen} title="Fullscreen">
                  <Maximize2 size={16} />
                </ControlButton>
              )}
              {onExport && (
                <ControlButton onClick={onExport} title="Export">
                  <Download size={16} />
                </ControlButton>
              )}
            </ChartControls>
          )}
        </ChartHeader>
      )}
      
      {renderChart()}
    </ChartContainer>
  );
};

// Dashboard Grid Component
export const DashboardGrid = styled.div<{ $columns?: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $columns }) => $columns || 'auto-fit'}, minmax(300px, 1fr));
  gap: 20px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

// Sparkline Component
export const Sparkline: React.FC<{
  data: number[];
  width?: number;
  height?: number;
  color?: string;
}> = ({ data, width = 100, height = 30, color = '#428bca' }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  
  useEffect(() => {
    if (!svgRef.current || !data.length) return;
    
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    
    const xScale = d3.scaleLinear()
      .domain([0, data.length - 1])
      .range([0, width]);
      
    const yScale = d3.scaleLinear()
      .domain([d3.min(data) || 0, d3.max(data) || 1])
      .range([height, 0]);
    
    const line = d3.line<number>()
      .x((_, i) => xScale(i))
      .y(d => yScale(d))
      .curve(d3.curveMonotoneX);
    
    svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', color)
      .attr('stroke-width', 2)
      .attr('d', line);
      
  }, [data, width, height, color]);
  
  return <svg ref={svgRef} width={width} height={height} />;
};