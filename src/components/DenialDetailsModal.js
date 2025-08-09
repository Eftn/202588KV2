import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaChartLine, FaExclamationTriangle, FaArrowUp, FaArrowDown, FaEquals, FaClipboardList, FaLightbulb, FaChartBar, FaCalendarAlt, FaDollarSign } from 'react-icons/fa';
import { useToastContext } from '../contexts/ToastContext';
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
const ModalContainer = styled(motion.div) `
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
  padding: 24px 32px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: ${props => props.theme.colors.background};
`;
const ModalTitle = styled.h2 `
  font-size: 24px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;
const CloseButton = styled.button `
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
const ModalBody = styled.div `
  padding: 32px;
  overflow-y: auto;
  flex: 1;
`;
const MetricsGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
`;
const MetricCard = styled.div `
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 12px;
  padding: 20px;
  text-align: center;
`;
const MetricIcon = styled.div `
  font-size: 24px;
  color: ${props => props.$color || props.theme.colors.primary};
  margin-bottom: 12px;
`;
const MetricValue = styled.div `
  font-size: 28px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;
const MetricLabel = styled.div `
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;
const Section = styled.div `
  margin-bottom: 32px;
`;
const SectionTitle = styled.h3 `
  font-size: 20px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
`;
const SectionIcon = styled.div `
  width: 36px;
  height: 36px;
  background: ${props => props.theme.colors.primary}15;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.primary};
`;
const DenialReasonsTable = styled.div `
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 12px;
  overflow: hidden;
`;
const TableHeader = styled.div `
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
const TableRow = styled.div `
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
const ReasonText = styled.div `
  font-weight: 500;
  color: ${props => props.theme.colors.text};
`;
const CountText = styled.div `
  text-align: center;
  color: ${props => props.theme.colors.text};
`;
const PercentageText = styled.div `
  text-align: center;
  color: ${props => props.theme.colors.textSecondary};
`;
const TrendIndicator = styled.div `
  text-align: center;
  color: ${props => props.$trend === 'up' ? props.theme.colors.errorRed :
    props.$trend === 'down' ? props.theme.colors.success :
        props.theme.colors.textSecondary};
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-weight: 500;
`;
const ActionCard = styled.div `
  background: ${props => props.theme.colors.primary}10;
  border: 1px solid ${props => props.theme.colors.primary}30;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
`;
const ActionTitle = styled.h4 `
  font-size: 16px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
`;
const ActionDescription = styled.p `
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  line-height: 1.6;
  margin: 0;
