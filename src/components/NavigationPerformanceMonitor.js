import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { useNavigationPerformance } from '../hooks/useNavigationPerformance';
import { motion, AnimatePresence } from 'framer-motion';
import NavigationPerformanceTester from './NavigationPerformanceTester';
const MonitorContainer = styled(motion.div) `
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
const Title = styled.h3 `
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #00ff00;
  display: flex;
  align-items: center;
  gap: 8px;
`;
const MetricRow = styled.div `
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
  color: ${props => props.$isWarning ? '#ff6b6b' : '#ffffff'};
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  
  &:last-child {
    border-bottom: none;
  }
`;
const MetricLabel = styled.span `
  opacity: 0.8;
`;
const MetricValue = styled.span `
  font-weight: bold;
`;
const ToggleButton = styled.button `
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
const StatusIndicator = styled.span `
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
const ActionButton = styled.button `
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
export const NavigationPerformanceMonitor = () => {
    const { getReport, logReport, monitor } = useNavigationPerformance();
    const [isVisible, setIsVisible] = useState(false);
    const [report, setReport] = useState(getReport());
    const [lastNavigation, setLastNavigation] = useState(null);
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
        if (report.totalNavigations === 0)
            return 'good';
        const successRate = (report.sub100msCount / report.totalNavigations) * 100;
        if (successRate >= 90)
            return 'good';
        if (successRate >= 70)
            return 'warning';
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
        return (_jsx(ToggleButton, { onClick: () => setIsVisible(true), children: "\uD83D\uDCCA Show Performance Monitor" }));
    }
    return (_jsxs(_Fragment, { children: [_jsx(AnimatePresence, { children: isVisible && (_jsxs(MonitorContainer, { initial: { opacity: 0, scale: 0.9 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.9 }, children: [_jsxs(Title, { children: ["Navigation Performance Monitor", _jsx(StatusIndicator, { "$status": getStatus() })] }), _jsxs(MetricRow, { children: [_jsx(MetricLabel, { children: "Total Navigations:" }), _jsx(MetricValue, { children: report.totalNavigations })] }), _jsxs(MetricRow, { children: [_jsx(MetricLabel, { children: "Average Duration:" }), _jsxs(MetricValue, { children: [report.averageDuration.toFixed(2), "ms"] })] }), _jsxs(MetricRow, { children: [_jsx(MetricLabel, { children: "Min/Max Duration:" }), _jsxs(MetricValue, { children: [report.minDuration.toFixed(2), "ms / ", report.maxDuration.toFixed(2), "ms"] })] }), _jsxs(MetricRow, { "$isWarning": report.totalNavigations > 0 && (report.sub100msCount / report.totalNavigations) < 0.9, children: [_jsx(MetricLabel, { children: "Sub-100ms Success:" }), _jsxs(MetricValue, { children: [report.totalNavigations > 0
                                            ? `${((report.sub100msCount / report.totalNavigations) * 100).toFixed(1)}%`
                                            : 'N/A', " (", report.sub100msCount, "/", report.totalNavigations, ")"] })] }), lastNavigation && (_jsxs(_Fragment, { children: [_jsxs(MetricRow, { children: [_jsx(MetricLabel, { children: "Last Navigation:" }), _jsx(MetricValue, { children: lastNavigation.navigationType })] }), _jsxs(MetricRow, { "$isWarning": lastNavigation.duration >= 100, children: [_jsx(MetricLabel, { children: "Last Duration:" }), _jsxs(MetricValue, { children: [lastNavigation.duration.toFixed(2), "ms"] })] })] })), _jsxs("div", { style: { marginTop: '12px' }, children: [_jsx(ActionButton, { onClick: handleLogReport, children: "Log Full Report" }), _jsx(ActionButton, { onClick: handleClearMetrics, children: "Clear Metrics" }), _jsx(ActionButton, { onClick: handleRunTests, children: "Run Tests" }), _jsx(ActionButton, { onClick: () => setIsVisible(false), children: "Hide" })] })] })) }), showTester && (_jsx(NavigationPerformanceTester, { onClose: () => setShowTester(false) }))] }));
};
export default NavigationPerformanceMonitor;
