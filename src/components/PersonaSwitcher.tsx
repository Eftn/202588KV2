import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUser, FiChevronDown, FiCheck, FiActivity, FiClock, FiTrendingUp } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { PERSONAS, DASHBOARD_ROUTES } from '../constants/dashboardConfig';
import { useDemoStore } from '../state/demoStore';
import { useToastContext } from '../contexts/ToastContext';
import personaDataService from '../services/personaDataService';

const SwitcherContainer = styled.div`
  position: relative;
  margin: 1rem 0;
  padding: 0 1rem;
`;

const CurrentPersona = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  background: ${props => props.theme.colors.primary}20;
  border: 1px solid ${props => props.theme.colors.primary}40;
  border-radius: 8px;
  color: ${props => props.theme.colors.text};
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: ${props => props.theme.colors.primary}30;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const PersonaInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const PersonaIcon = styled.span`
  font-size: 1.5rem;
`;

const PersonaDetails = styled.div`
  text-align: left;
`;

const PersonaTitle = styled.div`
  font-weight: 600;
  font-size: 0.875rem;
`;

const PersonaRole = styled.div`
  font-size: 0.75rem;
  color: ${props => props.theme.colors.textSecondary};
`;

const ChevronIcon = styled(motion.div)`
  display: flex;
  align-items: center;
  color: ${props => props.theme.colors.textSecondary};
`;

const DropdownMenu = styled(motion.div)`
  position: absolute;
  top: calc(100% + 0.5rem);
  left: 1rem;
  right: 1rem;
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  z-index: 100;
  max-height: 500px;
  overflow-y: auto;
`;

const PersonaOption = styled.button<{ $isActive: boolean }>`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  background: ${props => props.$isActive ? props.theme.colors.primary + '10' : 'transparent'};
  border: none;
  color: ${props => props.theme.colors.text};
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: ${props => props.theme.colors.background};
  }
  
  &:not(:last-child) {
    border-bottom: 1px solid ${props => props.theme.colors.border};
  }
`;

const OptionContent = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  text-align: left;
`;

const OptionIcon = styled.span`
  font-size: 1.25rem;
  margin-top: 0.125rem;
`;

const OptionDetails = styled.div`
  flex: 1;
`;

const OptionTitle = styled.div`
  font-weight: 600;
  font-size: 0.875rem;
  margin-bottom: 0.25rem;
`;

const OptionDescription = styled.div`
  font-size: 0.75rem;
  color: ${props => props.theme.colors.textSecondary};
  line-height: 1.4;
`;

const CheckIcon = styled(FiCheck)`
  color: ${props => props.theme.colors.primary};
`;

const DemoModeToggle = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  background: ${props => props.theme.colors.background};
  border-top: 1px solid ${props => props.theme.colors.border};
`;

const DemoModeLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: ${props => props.theme.colors.text};
  cursor: pointer;
`;

const DemoModeSwitch = styled.input`
  width: 40px;
  height: 20px;
  appearance: none;
  background: ${props => props.theme.colors.border};
  border-radius: 10px;
  position: relative;
  cursor: pointer;
  transition: all 0.3s;
  
  &:checked {
    background: ${props => props.theme.colors.primary};
  }
  
  &::after {
    content: '';
    position: absolute;
    top: 2px;
    left: 2px;
    width: 16px;
    height: 16px;
    background: white;
    border-radius: 50%;
    transition: all 0.3s;
  }
  
  &:checked::after {
    left: 22px;
  }
`;

const PersonaContext = styled.div`
  padding: 1rem;
  background: ${props => props.theme.colors.background};
  border-bottom: 1px solid ${props => props.theme.colors.border};
`;

const ContextTitle = styled.h4`
  font-size: 0.875rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0 0 0.75rem 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ContextStats = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
`;

const StatCard = styled.div`
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 6px;
  padding: 0.75rem;
`;

const StatLabel = styled.div`
  font-size: 0.75rem;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 0.25rem;
`;

const StatValue = styled.div`
  font-size: 1rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;

const RecentActivity = styled.div`
  margin-top: 1rem;
`;

const ActivityList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const ActivityItem = styled.li`
  font-size: 0.75rem;
  color: ${props => props.theme.colors.textSecondary};
  padding: 0.5rem 0;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  &:last-child {
    border-bottom: none;
  }
`;

const ActivityIcon = styled.span`
  color: ${props => props.theme.colors.primary};
`;

