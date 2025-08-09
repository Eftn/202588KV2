import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { useLocation, useNavigate } from 'react-router-dom';
import { routeDiagnostics } from '../../utils/routeDiagnostics';
const DiagnosticsPanel = styled.div `
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: #1a1a1a;
  color: #fff;
  padding: 20px;
  border-radius: 8px;
  max-width: 400px;
  max-height: 500px;
  overflow-y: auto;
  z-index: 9999;
  font-family: monospace;
  font-size: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
`;
const DiagnosticsHeader = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #444;
`;
const Title = styled.h3 `
  margin: 0;
  color: #00ff00;
`;
const CloseButton = styled.button `
  background: none;
  border: none;
  color: #ff4444;
  cursor: pointer;
  font-size: 18px;
  padding: 0;
  width: 24px;
  height: 24px;
`;
const Section = styled.div `
  margin-bottom: 15px;
`;
const SectionTitle = styled.h4 `
  color: #00ccff;
  margin: 0 0 8px 0;
`;
const RouteInfo = styled.div `
  background: #2a2a2a;
  padding: 8px;
  border-radius: 4px;
  margin-bottom: 8px;
`;
const Label = styled.span `
  color: #888;
`;
const Value = styled.span `
  color: ${props => props.$error ? '#ff4444' : '#00ff00'};
  margin-left: 8px;
`;
const ErrorMessage = styled.div `
  background: #ff444420;
  border: 1px solid #ff4444;
  padding: 10px;
  border-radius: 4px;
  margin-top: 10px;
`;
const SuccessMessage = styled.div `
  background: #00ff0020;
  border: 1px solid #00ff00;
  padding: 10px;
  border-radius: 4px;
  margin-top: 10px;
`;
const TestButton = styled.button `
  background: #0066cc;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  margin-top: 10px;
  font-size: 12px;
  
  &:hover {
    background: #0088ff;
  }
`;
export const JourneyDiagnostics = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [isVisible, setIsVisible] = useState(true);
    const [journeyTests, setJourneyTests] = useState([
        {
            name: 'Executive Journey',
            expectedRoute: '/dashboard/executive',
            status: 'pending'
        },
        {
            name: 'RCM Analyst Journey',
            expectedRoute: '/dashboard/rcm',
            status: 'pending'
        },
        {
            name: 'Appeals Nurse Journey',
            expectedRoute: '/dashboard/appeals',
            status: 'pending'
        },
        {
            name: 'Compliance Officer Journey',
            expectedRoute: '/dashboard/compliance',
            status: 'pending'
        },
        {
            name: 'Admin Journey',
            expectedRoute: '/dashboard/admin',
            status: 'pending'
        }
    ]);
    useEffect(() => {
        // Log diagnostics on mount
        console.group('🔍 Journey Diagnostics Initialized');
        console.log('Current Path:', location.pathname);
        console.log('Expected Journey Routes:', journeyTests.map(j => j.expectedRoute));
        routeDiagnostics.logRouteMismatches();
        console.groupEnd();
    }, []);
    const testJourney = async (index) => {
        const journey = journeyTests[index];
        // Update status to testing
        setJourneyTests(prev => {
            const updated = [...prev];
            updated[index] = { ...journey, status: 'testing' };
            return updated;
        });
        // Check if route exists
        const routeExists = routeDiagnostics.checkRoute(journey.expectedRoute);
        if (!routeExists) {
            // Try to find the actual route
            let actualRoute = '';
            let error = 'Route not found';
            switch (journey.name) {
                case 'Executive Journey':
                    actualRoute = '/revenue-intelligence';
                    error = `Expected ${journey.expectedRoute}, but actual route is ${actualRoute}`;
                    break;
                case 'RCM Analyst Journey':
                    actualRoute = '/claims-trends';
                    error = `Expected ${journey.expectedRoute}, but actual route is ${actualRoute}`;
                    break;
                case 'Appeals Nurse Journey':
                    actualRoute = '/clinical-appeals';
                    error = `Expected ${journey.expectedRoute}, but actual route is ${actualRoute}`;
                    break;
                case 'Compliance Officer Journey':
                    actualRoute = '/audit-risk';
                    error = `Expected ${journey.expectedRoute}, but actual route is ${actualRoute}`;
                    break;
                case 'Admin Journey':
                    actualRoute = '/admin';
                    error = `Route exists but at ${actualRoute}, not ${journey.expectedRoute}`;
                    break;
            }
            setJourneyTests(prev => {
                const updated = [...prev];
                updated[index] = {
                    ...journey,
                    status: 'failed',
                    actualRoute,
                    error
                };
                return updated;
            });
        }
        else {
            setJourneyTests(prev => {
                const updated = [...prev];
                updated[index] = {
                    ...journey,
                    status: 'success',
                    actualRoute: journey.expectedRoute
                };
                return updated;
            });
        }
    };
    const testAllJourneys = () => {
        journeyTests.forEach((_, index) => {
            setTimeout(() => testJourney(index), index * 500);
        });
    };
    const navigateToActualRoute = (journey) => {
        if (journey.actualRoute && journey.actualRoute !== journey.expectedRoute) {
            console.log(`🚀 Navigating to actual route: ${journey.actualRoute}`);
            navigate(journey.actualRoute);
        }
    };
    if (!isVisible)
        return null;
    return (_jsxs(DiagnosticsPanel, { children: [_jsxs(DiagnosticsHeader, { children: [_jsx(Title, { children: "\uD83D\uDD0D Journey Diagnostics" }), _jsx(CloseButton, { onClick: () => setIsVisible(false), children: "\u00D7" })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Current Location" }), _jsxs(RouteInfo, { children: [_jsx(Label, { children: "Path:" }), _jsx(Value, { children: location.pathname })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Journey Route Tests" }), journeyTests.map((journey, index) => (_jsxs(RouteInfo, { children: [_jsxs("div", { children: [_jsxs(Label, { children: [journey.name, ":"] }), _jsx(Value, { "$error": journey.status === 'failed', children: journey.status === 'testing' ? '⏳ Testing...' :
                                            journey.status === 'success' ? '✅ Pass' :
                                                journey.status === 'failed' ? '❌ Fail' : '⏸️ Pending' })] }), journey.error && (_jsx(ErrorMessage, { children: journey.error })), journey.actualRoute && journey.actualRoute !== journey.expectedRoute && (_jsxs(TestButton, { onClick: () => navigateToActualRoute(journey), children: ["Go to Actual Route (", journey.actualRoute, ")"] }))] }, journey.name)))] }), _jsx(TestButton, { onClick: testAllJourneys, children: "Run All Journey Tests" }), _jsxs(Section, { style: { marginTop: '20px' }, children: [_jsx(SectionTitle, { children: "Route Mapping Issues" }), _jsxs(ErrorMessage, { children: [_jsx("strong", { children: "Critical Issue:" }), " User journeys expect routes like /dashboard/executive, but the app uses branded routes like /revenue-intelligence"] })] })] }));
};
export default JourneyDiagnostics;
