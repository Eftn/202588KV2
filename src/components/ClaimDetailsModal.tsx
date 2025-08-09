import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiX,
    FiEdit,
    FiSave,
    FiAlertCircle,
    FiCpu,
    FiFileText,
    FiCheckCircle,
    FiClock,
    FiDollarSign,
    FiUser,
    FiCalendar,
    FiActivity,
    FiShield,
    FiZap
} from 'react-icons/fi';
import { useToastContext } from '../contexts/ToastContext';
import api from '../services/api';

interface ClaimDetailsModalProps {
    claim: any;
    isOpen: boolean;
    onClose: () => void;
    onUpdate: () => void;
}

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
  overflow-y: auto;
  box-shadow: ${props => props.theme.shadows.xl};
`;

const ModalHeader = styled.div`
  padding: 24px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  justify-content: space-between;
  align-items: center;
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

const ActionButtons = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
  margin-top: 24px;
`;

const ActionButton = styled(motion.button) <{ $variant?: 'primary' | 'secondary' | 'success' | 'warning' }>`
  padding: 12px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;
  border: 2px solid transparent;

  ${props => {
        switch (props.$variant) {
            case 'primary':
                return `
          background: ${props.theme.colors.primary};
          color: white;
          &:hover {
            background: ${props.theme.colors.primaryDark};
          }
        `;
            case 'success':
                return `
          background: ${props.theme.colors.success};
          color: white;
          &:hover {
            background: ${props.theme.colors.success}dd;
          }
        `;
            case 'warning':
                return `
          background: ${props.theme.colors.warning};
          color: white;
          &:hover {
            background: ${props.theme.colors.warning}dd;
          }
        `;
            default:
                return `
          background: ${props.theme.colors.surface};
          color: ${props.theme.colors.text};
          border-color: ${props.theme.colors.border};
          &:hover {
            background: ${props.theme.colors.background};
            border-color: ${props.theme.colors.primary};
          }
        `;
        }
    }}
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

const AIFixDialog = styled(motion.div)`
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: ${props => props.theme.colors.surface};
  border-radius: 16px;
  padding: 32px;
  box-shadow: ${props => props.theme.shadows.xl};
  z-index: 1001;
  min-width: 400px;
  text-align: center;
`;

const AIFixIcon = styled(motion.div)`
  font-size: 48px;
  color: ${props => props.theme.colors.primary};
  margin-bottom: 16px;
`;

const AIFixProgress = styled.div`
  font-size: 16px;
  color: ${props => props.theme.colors.text};
  margin-bottom: 24px;
`;

const AIFixLoader = styled(motion.div)`
  width: 200px;
  height: 4px;
  background: ${props => props.theme.colors.background};
  border-radius: 2px;
  margin: 0 auto;
  overflow: hidden;
  
  &::after {
    content: '';
    display: block;
    width: 50%;
    height: 100%;
    background: ${props => props.theme.colors.primary};
    animation: loading 1.5s ease-in-out infinite;
  }
  
  @keyframes loading {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(300%); }
  }
`;

