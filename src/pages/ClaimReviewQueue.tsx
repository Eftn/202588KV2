import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
// Temporarily disabled due to initialization issues
// import { claimDebugger } from '../utils/claimReviewDebugger';
import {
  FiFileText,
  FiAlertTriangle,
  FiCheckCircle,
  FiXCircle,
  FiMessageSquare,
  FiTrendingUp,
  FiEye,
  FiClock,
  FiUser,
  FiFilter,
  FiSearch,
  FiChevronRight,
  FiZap,
  FiSend,
  FiActivity,
  FiCheckSquare,
  FiSquare,
  FiAlertCircle
} from 'react-icons/fi';
import { PageTransition } from '../components/PageTransition';
import { useToastContext } from '../contexts/ToastContext';
import { kokaviyahsGuard } from '../agents/KokaviyahsGuard';
import { claimReviewApi } from '../services/claimReviewApi';

// Type definitions
interface ClaimItem {
  id: string;
  patientName: string;
  amount: number;
  payer: string;
  submittedAt: string;
  priority: string;
  aiAgent: string;
  riskFactors: string[];
  approvalFactors: string[];
  investigationPoints: string[];
  confidence: number;
  recommendedAction: string;
  reason: string;
  auditHistory: any[];
  workHistory: any[];
  feedbackNotes: any[];
}

// Styled Components
const Container = styled.div`
  padding: 24px;
  max-width: 1600px;
  margin: 0 auto;
  min-height: 100vh;
  background: ${props => props.theme.colors.background};
`;

const Header = styled.div`
  margin-bottom: 32px;
`;

const Title = styled.h1`
  font-size: 32px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
`;

const Subtitle = styled.p`
  font-size: 16px;
  color: ${props => props.theme.colors.textSecondary};
`;

const FilterBar = styled.div`
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
  align-items: center;
  flex-wrap: wrap;
`;

const SearchBox = styled.div`
  position: relative;
  flex: 1;
  max-width: 400px;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 10px 16px 10px 40px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  background: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  font-size: 14px;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const SearchIcon = styled(FiSearch)`
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: ${props => props.theme.colors.textSecondary};
`;

const FilterButton = styled.button<{ $active?: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: ${props => props.$active ? props.theme.colors.primary : props.theme.colors.surface};
  color: ${props => props.$active ? 'white' : props.theme.colors.text};
  border: 1px solid ${props => props.$active ? props.theme.colors.primary : props.theme.colors.border};
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.$active ? props.theme.colors.primaryDark : props.theme.colors.backgroundLight};
  }
`;

const QueueStats = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 32px;
`;

const StatCard = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 20px;
  border: 1px solid ${props => props.theme.colors.border};
`;

const StatValue = styled.div`
  font-size: 28px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;

const StatLabel = styled.div`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
`;

const QueueContainer = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  border: 1px solid ${props => props.theme.colors.border};
  overflow: visible;
  min-height: 600px;
  position: relative;
  display: block;
  padding: 0;
  z-index: 1;
`;

const QueueItem = styled(motion.div)<{ $selected?: boolean }>`
  padding: 24px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  transition: all 0.2s ease;
  background: ${props => props.$selected ? props.theme.colors.backgroundLight : props.theme.colors.surface};
  position: relative;
  width: 100%;
  display: block;
  opacity: 1 !important;
  visibility: visible !important;
  overflow: visible;
  min-height: auto;

  &:hover {
    background: ${props => props.theme.colors.backgroundLight};
  }

  &:last-child {
    border-bottom: none;
  }
`;

const ItemHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
`;

const ItemInfo = styled.div`
  flex: 1;
  display: flex;
  align-items: flex-start;
  gap: 16px;
`;

const SelectionCheckbox = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  cursor: pointer;
  color: ${props => props.theme.colors.primary};
  
  &:hover {
    opacity: 0.8;
  }
`;

const ClaimInfo = styled.div`
  flex: 1;
`;

const ClaimId = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;

const ItemMeta = styled.div`
  display: flex;
  gap: 16px;
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
`;

const PriorityBadge = styled.span<{ $priority: string }>`
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 600;
  background: ${props => {
    switch (props.$priority) {
      case 'high': return '#fee2e2';
      case 'medium': return '#fef3c7';
      case 'low': return '#d1fae5';
      default: return '#e5e7eb';
    }
  }};
  color: ${props => {
    switch (props.$priority) {
      case 'high': return '#dc2626';
      case 'medium': return '#d97706';
      case 'low': return '#059669';
      default: return '#6b7280';
    }
  }};
`;

const RiskIndicators = styled.div`
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  margin-left: 40px;
`;

const RiskItem = styled.div<{ $type: 'risk' | 'approval' }>`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: ${props => props.$type === 'risk' ? '#fee2e2' : '#d1fae5'};
  color: ${props => props.$type === 'risk' ? '#dc2626' : '#059669'};
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
`;

const AIInsights = styled.div`
  background: ${props => props.theme.colors.backgroundLight};
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  margin-left: 40px;
`;

const InsightTitle = styled.h4`
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const InsightList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const InsightItem = styled.li`
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 6px;
  padding-left: 20px;
  position: relative;

  &:before {
    content: '•';
    position: absolute;
    left: 8px;
    color: ${props => props.theme.colors.primary};
  }
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-left: 40px;
  padding: 12px;
  min-height: 60px;
  position: relative;
  z-index: 50;
  background: #f3f4f6;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  margin-top: 16px;
  margin-bottom: 16px;
  pointer-events: auto !important;
  
  /* Ensure buttons are clickable */
  * {
    pointer-events: auto !important;
  }
