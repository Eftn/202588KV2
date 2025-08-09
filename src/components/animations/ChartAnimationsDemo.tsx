import React, { useState } from 'react';
import styled from 'styled-components';
import {
  AnimatedChartWrapper,
  AnimatedBarChart,
  AnimatedLineChart,
  AnimatedNumber,
  AnimatedProgressRing,
  AnimatedSparkline,
  AnimatedBar,
  AnimatedLine,
  AnimatedDot,
  AnimatedAxis,
  chartVariants,
  barVariants,
  lineVariants,
  pieVariants,
  dotVariants,
  axisVariants,
  tooltipVariants,
  legendVariants
} from './ChartAnimations';
import { motion } from 'framer-motion';

const DemoContainer = styled.div`
  padding: 2rem;
  display: grid;
  gap: 3rem;
  background: ${props => props.theme.colors.background};
`;

const Section = styled.div`
  display: grid;
  gap: 1.5rem;
`;

const SectionTitle = styled.h2`
  color: ${props => props.theme.colors.gray900};
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 1rem;
`;

const ChartGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
`;

const ChartCard = styled(motion.div)`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const MetricCard = styled(motion.div)`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const MetricLabel = styled.div`
  font-size: 0.875rem;
  color: ${props => props.theme.colors.gray500};
  margin-bottom: 0.5rem;
`;

const MetricValue = styled.div`
  font-size: 2.5rem;
  font-weight: 700;
  color: ${props => props.theme.colors.gray900};
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
`;

const Button = styled.button`
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  background: ${props => props.theme.colors.primary};
  color: white;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: ${props => props.theme.colors.primaryDark};
    transform: translateY(-1px);
  }

  &:active {
    transform: translateY(0);
  }