export const ClaimDetailsModal: React.FC<ClaimDetailsModalProps> = ({
    claim,
    isOpen,
    onClose,
    onUpdate
}) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editedClaim, setEditedClaim] = useState(claim);
    const [recommendations, setRecommendations] = useState<any[]>([]);
    const [auditLog, setAuditLog] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showAIFixDialog, setShowAIFixDialog] = useState(false);
    const [aiFixProgress, setAiFixProgress] = useState('');
    const toast = useToastContext();

    React.useEffect(() => {
        if (isOpen && claim) {
            loadClaimDetails();
        }
    }, [isOpen, claim]);

    const loadClaimDetails = async () => {
        try {
            setIsLoading(true);

            // Load full claim details
            const details = await api.claims.viewClaim(claim.id);
            setEditedClaim(details);

            // Load AI recommendations
            const recs = await api.claims.getAIRecommendations(claim.id);
            setRecommendations(recs);

            // Load audit log
            const audit = await api.claims.auditClaim(claim.id, { action: 'view' });
            setAuditLog(audit.history || []);

        } catch (error) {
            console.error('Failed to load claim details:', error);
            toast.error('Failed to load claim details', 'Please try again');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            await api.claims.updateClaim(claim.id, editedClaim);
            await api.claims.auditClaim(claim.id, {
                action: 'update',
                changes: editedClaim,
                user: localStorage.getItem('userEmail')
            });

            toast.success('Claim updated successfully', 'All changes have been saved');
            setIsEditing(false);
            onUpdate();
        } catch (error) {
            toast.error('Failed to update claim', 'Please try again');
        }
    };

    const handleAction = async (action: string, data?: any) => {
        try {
            if (action === 'fix-via-agent') {
                // Show AI fix dialog
                setShowAIFixDialog(true);
                setAiFixProgress('Analyzing claim issues...');

                // Step 1: Analyze claim issues
                const analysis = await api.claims.analyzeClaimIssues(claim.id);
                setAiFixProgress('Identifying correction strategies...');

                // Step 2: Get AI recommendations for fixes
                const fixes = await api.claims.getAIFixes(claim.id, analysis);
                setAiFixProgress('Applying corrections...');

                // Step 3: Apply AI fixes
                const fixResult = await api.claims.applyAIFixes(claim.id, fixes);

                // Step 4: Audit the AI fix action
                await api.claims.auditClaim(claim.id, {
                    action: 'ai-fix-applied',
                    data: {
                        issues: analysis,
                        fixes: fixes,
                        result: fixResult
                    },
                    user: localStorage.getItem('userEmail'),
                    timestamp: new Date().toISOString()
                });

                setAiFixProgress('Corrections applied successfully!');

                toast.success(
                    'AI Agent Fix Applied',
                    `${fixResult.fixedIssues.length} issues were automatically corrected`
                );

                // Close dialog after a short delay
                setTimeout(() => {
                    setShowAIFixDialog(false);
                    setAiFixProgress('');
                }, 2000);

                // Reload claim details
                await loadClaimDetails();
                onUpdate();

            } else {
                const result = await api.claims.processClaimAction(claim.id, action, data);

                await api.claims.auditClaim(claim.id, {
                    action,
                    data,
                    user: localStorage.getItem('userEmail'),
                    timestamp: new Date().toISOString()
                });

                toast.success(
                    `Action completed: ${action}`,
                    result.message || 'The action has been processed successfully'
                );

                // Reload claim details
                await loadClaimDetails();
                onUpdate();
            }
        } catch (error) {
            toast.error(`Failed to ${action}`, 'Please try again');
            setShowAIFixDialog(false);
            setAiFixProgress('');
        }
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
                            Claim {claim.claimNumber || claim.id}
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
                                        {claim.patient?.firstName} {claim.patient?.lastName}
                                    </InfoValue>
                                </InfoItem>
                                <InfoItem>
                                    <InfoLabel>Provider</InfoLabel>
                                    <InfoValue>{claim.provider?.name}</InfoValue>
                                </InfoItem>
                                <InfoItem>
                                    <InfoLabel>Payer</InfoLabel>
                                    <InfoValue>{claim.payer?.name}</InfoValue>
                                </InfoItem>
                                <InfoItem>
                                    <InfoLabel>Status</InfoLabel>
                                    <InfoValue>{claim.status}</InfoValue>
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
                                    <InfoValue>{formatCurrency(claim.billedAmount)}</InfoValue>
                                </InfoItem>
                                <InfoItem>
                                    <InfoLabel>Allowed Amount</InfoLabel>
                                    <InfoValue>{formatCurrency(claim.allowedAmount || 0)}</InfoValue>
                                </InfoItem>
                                <InfoItem>
                                    <InfoLabel>Paid Amount</InfoLabel>
                                    <InfoValue>{formatCurrency(claim.paidAmount || 0)}</InfoValue>
                                </InfoItem>
                                <InfoItem>
                                    <InfoLabel>Outstanding</InfoLabel>
                                    <InfoValue>
                                        {formatCurrency((claim.allowedAmount || claim.billedAmount) - (claim.paidAmount || 0))}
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
                                        onClick={() => handleAction('apply-recommendation', rec)}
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

                        {/* Action Buttons */}
                        <Section>
                            <SectionTitle>
                                <FiActivity />
                                Quick Actions
                            </SectionTitle>
                            <ActionButtons>
                                <ActionButton
                                    $variant="primary"
                                    onClick={() => handleAction('approve')}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <FiCheckCircle />
                                    Approve Claim
                                </ActionButton>
                                <ActionButton
                                    $variant="warning"
                                    onClick={() => handleAction('request-info')}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <FiAlertCircle />
                                    Request Information
                                </ActionButton>
                                <ActionButton
                                    $variant="secondary"
                                    onClick={() => handleAction('escalate')}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <FiClock />
                                    Escalate to Supervisor
                                </ActionButton>
                                <ActionButton
                                    $variant="success"
                                    onClick={() => handleAction('generate-appeal')}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <FiFileText />
                                    Generate Appeal Letter
                                </ActionButton>
                                <ActionButton
                                    $variant="primary"
                                    onClick={() => handleAction('fix-via-agent')}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <FiCpu />
                                    Fix via Agent
                                </ActionButton>
                            </ActionButtons>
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
                </ModalContent>
            </ModalOverlay>

            {/* AI Fix Dialog */}
            {showAIFixDialog && (
                <AnimatePresence>
                    <AIFixDialog
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                    >
                        <AIFixIcon
                            animate={{ rotate: 360 }}
                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        >
                            <FiCpu />
                        </AIFixIcon>
                        <AIFixProgress>{aiFixProgress}</AIFixProgress>
                        <AIFixLoader />
                    </AIFixDialog>
                </AnimatePresence>
            )}
        </AnimatePresence>
    );
};

export default ClaimDetailsModal;