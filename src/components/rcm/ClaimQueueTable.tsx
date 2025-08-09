import React from 'react';
import './ClaimQueueTable.css';

interface Claim {
    id: string;
    patientName: string;
    claimNumber: string;
    status: 'pending' | 'denied' | 'approved' | 'processing';
    amount: number;
    denialReason?: string;
    errors?: string[];
    submittedDate: string;
    payer: string;
}

interface ClaimQueueTableProps {
    claims: Claim[];
    onClaimSelect: (claim: Claim) => void;
    onViewAudit: (claim: Claim) => void;
}

export const ClaimQueueTable: React.FC<ClaimQueueTableProps> = ({
    claims,
    onClaimSelect,
    onViewAudit
}) => {
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const getStatusBadge = (status: Claim['status']) => {
        const statusConfig = {
            pending: { color: 'orange', icon: '⏳' },
            denied: { color: 'red', icon: '❌' },
            approved: { color: 'green', icon: '✅' },
            processing: { color: 'blue', icon: '🔄' }
        };

        const config = statusConfig[status];

        return (
            <span className={`status-badge status-${status}`}>
                <span className="status-icon">{config.icon}</span>
                <span className="status-text">{status.toUpperCase()}</span>
            </span>
        );
    };

    const getErrorIndicator = (errors?: string[]) => {
        if (!errors || errors.length === 0) return null;

        return (
            <span className="error-indicator" title={`${errors.length} errors detected`}>
                ⚠️ {errors.length}
            </span>
        );
    };

    return (
        <div className="claim-queue-table">
            <table>
                <thead>
                    <tr>
                        <th>Claim #</th>
                        <th>Patient</th>
                        <th>Payer</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Submitted</th>
                        <th>Errors</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {claims.length === 0 ? (
                        <tr>
                            <td colSpan={8} className="empty-state">
                                No claims found
                            </td>
                        </tr>
                    ) : (
                        claims.map((claim) => (
                            <tr
                                key={claim.id}
                                className={`claim-row ${claim.status === 'denied' ? 'claim-denied' : ''}`}
                                onClick={() => onClaimSelect(claim)}
                            >
                                <td className="claim-number">{claim.claimNumber}</td>
                                <td className="patient-name">{claim.patientName}</td>
                                <td className="payer">{claim.payer}</td>
                                <td className="amount">{formatCurrency(claim.amount)}</td>
                                <td className="status">{getStatusBadge(claim.status)}</td>
                                <td className="date">{formatDate(claim.submittedDate)}</td>
                                <td className="errors">{getErrorIndicator(claim.errors)}</td>
                                <td className="actions" onClick={(e) => e.stopPropagation()}>
                                    <button
                                        className="action-btn"
                                        onClick={() => onViewAudit(claim)}
                                        title="View audit trail"
                                    >
                                        📋
                                    </button>
                                    {claim.status === 'denied' && claim.errors && (
                                        <button
                                            className="action-btn fix-btn"
                                            onClick={() => onClaimSelect(claim)}
                                            title="Fix with AI"
                                        >
                                            🔧
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>

            {/* Summary Stats */}
            <div className="table-summary">
                <div className="summary-item">
                    <span className="summary-label">Total Claims:</span>
                    <span className="summary-value">{claims.length}</span>
                </div>
                <div className="summary-item">
                    <span className="summary-label">Total Value:</span>
                    <span className="summary-value">
                        {formatCurrency(claims.reduce((sum, claim) => sum + claim.amount, 0))}
                    </span>
                </div>
                <div className="summary-item">
                    <span className="summary-label">Denial Rate:</span>
                    <span className="summary-value">
                        {((claims.filter(c => c.status === 'denied').length / claims.length) * 100).toFixed(1)}%
                    </span>
                </div>
            </div>
        </div>
    );
};