`;
const ChartContainer = styled.div `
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
const ButtonGroup = styled.div `
  display: flex;
  gap: 12px;
  margin-top: 24px;
`;
const ActionButton = styled.button `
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
export const DenialDetailsModal = ({ isOpen, onClose, data }) => {
    const toast = useToastContext();
    const [isLoading, setIsLoading] = useState(false);
    // Mock data for demonstration
    const denialReasons = [
        { reason: data?.topReason || 'Prior authorization missing', count: 156, percentage: 45, trend: 'up' },
        { reason: 'Invalid modifier', count: 89, percentage: 26, trend: 'stable' },
        { reason: 'Timely filing', count: 67, percentage: 19, trend: 'down' },
        { reason: 'Duplicate claim', count: 34, percentage: 10, trend: 'down' },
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
    if (!data)
        return null;
    return (_jsx(AnimatePresence, { children: isOpen && (_jsx(ModalOverlay, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: onClose, children: _jsxs(ModalContainer, { initial: { scale: 0.9, opacity: 0 }, animate: { scale: 1, opacity: 1 }, exit: { scale: 0.9, opacity: 0 }, transition: { type: 'spring', damping: 25, stiffness: 300 }, onClick: (e) => e.stopPropagation(), children: [_jsxs(ModalHeader, { children: [_jsxs(ModalTitle, { children: [_jsx(FaChartBar, {}), "Denial Analysis: ", data.payer, " - ", data.state] }), _jsx(CloseButton, { onClick: onClose, children: _jsx(FaTimes, {}) })] }), _jsxs(ModalBody, { children: [_jsxs(MetricsGrid, { children: [_jsxs(MetricCard, { children: [_jsx(MetricIcon, { "$color": data.value > 50 ? '#DC3545' : '#FFB000', children: _jsx(FaExclamationTriangle, {}) }), _jsxs(MetricValue, { children: [data.value, "%"] }), _jsx(MetricLabel, { children: "Denial Rate" })] }), _jsxs(MetricCard, { children: [_jsx(MetricIcon, { children: _jsx(FaClipboardList, {}) }), _jsx(MetricValue, { children: data.denialCount }), _jsx(MetricLabel, { children: "Total Denials" })] }), _jsxs(MetricCard, { children: [_jsx(MetricIcon, { "$color": data.trend === 'up' ? '#DC3545' :
                                                    data.trend === 'down' ? '#00A86B' :
                                                        '#64748B', children: data.trend === 'up' ? _jsx(FaArrowUp, {}) :
                                                    data.trend === 'down' ? _jsx(FaArrowDown, {}) :
                                                        _jsx(FaEquals, {}) }), _jsx(MetricValue, { children: data.trend === 'up' ? '+12%' :
                                                    data.trend === 'down' ? '-8%' :
                                                        '0%' }), _jsx(MetricLabel, { children: "30-Day Trend" })] }), _jsxs(MetricCard, { children: [_jsx(MetricIcon, { "$color": "#FFB000", children: _jsx(FaDollarSign, {}) }), _jsxs(MetricValue, { children: ["$", Math.round(data.denialCount * 2.5), "K"] }), _jsx(MetricLabel, { children: "Revenue Impact" })] })] }), _jsxs(Section, { children: [_jsxs(SectionTitle, { children: [_jsx(SectionIcon, { children: _jsx(FaClipboardList, {}) }), "Top Denial Reasons"] }), _jsxs(DenialReasonsTable, { children: [_jsxs(TableHeader, { children: [_jsx("div", { children: "Denial Reason" }), _jsx("div", { style: { textAlign: 'center' }, children: "Count" }), _jsx("div", { style: { textAlign: 'center' }, children: "Percentage" }), _jsx("div", { style: { textAlign: 'center' }, children: "Trend" })] }), denialReasons.map((reason, index) => (_jsxs(TableRow, { children: [_jsx(ReasonText, { children: reason.reason }), _jsx(CountText, { children: reason.count }), _jsxs(PercentageText, { children: [reason.percentage, "%"] }), _jsxs(TrendIndicator, { "$trend": reason.trend, children: [reason.trend === 'up' ? _jsx(FaArrowUp, { size: 12 }) :
                                                                reason.trend === 'down' ? _jsx(FaArrowDown, { size: 12 }) :
                                                                    _jsx(FaEquals, { size: 12 }), reason.trend === 'up' ? 'Rising' :
                                                                reason.trend === 'down' ? 'Falling' :
                                                                    'Stable'] })] }, index)))] })] }), _jsxs(Section, { children: [_jsxs(SectionTitle, { children: [_jsx(SectionIcon, { children: _jsx(FaChartLine, {}) }), "30-Day Trend Analysis"] }), _jsx(ChartContainer, { children: _jsx("div", { children: "Interactive trend chart would be displayed here" }) })] }), _jsxs(Section, { children: [_jsxs(SectionTitle, { children: [_jsx(SectionIcon, { children: _jsx(FaLightbulb, {}) }), "Recommended Actions"] }), _jsxs(ActionCard, { children: [_jsxs(ActionTitle, { children: [_jsx(FaExclamationTriangle, {}), "Address Prior Authorization Issues"] }), _jsx(ActionDescription, { children: "45% of denials are due to missing prior authorizations. Implement automated prior auth checking to reduce these denials by up to 80%." })] }), _jsxs(ActionCard, { children: [_jsxs(ActionTitle, { children: [_jsx(FaCalendarAlt, {}), "Improve Timely Filing Compliance"] }), _jsx(ActionDescription, { children: "Set up automated alerts for claims approaching filing deadlines. This could prevent approximately 67 denials per month." })] }), _jsxs(ActionCard, { children: [_jsxs(ActionTitle, { children: [_jsx(FaChartBar, {}), "Payer-Specific Training"] }), _jsxs(ActionDescription, { children: [data.payer, " has specific requirements that differ from other payers. Schedule targeted training for staff handling ", data.payer, " claims."] })] })] }), _jsxs(ButtonGroup, { children: [_jsx(ActionButton, { "$variant": "primary", onClick: handleCreateAppeal, children: "Create Appeal Template" }), _jsx(ActionButton, { "$variant": "secondary", onClick: handleExportData, children: "Export Analysis" })] })] })] }) })) }));
};
export default DenialDetailsModal;
