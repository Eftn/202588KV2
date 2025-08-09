import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FaChartBar, FaInfoCircle, FaArrowUp, FaArrowDown, FaEquals } from 'react-icons/fa';
import { useToastContext } from '../contexts/ToastContext';
import DenialDetailsModal from './DenialDetailsModal';
const HeatmapContainer = styled(motion.div) `
  background: ${props => props.theme.colors.surface};
  border-radius: 16px;
  padding: 32px;
  border: 1px solid ${props => props.theme.colors.border};
  margin-bottom: 32px;
  box-shadow: ${props => props.theme.shadows.sm};
`;
const HeatmapHeader = styled.div `
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 32px;
  flex-wrap: wrap;
  gap: 16px;
`;
const HeatmapTitle = styled.h3 `
  font-size: 24px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;
const HeatmapIcon = styled.div `
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}15, ${props => props.theme.colors.accentCyan}15);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.primary};
`;
const HeatmapGrid = styled.div `
  display: grid;
  grid-template-columns: 100px repeat(5, 1fr);
  gap: 8px;
  margin-top: 20px;
  
  @media (max-width: 768px) {
    grid-template-columns: 80px repeat(5, 1fr);
    gap: 4px;
  }
`;
const HeatmapLabel = styled.div `
  font-size: 13px;
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  padding: 8px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${props => props.theme.colors.backgroundDark};
  border-radius: 8px;
`;
const HeatmapCellStyled = styled(motion.button) `
  background: ${props => {
    const intensity = props.$intensity;
    // Using ClaimIQ color scheme
    if (intensity > 80)
        return props.theme.colors.errorRed;
    if (intensity > 60)
        return props.theme.colors.warningOrange;
    if (intensity > 40)
        return props.theme.colors.payerGold;
    if (intensity > 20)
        return props.theme.colors.accentCyan;
    return props.theme.colors.successGreen;
}};
  opacity: ${props => 0.7 + (props.$intensity / 100) * 0.3};
  border-radius: 12px;
  padding: 12px 8px;
  cursor: pointer;
  position: relative;
  transition: all 0.3s ease;
  min-height: 60px;
  min-width: 60px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 2px solid transparent;
  outline: none;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
    border-color: ${props => props.theme.colors.primary};
    opacity: 1;
  }

  &:active {
    transform: translateY(0);
  }

  &:focus {
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 0 3px ${props => props.theme.colors.primary}20;
  }

  @media (max-width: 768px) {
    min-height: 50px;
    min-width: 50px;
    padding: 8px 4px;
  }
`;
const CellValue = styled.div `
  font-size: 18px;
  font-weight: 700;
  color: white;
  margin-bottom: 2px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  
  @media (max-width: 768px) {
    font-size: 16px;
  }
`;
const CellLabel = styled.div `
  font-size: 11px;
  color: white;
  opacity: 0.95;
  text-align: center;
  font-weight: 500;
  
  @media (max-width: 768px) {
    font-size: 10px;
  }
`;
const Tooltip = styled(motion.div) `
  position: absolute;
  bottom: calc(100% + 12px);
  left: 50%;
  transform: translateX(-50%);
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 12px;
  padding: 16px;
  box-shadow: ${props => props.theme.shadows.lg};
  z-index: 100;
  white-space: nowrap;
  pointer-events: none;
  min-width: 200px;

  &::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border: 8px solid transparent;
    border-top-color: ${props => props.theme.colors.surface};
  }

  &::before {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border: 9px solid transparent;
    border-top-color: ${props => props.theme.colors.border};
    z-index: -1;
  }
`;
const TooltipRow = styled.div `
  font-size: 13px;
  color: ${props => props.theme.colors.text};
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  gap: 8px;

  &:last-child {
    margin-bottom: 0;
  }

  strong {
    color: ${props => props.theme.colors.primary};
    font-weight: 600;
  }
`;
const TrendIcon = styled.span `
  color: ${props => props.$trend === 'up' ? props.theme.colors.errorRed :
    props.$trend === 'down' ? props.theme.colors.successGreen :
        props.theme.colors.textSecondary};
  display: inline-flex;
  align-items: center;
