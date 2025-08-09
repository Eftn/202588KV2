import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FaCheckCircle,
    FaClock,
    FaExclamationCircle,
    FaChartPie,
    FaArrowRight,
    FaFileAlt,
    FaDollarSign,
    FaCalendarAlt,
    FaArrowUp
} from 'react-icons/fa';
import { useToastContext } from '../contexts/ToastContext';

interface ClaimData {
    status: 'open' | 'closed' | 'active' | 'pending';
    count: number;
    value: number;
    trend: number; // percentage change
    avgProcessingTime?: number; // in days
}

interface ClaimsVisualizationProps {
    data?: {
        open: ClaimData;
        closed: ClaimData;
        active: ClaimData;
        pending: ClaimData;
    };
    onClaimTypeClick?: (type: string) => void;
}

const Container = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: 16px;
  padding: 32px;
  border: 1px solid ${props => props.theme.colors.border};
  margin-bottom: 32px;
  box-shadow: ${props => props.theme.shadows.sm};
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28px;
`;

const Title = styled.h3`
  font-size: 24px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const TitleIcon = styled.div`
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}15, ${props => props.theme.colors.accentCyan}15);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.primary};
`;

const ClaimsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
`;

const ClaimCard = styled(motion.div) <{ $status: string }>`
  background: ${props => props.theme.colors.background};
  border: 2px solid ${props => {
        switch (props.$status) {
            case 'open': return props.theme.colors.warningOrange;
            case 'closed': return props.theme.colors.successGreen;
            case 'active': return props.theme.colors.primary;
            case 'pending': return props.theme.colors.payerGold;
            default: return props.theme.colors.border;
        }
    }}20;
  border-radius: 12px;
  padding: 24px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: ${props => {
        switch (props.$status) {
            case 'open': return props.theme.colors.warningOrange;
            case 'closed': return props.theme.colors.successGreen;
            case 'active': return props.theme.colors.primary;
            case 'pending': return props.theme.colors.payerGold;
            default: return props.theme.colors.border;
        }
    }};
  }

  &:hover {
    transform: translateY(-4px);
    box-shadow: ${props => props.theme.shadows.md};
    border-color: ${props => {
        switch (props.$status) {
            case 'open': return props.theme.colors.warningOrange;
            case 'closed': return props.theme.colors.successGreen;
            case 'active': return props.theme.colors.primary;
            case 'pending': return props.theme.colors.payerGold;
            default: return props.theme.colors.border;
        }
    }}40;
  }
`;

const CardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const StatusIcon = styled.div<{ $status: string }>`
  width: 48px;
  height: 48px;
  background: ${props => {
        switch (props.$status) {
            case 'open': return props.theme.colors.warningOrange;
            case 'closed': return props.theme.colors.successGreen;
            case 'active': return props.theme.colors.primary;
            case 'pending': return props.theme.colors.payerGold;
            default: return props.theme.colors.border;
        }
    }}15;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => {
        switch (props.$status) {
            case 'open': return props.theme.colors.warningOrange;
            case 'closed': return props.theme.colors.successGreen;
            case 'active': return props.theme.colors.primary;
            case 'pending': return props.theme.colors.payerGold;
            default: return props.theme.colors.textSecondary;
        }
    }};
  font-size: 24px;
`;

const TrendBadge = styled.div<{ $positive: boolean }>`
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  background: ${props => props.$positive ? props.theme.colors.successGreen : props.theme.colors.errorRed}15;
  color: ${props => props.$positive ? props.theme.colors.successGreen : props.theme.colors.errorRed};
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
`;

const StatusLabel = styled.div`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 600;
  margin-bottom: 8px;
`;

const ClaimCount = styled.div`
  font-size: 32px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;

const ClaimValue = styled.div`
  font-size: 18px;
  font-weight: 500;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 16px;
`;

const MetricRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
  border-top: 1px solid ${props => props.theme.colors.border};
  font-size: 13px;
`;

const MetricLabel = styled.span`
  color: ${props => props.theme.colors.textSecondary};
  display: flex;
  align-items: center;
  gap: 6px;
`;

const MetricValue = styled.span`
  color: ${props => props.theme.colors.text};
  font-weight: 600;
`;

const SummarySection = styled.div`
  background: ${props => props.theme.colors.backgroundDark};
  border-radius: 12px;
  padding: 24px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 24px;
`;

const SummaryCard = styled.div`
  text-align: center;
`;

const SummaryIcon = styled.div`
  width: 56px;
  height: 56px;
  background: ${props => props.theme.colors.primary}15;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.primary};
  font-size: 28px;
  margin: 0 auto 12px;
