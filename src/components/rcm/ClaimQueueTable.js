import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import './ClaimQueueTable.css';
export const ClaimQueueTable = ({ claims, onClaimSelect, onViewAudit }) => {
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };
    const getStatusBadge = (status) => {
        const statusConfig = {
            pending: { color: 'orange', icon: '⏳' },
            denied: { color: 'red', icon: '❌' },
            approved: { color: 'green', icon: '✅' },
            processing: { color: 'blue', icon: '🔄' }
        };
        const config = statusConfig[status];
        return (_jsxs("span", { className: `status-badge status-${status}`, children: [_jsx("span", { className: "status-icon", children: config.icon }), _jsx("span", { className: "status-text", children: status.toUpperCase() })] }));
    };
    const getErrorIndicator = (errors) => {
        if (!errors || errors.length === 0)
            return null;
        return (_jsxs("span", { className: "error-indicator", title: `${errors.length} errors detected`, children: ["\u26A0\uFE0F ", errors.length] }));
    };
    return (_jsxs("div", { className: "claim-queue-table", children: [_jsxs("table", { children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Claim #" }), _jsx("th", { children: "Patient" }), _jsx("th", { children: "Payer" }), _jsx("th", { children: "Amount" }), _jsx("th", { children: "Status" }), _jsx("th", { children: "Submitted" }), _jsx("th", { children: "Errors" }), _jsx("th", { children: "Actions" })] }) }), _jsx("tbody", { children: claims.length === 0 ? (_jsx("tr", { children: _jsx("td", { colSpan: 8, className: "empty-state", children: "No claims found" }) })) : (claims.map((claim) => (_jsxs("tr", { className: `claim-row ${claim.status === 'denied' ? 'claim-denied' : ''}`, onClick: () => onClaimSelect(claim), children: [_jsx("td", { className: "claim-number", children: claim.claimNumber }), _jsx("td", { className: "patient-name", children: claim.patientName }), _jsx("td", { className: "payer", children: claim.payer }), _jsx("td", { className: "amount", children: formatCurrency(claim.amount) }), _jsx("td", { className: "status", children: getStatusBadge(claim.status) }), _jsx("td", { className: "date", children: formatDate(claim.submittedDate) }), _jsx("td", { className: "errors", children: getErrorIndicator(claim.errors) }), _jsxs("td", { className: "actions", onClick: (e) => e.stopPropagation(), children: [_jsx("button", { className: "action-btn", onClick: () => onViewAudit(claim), title: "View audit trail", children: "\uD83D\uDCCB" }), claim.status === 'denied' && claim.errors && (_jsx("button", { className: "action-btn fix-btn", onClick: () => onClaimSelect(claim), title: "Fix with AI", children: "\uD83D\uDD27" }))] })] }, claim.id)))) })] }), _jsxs("div", { className: "table-summary", children: [_jsxs("div", { className: "summary-item", children: [_jsx("span", { className: "summary-label", children: "Total Claims:" }), _jsx("span", { className: "summary-value", children: claims.length })] }), _jsxs("div", { className: "summary-item", children: [_jsx("span", { className: "summary-label", children: "Total Value:" }), _jsx("span", { className: "summary-value", children: formatCurrency(claims.reduce((sum, claim) => sum + claim.amount, 0)) })] }), _jsxs("div", { className: "summary-item", children: [_jsx("span", { className: "summary-label", children: "Denial Rate:" }), _jsxs("span", { className: "summary-value", children: [((claims.filter(c => c.status === 'denied').length / claims.length) * 100).toFixed(1), "%"] })] })] })] }));
};
