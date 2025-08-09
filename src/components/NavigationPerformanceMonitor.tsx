import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { useNavigationPerformance } from '../hooks/useNavigationPerformance';
import { motion, AnimatePresence } from 'framer-motion';
import NavigationPerformanceTester from './NavigationPerformanceTester';

const MonitorContainer = styled(motion.div)`
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: rgba(0, 0, 0, 0.9);
  color: white;
  padding: 16px;
  border-radius: 8px;
  font-family: 'Courier New', monospace;
  font-size: 12px;
  max-width: 400px;
  z-index: 10000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
`;

const Title = styled.h3`
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #00ff00;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const MetricRow = styled.div<{ $isWarning?: boolean }>`
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
  color: ${props => props.$isWarning ? '#ff6b6b' : '#ffffff'};
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  
  &:last-child {
    border-bottom: none;
  }
`;

const MetricLabel = styled.span`
  opacity: 0.8;
`;

const MetricValue = styled.span`
  font-weight: bold;
`;

const ToggleButton = styled.button`
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: #007bff;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  z-index: 9999;
  font-size: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  
  &:hover {
    background: #0056b3;
  }
`;

const StatusIndicator = styled.span<{ $status: 'good' | 'warning' | 'error' }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
  background: ${props => {
    switch (props.$status) {
      case 'good': return '#00ff00';
      case 'warning': return '#ffaa00';
      case 'error': return '#ff0000';
    }
  }};
`;

const ActionButton = styled.button`
  background: #007bff;
  color: white;
  border: none;
  padding: 4px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 11px;
  margin-top: 8px;
  margin-right: 8px;
  
  &:hover {
    background: #0056b3;
  }
`;

export const NavigationPerformanceMonitor: React.FC = () => {
  const { getReport, logReport, monitor } = useNavigationPerformance();
  const [isVisible, setIsVisible] = useState(false);
  const [report, setReport] = useState(getReport());
  const [lastNavigation, setLastNavigation] = useState<any>(null);
  const [showTester, setShowTester] = useState(false);

  useEffect(() => {
    // Update report when navigation happens
    const unsubscribe = monitor.addListener((metric) => {
      setLastNavigation(metric);
      setReport(getReport());
    });

    // Update report every second
    const interval = setInterval(() => {
      setReport(getReport());
    }, 1000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [getReport, monitor]);

  const getStatus = () => {
    if (report.totalNavigations === 0) return 'good';
    const successRate = (report.sub100msCount / report.totalNavigations) * 100;
    if (successRate >= 90) return 'good';
    if (successRate >= 70) return 'warning';
    return 'error';
  };

  const handleLogReport = () => {
    logReport();
    console.log('[NavigationPerformanceMonitor] Full report logged to console');
  };

  const handleClearMetrics = () => {
    monitor.clearMetrics();
    setReport(getReport());
    setLastNavigation(null);
  };

  const handleRunTests = () => {
    console.log('[NavigationPerformanceMonitor] Opening navigation performance tester...');
    setShowTester(true);
  };

  if (!isVisible) {
    return (
      <ToggleButton onClick={() => setIsVisible(true)}>
        📊 Show Performance Monitor
      </ToggleButton>
    );
  }

  return (
    <>
      <AnimatePresence>
        {isVisible && (
          <MonitorContainer
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
          >
            <Title>
              Navigation Performance Monitor
              <StatusIndicator $status={getStatus()} />
            </Title>

            <MetricRow>
              <MetricLabel>Total Navigations:</MetricLabel>
              <MetricValue>{report.totalNavigations}</MetricValue>
            </MetricRow>

            <MetricRow>
              <MetricLabel>Average Duration:</MetricLabel>
              <MetricValue>{report.averageDuration.toFixed(2)}ms</MetricValue>
            </MetricRow>

            <MetricRow>
              <MetricLabel>Min/Max Duration:</MetricLabel>
              <MetricValue>
                {report.minDuration.toFixed(2)}ms / {report.maxDuration.toFixed(2)}ms
              </MetricValue>
            </MetricRow>

            <MetricRow $isWarning={report.totalNavigations > 0 && (report.sub100msCount / report.totalNavigations) < 0.9}>
              <MetricLabel>Sub-100ms Success:</MetricLabel>
              <MetricValue>
                {report.totalNavigations > 0
                  ? `${((report.sub100msCount / report.totalNavigations) * 100).toFixed(1)}%`
                  : 'N/A'
                } ({report.sub100msCount}/{report.totalNavigations})
              </MetricValue>
            </MetricRow>

            {lastNavigation && (
              <>
                <MetricRow>
                  <MetricLabel>Last Navigation:</MetricLabel>
                  <MetricValue>{lastNavigation.navigationType}</MetricValue>
                </MetricRow>
                <MetricRow $isWarning={lastNavigation.duration >= 100}>
                  <MetricLabel>Last Duration:</MetricLabel>
                  <MetricValue>{lastNavigation.duration.toFixed(2)}ms</MetricValue>
                </MetricRow>
              </>
            )}

            <div style={{ marginTop: '12px' }}>
              <ActionButton onClick={handleLogReport}>Log Full Report</ActionButton>
              <ActionButton onClick={handleClearMetrics}>Clear Metrics</ActionButton>
              <ActionButton onClick={handleRunTests}>Run Tests</ActionButton>
              <ActionButton onClick={() => setIsVisible(false)}>Hide</ActionButton>
            </div>
          </MonitorContainer>
        )}
      </AnimatePresence>
      
      {showTester && (
        <NavigationPerformanceTester onClose={() => setShowTester(false)} />
      )}
    </>
  );
};

export default NavigationPerformanceMonitor;