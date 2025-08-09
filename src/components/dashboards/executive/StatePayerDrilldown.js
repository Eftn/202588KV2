import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import styled, { keyframes } from 'styled-components';
import { kokaviyahsGuardDataService } from '../../../services/KokaviyahsGuardDataService';
import { FiTrendingUp, FiTrendingDown, FiActivity, FiClock, FiDollarSign, FiFileText } from 'react-icons/fi';
const fadeIn = keyframes `
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;
const pulse = keyframes `
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
`;
const DrilldownContainer = styled.div `
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 16px;
  height: 350px;
`;
const SelectionPanel = styled.div `
  overflow-y: auto;
  padding-right: 8px;
  
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 3px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #888;
    border-radius: 3px;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: #555;
  }
`;
const DetailsPanel = styled.div `
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  align-content: start;
  overflow-y: auto;
  padding-right: 8px;
  
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 3px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #888;
    border-radius: 3px;
  }
`;
const SelectableItem = styled.div `
  padding: 12px 16px;
  margin-bottom: 8px;
  border-radius: 10px;
  cursor: pointer;
  background: ${props => props.$selected
    ? 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)'
    : props.$darkMode ? '#374151' : '#f9fafb'};
  border: 2px solid ${props => props.$selected ? 'transparent' : props.$darkMode ? '#4b5563' : '#e5e7eb'};
  transition: all 0.3s ease;
  animation: ${fadeIn} 0.3s ease-out;
  color: ${props => props.$selected ? 'white' : props.$darkMode ? '#e5e7eb' : '#374151'};

  &:hover {
    transform: translateX(4px);
    box-shadow: 0 4px 12px ${props => props.$selected ? 'rgba(99, 102, 241, 0.3)' : 'rgba(0, 0, 0, 0.1)'};
    border-color: ${props => props.$selected ? 'transparent' : '#6366f1'};
  }
`;
const MetricCard = styled.div `
  background: ${props => props.$darkMode
    ? 'linear-gradient(135deg, #1f2937 0%, #111827 100%)'
    : 'linear-gradient(135deg, #ffffff 0%, #f9fafb 100%)'};
  padding: 16px;
  border-radius: 12px;
  position: relative;
  overflow: hidden;
  border: 1px solid ${props => props.$darkMode ? '#374151' : '#e5e7eb'};
  transition: all 0.3s ease;
  cursor: pointer;
  animation: ${fadeIn} 0.4s ease-out;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px ${props => props.$color ? `${props.$color}30` : 'rgba(0, 0, 0, 0.1)'};
    border-color: ${props => props.$color || '#6366f1'};
  }
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: ${props => props.$color
    ? `linear-gradient(90deg, ${props.$color} 0%, ${props.$color}dd 100%)`
    : 'linear-gradient(90deg, #6366f1 0%, #8b5cf6 100%)'};
    animation: ${pulse} 2s ease-in-out infinite;
  }
`;
const MetricIcon = styled.div `
  width: 40px;
  height: 40px;
  background: ${props => props.$color ? `${props.$color}20` : '#6366f120'};
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.$color || '#6366f1'};
  font-size: 20px;
  margin-bottom: 12px;
`;
const MetricLabel = styled.div `
  font-size: 12px;
  color: ${props => props.$darkMode ? '#9ca3af' : '#6b7280'};
  margin-bottom: 4px;
  font-weight: 500;
`;
const MetricValue = styled.div `
  font-size: 20px;
  font-weight: 700;
  color: ${props => props.$color || (props.$darkMode ? '#ffffff' : '#1f2937')};
  transition: all 0.3s ease;
`;
const LiveIndicator = styled.span `
  display: inline-block;
  width: 8px;
  height: 8px;
  background-color: #4caf50;
  border-radius: 50%;
  margin-left: 8px;
  animation: blink 2s infinite;
  
  @keyframes blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
  }
