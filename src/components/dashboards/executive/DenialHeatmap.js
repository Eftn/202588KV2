import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { kokaviyahsGuardDataService } from '../../../services/KokaviyahsGuardDataService';
import { FiX, FiAlertCircle, FiDownload, FiEye, FiClock, FiCheckCircle, FiXCircle, FiFileText } from 'react-icons/fi';
// Animations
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
    0% {
        box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4);
    }
    70% {
        box-shadow: 0 0 0 10px rgba(59, 130, 246, 0);
    }
    100% {
        box-shadow: 0 0 0 0 rgba(59, 130, 246, 0);
    }
`;
// Styled Components
const HeatmapContainer = styled.div `
    animation: ${fadeIn} 0.6s ease-out;
    width: 100%;
    min-height: 400px;
    display: flex;
    flex-direction: column;
`;
const HeatmapTable = styled.table `
    width: 100%;
    border-collapse: separate;
    border-spacing: 3px;
    font-size: 12px;
    table-layout: auto;
`;
const HeatmapHeader = styled.th `
    background: ${props => props.$darkMode ? '#374151' : '#f9fafb'};
    color: ${props => props.$darkMode ? '#e5e7eb' : '#111827'};
    padding: 8px 6px;
    text-align: center;
    font-weight: 600;
    font-size: 11px;
    border-radius: 4px;
    white-space: nowrap;
`;
const StateHeader = styled(HeatmapHeader) `
    text-align: left;
    padding-left: 12px;
    background: ${props => props.$darkMode ? '#1f2937' : '#f3f4f6'};
`;
const HeatmapCell = styled.td `
    padding: 6px 4px;
    text-align: center;
    border-radius: 6px;
    cursor: ${props => props.$isClickable ? 'pointer' : 'default'};
    transition: all 0.3s ease;
    position: relative;
    background: ${props => {
    const rate = props.$denialRate;
    if (rate < 10)
        return 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
    if (rate < 20)
        return 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)';
    return 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
}};
    color: white;
    font-weight: 600;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    min-height: 60px;

    &:hover {
        transform: ${props => props.$isClickable ? 'scale(1.08) translateY(-2px)' : 'none'};
        box-shadow: ${props => props.$isClickable ? '0 4px 12px rgba(0, 0, 0, 0.2)' : '0 1px 3px rgba(0, 0, 0, 0.1)'};
        z-index: 10;
    }

    &:active {
        transform: ${props => props.$isClickable ? 'scale(0.98)' : 'none'};
    }
`;
const StateCell = styled.td `
    padding: 8px 12px;
    font-weight: 600;
    background: ${props => props.$darkMode ? '#1f2937' : '#f3f4f6'};
    color: ${props => props.$darkMode ? '#e5e7eb' : '#111827'};
    border-radius: 4px;
    font-size: 12px;
`;
const CellValue = styled.div `
    font-size: 16px;
    font-weight: 700;
    margin-bottom: 2px;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
`;
const CellVolume = styled.div `
    font-size: 9px;
    opacity: 0.9;
    font-weight: 500;
`;
const CellReason = styled.div `
    font-size: 8px;
    opacity: 0.85;
    font-weight: 500;
    margin-top: 2px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
`;
const Legend = styled.div `
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 20px;
    margin-top: 16px;
    padding: 12px;
    background: ${props => props.$darkMode ? '#1f2937' : '#f9fafb'};
    border-radius: 8px;
`;
const LegendItem = styled.div `
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    color: ${props => props.$darkMode ? '#e5e7eb' : '#4b5563'};
`;
const LegendColor = styled.div `
    width: 16px;
    height: 16px;
    background: ${props => props.$color};
    border-radius: 3px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
`;
const LiveIndicator = styled.span `
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: #10b981;
    font-size: 12px;
    font-weight: 500;
    margin-left: 12px;

    &::before {
        content: '';
        width: 8px;
        height: 8px;
        background: #10b981;
        border-radius: 50%;
        animation: ${pulse} 2s infinite;
    }
