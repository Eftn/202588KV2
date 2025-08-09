import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FaTimes,
    FaChartLine,
    FaExclamationTriangle,
    FaArrowUp,
    FaArrowDown,
    FaEquals,
    FaClipboardList,
    FaLightbulb,
    FaChartBar,
    FaCalendarAlt,
    FaDollarSign
} from 'react-icons/fa';
import { useToastContext } from '../contexts/ToastContext';

interface DenialDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    data: {
        payer: string;
        state: string;
        value: number;
        denialCount: number;
        topReason: string;
        trend: 'up' | 'down' | 'stable';
    } | null;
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

const ModalContainer = styled(motion.div)`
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
  padding: 24px 32px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: ${props => props.theme.colors.background};
`;

const ModalTitle = styled.h2`
  font-size: 24px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: ${props => props.theme.colors.textSecondary};
  font-size: 24px;
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: ${props => props.theme.colors.backgroundDark};
    color: ${props => props.theme.colors.text};
  }
`;

const ModalBody = styled.div`
  padding: 32px;
  overflow-y: auto;
  flex: 1;
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
`;

const MetricCard = styled.div`
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 12px;
  padding: 20px;
  text-align: center;
`;

const MetricIcon = styled.div<{ $color?: string }>`
  font-size: 24px;
  color: ${props => props.$color || props.theme.colors.primary};
  margin-bottom: 12px;
`;

const MetricValue = styled.div`
  font-size: 28px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;

const MetricLabel = styled.div`
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const Section = styled.div`
  margin-bottom: 32px;
`;

const SectionTitle = styled.h3`
  font-size: 20px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const SectionIcon = styled.div`
  width: 36px;
  height: 36px;
  background: ${props => props.theme.colors.primary}15;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.primary};
`;

const DenialReasonsTable = styled.div`
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 12px;
  overflow: hidden;
`;

const TableHeader = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  padding: 16px 20px;
  background: ${props => props.theme.colors.backgroundDark};
  border-bottom: 1px solid ${props => props.theme.colors.border};
  font-weight: 600;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: ${props => props.theme.colors.textSecondary};
`;

const TableRow = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  padding: 16px 20px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  transition: background 0.2s ease;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: ${props => props.theme.colors.backgroundDark};
  }
`;

const ReasonText = styled.div`
  font-weight: 500;
  color: ${props => props.theme.colors.text};
`;

const CountText = styled.div`
  text-align: center;
  color: ${props => props.theme.colors.text};
`;

const PercentageText = styled.div`
  text-align: center;
  color: ${props => props.theme.colors.textSecondary};
`;

const TrendIndicator = styled.div<{ $trend: 'up' | 'down' | 'stable' }>`
  text-align: center;
  color: ${props =>
        props.$trend === 'up' ? props.theme.colors.errorRed :
            props.$trend === 'down' ? props.theme.colors.success :
                props.theme.colors.textSecondary
    };
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-weight: 500;
`;

const ActionCard = styled.div`
  background: ${props => props.theme.colors.primary}10;
  border: 1px solid ${props => props.theme.colors.primary}30;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
`;

const ActionTitle = styled.h4`
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ActionDescription = styled.p`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  line-height: 1.6;
  margin: 0;
`;

const ChartContainer = styled.div`
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 12px;
  padding: 20px;
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.textSecondary};
  font-size: 14px;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 24px;
`;

const ActionButton = styled.button<{ $variant?: 'primary' | 'secondary' }>`
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
  
  ${props => props.$variant === 'primary' ? `
    background: ${props.theme.colors.primary};
    color: white;
    
    &:hover {
      background: ${props.theme.colors.primaryDark};
      transform: translateY(-1px);
    }
  ` : `
    background: transparent;
    color: ${props.theme.colors.primary};
    border: 1px solid ${props.theme.colors.primary};
    
    &:hover {
      background: ${props.theme.colors.primary}10;
    }
  `}
`;

