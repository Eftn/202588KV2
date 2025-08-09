import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiRefreshCw,
    FiAlertTriangle,
    FiCheck,
    FiDatabase,
    FiUser,
    FiActivity,
    FiFileText,
    FiSettings,
    FiLoader
} from 'react-icons/fi';
import { useToastContext } from '../contexts/ToastContext';
import useDemoStore from '../state/demoStore';
import useUseCaseStore from '../state/useCaseStore';
import { kokaviyahsGuardDataService } from '../services/KokaviyahsGuardDataService';

interface ResetOption {
    id: string;
    label: string;
    description: string;
    icon: React.ReactNode;
    dangerous?: boolean;
    requiresConfirmation?: boolean;
    estimatedTime?: string;
}

// Dynamic reset options that can be configured
const getResetOptions = (): ResetOption[] => {
    // In a real app, this would come from an API or configuration service
    // For now, we'll use static configuration with dynamic enhancements
    
    return [
        {
            id: 'session',
            label: 'Reset Session',
            description: 'Clear current session data and start fresh',
            icon: <FiActivity />,
            estimatedTime: 'Instant'
        },
        {
            id: 'filters',
            label: 'Reset All Filters',
            description: 'Clear all active filters across dashboards',
            icon: <FiSettings />,
            estimatedTime: 'Instant'
        },
        {
            id: 'reports',
            label: 'Clear Reports',
            description: 'Remove all generated reports',
            icon: <FiFileText />,
            estimatedTime: '2-3 seconds'
        },
        {
            id: 'persona',
            label: 'Reset Persona',
            description: 'Return to default executive persona',
            icon: <FiUser />,
            estimatedTime: 'Instant'
        },
        {
            id: 'cache',
            label: 'Clear Cache',
            description: 'Clear all cached API data',
            icon: <FiDatabase />,
            dangerous: true,
            requiresConfirmation: true,
            estimatedTime: '5-10 seconds'
        },
        {
            id: 'all',
            label: 'Reset Everything',
            description: 'Complete reset to initial state',
            icon: <FiAlertTriangle />,
            dangerous: true,
            requiresConfirmation: true,
            estimatedTime: '10-15 seconds'
        }
    ];
};

const ResetButton = styled.button`
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: ${props => props.theme.colors.error};
  color: white;
  border: none;
  border-radius: 50%;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.2s ease;
  z-index: 90;

  &:hover {
    transform: scale(1.1);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
  }
`;

const ModalOverlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

const ModalContainer = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  width: 100%;
  max-width: 500px;
  max-height: 80vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const ModalHeader = styled.div`
  padding: 24px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
`;

const ModalTitle = styled.h2`
  font-size: 24px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const ModalSubtitle = styled.p`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  margin: 0;
`;

const ModalContent = styled.div`
  padding: 24px;
  overflow-y: auto;
  flex: 1;
`;

const ResetOptionsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const ResetOptionCard = styled.div<{ $selected: boolean; $dangerous?: boolean }>`
  background: ${props => props.$selected
        ? props.$dangerous
            ? props.theme.colors.error + '10'
            : props.theme.colors.primary + '10'
        : props.theme.colors.background};
  border: 2px solid ${props => props.$selected
        ? props.$dangerous
            ? props.theme.colors.error
            : props.theme.colors.primary
        : props.theme.colors.border};
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: ${props => props.$dangerous
        ? props.theme.colors.error
        : props.theme.colors.primary};
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  }
`;

const OptionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
`;

const OptionIcon = styled.div<{ $dangerous?: boolean }>`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: ${props => props.$dangerous
        ? props.theme.colors.error + '15'
        : props.theme.colors.primary + '15'};
  color: ${props => props.$dangerous
        ? props.theme.colors.error
        : props.theme.colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
`;

const OptionLabel = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
  flex: 1;
`;

const OptionCheck = styled.div`
  width: 24px;
  height: 24px;
  border-radius: 6px;
  border: 2px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  background: ${props => props.theme.colors.primary};
`;

const OptionDescription = styled.p`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  margin: 0;
  padding-left: 52px;
`;

const ModalFooter = styled.div`
  padding: 24px;
  border-top: 1px solid ${props => props.theme.colors.border};
  display: flex;
  gap: 12px;
  justify-content: flex-end;
