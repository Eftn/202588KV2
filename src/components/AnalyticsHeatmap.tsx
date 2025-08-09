import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import * as d3 from 'd3';
import { motion } from 'framer-motion';
import { FiFilter, FiDownload, FiMaximize2, FiRefreshCw } from 'react-icons/fi';
import { analyticsAPI } from '../services/api';

interface HeatmapData {
  category: string;
  subcategory: string;
  value: number;
  count?: number;
  details?: {
    totalClaims?: number;
    deniedClaims?: number;
    appealedClaims?: number;
    successRate?: number;
  };
}

interface AnalyticsHeatmapProps {
  title?: string;
  metric?: 'denials' | 'appeals' | 'volume' | 'revenue';
  onCellClick?: (data: HeatmapData) => void;
}

const Container = styled(motion.div)`
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  padding: 24px;
  height: 100%;
  display: flex;
  flex-direction: column;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
`;

const Title = styled.h3`
  font-size: 1.25rem;
  font-weight: 700;
  color: ${props => props.theme.colors.charcoalBlack};
`;

const Controls = styled.div`
  display: flex;
  gap: 8px;
`;

const ControlButton = styled(motion.button)`
  background: transparent;
  border: 1px solid ${props => props.theme.colors.mediumGray};
  color: ${props => props.theme.colors.darkGray};
  padding: 8px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.backgroundLight};
    border-color: ${props => props.theme.colors.azureBlue};
    color: ${props => props.theme.colors.azureBlue};
  }
`;

const HeatmapContainer = styled.div`
  flex: 1;
  position: relative;
  min-height: 400px;
`;

const Tooltip = styled.div`
  position: absolute;
  background: ${props => props.theme.colors.charcoalBlack};
  color: white;
  padding: 12px;
  border-radius: 6px;
  font-size: 0.875rem;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s ease;
  z-index: 10;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);

  &.visible {
    opacity: 1;
  }

  .metric-value {
    font-size: 1.25rem;
    font-weight: 700;
    margin-bottom: 4px;
  }

  .metric-label {
    color: ${props => props.theme.colors.lightGray};
    margin-bottom: 8px;
  }

  .details {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding-top: 8px;
    border-top: 1px solid rgba(255, 255, 255, 0.2);

    .detail-item {
      display: flex;
      justify-content: space-between;
      gap: 16px;

      .label {
        color: ${props => props.theme.colors.lightGray};
      }

      .value {
        font-weight: 600;
      }
    }
  }
`;

const Legend = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 16px;
  gap: 24px;
`;

const LegendItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.875rem;
  color: ${props => props.theme.colors.slateGray};
`;

const LegendGradient = styled.div`
  width: 120px;
  height: 12px;
  border-radius: 6px;
  background: linear-gradient(to right, 
    ${props => props.theme.colors.lightGray},
    ${props => props.theme.colors.aiLavender},
    ${props => props.theme.colors.azureBlue},
    ${props => props.theme.colors.highVolumeRed}
  );
`;

const LoadingOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 5;
`;

const AnalyticsHeatmap: React.FC<AnalyticsHeatmapProps> = ({
  title = "Denial Patterns Heatmap",
  metric = "denials",
  onCellClick
}) => {
  const [data, setData] = useState<HeatmapData[]>([]);
  const [loading, setLoading] = useState(true);
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchData();
  }, [metric]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await analyticsAPI.getHeatmapData(metric);
      console.log('[AnalyticsHeatmap] Data received:', response);
      // The API returns data directly
      setData(Array.isArray(response) ? response : []);
    } catch (error) {
      console.error('Error fetching heatmap data:', error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!data.length || !svgRef.current || !containerRef.current) return;

    const container = containerRef.current;
    const margin = { top: 40, right: 40, bottom: 60, left: 60 };
    const width = container.clientWidth - margin.left - margin.right;
    const height = container.clientHeight - margin.top - margin.bottom;

    // Clear previous content
    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3.select(svgRef.current)
      .attr("width", width + margin.left + margin.right)
      .attr("height", height + margin.top + margin.bottom);

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // Extract unique categories and subcategories
    const categories = [...new Set(data.map(d => d.category))];
    const subcategories = [...new Set(data.map(d => d.subcategory))];

    const xScale = d3.scaleBand()
      .domain(subcategories)
      .range([0, width])
      .padding(0.05);

    const yScale = d3.scaleBand()
      .domain(categories)
      .range([0, height])
      .padding(0.05);

    const colorScale = d3.scaleSequential()
      .domain([0, d3.max(data, d => d.value) || 100])
      .interpolator(d3.interpolateRgb("#f0f0f0", "#EF4444"));

    // Draw cells
    const cells = g.selectAll(".cell")
      .data(data)
      .enter().append("rect")
      .attr("class", "cell")
      .attr("x", d => xScale(d.subcategory) || 0)
      .attr("y", d => yScale(d.category) || 0)
      .attr("width", xScale.bandwidth())
      .attr("height", yScale.bandwidth())
      .attr("fill", d => colorScale(d.value))
      .attr("rx", 4)
      .style("cursor", "pointer")
      .on("mouseover", function (event, d) {
        // Highlight cell
        d3.select(this)
          .transition()
          .duration(100)
          .attr("stroke", "#0A1628")
          .attr("stroke-width", 2);

        // Show tooltip
        if (tooltipRef.current) {
          const tooltip = tooltipRef.current;
          const rect = (event.target as Element).getBoundingClientRect();
          const containerRect = container.getBoundingClientRect();

          tooltip.style.left = `${rect.left - containerRect.left + rect.width / 2}px`;
          tooltip.style.top = `${rect.top - containerRect.top - 10}px`;
          tooltip.style.transform = 'translate(-50%, -100%)';
          tooltip.classList.add('visible');

          // Update tooltip content
          tooltip.innerHTML = `
            <div class="metric-value">${d.value}${d.count ? ` (${d.count})` : ''}</div>
            <div class="metric-label">${d.category} - ${d.subcategory}</div>
            ${d.details ? `
              <div class="details">
                ${d.details.totalClaims ? `
                  <div class="detail-item">
                    <span class="label">Total Claims:</span>
                    <span class="value">${d.details.totalClaims}</span>
                  </div>
                ` : ''}
                ${d.details.deniedClaims ? `
                  <div class="detail-item">
                    <span class="label">Denied:</span>
                    <span class="value">${d.details.deniedClaims}</span>
                  </div>
                ` : ''}
                ${d.details.appealedClaims ? `
                  <div class="detail-item">
                    <span class="label">Appealed:</span>
                    <span class="value">${d.details.appealedClaims}</span>
                  </div>
                ` : ''}
                ${d.details.successRate ? `
                  <div class="detail-item">
                    <span class="label">Success Rate:</span>
                    <span class="value">${d.details.successRate}%</span>
                  </div>
                ` : ''}
              </div>
            ` : ''}
          `;
        }
      })
      .on("mouseout", function () {
        // Remove highlight
        d3.select(this)
          .transition()
          .duration(100)
          .attr("stroke", "none");

        // Hide tooltip
        if (tooltipRef.current) {
          tooltipRef.current.classList.remove('visible');
        }
      })
      .on("click", function (event, d) {
        if (onCellClick) {
          onCellClick(d);
        }
      });

    // Add animation
    cells
      .attr("opacity", 0)
      .transition()
      .duration(500)
      .delay((d, i) => i * 5)
      .attr("opacity", 1);

    // X axis
    g.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(xScale))
      .style("font-size", "12px")
      .selectAll("text")
      .style("text-anchor", "end")
      .attr("dx", "-.8em")
      .attr("dy", ".15em")
      .attr("transform", "rotate(-45)");

    // Y axis
    g.append("g")
      .call(d3.axisLeft(yScale))
      .style("font-size", "12px");

    // X axis label
    g.append("text")
      .attr("transform", `translate(${width / 2}, ${height + 60})`)
      .style("text-anchor", "middle")
      .style("font-size", "14px")
      .style("fill", "#64748b")
      .text(metric === 'denials' ? "Insurance Payers" : "Subcategories");

    // Y axis label
    g.append("text")
      .attr("transform", "rotate(-90)")
      .attr("y", 0 - margin.left)
      .attr("x", 0 - (height / 2))
      .attr("dy", "1em")
      .style("text-anchor", "middle")
      .style("font-size", "14px")
      .style("fill", "#64748b")
      .text(metric === 'denials' ? "Denial Reasons" : "Categories");

  }, [data, metric, onCellClick]);

  const handleExport = () => {
    // TODO: Implement export functionality
    console.log('Exporting heatmap data...');
  };

  const handleFullscreen = () => {
    if (containerRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        containerRef.current.requestFullscreen();
      }
    }
  };

  return (
    <Container
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Header>
        <Title>{title}</Title>
        <Controls>
          <ControlButton
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchData}
          >
            <FiRefreshCw size={18} />
          </ControlButton>
          <ControlButton
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <FiFilter size={18} />
          </ControlButton>
          <ControlButton
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleExport}
          >
            <FiDownload size={18} />
          </ControlButton>
          <ControlButton
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleFullscreen}
          >
            <FiMaximize2 size={18} />
          </ControlButton>
        </Controls>
      </Header>

      <HeatmapContainer ref={containerRef}>
        <svg ref={svgRef}></svg>
        <Tooltip ref={tooltipRef} />
        {loading && (
          <LoadingOverlay>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <FiRefreshCw size={24} />
            </motion.div>
          </LoadingOverlay>
        )}
      </HeatmapContainer>

      <Legend>
        <LegendItem>Low</LegendItem>
        <LegendGradient />
        <LegendItem>High</LegendItem>
      </Legend>
    </Container>
  );
};

export default AnalyticsHeatmap;