export const DenialDetailsModal: React.FC<DenialDetailsModalProps> = ({ isOpen, onClose, data }) => {
    const toast = useToastContext();
    const [isLoading, setIsLoading] = useState(false);

    // Mock data for demonstration
    const denialReasons = [
        { reason: data?.topReason || 'Prior authorization missing', count: 156, percentage: 45, trend: 'up' as const },
        { reason: 'Invalid modifier', count: 89, percentage: 26, trend: 'stable' as const },
        { reason: 'Timely filing', count: 67, percentage: 19, trend: 'down' as const },
        { reason: 'Duplicate claim', count: 34, percentage: 10, trend: 'down' as const },
    ];

    const handleExportData = () => {
        toast.info('Exporting data...', 'Preparing denial analysis report');
        setTimeout(() => {
            toast.success('Export complete', 'Denial analysis report downloaded');
        }, 2000);
    };

    const handleCreateAppeal = () => {
        toast.info('Creating appeal template...', 'Generating appeal letter for top denial reasons');
        onClose();
        // In a real app, this would navigate to the appeals management page
    };

    if (!data) return null;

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
                            <ModalTitle>
                                <FaChartBar />
                                Denial Analysis: {data.payer} - {data.state}
                            </ModalTitle>
                            <CloseButton onClick={onClose}>
                                <FaTimes />
                            </CloseButton>
                        </ModalHeader>

                        <ModalBody>
                            {/* Key Metrics */}
                            <MetricsGrid>
                                <MetricCard>
                                    <MetricIcon $color={data.value > 50 ? '#DC3545' : '#FFB000'}>
                                        <FaExclamationTriangle />
                                    </MetricIcon>
                                    <MetricValue>{data.value}%</MetricValue>
                                    <MetricLabel>Denial Rate</MetricLabel>
                                </MetricCard>

                                <MetricCard>
                                    <MetricIcon>
                                        <FaClipboardList />
                                    </MetricIcon>
                                    <MetricValue>{data.denialCount}</MetricValue>
                                    <MetricLabel>Total Denials</MetricLabel>
                                </MetricCard>

                                <MetricCard>
                                    <MetricIcon $color={
                                        data.trend === 'up' ? '#DC3545' :
                                            data.trend === 'down' ? '#00A86B' :
                                                '#64748B'
                                    }>
                                        {data.trend === 'up' ? <FaArrowUp /> :
                                            data.trend === 'down' ? <FaArrowDown /> :
                                                <FaEquals />}
                                    </MetricIcon>
                                    <MetricValue>
                                        {data.trend === 'up' ? '+12%' :
                                            data.trend === 'down' ? '-8%' :
                                                '0%'}
                                    </MetricValue>
                                    <MetricLabel>30-Day Trend</MetricLabel>
                                </MetricCard>

                                <MetricCard>
                                    <MetricIcon $color="#FFB000">
                                        <FaDollarSign />
                                    </MetricIcon>
                                    <MetricValue>${Math.round(data.denialCount * 2.5)}K</MetricValue>
                                    <MetricLabel>Revenue Impact</MetricLabel>
                                </MetricCard>
                            </MetricsGrid>

                            {/* Denial Reasons Breakdown */}
                            <Section>
                                <SectionTitle>
                                    <SectionIcon>
                                        <FaClipboardList />
                                    </SectionIcon>
                                    Top Denial Reasons
                                </SectionTitle>
                                <DenialReasonsTable>
                                    <TableHeader>
                                        <div>Denial Reason</div>
                                        <div style={{ textAlign: 'center' }}>Count</div>
                                        <div style={{ textAlign: 'center' }}>Percentage</div>
                                        <div style={{ textAlign: 'center' }}>Trend</div>
                                    </TableHeader>
                                    {denialReasons.map((reason, index) => (
                                        <TableRow key={index}>
                                            <ReasonText>{reason.reason}</ReasonText>
                                            <CountText>{reason.count}</CountText>
                                            <PercentageText>{reason.percentage}%</PercentageText>
                                            <TrendIndicator $trend={reason.trend}>
                                                {reason.trend === 'up' ? <FaArrowUp size={12} /> :
                                                    reason.trend === 'down' ? <FaArrowDown size={12} /> :
                                                        <FaEquals size={12} />}
                                                {reason.trend === 'up' ? 'Rising' :
                                                    reason.trend === 'down' ? 'Falling' :
                                                        'Stable'}
                                            </TrendIndicator>
                                        </TableRow>
                                    ))}
                                </DenialReasonsTable>
                            </Section>

                            {/* Trend Analysis */}
                            <Section>
                                <SectionTitle>
                                    <SectionIcon>
                                        <FaChartLine />
                                    </SectionIcon>
                                    30-Day Trend Analysis
                                </SectionTitle>
                                <ChartContainer>
                                    {/* In a real implementation, this would be a chart component */}
                                    <div>Interactive trend chart would be displayed here</div>
                                </ChartContainer>
                            </Section>

                            {/* Recommended Actions */}
                            <Section>
                                <SectionTitle>
                                    <SectionIcon>
                                        <FaLightbulb />
                                    </SectionIcon>
                                    Recommended Actions
                                </SectionTitle>

                                <ActionCard>
                                    <ActionTitle>
                                        <FaExclamationTriangle />
                                        Address Prior Authorization Issues
                                    </ActionTitle>
                                    <ActionDescription>
                                        45% of denials are due to missing prior authorizations. Implement automated
                                        prior auth checking to reduce these denials by up to 80%.
                                    </ActionDescription>
                                </ActionCard>

                                <ActionCard>
                                    <ActionTitle>
                                        <FaCalendarAlt />
                                        Improve Timely Filing Compliance
                                    </ActionTitle>
                                    <ActionDescription>
                                        Set up automated alerts for claims approaching filing deadlines. This could
                                        prevent approximately 67 denials per month.
                                    </ActionDescription>
                                </ActionCard>

                                <ActionCard>
                                    <ActionTitle>
                                        <FaChartBar />
                                        Payer-Specific Training
                                    </ActionTitle>
                                    <ActionDescription>
                                        {data.payer} has specific requirements that differ from other payers.
                                        Schedule targeted training for staff handling {data.payer} claims.
                                    </ActionDescription>
                                </ActionCard>
                            </Section>

                            <ButtonGroup>
                                <ActionButton $variant="primary" onClick={handleCreateAppeal}>
                                    Create Appeal Template
                                </ActionButton>
                                <ActionButton $variant="secondary" onClick={handleExportData}>
                                    Export Analysis
                                </ActionButton>
                            </ButtonGroup>
                        </ModalBody>
                    </ModalContainer>
                </ModalOverlay>
            )}
        </AnimatePresence>
    );
};

export default DenialDetailsModal;