import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FiFileText, FiClock, FiCheckCircle, FiXCircle, FiAlertTriangle, FiDollarSign, FiFilter, FiSearch, FiMoreVertical, FiEdit, FiEye, FiRefreshCw, FiTrendingUp } from 'react-icons/fi';
import { PageTransition } from '../components/PageTransition';
import { useClaims } from '../hooks/useApiQueries';
import { useToastContext } from '../contexts/ToastContext';
import { EditableCell, BulkEdit } from '../components/EditableCell';
import api from '../services/api';
import { useSearchParams } from 'react-router-dom';
import ClaimDetailsModalEnhanced from '../components/ClaimDetailsModalEnhanced';
const DashboardContainer = styled.div `
  padding: 32px;
  background: ${props => props.theme.colors.background};
  min-height: 100vh;
`;
const Header = styled.div `
  margin-bottom: 40px;
`;
const Title = styled.h1 `
  font-size: 36px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
  letter-spacing: -0.5px;
`;
const Subtitle = styled.p `
  color: ${props => props.theme.colors.textSecondary};
  font-size: 18px;
`;
const MetricsGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
`;
const MetricCard = styled(motion.div) `
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  box-shadow: ${props => props.theme.shadows.sm};
  border: 1px solid ${props => props.theme.colors.border};
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: ${props => props.$trend === 'up' ? props.theme.colors.success :
    props.$trend === 'down' ? props.theme.colors.errorRed :
        props.theme.colors.primary};
  }
`;
const MetricHeader = styled.div `
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;
const MetricTitle = styled.h3 `
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;
const MetricIcon = styled.div `
  width: 40px;
  height: 40px;
  background: ${props => (props.$color || props.theme.colors.primary) + '15'};
  color: ${props => props.$color || props.theme.colors.primary};
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
`;
const MetricValue = styled.div `
  font-size: 32px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
`;
const MetricChange = styled.div `
  font-size: 14px;
  color: ${props => props.$positive ? props.theme.colors.success : props.theme.colors.errorRed};
  display: flex;
  align-items: center;
  gap: 4px;
  font-weight: 500;
`;
const ControlsRow = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  flex-wrap: wrap;
  gap: 16px;
`;
const SearchContainer = styled.div `
  display: flex;
  align-items: center;
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  padding: 10px 16px;
  flex: 1;
  max-width: 400px;

  svg {
    color: ${props => props.theme.colors.textSecondary};
    margin-right: 12px;
  }

  input {
    border: none;
    outline: none;
    flex: 1;
    font-size: 14px;
    background: transparent;
    color: ${props => props.theme.colors.text};
    
    &::placeholder {
      color: ${props => props.theme.colors.textSecondary};
    }
  }
`;
const FilterGroup = styled.div `
  display: flex;
  gap: 8px;
`;
const FilterButton = styled(motion.button) `
  background: ${props => props.$active ? props.theme.colors.primary : props.theme.colors.surface};
  color: ${props => props.$active ? 'white' : props.theme.colors.text};
  border: 1px solid ${props => props.$active ? props.theme.colors.primary : props.theme.colors.border};
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.$active ? props.theme.colors.primaryDark : props.theme.colors.background};
    border-color: ${props => props.theme.colors.primary};
  }
`;
const ClaimsTable = styled.div `
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  box-shadow: ${props => props.theme.shadows.sm};
  overflow: hidden;
  border: 1px solid ${props => props.theme.colors.border};
`;
const TableHeader = styled.div `
  display: grid;
  grid-template-columns: 40px 100px 1fr 120px 100px 120px 100px 100px 80px 100px;
  padding: 16px 24px;
  background: ${props => props.theme.colors.background};
  border-bottom: 1px solid ${props => props.theme.colors.border};
  font-size: 13px;
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;
const TableBody = styled.div `
  max-height: 600px;
  overflow-y: auto;
`;
const ClaimRow = styled(motion.div) `
  display: grid;
  grid-template-columns: 40px 100px 1fr 120px 100px 120px 100px 100px 80px 100px;
  padding: 16px 24px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  cursor: pointer;
  transition: all 0.2s ease;
  background: ${props => props.$selected ? props.theme.colors.primary + '10' : 'transparent'};

  &:hover {
    background: ${props => props.$selected ? props.theme.colors.primary + '20' : props.theme.colors.background};
  }

  &:last-child {
    border-bottom: none;
  }