`;

const SummaryValue = styled.div`
  font-size: 28px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;

const SummaryLabel = styled.div`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
`;

const ActionButton = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: transparent;
  color: ${props => props.theme.colors.primary};
  border: 1px solid ${props => props.theme.colors.primary};
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 12px;
  width: 100%;
  justify-content: center;

  &:hover {
    background: ${props => props.theme.colors.primary};
    color: white;
    transform: translateX(4px);
  }
`;

export const ClaimsVisualization: React.FC<ClaimsVisualizationProps> = ({
    data = {
        open: { status: 'open', count: 234, value: 1250000, trend: 12, avgProcessingTime: 3.5 },
        closed: { status: 'closed', count: 1892, value: 8750000, trend: -5, avgProcessingTime: 2.1 },
        active: { status: 'active', count: 456, value: 2340000, trend: 8, avgProcessingTime: 1.8 },
        pending: { status: 'pending', count: 89, value: 450000, trend: 15, avgProcessingTime: 5.2 }
    },
    onClaimTypeClick
}) => {
    const toast = useToastContext();
    const [selectedType, setSelectedType] = useState<string | null>(null);

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'open': return <FaExclamationCircle />;
            case 'closed': return <FaCheckCircle />;
            case 'active': return <FaClock />;
            case 'pending': return <FaFileAlt />;
            default: return <FaFileAlt />;
        }
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value);
    };

    const handleCardClick = (type: string) => {
        setSelectedType(type);
        toast.info(`Loading ${type} claims...`, `Fetching detailed ${type} claims data`);

        if (onClaimTypeClick) {
            onClaimTypeClick(type);
        }
    };

    const totalClaims = Object.values(data).reduce((sum, claim) => sum + claim.count, 0);
    const totalValue = Object.values(data).reduce((sum, claim) => sum + claim.value, 0);
    const avgProcessingTime = Object.values(data).reduce((sum, claim, _, arr) =>
        sum + (claim.avgProcessingTime || 0) / arr.length, 0
    );

    return (
        <Container
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
        >
            <Header>
                <Title>
                    <TitleIcon>
                        <FaChartPie />
                    </TitleIcon>
                    Claims Overview
                </Title>
            </Header>

            <ClaimsGrid>
                {Object.entries(data).map(([key, claim], index) => (
                    <ClaimCard
                        key={key}
                        $status={claim.status}
                        onClick={() => handleCardClick(key)}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <CardHeader>
                            <StatusIcon $status={claim.status}>
                                {getStatusIcon(claim.status)}
                            </StatusIcon>
                            <TrendBadge $positive={claim.trend < 0}>
                                <FaArrowUp style={{ transform: claim.trend < 0 ? 'rotate(180deg)' : 'none' }} />
                                {Math.abs(claim.trend)}%
                            </TrendBadge>
                        </CardHeader>

                        <StatusLabel>{claim.status} Claims</StatusLabel>
                        <ClaimCount>{claim.count.toLocaleString()}</ClaimCount>
                        <ClaimValue>{formatCurrency(claim.value)}</ClaimValue>

                        <MetricRow>
                            <MetricLabel>
                                <FaCalendarAlt />
                                Avg. Processing
                            </MetricLabel>
                            <MetricValue>{claim.avgProcessingTime?.toFixed(1)} days</MetricValue>
                        </MetricRow>

                        <ActionButton
                            whileHover={{ x: 4 }}
                            onClick={(e) => {
                                e.stopPropagation();
                                handleCardClick(key);
                            }}
                        >
                            View Details
                            <FaArrowRight />
                        </ActionButton>
                    </ClaimCard>
                ))}
            </ClaimsGrid>

            <SummarySection>
                <SummaryCard>
                    <SummaryIcon>
                        <FaFileAlt />
                    </SummaryIcon>
                    <SummaryValue>{totalClaims.toLocaleString()}</SummaryValue>
                    <SummaryLabel>Total Claims</SummaryLabel>
                </SummaryCard>

                <SummaryCard>
                    <SummaryIcon>
                        <FaDollarSign />
                    </SummaryIcon>
                    <SummaryValue>{formatCurrency(totalValue)}</SummaryValue>
                    <SummaryLabel>Total Value</SummaryLabel>
                </SummaryCard>

                <SummaryCard>
                    <SummaryIcon>
                        <FaClock />
                    </SummaryIcon>
                    <SummaryValue>{avgProcessingTime.toFixed(1)} days</SummaryValue>
                    <SummaryLabel>Avg. Processing Time</SummaryLabel>
                </SummaryCard>
            </SummarySection>
        </Container>
    );
};

export default ClaimsVisualization;