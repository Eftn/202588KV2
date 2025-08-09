import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { useLocation, useNavigate } from 'react-router-dom';
import { routeDiagnostics } from '../../utils/routeDiagnostics';

const DiagnosticsPanel = styled.div`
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

const DiagnosticsHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #444;
`;

const Title = styled.h3`
  margin: 0;
  color: #00ff00;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: #ff4444;
  cursor: pointer;
  font-size: 18px;
  padding: 0;
  width: 24px;
  height: 24px;
`;

const Section = styled.div`
  margin-bottom: 15px;
`;

const SectionTitle = styled.h4`
  color: #00ccff;
  margin: 0 0 8px 0;
`;

const RouteInfo = styled.div`
  background: #2a2a2a;
  padding: 8px;
  border-radius: 4px;
  margin-bottom: 8px;
`;

const Label = styled.span`
  color: #888;
`;

const Value = styled.span<{ $error?: boolean }>`
  color: ${props => props.$error ? '#ff4444' : '#00ff00'};
  margin-left: 8px;
`;

const ErrorMessage = styled.div`
  background: #ff444420;
  border: 1px solid #ff4444;
  padding: 10px;
  border-radius: 4px;
  margin-top: 10px;
`;

const SuccessMessage = styled.div`
  background: #00ff0020;
  border: 1px solid #00ff00;
  padding: 10px;
  border-radius: 4px;
  margin-top: 10px;
`;

const TestButton = styled.button`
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

interface JourneyTest {
    name: string;
    expectedRoute: string;
    actualRoute?: string;
    status: 'pending' | 'testing' | 'success' | 'failed';
    error?: string;
}

export const JourneyDiagnostics: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [isVisible, setIsVisible] = useState(true);
    const [journeyTests, setJourneyTests] = useState<JourneyTest[]>([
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

    const testJourney = async (index: number) => {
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
        } else {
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

    const navigateToActualRoute = (journey: JourneyTest) => {
        if (journey.actualRoute && journey.actualRoute !== journey.expectedRoute) {
            console.log(`🚀 Navigating to actual route: ${journey.actualRoute}`);
            navigate(journey.actualRoute);
        }
    };

    if (!isVisible) return null;

    return (
        <DiagnosticsPanel>
            <DiagnosticsHeader>
                <Title>🔍 Journey Diagnostics</Title>
                <CloseButton onClick={() => setIsVisible(false)}>×</CloseButton>
            </DiagnosticsHeader>

            <Section>
                <SectionTitle>Current Location</SectionTitle>
                <RouteInfo>
                    <Label>Path:</Label>
                    <Value>{location.pathname}</Value>
                </RouteInfo>
            </Section>

            <Section>
                <SectionTitle>Journey Route Tests</SectionTitle>
                {journeyTests.map((journey, index) => (
                    <RouteInfo key={journey.name}>
                        <div>
                            <Label>{journey.name}:</Label>
                            <Value $error={journey.status === 'failed'}>
                                {journey.status === 'testing' ? '⏳ Testing...' :
                                    journey.status === 'success' ? '✅ Pass' :
                                        journey.status === 'failed' ? '❌ Fail' : '⏸️ Pending'}
                            </Value>
                        </div>
                        {journey.error && (
                            <ErrorMessage>{journey.error}</ErrorMessage>
                        )}
                        {journey.actualRoute && journey.actualRoute !== journey.expectedRoute && (
                            <TestButton onClick={() => navigateToActualRoute(journey)}>
                                Go to Actual Route ({journey.actualRoute})
                            </TestButton>
                        )}
                    </RouteInfo>
                ))}
            </Section>

            <TestButton onClick={testAllJourneys}>
                Run All Journey Tests
            </TestButton>

            <Section style={{ marginTop: '20px' }}>
                <SectionTitle>Route Mapping Issues</SectionTitle>
                <ErrorMessage>
                    <strong>Critical Issue:</strong> User journeys expect routes like /dashboard/executive,
                    but the app uses branded routes like /revenue-intelligence
                </ErrorMessage>
            </Section>
        </DiagnosticsPanel>
    );
};

export default JourneyDiagnostics;