`;

const Button = styled.button<{ $variant?: 'primary' | 'secondary' | 'danger' }>`
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  ${props => {
        switch (props.$variant) {
            case 'danger':
                return `
          background: ${props.theme.colors.error};
          color: white;
          border: none;
          
          &:hover {
            background: ${props.theme.colors.error}dd;
          }
        `;
            case 'secondary':
                return `
          background: white;
          color: ${props.theme.colors.text};
          border: 1px solid ${props.theme.colors.border};
          
          &:hover {
            background: ${props.theme.colors.background};
          }
        `;
            default:
                return `
          background: ${props.theme.colors.primary};
          color: white;
          border: none;
          
          &:hover {
            background: ${props.theme.colors.primaryDark};
          }
        `;
        }
    }}

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const WarningMessage = styled.div`
  background: ${props => props.theme.colors.error}10;
  border: 1px solid ${props => props.theme.colors.error}30;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
  display: flex;
  gap: 12px;
  align-items: flex-start;
`;

const WarningIcon = styled.div`
  color: ${props => props.theme.colors.error};
  font-size: 20px;
  flex-shrink: 0;
`;

const WarningText = styled.div`
  font-size: 14px;
  color: ${props => props.theme.colors.text};
  line-height: 1.5;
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
    z-index: 10;
`;

const LoadingContent = styled.div`
    text-align: center;
    color: ${props => props.theme.colors.text};
`;

const LoadingSpinner = styled(motion.div)`
    font-size: 48px;
    color: ${props => props.theme.colors.primary};
    margin-bottom: 16px;
`;

const LoadingText = styled.p`
    font-size: 16px;
    font-weight: 500;
    margin: 0;
`;

const ConfirmationDialog = styled.div`
    background: ${props => props.theme.colors.warning}10;
    border: 1px solid ${props => props.theme.colors.warning}30;
    border-radius: 8px;
    padding: 16px;
    margin-bottom: 20px;
`;

const ConfirmationText = styled.p`
    font-size: 14px;
    color: ${props => props.theme.colors.text};
    margin: 0 0 12px 0;
`;

const ConfirmationInput = styled.input`
    width: 100%;
    padding: 8px 12px;
    border: 1px solid ${props => props.theme.colors.border};
    border-radius: 4px;
    font-size: 14px;
`;