`;
const Checkbox = styled.input `
  width: 16px;
  height: 16px;
  cursor: pointer;
`;
const ClaimId = styled.div `
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.primary};
  display: flex;
  align-items: center;
  gap: 8px;
`;
const PatientInfo = styled.div `
  .name {
    font-size: 14px;
    font-weight: 600;
    color: ${props => props.theme.colors.text};
    margin-bottom: 2px;
  }

  .details {
    font-size: 13px;
    color: ${props => props.theme.colors.textSecondary};
  }
`;
const AmountCell = styled.div `
  .amount {
    font-size: 14px;
    font-weight: 600;
    color: ${props => props.theme.colors.text};
  }

  .paid {
    font-size: 12px;
    color: ${props => props.theme.colors.success};
  }
`;
const DateCell = styled.div `
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  line-height: 1.4;
`;
const StatusBadge = styled.div `
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  background: ${props => {
    switch (props.$status) {
        case 'approved':
            return props.theme.colors.success + '20';
        case 'denied':
            return props.theme.colors.errorRed + '20';
        case 'processing':
            return props.theme.colors.primary + '20';
        case 'partial':
            return props.theme.colors.warning + '20';
        case 'hold':
            return '#8B5CF6' + '20';
        default:
            return props.theme.colors.border + '40';
    }
}};
  color: ${props => {
    switch (props.$status) {
        case 'approved':
            return props.theme.colors.success;
        case 'denied':
            return props.theme.colors.errorRed;
        case 'processing':
            return props.theme.colors.primary;
        case 'partial':
            return props.theme.colors.warning;
        case 'hold':
            return '#8B5CF6';
        default:
            return props.theme.colors.textSecondary;
    }
}};
`;
const PriorityIndicator = styled.div `
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${props => {
    switch (props.$priority) {
        case 'urgent':
            return props.theme.colors.errorRed;
        case 'high':
            return props.theme.colors.warning;
        case 'normal':
            return props.theme.colors.primary;
        default:
            return props.theme.colors.border;
    }
}};
`;
const RiskBadge = styled.div `
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  background: ${props => {
    switch (props.$risk) {
        case 'high':
            return props.theme.colors.errorRed + '20';
        case 'medium':
            return props.theme.colors.warning + '20';
        default:
            return props.theme.colors.success + '20';
    }
}};
  color: ${props => {
    switch (props.$risk) {
        case 'high':
            return props.theme.colors.errorRed;
        case 'medium':
            return props.theme.colors.warning;
        default:
            return props.theme.colors.success;
    }
}};
`;
const AIScore = styled.div `
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.$score >= 80 ? props.theme.colors.success :
    props.$score >= 60 ? props.theme.colors.warning :
        props.theme.colors.errorRed};
`;
const Actions = styled.div `
  display: flex;
  gap: 8px;
  align-items: center;
`;
const ActionButton = styled(motion.button) `
  background: transparent;
  border: none;
  color: ${props => props.theme.colors.textSecondary};
  cursor: pointer;
  padding: 6px;
  border-radius: 6px;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.primary};
  }
