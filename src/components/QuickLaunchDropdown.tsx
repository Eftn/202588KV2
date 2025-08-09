import React, { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Command, 
  Search,
  FileText,
  BarChart3,
  Brain,
  Shield,
  Upload,
  Download,
  Users,
  Settings,
  Clock,
  Zap,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DASHBOARD_ROUTES } from '../constants/dashboardConfig';
import { useRole } from './RoleBasedUIFilter';

// Styled components
const LaunchContainer = styled.div`
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
`;

const LaunchButton = styled(motion.button)`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 10px 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundLight};
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
`;

const Shortcut = styled.span`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
  background: ${({ theme }) => theme.colors.backgroundLight};
  padding: 2px 6px;
  border-radius: 4px;
  margin-left: 4px;
`;

const DropdownContainer = styled(motion.div)`
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  margin-top: 8px;
  width: 600px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  overflow: hidden;
`;

const SearchContainer = styled.div`
  padding: 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 12px 16px 12px 44px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  font-size: 16px;
  color: ${({ theme }) => theme.colors.text};
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
    background: ${({ theme }) => theme.colors.surface};
  }
  
  &::placeholder {
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const SearchIcon = styled(Search)`
  position: absolute;
  left: 28px;
  top: 50%;
  transform: translateY(-50%);
  color: ${({ theme }) => theme.colors.textSecondary};
  pointer-events: none;
`;

const QuickActions = styled.div`
  padding: 8px;
  max-height: 400px;
  overflow-y: auto;
`;

const ActionGroup = styled.div`
  margin-bottom: 16px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const GroupTitle = styled.div`
  font-size: 12px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 8px 12px;
`;

const ActionItem = styled(motion.button)<{ $disabled?: boolean }>`
  width: 100%;
  padding: 12px 16px;
  background: transparent;
  border: none;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: ${({ $disabled }) => $disabled ? 'not-allowed' : 'pointer'};
  opacity: ${({ $disabled }) => $disabled ? 0.5 : 1};
  transition: all 0.2s ease;
  text-align: left;
  
  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.backgroundLight};
  }
  
  &:focus {
    outline: none;
    background: ${({ theme }) => theme.colors.primary}10;
  }
`;

const ActionIcon = styled.div<{ $color?: string }>`
  width: 36px;
  height: 36px;
  background: ${({ $color }) => $color ? `${$color}20` : '#e5e7eb'};
  color: ${({ $color }) => $color || '#6b7280'};
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const ActionContent = styled.div`
  flex: 1;
`;

const ActionTitle = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 2px;
`;

const ActionDescription = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const ActionShortcut = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
  background: ${({ theme }) => theme.colors.backgroundLight};
  padding: 4px 8px;
  border-radius: 4px;
  font-family: monospace;
`;

const AIBadge = styled.div`
  position: absolute;
  top: -4px;
  right: -4px;
  background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%);
  color: white;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 2px;
`;

const Footer = styled.div`
  padding: 12px 16px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const FooterHint = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const HintItem = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

// Quick action data
interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  route?: string;
  action?: () => void;
  shortcut?: string;
  group: 'navigation' | 'actions' | 'ai' | 'settings';
  permission?: string;
  aiPowered?: boolean;
}

const quickActions: QuickAction[] = [
  // Navigation
  {
    id: 'claims',
    title: 'Claims Processing',
    description: 'Process and manage claims',
    icon: <FileText size={18} />,
    color: '#3b82f6',
    route: DASHBOARD_ROUTES.claims,
    shortcut: 'Alt+C',
    group: 'navigation',
    permission: 'viewClaims'
  },
  {
    id: 'analytics',
    title: 'Analytics Dashboard',
    description: 'View trends and insights',
    icon: <BarChart3 size={18} />,
    color: '#10b981',
    route: DASHBOARD_ROUTES.analytics,
    shortcut: 'Alt+A',
    group: 'navigation',
    permission: 'viewAnalytics'
  },
  {
    id: 'ai-agents',
    title: 'AI Control Center',
    description: 'Manage AI agents and models',
    icon: <Brain size={18} />,
    color: '#8b5cf6',
    route: DASHBOARD_ROUTES.aiAgents,
    shortcut: 'Alt+I',
    group: 'navigation',
    permission: 'viewAIAgents',
    aiPowered: true
  },
  {
    id: 'compliance',
    title: 'Compliance Monitor',
    description: 'Track compliance and audits',
    icon: <Shield size={18} />,
    color: '#ef4444',
    route: DASHBOARD_ROUTES.compliance,
    shortcut: 'Alt+M',
    group: 'navigation',
    permission: 'viewCompliance'
  },
  
  // Actions
  {
    id: 'new-claim',
    title: 'New Claim',
    description: 'Create a new claim entry',
    icon: <FileText size={18} />,
    color: '#3b82f6',
    action: () => console.log('New claim'),
    shortcut: 'Ctrl+N',
    group: 'actions',
    permission: 'editClaims'
  },
  {
    id: 'generate-appeal',
    title: 'Generate Appeal',
    description: 'AI-powered appeal letter',
    icon: <Sparkles size={18} />,
    color: '#8b5cf6',
    action: () => console.log('Generate appeal'),
    shortcut: 'Ctrl+G',
    group: 'actions',
    permission: 'editAppeals',
    aiPowered: true
  },
  {
    id: 'export-data',
    title: 'Export Data',
    description: 'Export reports and analytics',
    icon: <Download size={18} />,
    color: '#06b6d4',
    action: () => console.log('Export data'),
    shortcut: 'Ctrl+E',
    group: 'actions',
    permission: 'exportData'
  },
  {
    id: 'upload-files',
    title: 'Upload Files',
    description: 'Bulk upload claims data',
    icon: <Upload size={18} />,
    color: '#f59e0b',
    route: DASHBOARD_ROUTES.upload,
    shortcut: 'Ctrl+U',
    group: 'actions',
    permission: 'viewUpload'
  },
  
  // AI Features
  {
    id: 'ai-insights',
    title: 'AI Insights',
    description: 'Get instant AI recommendations',
    icon: <Brain size={18} />,
    color: '#8b5cf6',
    action: () => console.log('AI insights'),
    group: 'ai',
    aiPowered: true
  },
  {
    id: 'predict-denials',
    title: 'Predict Denials',
    description: 'AI denial risk analysis',
    icon: <Zap size={18} />,
    color: '#f59e0b',
    action: () => console.log('Predict denials'),
    group: 'ai',
    aiPowered: true
  },
  
  // Settings
  {
    id: 'user-management',
    title: 'User Management',
    description: 'Manage users and roles',
    icon: <Users size={18} />,
    color: '#6b7280',
    action: () => console.log('User management'),
    group: 'settings',
    permission: 'manageUsers'
  },
  {
    id: 'system-settings',
    title: 'System Settings',
    description: 'Configure system preferences',
    icon: <Settings size={18} />,
    color: '#6b7280',
    action: () => console.log('System settings'),
    group: 'settings',
    permission: 'accessAdminPanel'
  }
];

