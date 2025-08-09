import React from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX } from 'react-icons/fi';
import { EnhancedCard } from './EnhancedCard';
import { modalActionRegistry } from '../services/modalActionRegistry';
import { useModalSystem } from '../services/modalSystem';

interface ExecutiveDashboardModalProps {
    isOpen: boolean;
    onClose: () => void;
    modalType: 'kpi' | 'alert' | 'agent' | 'insight';
    data: any;
    title?: string;
}

const ModalOverlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

const ModalContainer = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.xl};
  box-shadow: ${props => props.theme.shadows.xl};
  max-width: 600px;
  width: 100%;
  max-height: 80vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const ModalHeader = styled.div`
  padding: 24px 32px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}05 0%, ${props => props.theme.colors.accentCyan}05 100%);
`;

const ModalTitle = styled.h2`
  font-size: 24px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin: 0;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: ${props => props.theme.colors.textSecondary};
  cursor: pointer;
  padding: 8px;
  border-radius: ${props => props.theme.borderRadius.md};
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.text};
  }
`;

const ModalBody = styled.div`
  padding: 32px;
  overflow-y: auto;
  flex: 1;
`;

export const ExecutiveDashboardModal: React.FC<ExecutiveDashboardModalProps> = ({
    isOpen,
    onClose,
    modalType,
    data,
    title
}) => {
    // Log modal rendering approach
    React.useEffect(() => {
        if (isOpen) {
            console.log('[DIAGNOSTIC] ExecutiveDashboardModal: Modal opened');
            console.log('[DIAGNOSTIC] ExecutiveDashboardModal: Modal type:', modalType);
            console.log('[DIAGNOSTIC] ExecutiveDashboardModal: Data:', data);
            console.log('[DIAGNOSTIC] ExecutiveDashboardModal: Current rendering approach:');
            console.log('[DIAGNOSTIC]   - Renders custom content based on modalType');
            console.log('[DIAGNOSTIC]   - ALSO renders EnhancedCard component at the bottom');
            console.log('[DIAGNOSTIC]   - This creates DUPLICATE content and actions!');
        }
    }, [isOpen, modalType, data]);

    // Determine modal ID based on type
    const getModalId = () => {
        switch (modalType) {
            case 'kpi':
                return 'executive-kpi-detail';
            case 'alert':
                return 'executive-alert-action';
            case 'agent':
                return 'executive-ai-agent';
            case 'insight':
                return 'executive-insight-action';
            default:
                return 'executive-kpi-detail';
        }
    };

    const modalId = getModalId();
    const modalConfig = modalActionRegistry.getConfiguration(modalId);
    const modalTitle = title || modalConfig?.title || 'Details';

    // Log modal configuration status
    React.useEffect(() => {
        if (isOpen && modalConfig) {
            console.log(`[DIAGNOSTIC] ExecutiveDashboardModal: Modal config for "${modalId}" found`);
            console.log(`[DIAGNOSTIC] ExecutiveDashboardModal: Actions available: ${modalConfig.actions.length}`);
            modalConfig.actions.forEach((action, index) => {
                console.log(`[DIAGNOSTIC]   Action ${index + 1}: ${action.label} -> ${action.endpoint}`);
            });
        }
    }, [isOpen, modalId, modalConfig]);

    // Enhanced data with modal-specific information
    const enhancedData = React.useMemo(() => {
        const baseData = { ...data };

        // Add modal-specific data based on type
        switch (modalType) {
            case 'kpi':
                return {
                    ...baseData,
                    modalTitle: `${data.label} Performance`,
                    metrics: {
                        'Current Value': data.value,
                        'Change': data.change || 'N/A',
                        'Target': data.target || 'N/A',
                        'Forecast': data.forecast || 'N/A'
                    },
                    description: data.description || data.subtext
                };

            case 'alert':
                return {
                    ...baseData,
                    modalTitle: data.title,
                    details: {
                        'Alert Details': data.description,
                        'Severity': data.severity?.toUpperCase(),
                        'Affected Claims': data.claims || 'N/A',
                        'Time Detected': new Date().toLocaleString()
                    }
                };

            case 'agent':
                return {
                    ...baseData,
                    modalTitle: data.name,
                    performance: {
                        'Accuracy': `${data.accuracy}%`,
                        'Processed': data.processed,
                        'Savings': data.savings,
                        'Status': data.status
                    }
                };

            case 'insight':
                return {
                    ...baseData,
                    modalTitle: data.title,
                    analysis: {
                        'Summary': data.description,
                        'Impact': data.impact || 'High',
                        'Recommendation': data.recommendation || 'Review and implement suggested changes'
                    }
                };

            default:
                return baseData;
        }
    }, [modalType, data]);

    return (
        <AnimatePresence>
            {isOpen && (
                <ModalOverlay
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                >
                    <ModalContainer
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <ModalHeader>
                            <ModalTitle>{modalTitle}</ModalTitle>
                            <CloseButton onClick={onClose}>
                                <FiX size={20} />
                            </CloseButton>
                        </ModalHeader>

                        <ModalBody>
                            {/* Enhanced Card handles all content and actions */}
                            <EnhancedCard
                                modalId={modalId}
                                data={enhancedData}
                                onActionComplete={(action, result) => {
                                    console.log('[ExecutiveDashboardModal] Action completed:', action.label);

                                    // Close modal after certain actions
                                    if (action.label === 'Mark as Resolved' ||
                                        action.label === 'Submit' ||
                                        action.label === 'Approve' ||
                                        action.label === 'Deny') {
                                        setTimeout(() => onClose(), 1500);
                                    }
                                }}
                            />
                        </ModalBody>
                    </ModalContainer>
                </ModalOverlay>
            )}
        </AnimatePresence>
    );
};

export default ExecutiveDashboardModal;