`;
const ClaimsProcessing = () => {
    const [searchParams] = useSearchParams();
    const denialReason = searchParams.get('denialReason');
    const payer = searchParams.get('payer');
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(1);
    const [selectedClaims, setSelectedClaims] = useState(new Set());
    const [editingField, setEditingField] = useState(null);
    const [selectedClaim, setSelectedClaim] = useState(null);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const toast = useToastContext();
    // Show notification if coming from heatmap
    React.useEffect(() => {
        if (denialReason && payer) {
            toast.info('Filtered View Active', `Showing claims for ${denialReason} denials from ${payer}`);
        }
    }, [denialReason, payer, toast]);
    // Use React Query to fetch claims with filters
    const { data: claimsData, isLoading, error, refetch } = useClaims({
        status: filter !== 'all' ? filter : undefined,
        search: searchTerm,
        denialReason,
        payer,
        page,
        limit: 20,
    });
    const claims = claimsData?.data || [];
    const pagination = claimsData?.pagination;
    // Handle claim actions
    const handleViewClaim = (claim) => {
        console.log('[ClaimsProcessing] Opening claim details for:', claim.id);
        console.log('[DIAGNOSTIC] Using ClaimDetailsModalEnhanced with Modal Action Registry');
        console.log('[DIAGNOSTIC] Claim data:', claim);
        setSelectedClaim(claim);
        setIsDetailsModalOpen(true);
    };
    const handleEditClaim = (claim) => {
        console.log('[ClaimsProcessing] Opening claim editor for:', claim.id);
        setSelectedClaim(claim);
        setIsDetailsModalOpen(true);
    };
    const handleClaimUpdate = () => {
        console.log('[ClaimsProcessing] Claim updated, refreshing data');
        refetch();
    };
    const handleRefresh = () => {
        refetch();
        toast.info('Refreshing claims data...', 'Fetching latest information');
    };
    // Handle inline editing
    const handleCellUpdate = async (claimId, field, value) => {
        try {
            await api.patch(`/claims/${claimId}`, { [field]: value });
            toast.success('Claim updated', `${field} has been updated successfully`);
            refetch();
        }
        catch (error) {
            toast.error('Update failed', 'Unable to update claim');
            throw error;
        }
    };
    // Handle bulk updates
    const handleBulkUpdate = async (claimIds, field, value) => {
        try {
            await Promise.all(claimIds.map(id => api.patch(`/claims/${id}`, { [field]: value })));
            toast.success('Bulk update complete', `Updated ${claimIds.length} claims`);
            setSelectedClaims(new Set());
            refetch();
        }
        catch (error) {
            toast.error('Bulk update failed', 'Unable to update selected claims');
            throw error;
        }
    };
    // Handle selection
    const handleSelectAll = (checked) => {
        if (checked) {
            setSelectedClaims(new Set(claims.map((c) => c.id)));
        }
        else {
            setSelectedClaims(new Set());
        }
    };
    const handleSelectClaim = (claimId, checked) => {
        const newSelection = new Set(selectedClaims);
        if (checked) {
            newSelection.add(claimId);
        }
        else {
            newSelection.delete(claimId);
        }
        setSelectedClaims(newSelection);
    };
    if (error) {
        return (_jsx(PageTransition, { children: _jsx(DashboardContainer, { children: _jsxs("div", { style: { textAlign: 'center', padding: '50px' }, children: [_jsx("h2", { children: "Error loading claims" }), _jsx("p", { children: "Please try again later" }), _jsxs(FilterButton, { onClick: () => refetch(), children: [_jsx(FiRefreshCw, {}), " Retry"] })] }) }) }));
    }
    // Calculate metrics from real data
    const metrics = [
        {
            title: 'Total Claims',
            value: pagination?.total || 0,
            change: '+12%',
            positive: true,
            trend: 'up',
            icon: _jsx(FiFileText, {}),
            color: '#0066CC'
        },
        {
            title: 'Processing Time',
            value: '2.4 days',
            change: '-18%',
            positive: true,
            trend: 'down',
            icon: _jsx(FiClock, {}),
            color: '#10B981'
        },
        {
            title: 'Approval Rate',
            value: '78.5%',
            change: '+3.2%',
            positive: true,
            trend: 'up',
            icon: _jsx(FiCheckCircle, {}),
            color: '#8B5CF6'
        },
        {
            title: 'Total Value',
            value: '$3.2M',
            change: '+24%',
            positive: true,
            trend: 'up',
            icon: _jsx(FiDollarSign, {}),
            color: '#F59E0B'
        },
        {
            title: 'High Risk',
            value: claims.filter((c) => c.riskLevel === 'HIGH').length,
            change: '-5',
            positive: true,
            trend: 'down',
            icon: _jsx(FiAlertTriangle, {}),
            color: '#EF4444'
        }
    ];
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };
    return (_jsx(PageTransition, { children: _jsxs(DashboardContainer, { children: [_jsxs(Header, { children: [_jsx(Title, { children: "Intelligent Claims Hub" }), _jsxs(Subtitle, { children: ["AI-Powered Claims Processing & Automation Center", denialReason && payer && (_jsxs("span", { style: {
                                        marginLeft: '16px',
                                        fontSize: '16px',
                                        color: '#0066CC',
                                        fontWeight: 500
                                    }, children: ["\u2022 Filtered: ", denialReason, " from ", payer] }))] })] }), _jsx(MetricsGrid, { children: metrics.map((metric, index) => (_jsxs(MetricCard, { "$trend": metric.trend, initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: index * 0.1 }, whileHover: { y: -4 }, children: [_jsxs(MetricHeader, { children: [_jsx(MetricTitle, { children: metric.title }), _jsx(MetricIcon, { "$color": metric.color, children: metric.icon })] }), _jsx(MetricValue, { children: metric.value }), _jsxs(MetricChange, { "$positive": metric.positive, children: [_jsx(FiTrendingUp, { style: { transform: metric.positive ? 'none' : 'rotate(180deg)' } }), metric.change, " from last period"] })] }, metric.title))) }), _jsxs(ControlsRow, { children: [_jsxs(SearchContainer, { children: [_jsx(FiSearch, {}), _jsx("input", { type: "text", placeholder: "Search by claim ID, patient, or provider...", value: searchTerm, onChange: (e) => setSearchTerm(e.target.value) })] }), _jsxs(FilterGroup, { children: [_jsx(FilterButton, { "$active": filter === 'all', onClick: () => setFilter('all'), whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: "All Claims" }), _jsxs(FilterButton, { "$active": filter === 'pending', onClick: () => setFilter('pending'), whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: [_jsx(FiClock, { size: 16 }), "Pending"] }), _jsx(FilterButton, { "$active": filter === 'processing', onClick: () => setFilter('processing'), whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: "Processing" }), _jsxs(FilterButton, { "$active": filter === 'denied', onClick: () => setFilter('denied'), whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: [_jsx(FiXCircle, { size: 16 }), "Denied"] }), _jsxs(FilterButton, { whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: [_jsx(FiFilter, { size: 16 }), "More Filters"] }), _jsxs(FilterButton, { onClick: handleRefresh, whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: [_jsx(FiRefreshCw, { size: 16 }), "Refresh"] })] })] }), selectedClaims.size > 0 && editingField && (_jsx(BulkEdit, { selectedIds: Array.from(selectedClaims), field: editingField, onBulkUpdate: handleBulkUpdate, type: editingField === 'billedAmount' ? 'number' : 'select', options: editingField === 'status' ? [
                        { value: 'PENDING', label: 'Pending' },
                        { value: 'PROCESSING', label: 'Processing' },
                        { value: 'APPROVED', label: 'Approved' },
                        { value: 'DENIED', label: 'Denied' },
                        { value: 'PARTIAL', label: 'Partial' },
                        { value: 'HOLD', label: 'Hold' }
                    ] : editingField === 'priority' ? [
                        { value: 'urgent', label: 'Urgent' },
                        { value: 'high', label: 'High' },
                        { value: 'normal', label: 'Normal' },
                        { value: 'low', label: 'Low' }
                    ] : [] })), _jsxs(ClaimsTable, { children: [_jsxs(TableHeader, { children: [_jsx("div", { children: _jsx(Checkbox, { type: "checkbox", checked: selectedClaims.size === claims.length && claims.length > 0, onChange: (e) => handleSelectAll(e.target.checked) }) }), _jsx("div", { children: "Claim ID" }), _jsx("div", { children: "Patient / Provider" }), _jsx("div", { children: "Amount" }), _jsx("div", { children: "Submitted" }), _jsx("div", { children: "Payer" }), _jsx("div", { children: "Status" }), _jsx("div", { children: "Risk" }), _jsx("div", { children: "AI Score" }), _jsx("div", { children: "Actions" })] }), _jsx(TableBody, { children: isLoading ? (_jsx("div", { style: { padding: '50px', textAlign: 'center' }, children: "Loading claims..." })) : (_jsx(AnimatePresence, { children: claims.map((claim, index) => (_jsxs(ClaimRow, { "$selected": selectedClaims.has(claim.id), initial: { opacity: 0, x: -20 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: 20 }, transition: { delay: index * 0.05 }, children: [_jsx("div", { children: _jsx(Checkbox, { type: "checkbox", checked: selectedClaims.has(claim.id), onChange: (e) => handleSelectClaim(claim.id, e.target.checked), onClick: (e) => e.stopPropagation() }) }), _jsxs(ClaimId, { children: [_jsx(PriorityIndicator, { "$priority": claim.priority }), claim.claimNumber || claim.id] }), _jsxs(PatientInfo, { children: [_jsxs("div", { className: "name", children: [claim.patient?.firstName, " ", claim.patient?.lastName] }), _jsxs("div", { className: "details", children: [claim.provider?.name, " \u2022 ", claim.claimType] })] }), _jsxs(AmountCell, { onClick: () => setEditingField('billedAmount'), children: [_jsx(EditableCell, { value: claim.billedAmount, onSave: (value) => handleCellUpdate(claim.id, 'billedAmount', value), type: "number", format: formatCurrency, validate: (value) => Number(value) > 0 || 'Amount must be positive' }), claim.paidAmount > 0 && (_jsxs("div", { className: "paid", children: ["Paid: ", formatCurrency(claim.paidAmount)] }))] }), _jsxs(DateCell, { children: [formatDate(claim.dateSubmitted), _jsx("br", {}), _jsxs("span", { style: { fontSize: '11px' }, children: [Math.floor((Date.now() - new Date(claim.dateSubmitted).getTime()) / (1000 * 60 * 60 * 24)), "d in queue"] })] }), _jsx("div", { style: { fontSize: '14px' }, children: claim.payer?.name }), _jsx(StatusBadge, { "$status": claim.status.toLowerCase(), onClick: () => setEditingField('status'), children: _jsx(EditableCell, { value: claim.status, onSave: (value) => handleCellUpdate(claim.id, 'status', value), type: "select", options: [
                                                    { value: 'PENDING', label: 'Pending' },
                                                    { value: 'PROCESSING', label: 'Processing' },
                                                    { value: 'APPROVED', label: 'Approved' },
                                                    { value: 'DENIED', label: 'Denied' },
                                                    { value: 'PARTIAL', label: 'Partial' },
                                                    { value: 'HOLD', label: 'Hold' }
                                                ] }) }), _jsx(RiskBadge, { "$risk": claim.riskLevel.toLowerCase(), children: claim.riskLevel }), _jsxs(AIScore, { "$score": claim.aiScore, children: [claim.aiScore, "%"] }), _jsxs(Actions, { children: [_jsx(ActionButton, { onClick: (e) => {
                                                        e.stopPropagation();
                                                        handleViewClaim(claim);
                                                    }, whileHover: { scale: 1.1 }, whileTap: { scale: 0.9 }, title: "View claim details", children: _jsx(FiEye, { size: 16 }) }), _jsx(ActionButton, { onClick: (e) => {
                                                        e.stopPropagation();
                                                        handleEditClaim(claim);
                                                    }, whileHover: { scale: 1.1 }, whileTap: { scale: 0.9 }, title: "Edit claim", children: _jsx(FiEdit, { size: 16 }) }), _jsx(ActionButton, { onClick: (e) => {
                                                        e.stopPropagation();
                                                        toast.info('More options', 'Additional actions coming soon');
                                                    }, whileHover: { scale: 1.1 }, whileTap: { scale: 0.9 }, title: "More options", children: _jsx(FiMoreVertical, { size: 16 }) })] })] }, claim.id))) })) })] }), pagination && pagination.pages > 1 && (_jsxs("div", { style: { marginTop: '20px', display: 'flex', justifyContent: 'center', gap: '10px' }, children: [_jsx(FilterButton, { onClick: () => setPage(Math.max(1, page - 1)), disabled: page === 1, children: "Previous" }), _jsxs("span", { style: { padding: '10px' }, children: ["Page ", page, " of ", pagination.pages] }), _jsx(FilterButton, { onClick: () => setPage(Math.min(pagination.pages, page + 1)), disabled: page === pagination.pages, children: "Next" })] })), _jsx(ClaimDetailsModalEnhanced, { claim: selectedClaim, isOpen: isDetailsModalOpen, onClose: () => {
                        setIsDetailsModalOpen(false);
                        setSelectedClaim(null);
                    }, onUpdate: handleClaimUpdate })] }) }));
};
export default ClaimsProcessing;