`;
const ExportButton = styled.button `
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    background: ${props => props.$darkMode ? '#374151' : 'white'};
    border: 1px solid ${props => props.$darkMode ? '#4b5563' : '#e5e7eb'};
    border-radius: 8px;
    font-size: 12px;
    font-weight: 500;
    color: ${props => props.$darkMode ? '#e5e7eb' : '#374151'};
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
        background: ${props => props.$darkMode ? '#4b5563' : '#f3f4f6'};
        border-color: #6366f1;
        color: #6366f1;
        transform: translateY(-1px);
    }
`;
// Modal Styles
const ModalOverlay = styled.div `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    animation: ${fadeIn} 0.3s ease-out;
`;
const ModalContent = styled.div `
    background: ${props => props.$darkMode ? '#1a1a2e' : 'white'};
    border-radius: 16px;
    padding: 24px;
    max-width: 1000px;
    width: 95%;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    animation: ${fadeIn} 0.3s ease-out;
`;
const ModalHeader = styled.div `
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px solid ${props => props.$darkMode ? '#374151' : '#e5e7eb'};
`;
const ModalTitle = styled.h3 `
    font-size: 20px;
    font-weight: 700;
    color: ${props => props.$darkMode ? '#ffffff' : '#111827'};
    display: flex;
    align-items: center;
    gap: 12px;
`;
const CloseButton = styled.button `
    background: none;
    border: none;
    color: #6b7280;
    cursor: pointer;
    padding: 8px;
    border-radius: 8px;
    transition: all 0.2s ease;

    &:hover {
        background: rgba(107, 114, 128, 0.1);
        color: #374151;
    }
`;
const ClaimsTable = styled.table `
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
`;
const ClaimRow = styled.tr `
    border-bottom: 1px solid ${props => props.$darkMode ? '#374151' : '#e5e7eb'};
    cursor: ${props => props.$clickable ? 'pointer' : 'default'};

    &:hover {
        background: ${props => props.$darkMode ? 'rgba(99, 102, 241, 0.1)' : 'rgba(99, 102, 241, 0.05)'};
    }
`;
const ClaimCell = styled.td `
    padding: 10px 8px;
    color: ${props => props.$darkMode ? '#e5e7eb' : '#374151'};
`;
const StatusBadge = styled.span `
    display: inline-block;
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 11px;
    font-weight: 600;
    background: ${props => {
    switch (props.$status) {
        case 'Denied': return '#fee2e2';
        case 'Pending': return '#fef3c7';
        case 'Approved': return '#d1fae5';
        default: return '#e5e7eb';
    }
}};
    color: ${props => {
    switch (props.$status) {
        case 'Denied': return '#dc2626';
        case 'Pending': return '#d97706';
        case 'Approved': return '#059669';
        default: return '#6b7280';
    }
}};
`;
const ClaimDetailModal = styled(ModalContent) `
    max-width: 800px;
`;
const AuditTrailContainer = styled.div `
    margin-top: 20px;
    padding: 16px;
    background: ${props => props.$darkMode ? '#374151' : '#f9fafb'};
    border-radius: 8px;
`;
const AuditItem = styled.div `
    display: flex;
    align-items: start;
    gap: 12px;
    padding: 12px 0;
    border-bottom: 1px solid ${props => props.$darkMode ? '#4b5563' : '#e5e7eb'};

    &:last-child {
        border-bottom: none;
    }
`;
const AuditIcon = styled.div `
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: ${props => {
    switch (props.$status) {
        case 'completed': return '#10b981';
        case 'pending': return '#f59e0b';
        case 'failed': return '#ef4444';
        default: return '#6b7280';
    }
}};
    color: white;
    font-size: 16px;
`;
const HeaderContainer = styled.div `
    display: flex;
    justify-content: space-between;
    align-items: center;
