/**
 * Enhanced Claim Details Modal
 * Uses the new Modal Action Registry and Enhanced Card system
 */

import React, { useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiX,
    FiFileText,
    FiUser,
    FiDollarSign,
    FiCpu,
    FiShield
} from 'react-icons/fi';
import { EnhancedCard } from './EnhancedCard';
import { modalSystem, useModalSystem } from '../services/modalSystem';
import { modalActionRegistry } from '../services/modalActionRegistry';
import { useToastContext } from '../contexts/ToastContext';
import api from '../services/api';

interface ClaimDetailsModalEnhancedProps {
    claim: any;
    isOpen: boolean;
    onClose: () => void;
    onUpdate: () => void;
}

// Styled Components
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

const ModalContent = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: 16px;
  width: 100%;
  max-width: 900px;
  max-height: 90vh;
  overflow: hidden;
  box-shadow: ${props => props.theme.shadows.xl};
  display: flex;
  flex-direction: column;
`;

const ModalHeader = styled.div`
  padding: 24px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: ${props => props.theme.colors.background};
`;

const ModalTitle = styled.h2`
  font-size: 24px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: center;
  gap: 12px;
`;

const CloseButton = styled(motion.button)`
  background: transparent;
  border: none;
  color: ${props => props.theme.colors.textSecondary};
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.text};
  }
`;

const ModalBody = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 24px;
`;

const Section = styled.div`
  margin-bottom: 32px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
`;

const InfoItem = styled.div`
  background: ${props => props.theme.colors.background};
  padding: 16px;
  border-radius: 8px;
  border: 1px solid ${props => props.theme.colors.border};
`;

const InfoLabel = styled.div`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
`;

const InfoValue = styled.div`
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;

const RecommendationCard = styled(motion.div)`
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: ${props => props.theme.colors.primary};
    box-shadow: ${props => props.theme.shadows.sm};
  }
`;

const RecommendationTitle = styled.h4`
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
`;

const RecommendationDescription = styled.p`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 8px;
`;

const RecommendationImpact = styled.div`
  font-size: 14px;
  color: ${props => props.theme.colors.primary};
  font-weight: 600;
`;

const AuditLog = styled.div`
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  padding: 16px;
  margin-top: 16px;
`;

const AuditEntry = styled.div`
  display: flex;
  align-items: start;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid ${props => props.theme.colors.border};

  &:last-child {
    border-bottom: none;
  }
`;

const AuditTimestamp = styled.div`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
  min-width: 120px;
`;

const AuditAction = styled.div`
  font-size: 14px;
  color: ${props => props.theme.colors.text};
  flex: 1;
