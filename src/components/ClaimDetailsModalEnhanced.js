import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Enhanced Claim Details Modal
 * Uses the new Modal Action Registry and Enhanced Card system
 */
import React, { useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiFileText, FiUser, FiDollarSign, FiCpu, FiShield } from 'react-icons/fi';
import { EnhancedCard } from './EnhancedCard';
import { useModalSystem } from '../services/modalSystem';
import { modalActionRegistry } from '../services/modalActionRegistry';
import { useToastContext } from '../contexts/ToastContext';
import api from '../services/api';
// Styled Components
const ModalOverlay = styled(motion.div) `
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
const ModalContent = styled(motion.div) `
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
const ModalHeader = styled.div `
  padding: 24px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: ${props => props.theme.colors.background};
`;
const ModalTitle = styled.h2 `
  font-size: 24px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: center;
  gap: 12px;
`;
const CloseButton = styled(motion.button) `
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
const ModalBody = styled.div `
  flex: 1;
  overflow-y: auto;
  padding: 24px;
`;
const Section = styled.div `
  margin-bottom: 32px;

  &:last-child {
    margin-bottom: 0;
  }
`;
const SectionTitle = styled.h3 `
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
`;
const InfoGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
`;
const InfoItem = styled.div `
  background: ${props => props.theme.colors.background};
  padding: 16px;
  border-radius: 8px;
  border: 1px solid ${props => props.theme.colors.border};
`;
const InfoLabel = styled.div `
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
`;
const InfoValue = styled.div `
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;
const RecommendationCard = styled(motion.div) `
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
const RecommendationTitle = styled.h4 `
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
`;
const RecommendationDescription = styled.p `
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 8px;
`;
const RecommendationImpact = styled.div `
  font-size: 14px;
  color: ${props => props.theme.colors.primary};
  font-weight: 600;
`;
const AuditLog = styled.div `
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  padding: 16px;
  margin-top: 16px;
`;
const AuditEntry = styled.div `
  display: flex;
  align-items: start;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid ${props => props.theme.colors.border};

  &:last-child {
    border-bottom: none;
  }
`;
const AuditTimestamp = styled.div `
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
  min-width: 120px;
`;
const AuditAction = styled.div `
  font-size: 14px;
  color: ${props => props.theme.colors.text};
  flex: 1;
`;
const AuditUser = styled.div `
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
`;
const LoadingOverlay = styled(motion.div) `
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
`;
// Component
export const ClaimDetailsModalEnhanced = ({ claim, isOpen, onClose, onUpdate }) => {
    const modalId = 'claim-detail';
    const { state, actions, isLoading } = useModalSystem(modalId);
    const toast = useToastContext();
    const [recommendations, setRecommendations] = React.useState([]);
    const [auditLog, setAuditLog] = React.useState([]);
    // Initialize modal when opened
    useEffect(() => {
        if (isOpen && claim) {
            actions.open(claim);
            loadClaimDetails();
        }
        else if (!isOpen) {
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
        }
        catch (error) {
            console.error('Failed to load claim details:', error);
            toast.error('Failed to load claim details', 'Please try again');
        }
    };
    const handleActionComplete = (action, result) => {
        // Reload data after successful action
        loadClaimDetails();
        onUpdate();
    };
    const handleActionError = (action, error) => {
        console.error('Action failed:', action.label, error);
    };
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };
    if (!isOpen)
        return null;
    const claimData = state?.data || claim;
    return (_jsx(AnimatePresence, { children: _jsx(ModalOverlay, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: onClose, children: _jsxs(ModalContent, { initial: { scale: 0.9, opacity: 0 }, animate: { scale: 1, opacity: 1 }, exit: { scale: 0.9, opacity: 0 }, onClick: (e) => e.stopPropagation(), children: [_jsxs(ModalHeader, { children: [_jsxs(ModalTitle, { children: [_jsx(FiFileText, {}), "Claim ", claimData.claimNumber || claimData.id] }), _jsx(CloseButton, { onClick: onClose, whileHover: { scale: 1.1 }, whileTap: { scale: 0.9 }, children: _jsx(FiX, { size: 24 }) })] }), _jsxs(ModalBody, { children: [_jsxs(Section, { children: [_jsxs(SectionTitle, { children: [_jsx(FiUser, {}), "Basic Information"] }), _jsxs(InfoGrid, { children: [_jsxs(InfoItem, { children: [_jsx(InfoLabel, { children: "Patient" }), _jsxs(InfoValue, { children: [claimData.patient?.firstName, " ", claimData.patient?.lastName] })] }), _jsxs(InfoItem, { children: [_jsx(InfoLabel, { children: "Provider" }), _jsx(InfoValue, { children: claimData.provider?.name })] }), _jsxs(InfoItem, { children: [_jsx(InfoLabel, { children: "Payer" }), _jsx(InfoValue, { children: claimData.payer?.name })] }), _jsxs(InfoItem, { children: [_jsx(InfoLabel, { children: "Status" }), _jsx(InfoValue, { children: claimData.status })] })] })] }), _jsxs(Section, { children: [_jsxs(SectionTitle, { children: [_jsx(FiDollarSign, {}), "Financial Details"] }), _jsxs(InfoGrid, { children: [_jsxs(InfoItem, { children: [_jsx(InfoLabel, { children: "Billed Amount" }), _jsx(InfoValue, { children: formatCurrency(claimData.billedAmount) })] }), _jsxs(InfoItem, { children: [_jsx(InfoLabel, { children: "Allowed Amount" }), _jsx(InfoValue, { children: formatCurrency(claimData.allowedAmount || 0) })] }), _jsxs(InfoItem, { children: [_jsx(InfoLabel, { children: "Paid Amount" }), _jsx(InfoValue, { children: formatCurrency(claimData.paidAmount || 0) })] }), _jsxs(InfoItem, { children: [_jsx(InfoLabel, { children: "Outstanding" }), _jsx(InfoValue, { children: formatCurrency((claimData.allowedAmount || claimData.billedAmount) - (claimData.paidAmount || 0)) })] })] })] }), _jsxs(Section, { children: [_jsxs(SectionTitle, { children: [_jsx(FiCpu, {}), "AI Recommendations"] }), recommendations.length > 0 ? (recommendations.map((rec, index) => (_jsxs(RecommendationCard, { whileHover: { scale: 1.02 }, onClick: () => {
                                            const action = modalActionRegistry.getConfiguration(modalId)?.actions.find(a => a.label === 'Apply Recommendation');
                                            if (action) {
                                                actions.executeAction(action, { ...claimData, recommendation: rec });
                                            }
                                        }, children: [_jsx(RecommendationTitle, { children: rec.title }), _jsx(RecommendationDescription, { children: rec.description }), _jsx(RecommendationImpact, { children: rec.impact })] }, index)))) : (_jsx("p", { children: "No AI recommendations available for this claim." }))] }), _jsxs(Section, { children: [_jsxs(SectionTitle, { children: [_jsx(FiFileText, {}), "Quick Actions"] }), _jsx(EnhancedCard, { modalId: modalId, data: claimData, showHeader: false, showFooter: true, layout: "grid", onActionComplete: handleActionComplete, onActionError: handleActionError })] }), _jsxs(Section, { children: [_jsxs(SectionTitle, { children: [_jsx(FiShield, {}), "Audit Trail"] }), _jsx(AuditLog, { children: auditLog.length > 0 ? (auditLog.map((entry, index) => (_jsxs(AuditEntry, { children: [_jsx(AuditTimestamp, { children: formatDate(entry.timestamp) }), _jsx(AuditAction, { children: entry.action }), _jsx(AuditUser, { children: entry.user })] }, index)))) : (_jsx("p", { children: "No audit entries available." })) })] })] }), isLoading && (_jsx(LoadingOverlay, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, children: _jsx("div", { children: "Processing..." }) }))] }) }) }));
};
export default ClaimDetailsModalEnhanced;