`;

// Sample data
const barChartData = [
  { value: 45, label: 'Jan', color: '#3b82f6' },
  { value: 52, label: 'Feb', color: '#10b981' },
  { value: 38, label: 'Mar', color: '#f59e0b' },
  { value: 65, label: 'Apr', color: '#ef4444' },
  { value: 48, label: 'May', color: '#8b5cf6' },
  { value: 72, label: 'Jun', color: '#ec4899' }
];

const lineChartData = [
  { x: 0, y: 10 },
  { x: 1, y: 25 },
  { x: 2, y: 20 },
  { x: 3, y: 35 },
  { x: 4, y: 30 },
  { x: 5, y: 45 },
  { x: 6, y: 40 },
  { x: 7, y: 55 }
];

const sparklineData = [10, 25, 15, 30, 20, 35, 25, 40, 30, 45];

export const ChartAnimationsDemo: React.FC = () => {
  const [refreshKey, setRefreshKey] = useState(0);
  const [progress, setProgress] = useState(75);
  const [metricValue, setMetricValue] = useState(1234567);

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
    setProgress(Math.floor(Math.random() * 100));
    setMetricValue(Math.floor(Math.random() * 2000000));
  };

  return (
    <DemoContainer>
      <Section>
        <SectionTitle>Chart Entry Animations</SectionTitle>
        <ButtonGroup>
          <Button onClick={handleRefresh}>Refresh Charts</Button>
        </ButtonGroup>
        
        <ChartGrid>
          <ChartCard
            variants={chartVariants}
            initial="hidden"
            animate="visible"
            key={`bar-${refreshKey}`}
          >
            <h3>Animated Bar Chart</h3>
            <AnimatedChartWrapper type="bar" delay={0}>
              <AnimatedBarChart
                data={barChartData}
                width={300}
                height={200}
              />
            </AnimatedChartWrapper>
          </ChartCard>

          <ChartCard
            variants={chartVariants}
            initial="hidden"
            animate="visible"
            key={`line-${refreshKey}`}
          >
            <h3>Animated Line Chart</h3>
            <AnimatedChartWrapper type="line" delay={0.2}>
              <AnimatedLineChart
                data={lineChartData}
                width={300}
                height={200}
                color="#3b82f6"
              />
            </AnimatedChartWrapper>
          </ChartCard>

          <ChartCard
            variants={chartVariants}
            initial="hidden"
            animate="visible"
            key={`progress-${refreshKey}`}
          >
            <h3>Animated Progress Ring</h3>
            <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
              <AnimatedProgressRing
                progress={progress}
                size={120}
                strokeWidth={8}
                color="#10b981"
              />
            </div>
          </ChartCard>
        </ChartGrid>
      </Section>

      <Section>
        <SectionTitle>Animated Metrics</SectionTitle>
        <ChartGrid>
          <MetricCard
            variants={chartVariants}
            initial="hidden"
            animate="visible"
            key={`metric1-${refreshKey}`}
          >
            <MetricLabel>Total Revenue</MetricLabel>
            <MetricValue>
              <AnimatedNumber
                value={metricValue}
                duration={1.5}
                prefix="$"
                decimals={0}
              />
            </MetricValue>
          </MetricCard>

          <MetricCard
            variants={chartVariants}
            initial="hidden"
            animate="visible"
            key={`metric2-${refreshKey}`}
          >
            <MetricLabel>Success Rate</MetricLabel>
            <MetricValue>
              <AnimatedNumber
                value={87.5}
                duration={1.5}
                suffix="%"
                decimals={1}
              />
            </MetricValue>
          </MetricCard>

          <MetricCard
            variants={chartVariants}
            initial="hidden"
            animate="visible"
            key={`metric3-${refreshKey}`}
          >
            <MetricLabel>Active Users</MetricLabel>
            <MetricValue>
              <AnimatedNumber
                value={42358}
                duration={1.5}
                decimals={0}
              />
            </MetricValue>
          </MetricCard>
        </ChartGrid>
      </Section>

      <Section>
        <SectionTitle>Sparklines & Mini Charts</SectionTitle>
        <ChartGrid>
          <ChartCard
            variants={chartVariants}
            initial="hidden"
            animate="visible"
            key={`sparkline-${refreshKey}`}
          >
            <h3>Revenue Trend</h3>
            <div style={{ marginTop: '1rem' }}>
              <AnimatedSparkline
                data={sparklineData}
                width={250}
                height={50}
                color="#3b82f6"
              />
            </div>
          </ChartCard>

          <ChartCard
            variants={chartVariants}
            initial="hidden"
            animate="visible"
            key={`custom-${refreshKey}`}
          >
            <h3>Custom SVG Animation</h3>
            <svg width={250} height={100}>
              <AnimatedAxis
                variants={axisVariants}
                initial="hidden"
                animate="visible"
              >
                <line x1={0} y1={100} x2={250} y2={100} stroke="#e0e0e0" strokeWidth={2} />
              </AnimatedAxis>
              
              {[20, 40, 30, 60, 45].map((height, index) => (
                <AnimatedBar
                  key={index}
                  x={index * 50 + 10}
                  y={100 - height}
                  width={30}
                  height={height}
                  fill="#10b981"
                  variants={barVariants}
                  initial="hidden"
                  animate="visible"
                  custom={index}
                  whileHover={{ scaleY: 1.1 }}
                  style={{ originY: 1 }}
                />
              ))}
            </svg>
          </ChartCard>
        </ChartGrid>
      </Section>

      <Section>
        <SectionTitle>Interactive Chart Elements</SectionTitle>
        <ChartCard>
          <h3>Hover over the dots</h3>
          <svg width={300} height={150}>
            {lineChartData.map((point, index) => (
              <AnimatedDot
                key={index}
                cx={point.x * 40 + 20}
                cy={150 - point.y * 2}
                r={6}
                fill="#ef4444"
                variants={dotVariants}
                initial="hidden"
                animate="visible"
                whileHover="hover"
                custom={{ delay: index * 0.1 }}
              />
            ))}
          </svg>
        </ChartCard>
      </Section>

      <Section>
        <SectionTitle>Chart Animation Variants</SectionTitle>
        <ChartGrid>
          <ChartCard>
            <h3>Staggered Bars</h3>
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                visible: {
                  transition: {
                    staggerChildren: 0.1
                  }
                }
              }}
            >
              {[60, 80, 40, 90, 70].map((height, index) => (
                <motion.div
                  key={index}
                  style={{
                    height: `${height}px`,
                    width: '40px',
                    background: '#8b5cf6',
                    margin: '4px',
                    display: 'inline-block',
                    borderRadius: '4px'
                  }}
                  variants={{
                    hidden: { scaleY: 0, opacity: 0 },
                    visible: { 
                      scaleY: 1, 
                      opacity: 1,
                      transition: { duration: 0.5, ease: 'backOut' }
                    }
                  }}
                />
              ))}
            </motion.div>
          </ChartCard>

          <ChartCard>
            <h3>Animated Legend</h3>
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                visible: {
                  transition: {
                    staggerChildren: 0.1
                  }
                }
              }}
            >
              {['Revenue', 'Profit', 'Expenses', 'Growth'].map((label, index) => (
                <motion.div
                  key={label}
                  variants={legendVariants}
                  custom={index}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginBottom: '0.5rem'
                  }}
                >
                  <div
                    style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '2px',
                      background: ['#3b82f6', '#10b981', '#ef4444', '#f59e0b'][index],
                      marginRight: '0.5rem'
                    }}
                  />
                  <span>{label}</span>
                </motion.div>
              ))}
            </motion.div>
          </ChartCard>
        </ChartGrid>
      </Section>
    </DemoContainer>
  );
};

export default ChartAnimationsDemo;