`;

const AuditUser = styled.div`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
`;

const LoadingOverlay = styled(motion.div)`
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
`;

// Component
export const ClaimDetailsModalEnhanced: React.FC<ClaimDetailsModalEnhancedProps> = ({
    claim,
    isOpen,
    onClose,
    onUpdate
}) => {
    const modalId = 'claim-detail';
    const { state, actions, isLoading } = useModalSystem(modalId);
    const toast = useToastContext();

    const [recommendations, setRecommendations] = React.useState<any[]>([]);
    const [auditLog, setAuditLog] = React.useState<any[]>([]);

    // Initialize modal when opened
    useEffect(() => {
        if (isOpen && claim) {
            actions.open(claim);
            loadClaimDetails();
        } else if (!isOpen) {
            actions.close();
        }
    }, [isOpen, claim]);

    const loadClaimDetails = async () => {
        try {
            // Load full claim details
            const details = await api.claims.viewClaim(claim.id);
            actions.update({ data: details });

            // Load AI recommendations
            const recs = await api.claims.getAIRecommendations(claim.id);
            setRecommendations(recs);

            // Load audit log
            const audit = await api.claims.auditClaim(claim.id, { action: 'view' });
            setAuditLog(audit.history || []);

        } catch (error) {
            console.error('Failed to load claim details:', error);
            toast.error('Failed to load claim details', 'Please try again');
        }
    };

    const handleActionComplete = (action: any, result: any) => {
        // Reload data after successful action
        loadClaimDetails();
        onUpdate();
    };

    const handleActionError = (action: any, error: any) => {
        console.error('Action failed:', action.label, error);
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    if (!isOpen) return null;

    const claimData = state?.data || claim;

    return (
        <AnimatePresence>
            <ModalOverlay
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
            >
                <ModalContent
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    onClick={(e) => e.stopPropagation()}
                >
                    <ModalHeader>
                        <ModalTitle>
                            <FiFileText />
                            Claim {claimData.claimNumber || claimData.id}
                        </ModalTitle>
                        <CloseButton
                            onClick={onClose}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                        >
                            <FiX size={24} />
                        </CloseButton>
                    </ModalHeader>

                    <ModalBody>
                        {/* Basic Information */}
                        <Section>
                            <SectionTitle>
                                <FiUser />
                                Basic Information
                            </SectionTitle>
                            <InfoGrid>
                                <InfoItem>
                                    <InfoLabel>Patient</InfoLabel>
                                    <InfoValue>
                                        {claimData.patient?.firstName} {claimData.patient?.lastName}
                                    </InfoValue>
                                </InfoItem>
                                <InfoItem>
                                    <InfoLabel>Provider</InfoLabel>
                                    <InfoValue>{claimData.provider?.name}</InfoValue>
                                </InfoItem>
                                <InfoItem>
                                    <InfoLabel>Payer</InfoLabel>
                                    <InfoValue>{claimData.payer?.name}</InfoValue>
                                </InfoItem>
                                <InfoItem>
                                    <InfoLabel>Status</InfoLabel>
                                    <InfoValue>{claimData.status}</InfoValue>
                                </InfoItem>
                            </InfoGrid>
                        </Section>

                        {/* Financial Information */}
                        <Section>
                            <SectionTitle>
                                <FiDollarSign />
                                Financial Details
                            </SectionTitle>
                            <InfoGrid>
                                <InfoItem>
                                    <InfoLabel>Billed Amount</InfoLabel>
                                    <InfoValue>{formatCurrency(claimData.billedAmount)}</InfoValue>
                                </InfoItem>
                                <InfoItem>
                                    <InfoLabel>Allowed Amount</InfoLabel>
                                    <InfoValue>{formatCurrency(claimData.allowedAmount || 0)}</InfoValue>
                                </InfoItem>
                                <InfoItem>
                                    <InfoLabel>Paid Amount</InfoLabel>
                                    <InfoValue>{formatCurrency(claimData.paidAmount || 0)}</InfoValue>
                                </InfoItem>
                                <InfoItem>
                                    <InfoLabel>Outstanding</InfoLabel>
                                    <InfoValue>
                                        {formatCurrency((claimData.allowedAmount || claimData.billedAmount) - (claimData.paidAmount || 0))}
                                    </InfoValue>
                                </InfoItem>
                            </InfoGrid>
                        </Section>

                        {/* AI Recommendations */}
                        <Section>
                            <SectionTitle>
                                <FiCpu />
                                AI Recommendations
                            </SectionTitle>
                            {recommendations.length > 0 ? (
                                recommendations.map((rec, index) => (
                                    <RecommendationCard
                                        key={index}
                                        whileHover={{ scale: 1.02 }}
                                        onClick={() => {
                                            const action = modalActionRegistry.getConfiguration(modalId)?.actions.find(
                                                a => a.label === 'Apply Recommendation'
                                            );
                                            if (action) {
                                                actions.executeAction(action, { ...claimData, recommendation: rec });
                                            }
                                        }}
                                    >
                                        <RecommendationTitle>{rec.title}</RecommendationTitle>
                                        <RecommendationDescription>{rec.description}</RecommendationDescription>
                                        <RecommendationImpact>{rec.impact}</RecommendationImpact>
                                    </RecommendationCard>
                                ))
                            ) : (
                                <p>No AI recommendations available for this claim.</p>
                            )}
                        </Section>

                        {/* Action Buttons using Enhanced Card */}
                        <Section>
                            <SectionTitle>
                                <FiFileText />
                                Quick Actions
                            </SectionTitle>
                            <EnhancedCard
                                modalId={modalId}
                                data={claimData}
                                showHeader={false}
                                showFooter={true}
                                layout="grid"
                                onActionComplete={handleActionComplete}
                                onActionError={handleActionError}
                            >
                                {/* Card body is empty as we're only using the footer actions */}
                            </EnhancedCard>
                        </Section>

                        {/* Audit Trail */}
                        <Section>
                            <SectionTitle>
                                <FiShield />
                                Audit Trail
                            </SectionTitle>
                            <AuditLog>
                                {auditLog.length > 0 ? (
                                    auditLog.map((entry, index) => (
                                        <AuditEntry key={index}>
                                            <AuditTimestamp>{formatDate(entry.timestamp)}</AuditTimestamp>
                                            <AuditAction>{entry.action}</AuditAction>
                                            <AuditUser>{entry.user}</AuditUser>
                                        </AuditEntry>
                                    ))
                                ) : (
                                    <p>No audit entries available.</p>
                                )}
                            </AuditLog>
                        </Section>
                    </ModalBody>

                    {/* Loading overlay */}
                    {isLoading && (
                        <LoadingOverlay
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            <div>Processing...</div>
                        </LoadingOverlay>
                    )}
                </ModalContent>
            </ModalOverlay>
        </AnimatePresence>
    );
};

export default ClaimDetailsModalEnhanced;