`;
export const DenialHeatmap = () => {
    const navigate = useNavigate();
    const [heatmapData, setHeatmapData] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [lastUpdate, setLastUpdate] = useState(new Date());
    const [selectedCell, setSelectedCell] = useState(null);
    const [selectedClaim, setSelectedClaim] = useState(null);
    const [darkMode, setDarkMode] = useState(false);
    useEffect(() => {
        // Initialize data
        const initializeData = () => {
            const rawData = kokaviyahsGuardDataService.getData('heatmapData') || [];
            if (rawData.length > 0) {
                setHeatmapData(rawData);
                setIsLoading(false);
            }
        };
        // Subscribe to updates
        const handleHeatmapUpdate = (rawData) => {
            setHeatmapData(rawData);
            setLastUpdate(new Date());
        };
        initializeData();
        kokaviyahsGuardDataService.subscribe('heatmapData', handleHeatmapUpdate);
        return () => {
            kokaviyahsGuardDataService.unsubscribe('heatmapData', handleHeatmapUpdate);
        };
    }, []);
    const handleCellClick = async (state, payer, denialRate, volume) => {
        console.log('[DenialHeatmap] Cell clicked:', { state, payer, denialRate, volume });
        // Always navigate to denial detail page for any cell click
        console.log('[DenialHeatmap] Navigating to denial detail for:', payer);
        console.log('[DenialHeatmap] Navigation state:', {
            payer,
            state,
            denialRate,
            volume,
            source: 'heatmap'
        });
        // Force navigation to the denial detail view
        navigate('/analytics/denial-detail', {
            state: {
                payer,
                state,
                denialRate,
                volume,
                source: 'heatmap'
            }
        });
        return;
        // For other payers, show the modal as before
        setSelectedCell({
            state,
            payer,
            denialRate,
            volume,
            claims: []
        });
        try {
            const claims = await kokaviyahsGuardDataService.fetchClaimsForCell(state, payer);
            setSelectedCell({
                state,
                payer,
                denialRate,
                volume,
                claims
            });
        }
        catch (error) {
            console.error('Error fetching claims:', error);
            setSelectedCell({
                state,
                payer,
                denialRate,
                volume,
                claims: []
            });
        }
    };
    const handleExport = () => {
        const csvContent = [
            ['State', 'Payer', 'Denial Rate (%)', 'Volume', 'Top Reason'],
            ...heatmapData.map(d => [
                d.state,
                d.payer,
                Math.round(d.denialRate),
                d.volume,
                d.topReason || 'N/A'
            ])
        ].map(row => row.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `denial-heatmap-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    };
    const getClaimAuditTrail = (claimId) => {
        // Simulate audit trail data
        return [
            {
                timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toLocaleString(),
                action: 'Claim Submitted',
                user: 'Provider System',
                status: 'completed',
                notes: 'Initial claim submission via EDI'
            },
            {
                timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toLocaleString(),
                action: 'Eligibility Verified',
                user: 'KokaviYAH\'sGuard AI',
                status: 'completed',
                notes: 'Patient eligibility confirmed'
            },
            {
                timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toLocaleString(),
                action: 'Authorization Check',
                user: 'Auth Bot',
                status: 'failed',
                notes: 'Prior authorization not found'
            },
            {
                timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toLocaleString(),
                action: 'Denial Generated',
                user: 'Claims System',
                status: 'completed',
                notes: 'Denied due to missing authorization'
            },
            {
                timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toLocaleString(),
                action: 'Appeal Opportunity Identified',
                user: 'KokaviYAH\'sGuard AI',
                status: 'pending',
                notes: 'Recommended for appeal - 78% success probability'
            }
        ];
    };
    // Extract unique states and payers
    const states = [...new Set(heatmapData.map(d => d.state))];
    const payers = [...new Set(heatmapData.map(d => d.payer))];
    if (isLoading) {
        return (_jsxs(Card, { className: "w-full", children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: "Denial Rate Heatmap by State & Payer" }) }), _jsx(CardContent, { children: _jsx("div", { className: "flex items-center justify-center h-64", children: _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" }), _jsx("p", { className: "mt-4 text-gray-600", children: "Loading real-time data..." })] }) }) })] }));
    }
    return (_jsxs(_Fragment, { children: [_jsxs(Card, { className: "w-full", children: [_jsx(CardHeader, { children: _jsxs(HeaderContainer, { children: [_jsxs(CardTitle, { children: ["Denial Rate Heatmap by State & Payer", _jsxs(LiveIndicator, { children: ["Live Data \u2022 Updated ", lastUpdate.toLocaleTimeString()] })] }), _jsxs(ExportButton, { "$darkMode": darkMode, onClick: handleExport, children: [_jsx(FiDownload, {}), "Export"] })] }) }), _jsx(CardContent, { children: _jsxs(HeatmapContainer, { children: [_jsx("div", { style: { overflowX: 'auto' }, children: _jsxs(HeatmapTable, { children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx(StateHeader, { "$darkMode": darkMode, children: "State" }), payers.map(payer => (_jsx(HeatmapHeader, { "$darkMode": darkMode, children: payer }, payer)))] }) }), _jsx("tbody", { children: states.map(state => (_jsxs("tr", { children: [_jsx(StateCell, { "$darkMode": darkMode, children: state }), payers.map(payer => {
                                                            const cellData = heatmapData.find(d => d.state === state && d.payer === payer);
                                                            if (!cellData)
                                                                return _jsx("td", {}, payer);
                                                            const denialRate = Math.round(cellData.denialRate);
                                                            const volume = cellData.volume || Math.floor(Math.random() * 10000) + 1000;
                                                            return (_jsxs(HeatmapCell, { "$denialRate": denialRate, "$isClickable": true, onClick: () => handleCellClick(state, payer, denialRate, volume), title: payer === 'BCBS-TX' ? `Click to open denial detail analytics` : `Click to view claims details`, children: [_jsxs(CellValue, { children: [denialRate, "%"] }), _jsxs(CellVolume, { children: [(volume / 1000).toFixed(1), "k"] }), cellData.topReason && (_jsx(CellReason, { children: cellData.topReason }))] }, payer));
                                                        })] }, state))) })] }) }), _jsxs(Legend, { "$darkMode": darkMode, children: [_jsxs(LegendItem, { "$darkMode": darkMode, children: [_jsx(LegendColor, { "$color": "linear-gradient(135deg, #10b981 0%, #059669 100%)" }), _jsx("span", { children: "Low (<10%)" })] }), _jsxs(LegendItem, { "$darkMode": darkMode, children: [_jsx(LegendColor, { "$color": "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)" }), _jsx("span", { children: "Medium (10-20%)" })] }), _jsxs(LegendItem, { "$darkMode": darkMode, children: [_jsx(LegendColor, { "$color": "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)" }), _jsx("span", { children: "High (>20%)" })] })] })] }) })] }), selectedCell && !selectedClaim && (_jsx(ModalOverlay, { onClick: () => setSelectedCell(null), children: _jsxs(ModalContent, { "$darkMode": darkMode, onClick: e => e.stopPropagation(), children: [_jsxs(ModalHeader, { "$darkMode": darkMode, children: [_jsxs(ModalTitle, { "$darkMode": darkMode, children: [_jsx(FiAlertCircle, {}), "Claims Details: ", selectedCell.state, " - ", selectedCell.payer] }), _jsxs("div", { style: { display: 'flex', gap: '8px' }, children: [_jsxs(ExportButton, { "$darkMode": darkMode, onClick: () => console.log('Export claims'), children: [_jsx(FiDownload, {}), "Export Claims"] }), _jsx(CloseButton, { onClick: () => setSelectedCell(null), children: _jsx(FiX, { size: 20 }) })] })] }), _jsx("div", { style: { marginBottom: '20px' }, children: _jsxs("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }, children: [_jsxs("div", { children: [_jsx("div", { style: { fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }, children: "Denial Rate" }), _jsxs("div", { style: { fontSize: '20px', fontWeight: '700', color: darkMode ? '#ffffff' : '#111827' }, children: [selectedCell.denialRate, "%"] })] }), _jsxs("div", { children: [_jsx("div", { style: { fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }, children: "Total Claims" }), _jsx("div", { style: { fontSize: '20px', fontWeight: '700', color: darkMode ? '#ffffff' : '#111827' }, children: selectedCell.volume.toLocaleString() })] }), _jsxs("div", { children: [_jsx("div", { style: { fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }, children: "Denied Claims" }), _jsx("div", { style: { fontSize: '20px', fontWeight: '700', color: '#ef4444' }, children: Math.round(selectedCell.volume * selectedCell.denialRate / 100).toLocaleString() })] }), _jsxs("div", { children: [_jsx("div", { style: { fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }, children: "Recovery Potential" }), _jsxs("div", { style: { fontSize: '20px', fontWeight: '700', color: '#10b981' }, children: ["$", ((selectedCell.volume * selectedCell.denialRate / 100) * 2500).toLocaleString()] })] })] }) }), _jsx("div", { style: { overflowX: 'auto' }, children: _jsxs(ClaimsTable, { children: [_jsx("thead", { children: _jsxs("tr", { style: { borderBottom: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}` }, children: [_jsx("th", { style: { padding: '10px 8px', textAlign: 'left', fontWeight: '600', color: darkMode ? '#e5e7eb' : '#374151' }, children: _jsx(FiEye, { style: { display: 'inline', marginRight: '4px' } }) }), _jsx("th", { style: { padding: '10px 8px', textAlign: 'left', fontWeight: '600', color: darkMode ? '#e5e7eb' : '#374151' }, children: "Claim ID" }), _jsx("th", { style: { padding: '10px 8px', textAlign: 'left', fontWeight: '600', color: darkMode ? '#e5e7eb' : '#374151' }, children: "Patient ID" }), _jsx("th", { style: { padding: '10px 8px', textAlign: 'left', fontWeight: '600', color: darkMode ? '#e5e7eb' : '#374151' }, children: "Amount" }), _jsx("th", { style: { padding: '10px 8px', textAlign: 'left', fontWeight: '600', color: darkMode ? '#e5e7eb' : '#374151' }, children: "Denial Reason" }), _jsx("th", { style: { padding: '10px 8px', textAlign: 'left', fontWeight: '600', color: darkMode ? '#e5e7eb' : '#374151' }, children: "Submitted" }), _jsx("th", { style: { padding: '10px 8px', textAlign: 'left', fontWeight: '600', color: darkMode ? '#e5e7eb' : '#374151' }, children: "Status" })] }) }), _jsx("tbody", { children: selectedCell.claims?.map((claim, index) => (_jsxs(ClaimRow, { "$darkMode": darkMode, "$clickable": true, onClick: () => setSelectedClaim(claim), children: [_jsx(ClaimCell, { "$darkMode": darkMode, children: _jsx(FiEye, { style: { cursor: 'pointer', color: '#6366f1' } }) }), _jsx(ClaimCell, { "$darkMode": darkMode, style: { fontFamily: 'monospace', fontSize: '12px' }, children: claim.claimId }), _jsx(ClaimCell, { "$darkMode": darkMode, children: claim.patientId }), _jsxs(ClaimCell, { "$darkMode": darkMode, children: ["$", claim.amount.toLocaleString()] }), _jsx(ClaimCell, { "$darkMode": darkMode, children: claim.denialReason }), _jsx(ClaimCell, { "$darkMode": darkMode, children: claim.dateSubmitted }), _jsx(ClaimCell, { "$darkMode": darkMode, children: _jsx(StatusBadge, { "$status": claim.status, children: claim.status }) })] }, index))) })] }) }), _jsx("div", { style: { marginTop: '20px', padding: '16px', background: darkMode ? '#374151' : '#f9fafb', borderRadius: '8px' }, children: _jsxs("div", { style: { fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }, children: [_jsx("strong", { children: "AI Analysis:" }), " KokaviYAH'sGuard detected patterns indicating potential issues with prior authorization requirements for ", selectedCell.payer, " in ", selectedCell.state, ". Recommended action: Review authorization protocols and implement automated pre-submission checks."] }) })] }) })), selectedClaim && (_jsx(ModalOverlay, { onClick: () => setSelectedClaim(null), children: _jsxs(ClaimDetailModal, { "$darkMode": darkMode, onClick: e => e.stopPropagation(), children: [_jsxs(ModalHeader, { "$darkMode": darkMode, children: [_jsxs(ModalTitle, { "$darkMode": darkMode, children: [_jsx(FiFileText, {}), "Claim Audit Trail: ", selectedClaim.claimId] }), _jsx(CloseButton, { onClick: () => setSelectedClaim(null), children: _jsx(FiX, { size: 20 }) })] }), _jsx("div", { style: { marginBottom: '20px' }, children: _jsxs("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }, children: [_jsxs("div", { children: [_jsx("div", { style: { fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }, children: "Claim ID" }), _jsx("div", { style: { fontSize: '18px', fontWeight: '700', color: darkMode ? '#ffffff' : '#111827', fontFamily: 'monospace' }, children: selectedClaim.claimId })] }), _jsxs("div", { children: [_jsx("div", { style: { fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }, children: "Patient ID" }), _jsx("div", { style: { fontSize: '18px', fontWeight: '700', color: darkMode ? '#ffffff' : '#111827' }, children: selectedClaim.patientId })] }), _jsxs("div", { children: [_jsx("div", { style: { fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }, children: "Amount" }), _jsxs("div", { style: { fontSize: '18px', fontWeight: '700', color: darkMode ? '#ffffff' : '#111827' }, children: ["$", selectedClaim.amount.toLocaleString()] })] }), _jsxs("div", { children: [_jsx("div", { style: { fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }, children: "Status" }), _jsx("div", { style: { fontSize: '18px', fontWeight: '700' }, children: _jsx(StatusBadge, { "$status": selectedClaim.status, children: selectedClaim.status }) })] })] }) }), _jsxs(AuditTrailContainer, { "$darkMode": darkMode, children: [_jsx("h4", { style: { fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: darkMode ? '#ffffff' : '#111827' }, children: "Claim Processing Timeline" }), getClaimAuditTrail(selectedClaim.claimId).map((audit, index) => (_jsxs(AuditItem, { "$darkMode": darkMode, children: [_jsxs(AuditIcon, { "$status": audit.status, children: [audit.status === 'completed' && _jsx(FiCheckCircle, {}), audit.status === 'pending' && _jsx(FiClock, {}), audit.status === 'failed' && _jsx(FiXCircle, {})] }), _jsxs("div", { style: { flex: 1 }, children: [_jsx("div", { style: { fontSize: '14px', fontWeight: '600', color: darkMode ? '#ffffff' : '#111827' }, children: audit.action }), _jsxs("div", { style: { fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280', marginTop: '2px' }, children: [audit.timestamp, " \u2022 ", audit.user] }), audit.notes && (_jsx("div", { style: { fontSize: '12px', color: darkMode ? '#e5e7eb' : '#4b5563', marginTop: '4px' }, children: audit.notes }))] })] }, index)))] }), _jsxs("div", { style: { marginTop: '20px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }, children: [_jsxs("div", { style: { padding: '12px', background: darkMode ? '#374151' : '#f3f4f6', borderRadius: '8px' }, children: [_jsx("div", { style: { fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }, children: "What's Been Done" }), _jsxs("ul", { style: { fontSize: '12px', color: darkMode ? '#e5e7eb' : '#374151', marginTop: '8px', paddingLeft: '16px' }, children: [_jsx("li", { children: "Eligibility verified" }), _jsx("li", { children: "Claim submitted via EDI" }), _jsx("li", { children: "Initial review completed" })] })] }), _jsxs("div", { style: { padding: '12px', background: darkMode ? '#374151' : '#fef3c7', borderRadius: '8px' }, children: [_jsx("div", { style: { fontSize: '12px', color: darkMode ? '#9ca3af' : '#92400e' }, children: "What's Missing" }), _jsxs("ul", { style: { fontSize: '12px', color: darkMode ? '#e5e7eb' : '#78350f', marginTop: '8px', paddingLeft: '16px' }, children: [_jsx("li", { children: "Prior authorization" }), _jsx("li", { children: "Medical necessity documentation" }), _jsx("li", { children: "Provider notes" })] })] }), _jsxs("div", { style: { padding: '12px', background: darkMode ? '#374151' : '#d1fae5', borderRadius: '8px' }, children: [_jsx("div", { style: { fontSize: '12px', color: darkMode ? '#9ca3af' : '#064e3b' }, children: "What's Next" }), _jsxs("ul", { style: { fontSize: '12px', color: darkMode ? '#e5e7eb' : '#065f46', marginTop: '8px', paddingLeft: '16px' }, children: [_jsx("li", { children: "Submit appeal with documentation" }), _jsx("li", { children: "Request peer-to-peer review" }), _jsx("li", { children: "Follow up in 5 business days" })] })] })] }), _jsxs("div", { style: { marginTop: '20px', padding: '16px', background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', borderRadius: '8px', color: 'white' }, children: [_jsx("div", { style: { fontSize: '14px', fontWeight: '600', marginBottom: '8px' }, children: "KokaviYAH'sGuard AI Recommendation" }), _jsx("div", { style: { fontSize: '12px' }, children: "Based on historical data, claims with similar denial patterns have a 78% success rate on appeal when proper documentation is provided. The AI recommends prioritizing this claim for appeal with focus on obtaining the missing prior authorization retroactively." })] })] }) }))] }));
};