`;
const FilterBar = styled.div `
  display: flex;
  gap: 12px;
  align-items: center;
`;
const FilterButton = styled.button `
  padding: 10px 20px;
  background: ${props => props.$active ? props.theme.colors.primary : 'transparent'};
  color: ${props => props.$active ? 'white' : props.theme.colors.textSecondary};
  border: 1px solid ${props => props.$active ? props.theme.colors.primary : props.theme.colors.border};
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.$active ? props.theme.colors.primaryDark : props.theme.colors.backgroundLight};
    color: ${props => props.$active ? 'white' : props.theme.colors.text};
    border-color: ${props => props.theme.colors.primary};
  }

  &:focus {
    outline: none;
    box-shadow: 0 0 0 3px ${props => props.theme.colors.primary}20;
  }
`;
const InfoText = styled.div `
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
`;
const LoadingOverlay = styled(motion.div) `
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16px;
  z-index: 10;
`;
const LoadingSpinner = styled(motion.div) `
  width: 40px;
  height: 40px;
  border: 3px solid ${props => props.theme.colors.border};
  border-top-color: ${props => props.theme.colors.primary};
  border-radius: 50%;
`;
export const DenialsHeatmap = () => {
    const toast = useToastContext();
    const [timeRange, setTimeRange] = useState('30d');
    const [selectedCell, setSelectedCell] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [hoveredCell, setHoveredCell] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    // Mock data for heatmap
    const states = ['TX', 'CA', 'FL', 'NY', 'IL'];
    const payers = ['BCBS', 'UHC', 'Aetna', 'Cigna', 'Humana'];
    const heatmapData = [
        // High denial regions (for demo)
        { payer: 'BCBS', state: 'TX', value: 85, denialCount: 342, topReason: 'Prior authorization missing', trend: 'up' },
        { payer: 'UHC', state: 'FL', value: 78, denialCount: 289, topReason: 'Invalid modifier', trend: 'up' },
        { payer: 'Aetna', state: 'CA', value: 72, denialCount: 256, topReason: 'Duplicate claim', trend: 'stable' },
        // Medium denial regions
        { payer: 'Cigna', state: 'NY', value: 45, denialCount: 156, topReason: 'Timely filing', trend: 'down' },
        { payer: 'Humana', state: 'IL', value: 42, denialCount: 134, topReason: 'Medical necessity', trend: 'stable' },
        // Generate rest of the data
        ...states.flatMap(state => payers.map(payer => {
            // Skip if already defined above
            if ((payer === 'BCBS' && state === 'TX') ||
                (payer === 'UHC' && state === 'FL') ||
                (payer === 'Aetna' && state === 'CA') ||
                (payer === 'Cigna' && state === 'NY') ||
                (payer === 'Humana' && state === 'IL')) {
                return null;
            }
            const value = Math.floor(Math.random() * 40) + 10;
            return {
                payer,
                state,
                value,
                denialCount: Math.floor(value * 3.5),
                topReason: ['Coverage terminated', 'Invalid CPT', 'No referral', 'Out of network'][Math.floor(Math.random() * 4)],
                trend: ['up', 'down', 'stable'][Math.floor(Math.random() * 3)]
            };
        }).filter(Boolean))
    ];
    const handleCellClick = (cell) => {
        setSelectedCell(cell);
        setIsModalOpen(true);
        toast.info(`Opening denial details`, `${cell.payer} in ${cell.state} - ${cell.denialCount} denials`);
    };
    const handleTimeRangeChange = (range) => {
        setIsLoading(true);
        setTimeRange(range);
        toast.info('Updating data...', `Loading ${range === '7d' ? '7 days' : range === '30d' ? '30 days' : '90 days'} of denial data`);
        // Simulate loading
        setTimeout(() => {
            setIsLoading(false);
            toast.success('Data updated', 'Heatmap refreshed with new time range');
        }, 1500);
    };
    const getCellData = (payer, state) => {
        return heatmapData.find(d => d.payer === payer && d.state === state);
    };
    const getIntensityColor = (value) => {
        if (value > 80)
            return '#DC3545';
        if (value > 60)
            return '#FFB000';
        if (value > 40)
            return '#FFB000';
        if (value > 20)
            return '#00B4D8';
        return '#00A86B';
    };
    return (_jsxs(_Fragment, { children: [_jsxs(HeatmapContainer, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.2 }, children: [_jsxs(HeatmapHeader, { children: [_jsxs(HeatmapTitle, { children: [_jsx(HeatmapIcon, { children: _jsx(FaChartBar, {}) }), "Denials Heatmap by Payer & State"] }), _jsxs(FilterBar, { children: [_jsx(FilterButton, { "$active": timeRange === '7d', onClick: () => handleTimeRangeChange('7d'), "aria-label": "View 7 days of data", children: "7 Days" }), _jsx(FilterButton, { "$active": timeRange === '30d', onClick: () => handleTimeRangeChange('30d'), "aria-label": "View 30 days of data", children: "30 Days" }), _jsx(FilterButton, { "$active": timeRange === '90d', onClick: () => handleTimeRangeChange('90d'), "aria-label": "View 90 days of data", children: "90 Days" }), _jsxs(InfoText, { children: [_jsx(FaInfoCircle, {}), "Click any cell for detailed analysis"] })] })] }), _jsxs("div", { style: { position: 'relative' }, children: [_jsxs(HeatmapGrid, { children: [_jsx("div", {}), states.map(state => (_jsx(HeatmapLabel, { children: state }, state))), payers.map(payer => (_jsxs(React.Fragment, { children: [_jsx(HeatmapLabel, { children: payer }), states.map(state => {
                                                const cellData = getCellData(payer, state);
                                                if (!cellData)
                                                    return _jsx("div", {}, `${payer}-${state}`);
                                                const cellKey = `${payer}-${state}`;
                                                const isHovered = hoveredCell === cellKey;
                                                return (_jsxs("div", { style: { position: 'relative' }, children: [_jsxs(HeatmapCellStyled, { "$intensity": cellData.value, onClick: () => handleCellClick(cellData), onMouseEnter: () => setHoveredCell(cellKey), onMouseLeave: () => setHoveredCell(null), whileHover: { scale: 1.05 }, whileTap: { scale: 0.95 }, "aria-label": `${payer} ${state}: ${cellData.value}% denial rate, ${cellData.denialCount} denials`, children: [_jsxs(CellValue, { children: [cellData.value, "%"] }), _jsx(CellLabel, { children: cellData.denialCount })] }), _jsx(AnimatePresence, { children: isHovered && (_jsxs(Tooltip, { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 10 }, transition: { duration: 0.2 }, children: [_jsx(TooltipRow, { children: _jsxs("strong", { children: [payer, " - ", state] }) }), _jsxs(TooltipRow, { children: ["Denial Rate: ", _jsxs("strong", { children: [cellData.value, "%"] })] }), _jsxs(TooltipRow, { children: ["Total Denials: ", _jsx("strong", { children: cellData.denialCount })] }), _jsxs(TooltipRow, { children: ["Top Reason: ", cellData.topReason] }), _jsxs(TooltipRow, { children: ["Trend:", _jsx(TrendIcon, { "$trend": cellData.trend, children: cellData.trend === 'up' ? _jsxs(_Fragment, { children: [_jsx(FaArrowUp, { size: 12 }), " Rising"] }) :
                                                                                    cellData.trend === 'down' ? _jsxs(_Fragment, { children: [_jsx(FaArrowDown, { size: 12 }), " Falling"] }) :
                                                                                        _jsxs(_Fragment, { children: [_jsx(FaEquals, { size: 12 }), " Stable"] }) })] })] })) })] }, cellKey));
                                            })] }, payer)))] }), _jsx(AnimatePresence, { children: isLoading && (_jsx(LoadingOverlay, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, children: _jsx(LoadingSpinner, { animate: { rotate: 360 }, transition: { duration: 1, repeat: Infinity, ease: "linear" } }) })) })] })] }), _jsx(DenialDetailsModal, { isOpen: isModalOpen, onClose: () => setIsModalOpen(false), data: selectedCell })] }));
};
export default DenialsHeatmap;
