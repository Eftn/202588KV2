import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { navigationPerformanceMonitor } from '../hooks/useNavigationPerformance';
const TesterContainer = styled.div `
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  z-index: 10001;
  max-width: 600px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
`;
const Title = styled.h2 `
  margin: 0 0 20px 0;
  color: #333;
`;
const TestSection = styled.div `
  margin-bottom: 20px;
  padding: 16px;
  background: #f5f5f5;
  border-radius: 4px;
`;
const TestTitle = styled.h3 `
  margin: 0 0 12px 0;
  font-size: 16px;
  color: #555;
`;
const TestButton = styled.button `
  background: #007bff;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  margin-right: 8px;
  margin-bottom: 8px;
  font-size: 14px;
  
  &:hover {
    background: #0056b3;
  }
  
  &:disabled {
    background: #ccc;
    cursor: not-allowed;
  }
`;
const ResultsContainer = styled.div `
  margin-top: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 4px;
  font-family: monospace;
  font-size: 12px;
  white-space: pre-wrap;
`;
const CloseButton = styled.button `
  position: absolute;
  top: 16px;
  right: 16px;
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
  
  &:hover {
    color: #333;
  }
`;
export const NavigationPerformanceTester = ({ onClose }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [isRunning, setIsRunning] = useState(false);
    const [currentTest, setCurrentTest] = useState('');
    const [results, setResults] = useState('');
    const navigationTests = [
        // Role Card Tests
        {
            name: 'Landing → Executive Dashboard',
            type: 'role-card',
            from: '/',
            to: '/dashboard/executive',
            action: () => navigate('/dashboard/executive')
        },
        {
            name: 'Landing → RCM Analyst',
            type: 'role-card',
            from: '/',
            to: '/dashboard/rcm',
            action: () => navigate('/dashboard/rcm')
        },
        {
            name: 'Landing → Appeals Nurse',
            type: 'role-card',
            from: '/',
            to: '/dashboard/appeals',
            action: () => navigate('/dashboard/appeals')
        },
        // Sidebar Tests
        {
            name: 'Sidebar: Revenue Intelligence',
            type: 'sidebar',
            from: location.pathname,
            to: '/revenue-intelligence-hub',
            action: () => navigate('/revenue-intelligence-hub')
        },
        {
            name: 'Sidebar: Claims Trend Engine',
            type: 'sidebar',
            from: location.pathname,
            to: '/claims-trend-engine',
            action: () => navigate('/claims-trend-engine')
        },
        {
            name: 'Sidebar: AI Control Center',
            type: 'sidebar',
            from: location.pathname,
            to: '/ai-control-center',
            action: () => navigate('/ai-control-center')
        },
        // Tab Tests
        {
            name: 'Tab: Executive → RCM Analyst',
            type: 'tab',
            from: '/revenue-intelligence-hub',
            to: '/claims-trend-engine',
            action: () => navigate('/claims-trend-engine')
        },
        {
            name: 'Tab: RCM → Appeals',
            type: 'tab',
            from: '/claims-trend-engine',
            to: '/clinical-appeals-studio',
            action: () => navigate('/clinical-appeals-studio')
        },
        // Breadcrumb Tests
        {
            name: 'Breadcrumb: Back Navigation',
            type: 'breadcrumb',
            from: location.pathname,
            to: '/',
            action: () => navigate('/')
        }
    ];
    const runTest = useCallback(async (test) => {
        setCurrentTest(test.name);
        // Navigate to starting position if needed
        if (location.pathname !== test.from) {
            navigate(test.from);
            await new Promise(resolve => setTimeout(resolve, 500)); // Wait for navigation
        }
        // Start performance monitoring
        navigationPerformanceMonitor.startNavigation(test.type);
        // Execute navigation
        test.action();
        // Wait for navigation to complete
        await new Promise(resolve => setTimeout(resolve, 1000));
        // Get the latest metric
        const metrics = navigationPerformanceMonitor.getMetrics();
        const latestMetric = metrics[metrics.length - 1];
        if (latestMetric) {
            const result = `${test.name}: ${latestMetric.duration.toFixed(2)}ms ${latestMetric.duration < 100 ? '✅' : '❌'}\n`;
            setResults(prev => prev + result);
        }
    }, [navigate, location.pathname]);
    const runAllTests = async () => {
        setIsRunning(true);
        setResults('');
        // Clear previous metrics
        navigationPerformanceMonitor.clearMetrics();
        for (const test of navigationTests) {
            await runTest(test);
            await new Promise(resolve => setTimeout(resolve, 500)); // Delay between tests
        }
        // Generate final report
        const report = navigationPerformanceMonitor.logReport();
        setResults(prev => prev + '\n' + '='.repeat(50) + '\nFINAL REPORT:\n' + JSON.stringify(report, null, 2));
        setIsRunning(false);
        setCurrentTest('');
    };
    const runTestsByType = async (type) => {
        setIsRunning(true);
        setResults('');
        const testsOfType = navigationTests.filter(test => test.type === type);
        for (const test of testsOfType) {
            await runTest(test);
            await new Promise(resolve => setTimeout(resolve, 500));
        }
        setIsRunning(false);
        setCurrentTest('');
    };
    return (_jsxs(TesterContainer, { children: [_jsx(CloseButton, { onClick: onClose, children: "\u00D7" }), _jsx(Title, { children: "Navigation Performance Tester" }), _jsxs(TestSection, { children: [_jsx(TestTitle, { children: "Run All Tests" }), _jsx(TestButton, { onClick: runAllTests, disabled: isRunning, children: isRunning ? `Running: ${currentTest}` : 'Run All Navigation Tests' })] }), _jsxs(TestSection, { children: [_jsx(TestTitle, { children: "Test by Navigation Type" }), _jsx(TestButton, { onClick: () => runTestsByType('role-card'), disabled: isRunning, children: "Test Role Cards" }), _jsx(TestButton, { onClick: () => runTestsByType('sidebar'), disabled: isRunning, children: "Test Sidebar" }), _jsx(TestButton, { onClick: () => runTestsByType('breadcrumb'), disabled: isRunning, children: "Test Breadcrumbs" }), _jsx(TestButton, { onClick: () => runTestsByType('tab'), disabled: isRunning, children: "Test Tabs" })] }), _jsxs(TestSection, { children: [_jsx(TestTitle, { children: "Manual Tests" }), navigationTests.map((test, index) => (_jsx(TestButton, { onClick: () => runTest(test), disabled: isRunning, children: test.name }, index)))] }), results && (_jsxs(ResultsContainer, { children: [_jsx("strong", { children: "Test Results:" }), _jsx("br", {}), results] }))] }));
};
export default NavigationPerformanceTester;