const PersonaCapabilities = styled.div`
  padding: 1rem;
  background: ${props => props.theme.colors.surface};
  border-bottom: 1px solid ${props => props.theme.colors.border};
`;

const CapabilityTag = styled.span`
  display: inline-block;
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
  background: ${props => props.theme.colors.primary}15;
  color: ${props => props.theme.colors.primary};
  border-radius: 4px;
  margin: 0.25rem;
`;

// Define persona context data
const personaContextData = {
  executive: {
    stats: {
      'Active Claims': '1,247',
      'Approval Rate': '87%',
      'Revenue Impact': '+$2.3M',
      'Efficiency': '+15%'
    },
    recentActivity: [
      'Reviewed Q4 performance metrics',
      'Approved new AI automation strategy',
      'Analyzed denial patterns report'
    ],
    capabilities: [
      'Strategic Overview',
      'Performance Analytics',
      'Revenue Optimization',
      'Team Management'
    ]
  },
  manager: {
    stats: {
      'Team Size': '24',
      'Daily Claims': '156',
      'SLA Compliance': '94%',
      'Backlog': '48'
    },
    recentActivity: [
      'Assigned high-priority claims',
      'Reviewed team performance',
      'Updated workflow processes'
    ],
    capabilities: [
      'Team Coordination',
      'Workflow Management',
      'Performance Tracking',
      'Resource Allocation'
    ]
  },
  analyst: {
    stats: {
      'Reports Created': '12',
      'Data Points': '50K+',
      'Insights Found': '28',
      'Accuracy': '99.2%'
    },
    recentActivity: [
      'Generated denial trends report',
      'Analyzed payer behavior',
      'Created predictive model'
    ],
    capabilities: [
      'Data Analysis',
      'Report Generation',
      'Pattern Recognition',
      'Predictive Modeling'
    ]
  },
  operator: {
    stats: {
      'Claims Today': '42',
      'Avg Time': '3.2m',
      'Accuracy': '98%',
      'Queue': '15'
    },
    recentActivity: [
      'Processed 42 claims',
      'Resolved 3 complex cases',
      'Updated claim documentation'
    ],
    capabilities: [
      'Claim Processing',
      'Documentation',
      'Issue Resolution',
      'System Navigation'
    ]
  }
};