export const QuickLaunchDropdown: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();
  const { hasPermission } = useRole();
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Filter actions based on search and permissions
  const filteredActions = quickActions.filter(action => {
    const matchesSearch = 
      action.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      action.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const hasRequiredPermission = 
      !action.permission || hasPermission(action.permission as any);
    
    return matchesSearch && hasRequiredPermission;
  });

  // Group filtered actions
  const groupedActions = filteredActions.reduce((acc, action) => {
    if (!acc[action.group]) {
      acc[action.group] = [];
    }
    acc[action.group].push(action);
    return acc;
  }, {} as Record<string, QuickAction[]>);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle dropdown with Cmd/Ctrl + K
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(!isOpen);
      }

      // Navigate with arrow keys when open
      if (isOpen) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedIndex(prev => 
            prev < filteredActions.length - 1 ? prev + 1 : 0
          );
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedIndex(prev => 
            prev > 0 ? prev - 1 : filteredActions.length - 1
          );
        } else if (e.key === 'Enter') {
          e.preventDefault();
          const selectedAction = filteredActions[selectedIndex];
          if (selectedAction) {
            handleAction(selectedAction);
          }
        } else if (e.key === 'Escape') {
          setIsOpen(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredActions, selectedIndex]);

  // Focus search input when opened
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleAction = (action: QuickAction) => {
    if (action.route) {
      navigate(action.route);
    } else if (action.action) {
      action.action();
    }
    setIsOpen(false);
    setSearchTerm('');
    setSelectedIndex(0);
  };

  const groupTitles = {
    navigation: 'Navigation',
    actions: 'Quick Actions',
    ai: 'AI Features',
    settings: 'Settings'
  };

  return (
    <LaunchContainer ref={containerRef}>
      <LaunchButton
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <Command size={18} />
        Quick Launch
        <Shortcut>⌘K</Shortcut>
      </LaunchButton>

      <AnimatePresence>
        {isOpen && (
          <DropdownContainer
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            <SearchContainer>
              <div style={{ position: 'relative' }}>
                <SearchIcon size={20} />
                <SearchInput
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search actions, dashboards, or type a command..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setSelectedIndex(0);
                  }}
                />
              </div>
            </SearchContainer>

            <QuickActions>
              {Object.entries(groupedActions).map(([group, actions]) => (
                <ActionGroup key={group}>
                  <GroupTitle>{groupTitles[group as keyof typeof groupTitles]}</GroupTitle>
                  {actions.map((action, index) => {
                    const globalIndex = filteredActions.indexOf(action);
                    return (
                      <ActionItem
                        key={action.id}
                        onClick={() => handleAction(action)}
                        onMouseEnter={() => setSelectedIndex(globalIndex)}
                        style={{
                          background: globalIndex === selectedIndex ? 
                            'rgba(0, 102, 204, 0.1)' : 'transparent'
                        }}
                        whileHover={{ x: 4 }}
                      >
                        <ActionIcon $color={action.color} style={{ position: 'relative' }}>
                          {action.icon}
                          {action.aiPowered && (
                            <AIBadge>
                              <Sparkles size={8} />
                              AI
                            </AIBadge>
                          )}
                        </ActionIcon>
                        <ActionContent>
                          <ActionTitle>{action.title}</ActionTitle>
                          <ActionDescription>{action.description}</ActionDescription>
                        </ActionContent>
                        {action.shortcut && (
                          <ActionShortcut>{action.shortcut}</ActionShortcut>
                        )}
                        <ChevronRight size={16} color="#9ca3af" />
                      </ActionItem>
                    );
                  })}
                </ActionGroup>
              ))}
            </QuickActions>

            <Footer>
              <FooterHint>
                <HintItem>
                  <kbd>↑↓</kbd> Navigate
                </HintItem>
                <HintItem>
                  <kbd>Enter</kbd> Select
                </HintItem>
                <HintItem>
                  <kbd>Esc</kbd> Close
                </HintItem>
              </FooterHint>
              <div>
                {filteredActions.length} results
              </div>
            </Footer>
          </DropdownContainer>
        )}
      </AnimatePresence>
    </LaunchContainer>
  );
};