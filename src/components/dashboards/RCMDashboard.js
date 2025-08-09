import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { ClaimQueueTable } from '../rcm/ClaimQueueTable';
import { ClaimDetailModal } from '../rcm/ClaimDetailModal';
import { AgentFixButton } from '../rcm/AgentFixButton';
import { AuditTrailModal } from '../rcm/AuditTrailModal';
import { LoadingState } from '../common/LoadingState';
import { useKokaviyahsGuard } from '../../hooks/useKokaviyahsGuard';
import { kokaviyahsGuardDataService } from '../../services/KokaviyahsGuardDataService';
import { showToast } from '../ErrorHandling';
import { useMonitoring } from '../../contexts/MonitoringContext';
import './RCMDashboard.css';
export const RCMDashboard = () => {
    const [loading, setLoading] = useState(false);
    const [claims, setClaims] = useState([]);
    const [filteredClaims, setFilteredClaims] = useState([]);
    const [selectedClaim, setSelectedClaim] = useState(null);
    const [showAuditTrail, setShowAuditTrail] = useState(false);
    const [auditClaimId, setAuditClaimId] = useState();
    const [filter, setFilter] = useState('all');
    const [lastUpdate, setLastUpdate] = useState(new Date());
    const [bulkFixProgress, setBulkFixProgress] = useState({ isFixing: false, total: 0, completed: 0, failed: 0 });
    const { sendAgentMessage, callAgent } = useKokaviyahsGuard();
    const dataService = kokaviyahsGuardDataService;
    // Use monitoring context for real-time updates
    const { latestResults, isRunning, activeAgents } = useMonitoring();
    useEffect(() => {
        // Get initial data instantly
        const initialData = dataService.getRCMData();
        setClaims(initialData.claims);
        // Subscribe to real-time updates
        const unsubscribe = dataService.subscribeToRCMData((data) => {
            setClaims(data.claims);
            setLastUpdate(new Date());
        });
        return () => unsubscribe();
    }, []);
    // React to monitoring system updates
    useEffect(() => {
        if (latestResults.size > 0) {
            console.log('[RCMDashboard] Monitoring system detected updates');
            // Check if RCM dashboard monitoring found issues
            const rcmResult = latestResults.get('rcm');
            if (rcmResult) {
                console.log('[RCMDashboard] RCM monitoring result:', rcmResult);
                // If monitoring found static data issues, refresh the data
                if (rcmResult.issuesFound.some(issue => issue.type === 'static_data')) {
                    console.log('[RCMDashboard] Static data issues detected, refreshing...');
                    const freshData = dataService.getRCMData();
                    setClaims(freshData.claims);
                    setLastUpdate(new Date());
                }
            }
        }
    }, [latestResults]);
    useEffect(() => {
        filterClaims();
    }, [claims, filter]);
    const filterClaims = () => {
        if (filter === 'all') {
            setFilteredClaims(claims);
        }
        else {
            setFilteredClaims(claims.filter(claim => claim.status === filter));
        }
    };
    const handleClaimSelect = async (claim) => {
        setSelectedClaim(claim);
        // Get detailed claim information
        const response = await sendAgentMessage('claim-processing-agent', {
            type: 'QUERY',
            payload: {
                action: 'get_claim_details',
                claimId: claim.id
            }
        });
        if (response.success && response.data) {
            setSelectedClaim({ ...claim, ...response.data });
        }
    };
    const handleFixClaim = async (claim) => {
        if (!claim.errors || claim.errors.length === 0)
            return;
        try {
            // Send to Auto Correction Agent
            const response = await callAgent('auto-correction-agent', 'fix_claim', {
                claimId: claim.id,
                errors: claim.errors
            });
            if (response.success) {
                // Data will be automatically updated via subscription
                setSelectedClaim(null);
                // Show success notification
                console.log('✅ Claim fixed successfully');
            }
        }
        catch (error) {
            console.error('Failed to fix claim:', error);
        }
    };
    const handleViewAuditTrail = async (claim) => {
        setAuditClaimId(claim.id);
        setShowAuditTrail(true);
    };
    const handleBulkFix = async () => {
        const deniedWithErrors = filteredClaims.filter(c => c.status === 'denied' && c.errors && c.errors.length > 0);
        if (deniedWithErrors.length === 0) {
            showToast({
                type: 'info',
                title: 'No claims to fix',
                message: 'There are no denied claims with errors to fix.'
            });
            return;
        }
        // Show preview dialog
        const confirmFix = window.confirm(`This will attempt to fix ${deniedWithErrors.length} denied claims with errors.\n\n` +
            `Preview:\n` +
            deniedWithErrors.slice(0, 5).map(c => `• ${c.claimNumber} - ${c.errors?.join(', ')}`).join('\n') +
            (deniedWithErrors.length > 5 ? `\n... and ${deniedWithErrors.length - 5} more` : '') +
            '\n\nProceed with auto-correction?');
        if (!confirmFix)
            return;
        setBulkFixProgress({
            isFixing: true,
            total: deniedWithErrors.length,
            completed: 0,
            failed: 0
        });
        for (const claim of deniedWithErrors) {
            try {
                await handleFixClaim(claim);
                setBulkFixProgress(prev => ({
                    ...prev,
                    completed: prev.completed + 1
                }));
            }
            catch (error) {
                setBulkFixProgress(prev => ({
                    ...prev,
                    failed: prev.failed + 1
                }));
            }
        }
        setBulkFixProgress(prev => ({ ...prev, isFixing: false }));
        showToast({
            type: 'success',
            title: 'Bulk fix completed',
            message: `Fixed ${bulkFixProgress.completed} claims, ${bulkFixProgress.failed} failed.`
        });
    };
    const handleClaimUpdate = (updatedClaim) => {
        setClaims(prevClaims => prevClaims.map(claim => claim.id === updatedClaim.id ? updatedClaim : claim));
        setSelectedClaim(updatedClaim);
    };
    if (loading) {
        return _jsx(LoadingState, { message: "Loading claim queue..." });
    }
    return (_jsxs("div", { className: "rcm-dashboard", style: { paddingBottom: '100px' }, children: [_jsxs("div", { className: "dashboard-header", children: [_jsx("h1", { children: "RCM Analyst Dashboard" }), _jsx("p", { className: "subtitle", children: "Fixing High-Volume Denials" })] }), _jsxs("div", { className: "filter-controls", children: [_jsxs("button", { className: `filter-btn ${filter === 'all' ? 'active' : ''}`, onClick: () => setFilter('all'), children: ["All Claims (", claims.length, ")"] }), _jsxs("button", { className: `filter-btn ${filter === 'denied' ? 'active' : ''}`, onClick: () => setFilter('denied'), children: ["Denied (", claims.filter(c => c.status === 'denied').length, ")"] }), _jsxs("button", { className: `filter-btn ${filter === 'pending' ? 'active' : ''}`, onClick: () => setFilter('pending'), children: ["Pending (", claims.filter(c => c.status === 'pending').length, ")"] })] }), _jsxs("section", { className: "claim-queue-section", children: [_jsx("h2", { children: "Claim Queue" }), _jsx(ClaimQueueTable, { claims: filteredClaims, onClaimSelect: handleClaimSelect, onViewAudit: handleViewAuditTrail })] }), selectedClaim && (_jsx(ClaimDetailModal, { claim: selectedClaim, isOpen: true, onClose: () => setSelectedClaim(null), onUpdate: handleClaimUpdate })), _jsx(AuditTrailModal, { isOpen: showAuditTrail, onClose: () => {
                    setShowAuditTrail(false);
                    setAuditClaimId(undefined);
                }, claimId: auditClaimId, title: auditClaimId ? `Audit Trail - Claim #${auditClaimId}` : 'System Audit Trail' }), _jsx("div", { className: "fixed bottom-6 right-6", children: bulkFixProgress.isFixing ? (_jsxs("div", { className: "bg-white rounded-lg shadow-lg p-4 min-w-[300px]", children: [_jsx("h3", { className: "font-semibold mb-2", children: "Fixing Claims..." }), _jsxs("div", { className: "mb-2", children: [_jsxs("div", { className: "flex justify-between text-sm text-gray-600 mb-1", children: [_jsx("span", { children: "Progress" }), _jsxs("span", { children: [bulkFixProgress.completed + bulkFixProgress.failed, " / ", bulkFixProgress.total] })] }), _jsx("div", { className: "w-full bg-gray-200 rounded-full h-2", children: _jsx("div", { className: "bg-blue-600 h-2 rounded-full transition-all duration-300", style: {
                                            width: `${((bulkFixProgress.completed + bulkFixProgress.failed) / bulkFixProgress.total) * 100}%`
                                        } }) })] }), _jsxs("div", { className: "flex justify-between text-xs", children: [_jsxs("span", { className: "text-green-600", children: ["\u2713 ", bulkFixProgress.completed, " Fixed"] }), bulkFixProgress.failed > 0 && (_jsxs("span", { className: "text-red-600", children: ["\u2717 ", bulkFixProgress.failed, " Failed"] }))] })] })) : (_jsx(AgentFixButton, { agentId: "auto-correction-agent", agentName: "Auto Correction Agent", issue: "Fix all denied claims", onFix: handleBulkFix })) }), _jsxs("div", { className: "kokaviyahs-guard-status", children: [_jsx("span", { className: "status-icon", children: "\uD83D\uDEE1\uFE0F" }), _jsx("span", { className: "status-text", children: "Auto-correction powered by KokaviYAH'sGuard" }), _jsx("span", { className: "update-indicator", style: { marginLeft: '10px', fontSize: '12px', color: '#10b981' }, children: "\u2022 Live updates every 5s" })] }), _jsxs("div", { style: {
                    position: 'fixed',
                    top: '60px',
                    right: '20px',
                    backgroundColor: '#10b981',
                    color: 'white',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    fontSize: '14px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    zIndex: 1000,
                    maxWidth: '300px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                }, children: [_jsx("span", { className: "inline-block w-2 h-2 bg-white rounded-full animate-pulse" }), "Data updated in real-time by KokaviYAH'sGuard", _jsxs("span", { style: { fontSize: '12px', opacity: 0.8 }, children: ["Last: ", lastUpdate.toLocaleTimeString()] }), isRunning && activeAgents.size > 0 && (_jsxs("span", { style: { fontSize: '11px', opacity: 0.7, display: 'block' }, children: ["(", activeAgents.size, " agents monitoring)"] }))] })] }));
};