export const PersonaSwitcher: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { currentPersona, setPersona, isActive, startDemo, endDemo, recordAction } = useDemoStore();
  const toast = useToastContext();
  const navigate = useNavigate();
  const [sessionTime, setSessionTime] = useState('0m');

  // Track session time and initialize persona data
  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 60000);
      setSessionTime(`${elapsed}m`);
    }, 60000);

    // Initialize persona data service with current persona
    personaDataService.setPersona(currentPersona);

    // Check for cached persona data
    const cachedData = localStorage.getItem(`persona-data-${currentPersona}`);
    if (cachedData) {
      try {
        const { timestamp, data } = JSON.parse(cachedData);
        const cacheAge = Date.now() - new Date(timestamp).getTime();

        // Use cache if less than 1 hour old
        if (cacheAge < 3600000) {
          console.log('Using cached persona data');
        } else {
          // Refresh cache in background
          personaDataService.preloadPersonaData().then(newData => {
            localStorage.setItem(`persona-data-${currentPersona}`, JSON.stringify({
              timestamp: new Date().toISOString(),
              data: newData
            }));
          });
        }
      } catch (e) {
        console.error('Failed to parse cached persona data');
      }
    } else {
      // Load initial data for current persona
      personaDataService.preloadPersonaData().then(data => {
        localStorage.setItem(`persona-data-${currentPersona}`, JSON.stringify({
          timestamp: new Date().toISOString(),
          data
        }));
      });
    }

    return () => clearInterval(interval);
  }, [currentPersona]);

  const handlePersonaSelect = async (personaId: string) => {
    const persona = PERSONAS.find(p => p.id === personaId);
    if (persona) {
      // Set the persona in the store
      setPersona(personaId as any);
      recordAction('persona_switch', 'PersonaSwitcher', { from: currentPersona, to: personaId });

      // Update persona data service
      personaDataService.setPersona(personaId as any);

      // Show loading toast
      toast.info('Loading persona data...', 'Preparing your personalized experience');

      try {
        // Preload persona-specific data
        const personaData = await personaDataService.preloadPersonaData();

        // Store preloaded data in localStorage for quick access
        localStorage.setItem(`persona-data-${personaId}`, JSON.stringify({
          timestamp: new Date().toISOString(),
          data: personaData
        }));

        // Navigate to the first dashboard of the persona using React Router
        const firstDashboard = persona.primaryDashboards[0];
        const dashboardRoute = DASHBOARD_ROUTES[firstDashboard as keyof typeof DASHBOARD_ROUTES];
        
        if (dashboardRoute) {
          navigate(dashboardRoute);
          toast.success(
            `Switched to ${persona.title}`,
            `Your personalized data and preferences have been loaded`
          );
        } else {
          console.error('No route found for dashboard:', firstDashboard);
          toast.error('Navigation Error', 'Could not navigate to the dashboard');
        }
      } catch (error) {
        toast.error(
          'Failed to load persona data',
          'Switching to persona with default settings'
        );

        // Still navigate even if data loading fails
        const firstDashboard = persona.primaryDashboards[0];
        const dashboardRoute = DASHBOARD_ROUTES[firstDashboard as keyof typeof DASHBOARD_ROUTES];
        
        if (dashboardRoute) {
          navigate(dashboardRoute);
        }
      }
    }
    setIsOpen(false);
  };

  const handleDemoToggle = () => {
    if (isActive) {
      endDemo();
    } else {
      // Start demo with a scenario (using the persona id as scenario for now)
      startDemo(currentPersona);
    }
  };

  const activePersona = PERSONAS.find(p => p.id === currentPersona) || PERSONAS[0];
  const contextData = personaContextData[currentPersona] || personaContextData.executive;

  return (
    <SwitcherContainer>
      <CurrentPersona onClick={() => setIsOpen(!isOpen)}>
        <PersonaInfo>
          <PersonaIcon>{activePersona.icon}</PersonaIcon>
          <PersonaDetails>
            <PersonaTitle>{activePersona.title}</PersonaTitle>
            <PersonaRole>Active Persona</PersonaRole>
          </PersonaDetails>
        </PersonaInfo>
        <ChevronIcon
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <FiChevronDown />
        </ChevronIcon>
      </CurrentPersona>

      <AnimatePresence>
        {isOpen && (
          <DropdownMenu
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {/* Current Persona Context */}
            <PersonaContext>
              <ContextTitle>
                <FiActivity size={16} />
                Current Context
              </ContextTitle>

              <ContextStats>
                {Object.entries(contextData.stats).map(([label, value]) => (
                  <StatCard key={label}>
                    <StatLabel>{label}</StatLabel>
                    <StatValue>{value}</StatValue>
                  </StatCard>
                ))}
              </ContextStats>

              <RecentActivity>
                <ContextTitle>
                  <FiClock size={16} />
                  Recent Activity
                </ContextTitle>
                <ActivityList>
                  {contextData.recentActivity.map((activity, index) => (
                    <ActivityItem key={index}>
                      <ActivityIcon>
                        <FiTrendingUp size={12} />
                      </ActivityIcon>
                      {activity}
                    </ActivityItem>
                  ))}
                </ActivityList>
              </RecentActivity>
            </PersonaContext>

            {/* Persona Capabilities */}
            <PersonaCapabilities>
              <ContextTitle>Capabilities</ContextTitle>
              <div>
                {contextData.capabilities.map((capability, index) => (
                  <CapabilityTag key={index}>{capability}</CapabilityTag>
                ))}
              </div>
            </PersonaCapabilities>

            {/* Persona Options */}
            {PERSONAS.map(persona => (
              <PersonaOption
                key={persona.id}
                $isActive={activePersona.id === persona.id}
                onClick={() => handlePersonaSelect(persona.id)}
              >
                <OptionContent>
                  <OptionIcon>{persona.icon}</OptionIcon>
                  <OptionDetails>
                    <OptionTitle>{persona.title}</OptionTitle>
                    <OptionDescription>{persona.description}</OptionDescription>
                  </OptionDetails>
                </OptionContent>
                {activePersona.id === persona.id && <CheckIcon size={16} />}
              </PersonaOption>
            ))}

            <DemoModeToggle>
              <DemoModeLabel>
                Demo Mode
                <DemoModeSwitch
                  type="checkbox"
                  checked={isActive}
                  onChange={handleDemoToggle}
                />
              </DemoModeLabel>
            </DemoModeToggle>
          </DropdownMenu>
        )}
      </AnimatePresence>
    </SwitcherContainer>
  );
};

export default PersonaSwitcher;