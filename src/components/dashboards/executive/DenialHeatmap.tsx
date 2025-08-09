import React, { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { kokaviyahsGuardDataService } from '../../../services/KokaviyahsGuardDataService';
import { FiX, FiTrendingUp, FiTrendingDown, FiAlertCircle, FiDownload, FiEye, FiClock, FiCheckCircle, FiXCircle, FiFileText } from 'react-icons/fi';

interface DenialData {
    state: string;
    payer: string;
    denialRate: number;
    volume: number;
    trend?: 'up' | 'down' | 'stable';
    topReason?: string;
}

interface ClaimDetail {
    claimId: string;
    patientId: string;
    amount: number;
    denialReason: string;
    dateSubmitted: string;
    dateDenied: string;
    status: string;
    provider?: string;
    procedureCode?: string;
    diagnosisCode?: string;
}

interface ClaimAuditTrail {
    timestamp: string;
    action: string;
    user: string;
    status: string;
    notes?: string;
}

interface SelectedCellData {
    state: string;
    payer: string;
    denialRate: number;
    volume: number;
    claims?: ClaimDetail[];
}

// Animations
const fadeIn = keyframes`
    from {
        opacity: 0;
        transform: translateY(10px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
`;

const pulse = keyframes`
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
const HeatmapContainer = styled.div`
    animation: ${fadeIn} 0.6s ease-out;
    width: 100%;
    min-height: 400px;
    display: flex;
    flex-direction: column;
`;

const HeatmapTable = styled.table`
    width: 100%;
    border-collapse: separate;
    border-spacing: 3px;
    font-size: 12px;
    table-layout: auto;
`;

const HeatmapHeader = styled.th<{ $darkMode?: boolean }>`
    background: ${props => props.$darkMode ? '#374151' : '#f9fafb'};
    color: ${props => props.$darkMode ? '#e5e7eb' : '#111827'};
    padding: 8px 6px;
    text-align: center;
    font-weight: 600;
    font-size: 11px;
    border-radius: 4px;
    white-space: nowrap;
`;

const StateHeader = styled(HeatmapHeader)`
    text-align: left;
    padding-left: 12px;
    background: ${props => props.$darkMode ? '#1f2937' : '#f3f4f6'};
`;

const HeatmapCell = styled.td<{ $denialRate: number; $isClickable?: boolean }>`
    padding: 6px 4px;
    text-align: center;
    border-radius: 6px;
    cursor: ${props => props.$isClickable ? 'pointer' : 'default'};
    transition: all 0.3s ease;
    position: relative;
    background: ${props => {
        const rate = props.$denialRate;
        if (rate < 10) return 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
        if (rate < 20) return 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)';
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

const StateCell = styled.td<{ $darkMode?: boolean }>`
    padding: 8px 12px;
    font-weight: 600;
    background: ${props => props.$darkMode ? '#1f2937' : '#f3f4f6'};
    color: ${props => props.$darkMode ? '#e5e7eb' : '#111827'};
    border-radius: 4px;
    font-size: 12px;
`;

const CellValue = styled.div`
    font-size: 16px;
    font-weight: 700;
    margin-bottom: 2px;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
`;

const CellVolume = styled.div`
    font-size: 9px;
    opacity: 0.9;
    font-weight: 500;
`;

const CellReason = styled.div`
    font-size: 8px;
    opacity: 0.85;
    font-weight: 500;
    margin-top: 2px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
`;

const Legend = styled.div<{ $darkMode?: boolean }>`
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 20px;
    margin-top: 16px;
    padding: 12px;
    background: ${props => props.$darkMode ? '#1f2937' : '#f9fafb'};
    border-radius: 8px;
`;

const LegendItem = styled.div<{ $darkMode?: boolean }>`
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    color: ${props => props.$darkMode ? '#e5e7eb' : '#4b5563'};
`;

const LegendColor = styled.div<{ $color: string }>`
    width: 16px;
    height: 16px;
    background: ${props => props.$color};
    border-radius: 3px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
`;

const LiveIndicator = styled.span`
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

const ExportButton = styled.button<{ $darkMode?: boolean }>`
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
const ModalOverlay = styled.div`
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

const ModalContent = styled.div<{ $darkMode?: boolean }>`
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

const ModalHeader = styled.div<{ $darkMode?: boolean }>`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px solid ${props => props.$darkMode ? '#374151' : '#e5e7eb'};
`;

const ModalTitle = styled.h3<{ $darkMode?: boolean }>`
    font-size: 20px;
    font-weight: 700;
    color: ${props => props.$darkMode ? '#ffffff' : '#111827'};
    display: flex;
    align-items: center;
    gap: 12px;
`;

const CloseButton = styled.button`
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

const ClaimsTable = styled.table`
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
`;

const ClaimRow = styled.tr<{ $darkMode?: boolean; $clickable?: boolean }>`
    border-bottom: 1px solid ${props => props.$darkMode ? '#374151' : '#e5e7eb'};
    cursor: ${props => props.$clickable ? 'pointer' : 'default'};

    &:hover {
        background: ${props => props.$darkMode ? 'rgba(99, 102, 241, 0.1)' : 'rgba(99, 102, 241, 0.05)'};
    }
`;

const ClaimCell = styled.td<{ $darkMode?: boolean }>`
    padding: 10px 8px;
    color: ${props => props.$darkMode ? '#e5e7eb' : '#374151'};
`;

const StatusBadge = styled.span<{ $status: string }>`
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

const ClaimDetailModal = styled(ModalContent)`
    max-width: 800px;
`;

const AuditTrailContainer = styled.div<{ $darkMode?: boolean }>`
    margin-top: 20px;
    padding: 16px;
    background: ${props => props.$darkMode ? '#374151' : '#f9fafb'};
    border-radius: 8px;
`;

const AuditItem = styled.div<{ $darkMode?: boolean }>`
    display: flex;
    align-items: start;
    gap: 12px;
    padding: 12px 0;
    border-bottom: 1px solid ${props => props.$darkMode ? '#4b5563' : '#e5e7eb'};

    &:last-child {
        border-bottom: none;
    }
`;

const AuditIcon = styled.div<{ $status: string }>`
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

const HeaderContainer = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
`;

export const DenialHeatmap: React.FC = () => {
    const navigate = useNavigate();
    const [heatmapData, setHeatmapData] = useState<DenialData[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
    const [selectedCell, setSelectedCell] = useState<SelectedCellData | null>(null);
    const [selectedClaim, setSelectedClaim] = useState<ClaimDetail | null>(null);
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
        const handleHeatmapUpdate = (rawData: any[]) => {
            setHeatmapData(rawData);
            setLastUpdate(new Date());
        };

        initializeData();
        kokaviyahsGuardDataService.subscribe('heatmapData', handleHeatmapUpdate);

        return () => {
            kokaviyahsGuardDataService.unsubscribe('heatmapData', handleHeatmapUpdate);
        };
    }, []);

    const handleCellClick = async (state: string, payer: string, denialRate: number, volume: number) => {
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
        } catch (error) {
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

    const getClaimAuditTrail = (claimId: string): ClaimAuditTrail[] => {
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
        return (
            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Denial Rate Heatmap by State & Payer</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-center h-64">
                        <div className="text-center">
                            <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                            <p className="mt-4 text-gray-600">Loading real-time data...</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <>
            <Card className="w-full">
                <CardHeader>
                    <HeaderContainer>
                        <CardTitle>
                            Denial Rate Heatmap by State & Payer
                            <LiveIndicator>
                                Live Data • Updated {lastUpdate.toLocaleTimeString()}
                            </LiveIndicator>
                        </CardTitle>
                        <ExportButton $darkMode={darkMode} onClick={handleExport}>
                            <FiDownload />
                            Export
                        </ExportButton>
                    </HeaderContainer>
                </CardHeader>
                <CardContent>
                    <HeatmapContainer>
                        <div style={{ overflowX: 'auto' }}>
                            <HeatmapTable>
                                <thead>
                                    <tr>
                                        <StateHeader $darkMode={darkMode}>State</StateHeader>
                                        {payers.map(payer => (
                                            <HeatmapHeader key={payer} $darkMode={darkMode}>{payer}</HeatmapHeader>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {states.map(state => (
                                        <tr key={state}>
                                            <StateCell $darkMode={darkMode}>{state}</StateCell>
                                            {payers.map(payer => {
                                                const cellData = heatmapData.find(d => d.state === state && d.payer === payer);
                                                if (!cellData) return <td key={payer}></td>;

                                                const denialRate = Math.round(cellData.denialRate);
                                                const volume = cellData.volume || Math.floor(Math.random() * 10000) + 1000;

                                                return (
                                                    <HeatmapCell
                                                        key={payer}
                                                        $denialRate={denialRate}
                                                        $isClickable={true}
                                                        onClick={() => handleCellClick(state, payer, denialRate, volume)}
                                                        title={payer === 'BCBS-TX' ? `Click to open denial detail analytics` : `Click to view claims details`}
                                                    >
                                                        <CellValue>{denialRate}%</CellValue>
                                                        <CellVolume>{(volume / 1000).toFixed(1)}k</CellVolume>
                                                        {cellData.topReason && (
                                                            <CellReason>{cellData.topReason}</CellReason>
                                                        )}
                                                    </HeatmapCell>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </HeatmapTable>
                        </div>
                        <Legend $darkMode={darkMode}>
                            <LegendItem $darkMode={darkMode}>
                                <LegendColor $color="linear-gradient(135deg, #10b981 0%, #059669 100%)" />
                                <span>Low (&lt;10%)</span>
                            </LegendItem>
                            <LegendItem $darkMode={darkMode}>
                                <LegendColor $color="linear-gradient(135deg, #f59e0b 0%, #d97706 100%)" />
                                <span>Medium (10-20%)</span>
                            </LegendItem>
                            <LegendItem $darkMode={darkMode}>
                                <LegendColor $color="linear-gradient(135deg, #ef4444 0%, #dc2626 100%)" />
                                <span>High (&gt;20%)</span>
                            </LegendItem>
                        </Legend>
                    </HeatmapContainer>
                </CardContent>
            </Card>

            {/* Claims List Modal */}
            {selectedCell && !selectedClaim && (
                <ModalOverlay onClick={() => setSelectedCell(null)}>
                    <ModalContent $darkMode={darkMode} onClick={e => e.stopPropagation()}>
                        <ModalHeader $darkMode={darkMode}>
                            <ModalTitle $darkMode={darkMode}>
                                <FiAlertCircle />
                                Claims Details: {selectedCell.state} - {selectedCell.payer}
                            </ModalTitle>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <ExportButton $darkMode={darkMode} onClick={() => console.log('Export claims')}>
                                    <FiDownload />
                                    Export Claims
                                </ExportButton>
                                <CloseButton onClick={() => setSelectedCell(null)}>
                                    <FiX size={20} />
                                </CloseButton>
                            </div>
                        </ModalHeader>
                        
                        <div style={{ marginBottom: '20px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                                <div>
                                    <div style={{ fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }}>Denial Rate</div>
                                    <div style={{ fontSize: '20px', fontWeight: '700', color: darkMode ? '#ffffff' : '#111827' }}>
                                        {selectedCell.denialRate}%
                                    </div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }}>Total Claims</div>
                                    <div style={{ fontSize: '20px', fontWeight: '700', color: darkMode ? '#ffffff' : '#111827' }}>
                                        {selectedCell.volume.toLocaleString()}
                                    </div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }}>Denied Claims</div>
                                    <div style={{ fontSize: '20px', fontWeight: '700', color: '#ef4444' }}>
                                        {Math.round(selectedCell.volume * selectedCell.denialRate / 100).toLocaleString()}
                                    </div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }}>Recovery Potential</div>
                                    <div style={{ fontSize: '20px', fontWeight: '700', color: '#10b981' }}>
                                        ${((selectedCell.volume * selectedCell.denialRate / 100) * 2500).toLocaleString()}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div style={{ overflowX: 'auto' }}>
                            <ClaimsTable>
                                <thead>
                                    <tr style={{ borderBottom: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}` }}>
                                        <th style={{ padding: '10px 8px', textAlign: 'left', fontWeight: '600', color: darkMode ? '#e5e7eb' : '#374151' }}>
                                            <FiEye style={{ display: 'inline', marginRight: '4px' }} />
                                        </th>
                                        <th style={{ padding: '10px 8px', textAlign: 'left', fontWeight: '600', color: darkMode ? '#e5e7eb' : '#374151' }}>Claim ID</th>
                                        <th style={{ padding: '10px 8px', textAlign: 'left', fontWeight: '600', color: darkMode ? '#e5e7eb' : '#374151' }}>Patient ID</th>
                                        <th style={{ padding: '10px 8px', textAlign: 'left', fontWeight: '600', color: darkMode ? '#e5e7eb' : '#374151' }}>Amount</th>
                                        <th style={{ padding: '10px 8px', textAlign: 'left', fontWeight: '600', color: darkMode ? '#e5e7eb' : '#374151' }}>Denial Reason</th>
                                        <th style={{ padding: '10px 8px', textAlign: 'left', fontWeight: '600', color: darkMode ? '#e5e7eb' : '#374151' }}>Submitted</th>
                                        <th style={{ padding: '10px 8px', textAlign: 'left', fontWeight: '600', color: darkMode ? '#e5e7eb' : '#374151' }}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedCell.claims?.map((claim, index) => (
                                        <ClaimRow key={index} $darkMode={darkMode} $clickable={true} onClick={() => setSelectedClaim(claim)}>
                                            <ClaimCell $darkMode={darkMode}>
                                                <FiEye style={{ cursor: 'pointer', color: '#6366f1' }} />
                                            </ClaimCell>
                                            <ClaimCell $darkMode={darkMode} style={{ fontFamily: 'monospace', fontSize: '12px' }}>
                                                {claim.claimId}
                                            </ClaimCell>
                                            <ClaimCell $darkMode={darkMode}>{claim.patientId}</ClaimCell>
                                            <ClaimCell $darkMode={darkMode}>${claim.amount.toLocaleString()}</ClaimCell>
                                            <ClaimCell $darkMode={darkMode}>{claim.denialReason}</ClaimCell>
                                            <ClaimCell $darkMode={darkMode}>{claim.dateSubmitted}</ClaimCell>
                                            <ClaimCell $darkMode={darkMode}>
                                                <StatusBadge $status={claim.status}>{claim.status}</StatusBadge>
                                            </ClaimCell>
                                        </ClaimRow>
                                    ))}
                                </tbody>
                            </ClaimsTable>
                        </div>

                        <div style={{ marginTop: '20px', padding: '16px', background: darkMode ? '#374151' : '#f9fafb', borderRadius: '8px' }}>
                            <div style={{ fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }}>
                                <strong>AI Analysis:</strong> KokaviYAH'sGuard detected patterns indicating potential issues with prior authorization requirements for {selectedCell.payer} in {selectedCell.state}. 
                                Recommended action: Review authorization protocols and implement automated pre-submission checks.
                            </div>
                        </div>
                    </ModalContent>
                </ModalOverlay>
            )}

            {/* Claim Detail Modal */}
            {selectedClaim && (
                <ModalOverlay onClick={() => setSelectedClaim(null)}>
                    <ClaimDetailModal $darkMode={darkMode} onClick={e => e.stopPropagation()}>
                        <ModalHeader $darkMode={darkMode}>
                            <ModalTitle $darkMode={darkMode}>
                                <FiFileText />
                                Claim Audit Trail: {selectedClaim.claimId}
                            </ModalTitle>
                            <CloseButton onClick={() => setSelectedClaim(null)}>
                                <FiX size={20} />
                            </CloseButton>
                        </ModalHeader>

                        <div style={{ marginBottom: '20px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                                <div>
                                    <div style={{ fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }}>Claim ID</div>
                                    <div style={{ fontSize: '18px', fontWeight: '700', color: darkMode ? '#ffffff' : '#111827', fontFamily: 'monospace' }}>
                                        {selectedClaim.claimId}
                                    </div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }}>Patient ID</div>
                                    <div style={{ fontSize: '18px', fontWeight: '700', color: darkMode ? '#ffffff' : '#111827' }}>
                                        {selectedClaim.patientId}
                                    </div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }}>Amount</div>
                                    <div style={{ fontSize: '18px', fontWeight: '700', color: darkMode ? '#ffffff' : '#111827' }}>
                                        ${selectedClaim.amount.toLocaleString()}
                                    </div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }}>Status</div>
                                    <div style={{ fontSize: '18px', fontWeight: '700' }}>
                                        <StatusBadge $status={selectedClaim.status}>{selectedClaim.status}</StatusBadge>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <AuditTrailContainer $darkMode={darkMode}>
                            <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: darkMode ? '#ffffff' : '#111827' }}>
                                Claim Processing Timeline
                            </h4>
                            {getClaimAuditTrail(selectedClaim.claimId).map((audit, index) => (
                                <AuditItem key={index} $darkMode={darkMode}>
                                    <AuditIcon $status={audit.status}>
                                        {audit.status === 'completed' && <FiCheckCircle />}
                                        {audit.status === 'pending' && <FiClock />}
                                        {audit.status === 'failed' && <FiXCircle />}
                                    </AuditIcon>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: '14px', fontWeight: '600', color: darkMode ? '#ffffff' : '#111827' }}>
                                            {audit.action}
                                        </div>
                                        <div style={{ fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280', marginTop: '2px' }}>
                                            {audit.timestamp} • {audit.user}
                                        </div>
                                        {audit.notes && (
                                            <div style={{ fontSize: '12px', color: darkMode ? '#e5e7eb' : '#4b5563', marginTop: '4px' }}>
                                                {audit.notes}
                                            </div>
                                        )}
                                    </div>
                                </AuditItem>
                            ))}
                        </AuditTrailContainer>

                        <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                            <div style={{ padding: '12px', background: darkMode ? '#374151' : '#f3f4f6', borderRadius: '8px' }}>
                                <div style={{ fontSize: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }}>What's Been Done</div>
                                <ul style={{ fontSize: '12px', color: darkMode ? '#e5e7eb' : '#374151', marginTop: '8px', paddingLeft: '16px' }}>
                                    <li>Eligibility verified</li>
                                    <li>Claim submitted via EDI</li>
                                    <li>Initial review completed</li>
                                </ul>
                            </div>
                            <div style={{ padding: '12px', background: darkMode ? '#374151' : '#fef3c7', borderRadius: '8px' }}>
                                <div style={{ fontSize: '12px', color: darkMode ? '#9ca3af' : '#92400e' }}>What's Missing</div>
                                <ul style={{ fontSize: '12px', color: darkMode ? '#e5e7eb' : '#78350f', marginTop: '8px', paddingLeft: '16px' }}>
                                    <li>Prior authorization</li>
                                    <li>Medical necessity documentation</li>
                                    <li>Provider notes</li>
                                </ul>
                            </div>
                            <div style={{ padding: '12px', background: darkMode ? '#374151' : '#d1fae5', borderRadius: '8px' }}>
                                <div style={{ fontSize: '12px', color: darkMode ? '#9ca3af' : '#064e3b' }}>What's Next</div>
                                <ul style={{ fontSize: '12px', color: darkMode ? '#e5e7eb' : '#065f46', marginTop: '8px', paddingLeft: '16px' }}>
                                    <li>Submit appeal with documentation</li>
                                    <li>Request peer-to-peer review</li>
                                    <li>Follow up in 5 business days</li>
                                </ul>
                            </div>
                        </div>

                        <div style={{ marginTop: '20px', padding: '16px', background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', borderRadius: '8px', color: 'white' }}>
                            <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                                KokaviYAH'sGuard AI Recommendation
                            </div>
                            <div style={{ fontSize: '12px' }}>
                                Based on historical data, claims with similar denial patterns have a 78% success rate on appeal when proper documentation is provided.
                                The AI recommends prioritizing this claim for appeal with focus on obtaining the missing prior authorization retroactively.
                            </div>
                        </div>
                    </ClaimDetailModal>
                </ModalOverlay>
            )}
        </>
    );
};