`;

const ActionButton = styled.button<{ $variant: string }>`
  display: inline-flex !important;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
  min-width: 100px;
  height: 36px;
  position: relative;
  z-index: 100;
  visibility: visible !important;
  opacity: 1 !important;
  pointer-events: auto !important;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  
  /* Ensure clickable area */
  &:before {
    content: '';
    position: absolute;
    top: -5px;
    left: -5px;
    right: -5px;
    bottom: -5px;
    z-index: -1;
  }

  ${({ $variant }) => {
    switch ($variant) {
      case 'approve':
        return `
          background: #10b981 !important;
          color: white !important;
          &:hover {
            background: #059669 !important;
            transform: scale(1.05);
          }
        `;
      case 'decline':
        return `
          background: #ef4444 !important;
          color: white !important;
          &:hover {
            background: #dc2626 !important;
            transform: scale(1.05);
          }
        `;
      case 'feedback':
        return `
          background: #ffffff !important;
          color: #000000 !important;
          border: 1px solid #e5e7eb !important;
          &:hover {
            background: #f3f4f6 !important;
            transform: scale(1.05);
          }
        `;
      case 'escalate':
        return `
          background: #f59e0b !important;
          color: white !important;
          &:hover {
            background: #d97706 !important;
            transform: scale(1.05);
          }
        `;
      case 'review':
        return `
          background: #3b82f6 !important;
          color: white !important;
          &:hover {
            background: #2563eb !important;
            transform: scale(1.05);
          }
        `;
      default:
        return `
          background: #6b7280 !important;
          color: white !important;
          &:hover {
            background: #4b5563 !important;
            transform: scale(1.05);
          }
        `;
    }
  }}

  &:active {
    transform: scale(0.95);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    &:hover {
      transform: none;
    }
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: ${props => props.theme.colors.textSecondary};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
`;

const EmptyIcon = styled.div`
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
`;

// Bulk Actions Bar
const BulkActionsBar = styled(motion.div)`
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 12px;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  gap: 24px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  z-index: 100;
`;

const BulkInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: ${props => props.theme.colors.text};
  font-weight: 600;
`;

const BulkActions = styled.div`
  display: flex;
  gap: 12px;
`;

const BulkActionButton = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;

  &.approve {
    background: #10b981;
    color: white;
    &:hover {
      background: #059669;
    }
  }

  &.decline {
    background: #ef4444;
    color: white;
    &:hover {
      background: #dc2626;
    }
  }

  &.escalate {
    background: #f59e0b;
    color: white;
    &:hover {
      background: #d97706;
    }
  }

  &.cancel {
    background: ${props => props.theme.colors.surface};
    color: ${props => props.theme.colors.text};
    border: 1px solid ${props => props.theme.colors.border};
    &:hover {
      background: ${props => props.theme.colors.backgroundLight};
    }
  }
`;

// Modal Components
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
`;

const ModalContent = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  max-width: 500px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
  position: relative;
`;

const DetailModalContent = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  max-width: 900px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const ModalTitle = styled.h3`
  font-size: 20px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;

const CloseButton = styled.button`
  background: transparent;
  border: none;
  color: ${props => props.theme.colors.textSecondary};
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.backgroundLight};
  }
`;

const FeedbackTextarea = styled.textarea`
  width: 100%;
  min-height: 150px;
  padding: 12px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  background: ${props => props.theme.colors.background};
  color: ${props => props.theme.colors.text};
  font-size: 14px;
  resize: vertical;
  margin-bottom: 20px;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const ModalActions = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
`;

const ModalButton = styled(motion.button)`
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
  display: flex;
  align-items: center;
  gap: 8px;

  &.primary {
    background: ${props => props.theme.colors.primary};
    color: white;
    &:hover {
      background: ${props => props.theme.colors.primaryDark};
    }
  }

  &.secondary {
    background: ${props => props.theme.colors.surface};
    color: ${props => props.theme.colors.text};
    border: 1px solid ${props => props.theme.colors.border};
    &:hover {
      background: ${props => props.theme.colors.backgroundLight};
    }
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

// Confirmation Modal
const ConfirmationModalContent = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  max-width: 400px;
  width: 90%;
`;

const ConfirmationIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  margin: 0 auto 16px;
  
  &.approve {
    background: #d1fae5;
    color: #059669;
  }
  
  &.decline {
    background: #fee2e2;
    color: #dc2626;
  }
  
  &.escalate {
    background: #fef3c7;
    color: #d97706;
  }
`;

const ConfirmationTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  text-align: center;
  margin-bottom: 8px;
`;

const ConfirmationMessage = styled.p`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  text-align: center;
  margin-bottom: 24px;
`;

// Detail Modal Components
const DetailSection = styled.div`
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid ${props => props.theme.colors.border};

  &:last-child {
    border-bottom: none;
    margin-bottom: 0;
    padding-bottom: 0;
  }
`;

const SectionTitle = styled.h4`
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;

  svg {
    color: ${props => props.theme.colors.primary};
  }
`;

const DetailGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
`;

const DetailItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const DetailLabel = styled.span`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
  font-weight: 500;
`;

const DetailValue = styled.span`
  font-size: 14px;
  color: ${props => props.theme.colors.text};
  font-weight: 600;
`;

const WorkHistoryItem = styled.div`
  padding: 12px;
  background: ${props => props.theme.colors.backgroundLight};
  border-radius: 8px;
  margin-bottom: 12px;
`;

const WorkDate = styled.div`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 8px;
`;

const WorkDetails = styled.div`
  font-size: 14px;
  color: ${props => props.theme.colors.text};
  line-height: 1.5;
`;

const AIHighlights = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const HighlightItem = styled.div<{ $highlighted: boolean }>`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  background: ${props => props.$highlighted ? '#fee2e2' : props.theme.colors.backgroundLight};
  border-radius: 8px;
  font-size: 14px;
  color: ${props => props.$highlighted ? '#dc2626' : props.theme.colors.text};

  svg {
    flex-shrink: 0;
    margin-top: 2px;
  }
`;

const AuditTimeline = styled.div`
  position: relative;
  padding-left: 24px;

  &:before {
    content: '';
    position: absolute;
    left: 8px;
    top: 0;
    bottom: 0;
    width: 2px;
    background: ${props => props.theme.colors.border};
  }
`;

const AuditItem = styled.div<{ $highlighted?: boolean }>`
  position: relative;
  margin-bottom: 20px;

  &:before {
    content: '';
    position: absolute;
    left: -20px;
    top: 6px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: ${props => props.$highlighted ? '#ef4444' : props.theme.colors.primary};
    border: 2px solid ${props => props.theme.colors.surface};
  }
`;

const AuditTime = styled.div`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 4px;
`;

const AuditContent = styled.div`
  background: ${props => props.theme.colors.backgroundLight};
  border-radius: 8px;
  padding: 12px;
`;

const AuditAction = styled.div`
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;

const AuditUser = styled.div`
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 4px;
`;

const AuditDetails = styled.div`
  font-size: 13px;
  color: ${props => props.theme.colors.text};
`;

const FeedbackList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const FeedbackNote = styled.div`
  background: ${props => props.theme.colors.backgroundLight};
  border-radius: 8px;
  padding: 12px;
`;

const FeedbackHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 13px;
`;

const FeedbackText = styled.div`
  font-size: 14px;
  color: ${props => props.theme.colors.text};
  line-height: 1.5;
`;

const EmptyFeedback = styled.div`
  text-align: center;
  padding: 20px;
  color: ${props => props.theme.colors.textSecondary};
  font-size: 14px;
`;

const LoadingOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 10;
  border-radius: 8px;
`;

const LoadingSpinner = styled.div<{ size?: string }>`
  width: ${props => props.size === 'small' ? '16px' : '40px'};
  height: ${props => props.size === 'small' ? '16px' : '40px'};
  border: 3px solid #f3f3f3;
  border-top: 3px solid ${props => props.theme.colors.primary};
  border-radius: 50%;
  animation: spin 1s linear infinite;
  display: inline-block;
  margin-right: ${props => props.size === 'small' ? '8px' : '0'};

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const LoadingText = styled.div`
  margin-top: 16px;
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  font-weight: 500;
`;

// Mock data for review queue
const generateQueueItems = (): ClaimItem[] => {
  return [
    {
      id: 'CLM-2024-001',
      patientName: 'John Doe',
      amount: 15000,
      payer: 'BCBS-TX',
      submittedAt: '2 hours ago',
      priority: 'high',
      aiAgent: 'PredictiveAnalyticsAgent',
      riskFactors: ['Prior auth missing', 'High dollar amount'],
      approvalFactors: ['Medical necessity documented', 'In-network provider'],
      investigationPoints: [
        'Prior authorization status needs verification',
        'CPT code 99285 requires additional documentation',
        'Patient eligibility expired 3 days before service'
      ],
      confidence: 78,
      recommendedAction: 'decline',
      reason: 'Missing prior authorization for emergency department visit',
      auditHistory: [
        {
          timestamp: '2024-01-15 09:30:00',
          action: 'Claim Submitted',
          user: 'Provider Portal',
          details: 'Initial claim submission from Memorial Hospital'
        },
        {
          timestamp: '2024-01-15 09:31:00',
          action: 'AI Analysis Started',
          user: 'PredictiveAnalyticsAgent',
          details: 'Automated review initiated'
        },
        {
          timestamp: '2024-01-15 09:31:30',
          action: 'Risk Identified',
          user: 'PredictiveAnalyticsAgent',
          details: 'Missing prior authorization detected',
          highlighted: true
        }
      ],
      workHistory: [
        {
          date: '2024-01-14',
          provider: 'Memorial Hospital ER',
          service: 'Emergency Department Visit',
          codes: ['99285', 'J44.0'],
          notes: 'Patient presented with acute exacerbation of COPD'
        }
      ],
      feedbackNotes: []
    },
    {
      id: 'CLM-2024-002',
      patientName: 'Jane Smith',
      amount: 3500,
      payer: 'Aetna',
      submittedAt: '4 hours ago',
      priority: 'medium',
      aiAgent: 'DataSynthesisAgent',
      riskFactors: ['Documentation incomplete'],
      approvalFactors: ['Low dollar amount', 'Routine procedure', 'Complete medical records'],
      investigationPoints: [
        'Operative report missing surgeon signature',
        'Anesthesia time documentation needed',
        'Post-op notes incomplete'
      ],
      confidence: 85,
      recommendedAction: 'feedback',
      reason: 'Minor documentation issues that can be resolved',
      auditHistory: [
        {
          timestamp: '2024-01-15 07:00:00',
          action: 'Claim Submitted',
          user: 'Provider Portal',
          details: 'Surgical claim from City Medical Center'
        },
        {
          timestamp: '2024-01-15 07:15:00',
          action: 'Documentation Gap',
          user: 'DataSynthesisAgent',
          details: 'Missing surgeon signature on operative report',
          highlighted: true
        }
      ],
      workHistory: [
        {
          date: '2024-01-10',
          provider: 'City Medical Center',
          service: 'Laparoscopic Cholecystectomy',
          codes: ['47562', 'K80.20'],
          notes: 'Routine gallbladder removal, no complications'
        }
      ],
      feedbackNotes: [
        {
          timestamp: '2024-01-15 08:00:00',
          user: 'Review Team',
          note: 'Requested surgeon signature on operative report'
        }
      ]
    },
    {
      id: 'CLM-2024-003',
      patientName: 'Robert Johnson',
      amount: 45000,
      payer: 'UnitedHealth',
      submittedAt: '6 hours ago',
      priority: 'high',
      aiAgent: 'PatternRecognitionAgent',
      riskFactors: ['Unusual billing pattern', 'Out-of-network'],
      approvalFactors: ['Emergency care', 'Life-threatening condition'],
      investigationPoints: [
        'Out-of-network emergency care documentation',
        'Medical necessity for extended ICU stay',
        'Verify all procedures were emergency-related'
      ],
      confidence: 65,
      recommendedAction: 'escalate',
      reason: 'High-value claim requires senior review',
      auditHistory: [],
      workHistory: [],
      feedbackNotes: []
    },
    {
      id: 'CLM-2024-004',
      patientName: 'Maria Garcia',
      amount: 1200,
      payer: 'Cigna',
      submittedAt: '1 day ago',
      priority: 'low',
      aiAgent: 'AppealAce',
      riskFactors: [],
      approvalFactors: ['All documentation complete', 'Prior auth on file', 'In-network'],
      investigationPoints: [
        'Routine preventive care claim',
        'All requirements met',
        'No issues identified'
      ],
      confidence: 95,
      recommendedAction: 'approve',
      reason: 'All requirements met for routine preventive care',
      auditHistory: [],
      workHistory: [],
      feedbackNotes: []
    }
  ];
};

const ClaimReviewQueue: React.FC = () => {
  // Add navigation debug logging
  console.log('[NAVIGATION DEBUG - ClaimReviewQueue] Component function called');
  console.log('[NAVIGATION DEBUG - ClaimReviewQueue] Current URL:', window.location.href);
  console.log('[NAVIGATION DEBUG - ClaimReviewQueue] Pathname:', window.location.pathname);

  const navigate = useNavigate();
  const toast = useToastContext();
  const [queueItems, setQueueItems] = useState<ClaimItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClaims, setSelectedClaims] = useState<string[]>([]);

  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showBulkConfirmModal, setShowBulkConfirmModal] = useState(false);
  const [bulkAction, setBulkAction] = useState<'approve' | 'decline' | 'escalate' | null>(null);
  const [selectedClaim, setSelectedClaim] = useState<ClaimItem | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Initialize and check KokaviYAH'sGuard status on mount
  useEffect(() => {
    // Debug navigation
    console.log('[ClaimReviewQueue] Component mounted');
    console.log('[NAVIGATION DEBUG - ClaimReviewQueue] useEffect running');
    
    // Debugger temporarily disabled due to initialization issues
    // try {
    //   if (typeof claimDebugger.initialize === 'function') {
    //     claimDebugger.initialize();
    //   }
    //   claimDebugger.log('ClaimReviewQueue component mounted');
    //   claimDebugger.checkRouteAccess();
    //   claimDebugger.checkSidebarState();
    // } catch (error) {
    //   console.warn('[ClaimReviewQueue] Debugger initialization failed:', error);
    // }
    
    // Initialize queue items after component mount with delay to ensure render
    setTimeout(() => {
      const items = generateQueueItems();
      console.log('[ClaimReviewQueue] Generated items:', items);
      setQueueItems(items);
      setIsLoading(false);
    }, 100);
    
    const checkGuardStatus = async () => {
      console.log('[ClaimReviewQueue] Checking KokaviYAH\'sGuard status...');
      
      try {
        const status = kokaviyahsGuard.getSystemStatus();
        console.log('[ClaimReviewQueue] KokaviYAH\'sGuard status:', status);
        
        if (status.status === 'NOT_INITIALIZED') {
          console.log('[ClaimReviewQueue] Initializing KokaviYAH\'sGuard...');
          await kokaviyahsGuard.initialize({
            enableClinicalIntelligence: true,
            enableFinancialIntelligence: true,
            enableCompliance: true,
            enableAppealsRecovery: true,
            enableAuditAutomation: true
          });
          
          const newStatus = kokaviyahsGuard.getSystemStatus();
          console.log('[ClaimReviewQueue] KokaviYAH\'sGuard initialized:', newStatus);
        }
      } catch (error) {
        console.error('[ClaimReviewQueue] Failed to initialize KokaviYAH\'sGuard:', error);
      }
    };

    checkGuardStatus();
  }, []);

  // Simple click verification without interference
  useEffect(() => {
    console.log('[ClaimReviewQueue] Component mounted - buttons should be clickable');
    
    // Only log button clicks without interfering
    const verifyButtonClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'BUTTON' || target.closest('button')) {
        console.log('[ClaimReviewQueue] Button clicked successfully:', target.textContent?.trim());
      }
    };
    
    // Use bubble phase (false) to not interfere with normal event flow
    document.addEventListener('click', verifyButtonClick, false);
    
    return () => {
      document.removeEventListener('click', verifyButtonClick, false);
    };
  }, []);

  const filteredItems = queueItems.filter(item => {
    if (filter !== 'all' && item.priority !== filter) return false;
    if (searchTerm && !item.id.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !item.patientName.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !item.payer.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    return true;
  });
  
  // Debug logging
  console.log('[ClaimReviewQueue] Queue items:', queueItems.length);
  console.log('[ClaimReviewQueue] Filtered items:', filteredItems.length);
  console.log('[ClaimReviewQueue] Current filter:', filter);
  console.log('[ClaimReviewQueue] Search term:', searchTerm);

  const handleSelectClaim = (claimId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    setSelectedClaims(prev => {
      if (prev.includes(claimId)) {
        return prev.filter(id => id !== claimId);
      } else {
        return [...prev, claimId];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedClaims.length === filteredItems.length) {
      setSelectedClaims([]);
    } else {
      setSelectedClaims(filteredItems.map(item => item.id));
    }
  };

  const handleAction = async (action: string, claimId: string, event?: React.MouseEvent) => {
    console.log('[ClaimReviewQueue] Action triggered:', { action, claimId });
    console.log('[ClaimReviewQueue] Current queue items:', queueItems);
    console.log('[ClaimReviewQueue] Event:', event);
    
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    const claim = queueItems.find(item => item.id === claimId);
    if (!claim) {
      console.error('[ClaimReviewQueue] Claim not found:', claimId);
      return;
    }
    
    console.log('[ClaimReviewQueue] Found claim:', claim);
    setIsProcessing(true);
    
    try {
      // Check KokaviYAH'sGuard status
      const guardStatus = kokaviyahsGuard.getSystemStatus();
      console.log('[ClaimReviewQueue] KokaviYAH\'sGuard status:', guardStatus);
      
      switch (action) {
        case 'approve':
          console.log('[ClaimReviewQueue] Attempting to approve claim via API...');
          await claimReviewApi.approveClaim(claimId, 'Approved via ClaimIQ review queue');
          
          // Also process with KokaviYAH'sGuard if operational
          if (guardStatus.status === 'OPERATIONAL') {
            console.log('[ClaimReviewQueue] Processing with KokaviYAH\'sGuard...');
            const guardResult = await kokaviyahsGuard.processClaim({
              id: claimId,
              patientId: claim.patientName,
              amount: claim.amount,
              action: 'APPROVE',
              reviewerNotes: 'Approved via ClaimIQ review queue'
            });
            console.log('[ClaimReviewQueue] KokaviYAH\'sGuard result:', guardResult);
          } else {
            console.warn('[ClaimReviewQueue] KokaviYAH\'sGuard not operational:', guardStatus);
          }
          
          toast.success('Claim Approved', `${claimId} has been approved for payment`);
          setQueueItems(prev => prev.filter(item => item.id !== claimId));
          break;
          
        case 'decline':
          console.log('[ClaimReviewQueue] Attempting to decline claim via API...');
          await claimReviewApi.declineClaim(claimId, claim.reason, 'Declined via ClaimIQ review queue');
          
          // Also process with KokaviYAH'sGuard if operational
          if (guardStatus.status === 'OPERATIONAL') {
            console.log('[ClaimReviewQueue] Processing decline with KokaviYAH\'sGuard...');
            const guardResult = await kokaviyahsGuard.processClaim({
              id: claimId,
              patientId: claim.patientName,
              amount: claim.amount,
              action: 'DECLINE',
              reviewerNotes: 'Declined via ClaimIQ review queue',
              declineReason: claim.reason
            });
            console.log('[ClaimReviewQueue] KokaviYAH\'sGuard decline result:', guardResult);
          }
          
          toast.error('Claim Declined', `${claimId} has been declined`);
          setQueueItems(prev => prev.filter(item => item.id !== claimId));
          break;
          
        case 'feedback':
          setSelectedClaim(claim);
          setShowFeedbackModal(true);
          break;
          
        case 'escalate':
          console.log('[ClaimReviewQueue] Attempting to escalate claim via API...');
          await claimReviewApi.escalateClaim(claimId, 'Requires senior review', 'Escalated via ClaimIQ review queue');
          
          // Process escalation with KokaviYAH'sGuard if operational
          if (guardStatus.status === 'OPERATIONAL') {
            console.log('[ClaimReviewQueue] Processing escalation with KokaviYAH\'sGuard...');
            // KokaviYAH'sGuard doesn't have a specific escalation method,
            // but we can process it as a special claim action
            try {
              const guardResult = await kokaviyahsGuard.processClaim({
                id: claimId,
                patientId: claim.patientName,
                amount: claim.amount,
                action: 'ESCALATE',
                reviewerNotes: 'Escalated for senior review via ClaimIQ'
              });
              console.log('[ClaimReviewQueue] KokaviYAH\'sGuard escalation result:', guardResult);
            } catch (error) {
              console.warn('[ClaimReviewQueue] KokaviYAH\'sGuard escalation failed:', error);
            }
          }
          
          toast.warning('Escalated for Review', `${claimId} sent to senior reviewer`);
          setQueueItems(prev => prev.filter(item => item.id !== claimId));
          break;
          
        case 'review':
          setSelectedClaim(claim);
          setShowDetailModal(true);
          break;
      }
    } catch (error) {
      console.error('[ClaimReviewQueue] Error processing action:', error);
      console.error('[ClaimReviewQueue] Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        action,
        claimId,
        claim
      });
      toast.error('Processing Error', `Failed to process action: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSendFeedback = async () => {
    if (!selectedClaim || !feedbackMessage.trim()) return;
    
    console.log('[ClaimReviewQueue] Sending feedback:', {
      claimId: selectedClaim.id,
      message: feedbackMessage
    });
    
    setIsProcessing(true);
    try {
      await claimReviewApi.addFeedback(selectedClaim.id, feedbackMessage);
      toast.info('Feedback Sent', `Documentation request sent for ${selectedClaim.id}`);
      
      const newFeedbackNote = {
        timestamp: new Date().toISOString(),
        user: 'Current Reviewer',
        note: feedbackMessage
      };
      
      setQueueItems(prev => prev.map(item =>
        item.id === selectedClaim.id
          ? {
              ...item,
              feedbackNotes: [...(item.feedbackNotes || []), newFeedbackNote]
            }
          : item
      ));
      
      setShowFeedbackModal(false);
      setFeedbackMessage('');
      setSelectedClaim(null);
    } catch (error) {
      console.error('[ClaimReviewQueue] Error sending feedback:', error);
      toast.error('Failed to Send', 'Failed to send feedback. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBulkAction = (action: 'approve' | 'decline' | 'escalate') => {
    setBulkAction(action);
    setShowBulkConfirmModal(true);
  };

  const confirmBulkAction = async () => {
    if (!bulkAction || selectedClaims.length === 0) return;
    
    console.log('[ClaimReviewQueue] Processing bulk action:', {
      action: bulkAction,
      claimIds: selectedClaims,
      count: selectedClaims.length
    });
    
    setIsProcessing(true);
    try {
      switch (bulkAction) {
        case 'approve':
          await claimReviewApi.bulkApproveClaims(selectedClaims, 'Bulk approved via ClaimIQ review queue');
          toast.success('Bulk Approval', `${selectedClaims.length} claims approved`);
          break;
          
        case 'decline':
          await claimReviewApi.bulkDeclineClaims(selectedClaims, 'Bulk review decision', 'Bulk declined via ClaimIQ review queue');
          toast.error('Bulk Decline', `${selectedClaims.length} claims declined`);
          break;
          
        case 'escalate':
          await claimReviewApi.bulkEscalateClaims(selectedClaims, 'Bulk escalation for senior review', 'Bulk escalated via ClaimIQ review queue');
          toast.warning('Bulk Escalation', `${selectedClaims.length} claims escalated`);
          break;
      }
      
      setQueueItems(prev => prev.filter(item => !selectedClaims.includes(item.id)));
      setSelectedClaims([]);
      setShowBulkConfirmModal(false);
      setBulkAction(null);
    } catch (error) {
      console.error('[ClaimReviewQueue] Error processing bulk action:', error);
      toast.error('Bulk Processing Error', 'Failed to process bulk action. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const stats = {
    total: queueItems.length,
    high: queueItems.filter(item => item.priority === 'high').length,
    medium: queueItems.filter(item => item.priority === 'medium').length,
    low: queueItems.filter(item => item.priority === 'low').length
  };

  return (
    <PageTransition>
      <Container>
        <Header>
          <Title>Claim Review Queue</Title>
          <Subtitle>Review and approve AI-analyzed claims requiring human oversight</Subtitle>
        </Header>

        <QueueStats>
          <StatCard>
            <StatValue>{stats.total}</StatValue>
            <StatLabel>Total Claims</StatLabel>
          </StatCard>
          <StatCard>
            <StatValue>{stats.high}</StatValue>
            <StatLabel>High Priority</StatLabel>
          </StatCard>
          <StatCard>
            <StatValue>{stats.medium}</StatValue>
            <StatLabel>Medium Priority</StatLabel>
          </StatCard>
          <StatCard>
            <StatValue>{stats.low}</StatValue>
            <StatLabel>Low Priority</StatLabel>
          </StatCard>
        </QueueStats>

        <FilterBar>
          <SearchBox>
            <SearchIcon />
            <SearchInput
              type="text"
              placeholder="Search by claim ID, patient, or payer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchBox>
          <FilterButton
            $active={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            <FiFilter /> All Claims
          </FilterButton>
          <FilterButton
            $active={filter === 'high'}
            onClick={() => setFilter('high')}
          >
            <FiAlertTriangle /> High Priority
          </FilterButton>
          <FilterButton
            $active={filter === 'medium'}
            onClick={() => setFilter('medium')}
          >
            <FiClock /> Medium Priority
          </FilterButton>
          <FilterButton
            $active={filter === 'low'}
            onClick={() => setFilter('low')}
          >
            <FiCheckCircle /> Low Priority
          </FilterButton>
          {filteredItems.length > 0 && (
            <FilterButton onClick={handleSelectAll}>
              {selectedClaims.length === filteredItems.length ? <FiCheckSquare /> : <FiSquare />}
              Select All
            </FilterButton>
          )}
          {/* Reset button for testing */}
          <FilterButton
            onClick={() => {
              console.log('[ClaimReviewQueue] Resetting queue for testing...');
              setQueueItems(generateQueueItems());
              setSelectedClaims([]);
              toast.info('Queue Reset', 'Claims have been regenerated for testing');
            }}
            style={{ background: '#6b7280', color: 'white' }}
          >
            <FiChevronRight /> Reset Queue
          </FilterButton>
        </FilterBar>

        <QueueContainer>
          {isLoading ? (
            <EmptyState>
              <EmptyIcon>
                <FiClock />
              </EmptyIcon>
              <h3>Loading claims...</h3>
              <p>Please wait while we fetch the queue</p>
            </EmptyState>
          ) : filteredItems.length === 0 ? (
            <EmptyState>
              <EmptyIcon>
                <FiFileText />
              </EmptyIcon>
              <h3>No claims to review</h3>
              <p>All claims have been processed</p>
            </EmptyState>
          ) : (
            <>
              {filteredItems.map((item) => (
                <QueueItem
                  key={item.id}
                  $selected={selectedClaims.includes(item.id)}
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ItemHeader>
                    <ItemInfo>
                      <SelectionCheckbox onClick={(e) => handleSelectClaim(item.id, e)}>
                        {selectedClaims.includes(item.id) ? <FiCheckSquare size={20} /> : <FiSquare size={20} />}
                      </SelectionCheckbox>
                      <ClaimInfo>
                        <ClaimId>{item.id}</ClaimId>
                        <ItemMeta>
                          <span><FiUser /> {item.patientName}</span>
                          <span><FiClock /> {item.submittedAt}</span>
                          <span>${item.amount.toLocaleString()}</span>
                        </ItemMeta>
                      </ClaimInfo>
                    </ItemInfo>
                    <PriorityBadge $priority={item.priority}>
                      {item.priority.toUpperCase()}
                    </PriorityBadge>
                  </ItemHeader>

                  <RiskIndicators>
                    {item.riskFactors.map((risk, index) => (
                      <RiskItem key={index} $type="risk">
                        <FiAlertTriangle size={14} />
                        {risk}
                      </RiskItem>
                    ))}
                    {item.approvalFactors.slice(0, 2).map((factor, index) => (
                      <RiskItem key={index} $type="approval">
                        <FiCheckCircle size={14} />
                        {factor}
                      </RiskItem>
                    ))}
                  </RiskIndicators>

                  <AIInsights>
                    <InsightTitle>
                      <FiZap /> AI Analysis (Confidence: {item.confidence}%)
                    </InsightTitle>
                    <InsightList>
                      {item.investigationPoints.map((point, index) => (
                        <InsightItem key={index}>{point}</InsightItem>
                      ))}
                    </InsightList>
                  </AIInsights>

                  <div style={{
                    display: 'flex',
                    gap: '12px',
                    justifyContent: 'flex-end',
                    marginLeft: '40px',
                    padding: '12px',
                    minHeight: '60px',
                    position: 'relative',
                    zIndex: 100,
                    background: '#f3f4f6',
                    border: '2px solid #e5e7eb',
                    borderRadius: '8px',
                    marginTop: '16px',
                    marginBottom: '16px'
                  }}>
                    {(() => {
                      console.log('[ActionButtons DEBUG] ========== START ==========');
                      console.log('[ActionButtons DEBUG] Rendering buttons for claim:', item.id);
                      console.log('[ActionButtons DEBUG] isProcessing:', isProcessing);
                      console.log('[ActionButtons DEBUG] Item data:', item);
                      console.log('[ActionButtons DEBUG] ========== END ==========');
                      return null;
                    })()}
                    <button
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 16px',
                        borderRadius: '6px',
                        fontSize: '14px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        border: 'none',
                        minWidth: '100px',
                        height: '36px',
                        background: '#10b981',
                        color: 'white'
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('[DEBUG] Approve button clicked for:', item.id);
                        handleAction('approve', item.id, e);
                      }}
                      disabled={isProcessing}
                      type="button"
                    >
                      <FiCheckCircle /> Approve
                    </button>
                    <button
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 16px',
                        borderRadius: '6px',
                        fontSize: '14px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        border: 'none',
                        minWidth: '100px',
                        height: '36px',
                        background: '#ef4444',
                        color: 'white'
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('[DEBUG] Decline button clicked for:', item.id);
                        handleAction('decline', item.id, e);
                      }}
                      disabled={isProcessing}
                      type="button"
                    >
                      <FiXCircle /> Decline
                    </button>
                    <button
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 16px',
                        borderRadius: '6px',
                        fontSize: '14px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        border: '1px solid #e5e7eb',
                        minWidth: '100px',
                        height: '36px',
                        background: '#ffffff',
                        color: '#000000'
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('[DEBUG] Request Docs button clicked for:', item.id);
                        handleAction('feedback', item.id, e);
                      }}
                      disabled={isProcessing}
                      type="button"
                    >
                      <FiMessageSquare /> Request Docs
                    </button>
                    <button
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 16px',
                        borderRadius: '6px',
                        fontSize: '14px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        border: 'none',
                        minWidth: '100px',
                        height: '36px',
                        background: '#f59e0b',
                        color: 'white'
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('[DEBUG] Escalate button clicked for:', item.id);
                        handleAction('escalate', item.id, e);
                      }}
                      disabled={isProcessing}
                      type="button"
                    >
                      <FiTrendingUp /> Escalate
                    </button>
                    <button
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 16px',
                        borderRadius: '6px',
                        fontSize: '14px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        border: 'none',
                        minWidth: '100px',
                        height: '36px',
                        background: '#3b82f6',
                        color: 'white'
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('[DEBUG] Full Review button clicked for:', item.id);
                        handleAction('review', item.id, e);
                      }}
                      type="button"
                    >
                      <FiEye /> Full Review
                    </button>
                  </div>
                </QueueItem>
              ))}
            </>
          )}
        </QueueContainer>

        {/* Bulk Actions Bar */}
        <AnimatePresence>
          {selectedClaims.length > 0 && (
            <BulkActionsBar
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            >
              <BulkInfo>
                <FiCheckSquare />
                {selectedClaims.length} claims selected
              </BulkInfo>
              <BulkActions>
                <BulkActionButton
                  className="approve"
                  onClick={() => handleBulkAction('approve')}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={isProcessing}
                >
                  <FiCheckCircle /> Bulk Approve
                </BulkActionButton>
                <BulkActionButton
                  className="decline"
                  onClick={() => handleBulkAction('decline')}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={isProcessing}
                >
                  <FiXCircle /> Bulk Decline
                </BulkActionButton>
                <BulkActionButton
                  className="escalate"
                  onClick={() => handleBulkAction('escalate')}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={isProcessing}
                >
                  <FiTrendingUp /> Bulk Escalate
                </BulkActionButton>
                <BulkActionButton
                  className="cancel"
                  onClick={() => setSelectedClaims([])}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FiXCircle /> Cancel
                </BulkActionButton>
              </BulkActions>
            </BulkActionsBar>
          )}
        </AnimatePresence>

        {/* Feedback Modal */}
        <AnimatePresence>
          {showFeedbackModal && selectedClaim && (
            <ModalOverlay
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowFeedbackModal(false)}
            >
              <ModalContent
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
              >
                <ModalHeader>
                  <ModalTitle>Request Documentation - {selectedClaim.id}</ModalTitle>
                  <CloseButton onClick={() => setShowFeedbackModal(false)}>
                    <FiXCircle size={20} />
                  </CloseButton>
                </ModalHeader>

                <FeedbackTextarea
                  placeholder="Describe what documentation is needed..."
                  value={feedbackMessage}
                  onChange={(e) => setFeedbackMessage(e.target.value)}
                  autoFocus
                  disabled={isProcessing}
                />

                {isProcessing && (
                  <LoadingOverlay>
                    <LoadingSpinner />
                    <LoadingText>Sending documentation request...</LoadingText>
                  </LoadingOverlay>
                )}

                <ModalActions>
                  <ModalButton
                    className="secondary"
                    onClick={() => setShowFeedbackModal(false)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    disabled={isProcessing}
                  >
                    Cancel
                  </ModalButton>
                  <ModalButton
                    className="primary"
                    onClick={handleSendFeedback}
                    disabled={!feedbackMessage.trim() || isProcessing}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {isProcessing ? (
                      <>
                        <LoadingSpinner size="small" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <FiSend /> Send Request
                      </>
                    )}
                  </ModalButton>
                </ModalActions>
              </ModalContent>
            </ModalOverlay>
          )}
        </AnimatePresence>

        {/* Bulk Confirmation Modal */}
        <AnimatePresence>
          {showBulkConfirmModal && bulkAction && (
            <ModalOverlay
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowBulkConfirmModal(false)}
            >
              <ConfirmationModalContent
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
              >
                <ConfirmationIcon className={bulkAction}>
                  {bulkAction === 'approve' && <FiCheckCircle size={24} />}
                  {bulkAction === 'decline' && <FiXCircle size={24} />}
                  {bulkAction === 'escalate' && <FiTrendingUp size={24} />}
                </ConfirmationIcon>

                <ConfirmationTitle>
                  {bulkAction === 'approve' && 'Confirm Bulk Approval'}
                  {bulkAction === 'decline' && 'Confirm Bulk Decline'}
                  {bulkAction === 'escalate' && 'Confirm Bulk Escalation'}
                </ConfirmationTitle>

                <ConfirmationMessage>
                  {(() => {
                    const selectedClaimItems = queueItems.filter(item => selectedClaims.includes(item.id));
                    const totalAmount = selectedClaimItems.reduce((sum, item) => sum + item.amount, 0);
                    const highPriorityCount = selectedClaimItems.filter(item => item.priority === 'high').length;
                    const mediumPriorityCount = selectedClaimItems.filter(item => item.priority === 'medium').length;
                    const lowPriorityCount = selectedClaimItems.filter(item => item.priority === 'low').length;

                    if (bulkAction === 'approve') {
                      return (
                        <>
                          <div style={{ marginBottom: '16px' }}>
                            You are about to <strong>approve {selectedClaims.length} claims</strong> for payment,
                            totaling <strong>${totalAmount.toLocaleString()}</strong>.
                          </div>
                          <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '12px' }}>
                            Priority breakdown: {highPriorityCount > 0 && `${highPriorityCount} high`}
                            {mediumPriorityCount > 0 && `, ${mediumPriorityCount} medium`}
                            {lowPriorityCount > 0 && `, ${lowPriorityCount} low`}
                          </div>
                          <div style={{ fontSize: '13px', color: '#059669', background: '#d1fae5', padding: '8px 12px', borderRadius: '6px', marginBottom: '12px' }}>
                            <strong>✓ Result:</strong> All selected claims will be approved for payment and removed from the review queue.
                          </div>
                          <div style={{ fontSize: '12px', color: '#dc2626' }}>
                            ⚠️ This action cannot be undone. Payments will be processed immediately.
                          </div>
                        </>
                      );
                    } else if (bulkAction === 'decline') {
                      return (
                        <>
                          <div style={{ marginBottom: '16px' }}>
                            You are about to <strong>decline {selectedClaims.length} claims</strong>,
                            preventing payment of <strong>${totalAmount.toLocaleString()}</strong>.
                          </div>
                          <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '12px' }}>
                            Priority breakdown: {highPriorityCount > 0 && `${highPriorityCount} high`}
                            {mediumPriorityCount > 0 && `, ${mediumPriorityCount} medium`}
                            {lowPriorityCount > 0 && `, ${lowPriorityCount} low`}
                          </div>
                          <div style={{ fontSize: '13px', color: '#dc2626', background: '#fee2e2', padding: '8px 12px', borderRadius: '6px', marginBottom: '12px' }}>
                            <strong>✗ Result:</strong> All selected claims will be declined. Providers will be notified of the denial with the reason provided by AI analysis.
                          </div>
                          <div style={{ fontSize: '12px', color: '#dc2626' }}>
                            ⚠️ This action cannot be undone. Declined claims may be appealed by providers.
                          </div>
                        </>
                      );
                    } else if (bulkAction === 'escalate') {
                      return (
                        <>
                          <div style={{ marginBottom: '16px' }}>
                            You are about to <strong>escalate {selectedClaims.length} claims</strong> for senior review,
                            with a total value of <strong>${totalAmount.toLocaleString()}</strong>.
                          </div>
                          <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '12px' }}>
                            Priority breakdown: {highPriorityCount > 0 && `${highPriorityCount} high`}
                            {mediumPriorityCount > 0 && `, ${mediumPriorityCount} medium`}
                            {lowPriorityCount > 0 && `, ${lowPriorityCount} low`}
                          </div>
                          <div style={{ fontSize: '13px', color: '#d97706', background: '#fef3c7', padding: '8px 12px', borderRadius: '6px', marginBottom: '12px' }}>
                            <strong>↑ Result:</strong> All selected claims will be forwarded to senior reviewers for additional analysis and decision-making.
                          </div>
                          <div style={{ fontSize: '12px', color: '#6b7280' }}>
                            ℹ️ Escalated claims will be removed from your queue and assigned to the senior review team.
                          </div>
                        </>
                      );
                    }
                    return null;
                  })()}
                </ConfirmationMessage>

                <ModalActions>
                  <ModalButton
                    className="secondary"
                    onClick={() => setShowBulkConfirmModal(false)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Cancel
                  </ModalButton>
                  <ModalButton
                    className="primary"
                    onClick={confirmBulkAction}
                    disabled={isProcessing}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    style={{
                      background: bulkAction === 'approve' ? '#10b981' :
                                 bulkAction === 'decline' ? '#ef4444' :
                                 bulkAction === 'escalate' ? '#f59e0b' : '#3b82f6'
                    }}
                  >
                    {bulkAction === 'approve' && <><FiCheckCircle /> Approve All</>}
                    {bulkAction === 'decline' && <><FiXCircle /> Decline All</>}
                    {bulkAction === 'escalate' && <><FiTrendingUp /> Escalate All</>}
                  </ModalButton>
                </ModalActions>
              </ConfirmationModalContent>
            </ModalOverlay>
          )}
        </AnimatePresence>

        {/* Detail Modal */}
        <AnimatePresence>
          {showDetailModal && selectedClaim && (
            <ModalOverlay
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDetailModal(false)}
            >
              <DetailModalContent
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
              >
                <ModalHeader>
                  <ModalTitle>Complete Claim Review - {selectedClaim.id}</ModalTitle>
                  <CloseButton onClick={() => setShowDetailModal(false)}>
                    <FiXCircle size={20} />
                  </CloseButton>
                </ModalHeader>

                <DetailSection>
                  <SectionTitle>
                    <FiFileText />
                    Claim Information
                  </SectionTitle>
                  <DetailGrid>
                    <DetailItem>
                      <DetailLabel>Patient:</DetailLabel>
                      <DetailValue>{selectedClaim.patientName}</DetailValue>
                    </DetailItem>
                    <DetailItem>
                      <DetailLabel>Amount:</DetailLabel>
                      <DetailValue>${selectedClaim.amount.toLocaleString()}</DetailValue>
                    </DetailItem>
                    <DetailItem>
                      <DetailLabel>Payer:</DetailLabel>
                      <DetailValue>{selectedClaim.payer}</DetailValue>
                    </DetailItem>
                    <DetailItem>
                      <DetailLabel>Priority:</DetailLabel>
                      <DetailValue>{selectedClaim.priority.toUpperCase()}</DetailValue>
                    </DetailItem>
                  </DetailGrid>
                </DetailSection>

                <DetailSection>
                  <SectionTitle>
                    <FiActivity />
                    Work History
                  </SectionTitle>
                  {selectedClaim.workHistory.length > 0 ? (
                    selectedClaim.workHistory.map((work: any, index: number) => (
                      <WorkHistoryItem key={index}>
                        <WorkDate>{work.date}</WorkDate>
                        <WorkDetails>
                          <strong>{work.provider}</strong> - {work.service}
                          <br />
                          Codes: {work.codes.join(', ')}
                          {work.notes && <><br />{work.notes}</>}
                        </WorkDetails>
                      </WorkHistoryItem>
                    ))
                  ) : (
                    <EmptyFeedback>No work history available</EmptyFeedback>
                  )}
                </DetailSection>

                <DetailSection>
                  <SectionTitle>
                    <FiAlertTriangle />
                    AI Highlights for Review
                  </SectionTitle>
                  <AIHighlights>
                    {selectedClaim.riskFactors.map((risk: string, index: number) => (
                      <HighlightItem key={index} $highlighted={true}>
                        <FiAlertTriangle />
                        <div>
                          <strong>Risk Factor:</strong> {risk}
                        </div>
                      </HighlightItem>
                    ))}
                    {selectedClaim.investigationPoints.map((point: string, index: number) => (
                      <HighlightItem key={index} $highlighted={false}>
                        <FiEye />
                        <div>
                          <strong>Investigation Point:</strong> {point}
                        </div>
                      </HighlightItem>
                    ))}
                  </AIHighlights>
                </DetailSection>

                <DetailSection>
                  <SectionTitle>
                    <FiClock />
                    Audit History
                  </SectionTitle>
                  {selectedClaim.auditHistory.length > 0 ? (
                    <AuditTimeline>
                      {selectedClaim.auditHistory.map((audit: any, index: number) => (
                        <AuditItem key={index} $highlighted={audit.highlighted}>
                          <AuditTime>{audit.timestamp}</AuditTime>
                          <AuditContent>
                            <AuditAction>{audit.action}</AuditAction>
                            <AuditUser>by {audit.user}</AuditUser>
                            <AuditDetails>{audit.details}</AuditDetails>
                          </AuditContent>
                        </AuditItem>
                      ))}
                    </AuditTimeline>
                  ) : (
                    <EmptyFeedback>No audit history available</EmptyFeedback>
                  )}
                </DetailSection>

                <DetailSection>
                  <SectionTitle>
                    <FiMessageSquare />
                    Feedback Notes
                  </SectionTitle>
                  {selectedClaim.feedbackNotes && selectedClaim.feedbackNotes.length > 0 ? (
                    <FeedbackList>
                      {selectedClaim.feedbackNotes.map((note: any, index: number) => (
                        <FeedbackNote key={index}>
                          <FeedbackHeader>
                            <span>{note.user}</span>
                            <span>{new Date(note.timestamp).toLocaleString()}</span>
                          </FeedbackHeader>
                          <FeedbackText>{note.note}</FeedbackText>
                        </FeedbackNote>
                      ))}
                    </FeedbackList>
                  ) : (
                    <EmptyFeedback>No feedback notes available</EmptyFeedback>
                  )}
                </DetailSection>

                <ModalActions>
                  <ModalButton
                    className="secondary"
                    onClick={() => setShowDetailModal(false)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Close
                  </ModalButton>
                  <ModalButton
                    className="primary"
                    onClick={(e) => {
                      setShowDetailModal(false);
                      handleAction('approve', selectedClaim.id, e);
                    }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <FiCheckCircle /> Approve Claim
                  </ModalButton>
                </ModalActions>
              </DetailModalContent>
            </ModalOverlay>
          )}
        </AnimatePresence>
      </Container>
    </PageTransition>
  );
};

export default ClaimReviewQueue;