const ResetManager: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedOptions, setSelectedOptions] = useState<Set<string>>(new Set());
    const [isResetting, setIsResetting] = useState(false);
    const [resetOptions, setResetOptions] = useState<ResetOption[]>([]);
    const [loadingOptions, setLoadingOptions] = useState(false);
    const [confirmationText, setConfirmationText] = useState('');
    const [resetProgress, setResetProgress] = useState('');

    const toast = useToastContext();
    const demoStore = useDemoStore();
    const useCaseStore = useUseCaseStore();

    // Load reset options dynamically
    useEffect(() => {
        if (isOpen && resetOptions.length === 0) {
            loadResetOptions();
        }
    }, [isOpen]);

    const loadResetOptions = async () => {
        setLoadingOptions(true);
        try {
            // Simulate API call to get configuration
            await new Promise(resolve => setTimeout(resolve, 500));
            const options = getResetOptions();
            setResetOptions(options);
        } catch (error) {
            console.error('[ResetManager] Failed to load reset options:', error);
            toast.error('Failed to load options', 'Please try again later');
            setIsOpen(false);
        } finally {
            setLoadingOptions(false);
        }
    };

    const handleOptionToggle = (optionId: string) => {
        setSelectedOptions(prev => {
            const newSet = new Set(prev);
            if (newSet.has(optionId)) {
                newSet.delete(optionId);
                // If deselecting 'all', keep other selections
                if (optionId === 'all') {
                    return newSet;
                }
            } else {
                newSet.add(optionId);
                // If selecting 'all', clear other selections
                if (optionId === 'all') {
                    return new Set(['all']);
                }
            }
            return newSet;
        });
    };

    const handleReset = async () => {
        if (selectedOptions.size === 0) {
            toast.warning('No options selected', 'Please select what you want to reset');
            return;
        }

        // Check if confirmation is required
        const requiresConfirmation = Array.from(selectedOptions).some(id => {
            const option = resetOptions.find(opt => opt.id === id);
            return option?.requiresConfirmation;
        });

        if (requiresConfirmation && confirmationText !== 'CONFIRM') {
            toast.warning('Confirmation required', 'Please type CONFIRM to proceed');
            return;
        }

        setIsResetting(true);
        setResetProgress('Initializing reset process...');

        try {
            const resetAll = selectedOptions.has('all');
            const selectedOptionsList = Array.from(selectedOptions);
            
            // Process each reset option
            for (let i = 0; i < selectedOptionsList.length; i++) {
                const optionId = selectedOptionsList[i];
                const option = resetOptions.find(opt => opt.id === optionId);
                
                if (option) {
                    setResetProgress(`Resetting ${option.label}...`);
                    
                    try {
                        await performReset(optionId, resetAll);
                        
                        // Log successful reset
                        console.log(`[ResetManager] Successfully reset: ${option.label}`);
                    } catch (error) {
                        console.error(`[ResetManager] Failed to reset ${option.label}:`, error);
                        throw new Error(`Failed to reset ${option.label}`);
                    }
                    
                    // Add delay between operations for better UX
                    if (i < selectedOptionsList.length - 1) {
                        await new Promise(resolve => setTimeout(resolve, 500));
                    }
                }
            }

            setResetProgress('Finalizing...');
            await new Promise(resolve => setTimeout(resolve, 500));

            toast.success(
                'Reset complete',
                resetAll ? 'Application has been reset to initial state' : 'Selected items have been reset'
            );

            // If reset all, reload after a delay
            if (resetAll) {
                setResetProgress('Reloading application...');
                setTimeout(() => {
                    window.location.reload();
                }, 1500);
            } else {
                setIsOpen(false);
                setSelectedOptions(new Set());
                setConfirmationText('');
            }
        } catch (error) {
            console.error('[ResetManager] Reset failed:', error);
            toast.error(
                'Reset failed',
                error instanceof Error ? error.message : 'An unexpected error occurred'
            );
            setIsResetting(false);
            setResetProgress('');
        }
    };

    const performReset = async (optionId: string, resetAll: boolean) => {
        switch (optionId) {
            case 'session':
                demoStore.endSession();
                demoStore.clearRecordedActions();
                await new Promise(resolve => setTimeout(resolve, 100));
                demoStore.startSession();
                break;

            case 'filters':
                // Clear any stored filter preferences
                localStorage.removeItem('filter-preferences');
                // Clear filter-related data from localStorage
                const filterKeys = Object.keys(localStorage).filter(key =>
                    key.includes('filter') || key.includes('Filter')
                );
                filterKeys.forEach(key => localStorage.removeItem(key));
                break;

            case 'reports':
                // Clear any stored reports
                localStorage.removeItem('generated-reports');
                // Clear report-related data from localStorage
                const reportKeys = Object.keys(localStorage).filter(key =>
                    key.includes('report') || key.includes('Report')
                );
                reportKeys.forEach(key => localStorage.removeItem(key));
                break;

            case 'persona':
                demoStore.setPersona('executive');
                // Clear persona-related data from localStorage
                localStorage.removeItem('selected-persona');
                localStorage.removeItem('persona-preferences');
                break;

            case 'cache':
                // Clear all cached data from localStorage
                const cacheKeys = Object.keys(localStorage).filter(key =>
                    key.includes('cache') || key.includes('Cache') || key.includes('data')
                );
                cacheKeys.forEach(key => localStorage.removeItem(key));
                
                // Clear service worker cache if available
                if ('caches' in window) {
                    try {
                        const cacheNames = await caches.keys();
                        await Promise.all(cacheNames.map(name => caches.delete(name)));
                    } catch (error) {
                        console.error('[ResetManager] Failed to clear service worker cache:', error);
                    }
                }
                
                // Clear session storage as well
                sessionStorage.clear();
                break;

            case 'all':
                // Clear all localStorage except authentication
                const authToken = localStorage.getItem('authToken');
                const isAuthenticated = localStorage.getItem('isAuthenticated');
                localStorage.clear();
                if (authToken) localStorage.setItem('authToken', authToken);
                if (isAuthenticated) localStorage.setItem('isAuthenticated', isAuthenticated);

                // Reset all stores
                demoStore.resetDemo();
                
                // Reset all use cases
                const allUseCases = useCaseStore.useCases;
                allUseCases.forEach(uc => useCaseStore.resetUseCase(uc.id));
                
                // Clear all data from services by reinitializing
                // This will trigger a refresh of all data
                window.dispatchEvent(new Event('storage'));
                break;

            default:
                console.warn(`[ResetManager] Unknown reset option: ${optionId}`);
        }
    };

    const hasDangerousSelection = Array.from(selectedOptions).some(
        id => resetOptions.find(opt => opt.id === id)?.dangerous
    );

    return (
        <>
            <ResetButton
                onClick={() => setIsOpen(true)}
                title="Reset Manager"
            >
                <FiRefreshCw size={20} />
            </ResetButton>

            <AnimatePresence>
                {isOpen && (
                    <ModalOverlay
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsOpen(false)}
                    >
                        <ModalContainer
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <ModalHeader>
                                <ModalTitle>
                                    <FiRefreshCw />
                                    Reset Manager
                                </ModalTitle>
                                <ModalSubtitle>
                                    Select what you want to reset. Be careful with dangerous options.
                                </ModalSubtitle>
                            </ModalHeader>

                            <ModalContent>
                                {loadingOptions ? (
                                    <LoadingOverlay>
                                        <LoadingContent>
                                            <LoadingSpinner
                                                animate={{ rotate: 360 }}
                                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                            >
                                                <FiLoader />
                                            </LoadingSpinner>
                                            <LoadingText>Loading reset options...</LoadingText>
                                        </LoadingContent>
                                    </LoadingOverlay>
                                ) : (
                                    <>
                                        {hasDangerousSelection && (
                                            <WarningMessage>
                                                <WarningIcon>
                                                    <FiAlertTriangle />
                                                </WarningIcon>
                                                <WarningText>
                                                    <strong>Warning:</strong> You've selected dangerous reset options.
                                                    This action cannot be undone and may result in data loss.
                                                </WarningText>
                                            </WarningMessage>
                                        )}

                                        {Array.from(selectedOptions).some(id =>
                                            resetOptions.find(opt => opt.id === id)?.requiresConfirmation
                                        ) && (
                                            <ConfirmationDialog>
                                                <ConfirmationText>
                                                    Type <strong>CONFIRM</strong> to proceed with dangerous operations:
                                                </ConfirmationText>
                                                <ConfirmationInput
                                                    type="text"
                                                    value={confirmationText}
                                                    onChange={(e) => setConfirmationText(e.target.value)}
                                                    placeholder="Type CONFIRM here"
                                                />
                                            </ConfirmationDialog>
                                        )}

                                        <ResetOptionsList>
                                            {resetOptions.map(option => (
                                                <ResetOptionCard
                                                    key={option.id}
                                                    $selected={selectedOptions.has(option.id)}
                                                    $dangerous={option.dangerous}
                                                    onClick={() => handleOptionToggle(option.id)}
                                                >
                                                    <OptionHeader>
                                                        <OptionIcon $dangerous={option.dangerous}>
                                                            {option.icon}
                                                        </OptionIcon>
                                                        <OptionLabel>{option.label}</OptionLabel>
                                                        {selectedOptions.has(option.id) && (
                                                            <OptionCheck>
                                                                <FiCheck size={16} />
                                                            </OptionCheck>
                                                        )}
                                                    </OptionHeader>
                                                    <OptionDescription>
                                                        {option.description}
                                                        {option.estimatedTime && (
                                                            <span style={{
                                                                display: 'block',
                                                                fontSize: '12px',
                                                                marginTop: '4px',
                                                                opacity: 0.7
                                                            }}>
                                                                Time: {option.estimatedTime}
                                                            </span>
                                                        )}
                                                    </OptionDescription>
                                                </ResetOptionCard>
                                            ))}
                                        </ResetOptionsList>

                                        {isResetting && (
                                            <LoadingOverlay>
                                                <LoadingContent>
                                                    <LoadingSpinner
                                                        animate={{ rotate: 360 }}
                                                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                                    >
                                                        <FiLoader />
                                                    </LoadingSpinner>
                                                    <LoadingText>{resetProgress || 'Processing...'}</LoadingText>
                                                </LoadingContent>
                                            </LoadingOverlay>
                                        )}
                                    </>
                                )}
                            </ModalContent>

                            <ModalFooter>
                                <Button
                                    $variant="secondary"
                                    onClick={() => {
                                        setIsOpen(false);
                                        setSelectedOptions(new Set());
                                    }}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    $variant={hasDangerousSelection ? 'danger' : 'primary'}
                                    onClick={handleReset}
                                    disabled={selectedOptions.size === 0 || isResetting}
                                >
                                    {isResetting ? 'Resetting...' : 'Reset Selected'}
                                </Button>
                            </ModalFooter>
                        </ModalContainer>
                    </ModalOverlay>
                )}
            </AnimatePresence>
        </>
    );
};

export default ResetManager;