`;
export const StatePayerDrilldown = () => {
    const [selectedState, setSelectedState] = useState('CA');
    const [selectedPayer, setSelectedPayer] = useState('');
    const [states, setStates] = useState([]);
    const [payers, setPayers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [lastUpdate, setLastUpdate] = useState(new Date());
    useEffect(() => {
        // Initialize data
        const initializeData = () => {
            const stateData = kokaviyahsGuardDataService.getData('statePerformance') || [];
            const payerData = kokaviyahsGuardDataService.getData('payerPerformance') || [];
            if (stateData.length > 0 && payerData.length > 0) {
                setStates(stateData);
                setPayers(payerData);
                setIsLoading(false);
            }
        };
        // Subscribe to updates
        const handleStateUpdate = (data) => {
            setStates(data);
            setLastUpdate(new Date());
        };
        const handlePayerUpdate = (data) => {
            setPayers(data);
            setLastUpdate(new Date());
        };
        initializeData();
        kokaviyahsGuardDataService.subscribe('statePerformance', handleStateUpdate);
        kokaviyahsGuardDataService.subscribe('payerPerformance', handlePayerUpdate);
        return () => {
            kokaviyahsGuardDataService.unsubscribe('statePerformance', handleStateUpdate);
            kokaviyahsGuardDataService.unsubscribe('payerPerformance', handlePayerUpdate);
        };
    }, []);
    const selectedStateData = states.find(s => s.state === selectedState);
    const selectedPayerData = selectedPayer ? payers.find(p => p.payer === selectedPayer) : null;
    if (isLoading) {
        return (_jsxs(Card, { className: "w-full", children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: "State & Payer Performance Drilldown" }) }), _jsx(CardContent, { children: _jsx("div", { className: "flex items-center justify-center h-96", children: _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" }), _jsx("p", { className: "mt-4 text-gray-600", children: "Loading real-time performance data..." })] }) }) })] }));
    }
    return (_jsxs(Card, { className: "w-full", children: [_jsx(CardHeader, { children: _jsxs(CardTitle, { children: ["State & Payer Performance Drilldown", _jsx(LiveIndicator, {}), _jsxs("span", { className: "text-xs font-normal ml-2 text-green-600", children: ["Live \u2022 ", lastUpdate.toLocaleTimeString()] })] }) }), _jsxs(CardContent, { children: [_jsxs(DrilldownContainer, { children: [_jsxs(SelectionPanel, { children: [_jsxs("h4", { style: { marginBottom: '12px', display: 'flex', alignItems: 'center' }, children: ["Select State", _jsx("span", { style: { fontSize: '10px', marginLeft: '8px', color: '#666' }, children: "Real-time data" })] }), states.map(state => (_jsxs(SelectableItem, { "$selected": selectedState === state.state, "$darkMode": false, onClick: () => {
                                            setSelectedState(state.state);
                                            setSelectedPayer('');
                                        }, children: [_jsx("div", { style: { fontWeight: 600 }, children: state.state }), _jsxs("div", { style: { fontSize: '12px', color: '#666' }, children: [state.totalClaims.toLocaleString(), " claims", _jsxs("span", { style: {
                                                            marginLeft: '8px',
                                                            color: state.denialRate > 0.15 ? '#f44336' : '#4caf50'
                                                        }, children: [(state.denialRate * 100).toFixed(1), "%"] })] })] }, state.state))), selectedState && (_jsxs(_Fragment, { children: [_jsxs("h4", { style: { marginTop: '20px', marginBottom: '12px', display: 'flex', alignItems: 'center' }, children: ["Select Payer", _jsx("span", { style: { fontSize: '10px', marginLeft: '8px', color: '#666' }, children: "Live metrics" })] }), payers.map(payer => (_jsxs(SelectableItem, { "$selected": selectedPayer === payer.payer, "$darkMode": false, onClick: () => setSelectedPayer(payer.payer), children: [_jsx("div", { style: { fontWeight: 600 }, children: payer.payer }), _jsxs("div", { style: { fontSize: '12px', color: '#666' }, children: [payer.claimVolume.toLocaleString(), " claims", _jsx("span", { style: {
                                                                    marginLeft: '8px',
                                                                    padding: '2px 6px',
                                                                    borderRadius: '12px',
                                                                    fontSize: '10px',
                                                                    backgroundColor: payer.contractStatus === 'Active' ? '#e8f5e9' : '#fff3e0',
                                                                    color: payer.contractStatus === 'Active' ? '#2e7d32' : '#ef6c00'
                                                                }, children: payer.contractStatus })] })] }, payer.payer)))] }))] }), _jsxs(DetailsPanel, { children: [selectedStateData && (_jsxs(_Fragment, { children: [_jsxs(MetricCard, { "$color": "#3b82f6", "$darkMode": false, children: [_jsx(MetricIcon, { "$color": "#3b82f6", children: _jsx(FiFileText, {}) }), _jsx(MetricLabel, { children: "Total Claims" }), _jsx(MetricValue, { children: selectedStateData.totalClaims.toLocaleString() })] }), _jsxs(MetricCard, { "$color": selectedStateData.denialRate > 0.15 ? '#ef4444' : '#10b981', "$darkMode": false, children: [_jsx(MetricIcon, { "$color": selectedStateData.denialRate > 0.15 ? '#ef4444' : '#10b981', children: selectedStateData.denialRate > 0.15 ? _jsx(FiTrendingUp, {}) : _jsx(FiTrendingDown, {}) }), _jsx(MetricLabel, { children: "Denial Rate" }), _jsxs(MetricValue, { "$color": selectedStateData.denialRate > 0.15 ? '#ef4444' : '#10b981', children: [(selectedStateData.denialRate * 100).toFixed(1), "%"] })] }), _jsxs(MetricCard, { "$color": "#8b5cf6", "$darkMode": false, children: [_jsx(MetricIcon, { "$color": "#8b5cf6", children: _jsx(FiClock, {}) }), _jsx(MetricLabel, { children: "Avg Processing" }), _jsxs(MetricValue, { children: [selectedStateData.avgProcessingTime.toFixed(1), " days"] })] }), _jsxs(MetricCard, { "$color": "#f59e0b", "$darkMode": false, style: { gridColumn: 'span 2' }, children: [_jsx(MetricIcon, { "$color": "#f59e0b", children: _jsx(FiActivity, {}) }), _jsx(MetricLabel, { children: "Top Denial Reasons" }), _jsx("div", { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }, children: selectedStateData.topDenialReasons.map((reason, idx) => (_jsx("span", { style: {
                                                                padding: '4px 12px',
                                                                borderRadius: '16px',
                                                                fontSize: '12px',
                                                                fontWeight: '500',
                                                                background: idx === 0 ? '#fee2e2' : idx === 1 ? '#fef3c7' : '#fef9c3',
                                                                color: idx === 0 ? '#dc2626' : idx === 1 ? '#d97706' : '#ca8a04'
                                                            }, children: reason }, idx))) })] })] })), selectedPayerData && (_jsxs(_Fragment, { children: [_jsx("div", { style: { gridColumn: 'span 2', marginTop: '16px', marginBottom: '8px' }, children: _jsx("h4", { style: { fontSize: '14px', fontWeight: '600', color: '#374151' }, children: "Payer Performance" }) }), _jsxs(MetricCard, { "$color": "#6366f1", "$darkMode": false, children: [_jsx(MetricIcon, { "$color": "#6366f1", children: _jsx(FiFileText, {}) }), _jsx(MetricLabel, { children: "Claim Volume" }), _jsx(MetricValue, { children: selectedPayerData.claimVolume.toLocaleString() })] }), _jsxs(MetricCard, { "$color": selectedPayerData.denialRate > 0.15 ? '#ef4444' : '#10b981', "$darkMode": false, children: [_jsx(MetricIcon, { "$color": selectedPayerData.denialRate > 0.15 ? '#ef4444' : '#10b981', children: selectedPayerData.denialRate > 0.15 ? _jsx(FiTrendingUp, {}) : _jsx(FiTrendingDown, {}) }), _jsx(MetricLabel, { children: "Denial Rate" }), _jsxs(MetricValue, { "$color": selectedPayerData.denialRate > 0.15 ? '#ef4444' : '#10b981', children: [(selectedPayerData.denialRate * 100).toFixed(1), "%"] })] }), _jsxs(MetricCard, { "$color": "#10b981", "$darkMode": false, children: [_jsx(MetricIcon, { "$color": "#10b981", children: _jsx(FiDollarSign, {}) }), _jsx(MetricLabel, { children: "Avg Reimbursement" }), _jsxs(MetricValue, { children: ["$", selectedPayerData.avgReimbursement] })] }), _jsxs(MetricCard, { "$color": selectedPayerData.contractStatus === 'Active' ? '#10b981' : '#f59e0b', "$darkMode": false, children: [_jsx(MetricIcon, { "$color": selectedPayerData.contractStatus === 'Active' ? '#10b981' : '#f59e0b', children: _jsx(FiActivity, {}) }), _jsx(MetricLabel, { children: "Contract Status" }), _jsx(MetricValue, { "$color": selectedPayerData.contractStatus === 'Active' ? '#10b981' : '#f59e0b', style: { fontSize: '16px' }, children: selectedPayerData.contractStatus })] })] }))] })] }), _jsx("div", { style: {
                            marginTop: '16px',
                            textAlign: 'center',
                            fontSize: '11px',
                            color: '#666',
                            borderTop: '1px solid #e0e0e0',
                            paddingTop: '12px'
                        }, children: "Data refreshes every 5 seconds \u2022 Powered by 93+ AI agents \u2022 Sub-100ms response time" })] })] }));
};
