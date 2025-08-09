import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { useState } from 'react';
import { useKokaviyahsGuard } from '../../hooks/useKokaviyahsGuard';
import { showToast } from '../ErrorHandling';
export const ClaimDetailModal = ({ claim, isOpen, onClose, onUpdate }) => {
    const [activeTab, setActiveTab] = useState('details');
    const [newNote, setNewNote] = useState('');
    const [isFixing, setIsFixing] = useState(false);
    const [showFixPreview, setShowFixPreview] = useState(false);
    const [fixPreview, setFixPreview] = useState(null);
    const { callAgent } = useKokaviyahsGuard();
    if (!isOpen || !claim)
        return null;
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    };
    const getStatusColor = (status) => {
        switch (status) {
            case 'approved': return 'bg-green-100 text-green-800';
            case 'denied': return 'bg-red-100 text-red-800';
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'processing': return 'bg-blue-100 text-blue-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    const handlePreviewFix = async () => {
        if (!claim.errors || claim.errors.length === 0)
            return;
        setShowFixPreview(true);
        try {
            const response = await callAgent('auto-correction-agent', 'preview_fix', {
                claimId: claim.id,
                errors: claim.errors,
                claimData: claim
            });
            if (response.success && response.data) {
                setFixPreview(response.data);
            }
        }
        catch (error) {
            showToast({
                type: 'error',
                title: 'Failed to preview fixes',
                message: 'Unable to generate fix preview. Please try again.'
            });
            setShowFixPreview(false);
        }
    };
    const handleFixErrors = async () => {
        if (!claim.errors || claim.errors.length === 0)
            return;
        setIsFixing(true);
        try {
            const response = await callAgent('auto-correction-agent', 'fix_claim', {
                claimId: claim.id,
                errors: claim.errors,
                corrections: fixPreview?.corrections
            });
            if (response.success) {
                showToast({
                    type: 'success',
                    title: 'Claim errors fixed successfully!',
                    message: 'The claim has been updated with the corrections.'
                });
                setShowFixPreview(false);
                // Update the claim data
                if (onUpdate && response.data) {
                    onUpdate(response.data);
                }
            }
            else {
                showToast({
                    type: 'error',
                    title: 'Failed to fix claim errors',
                    message: response.error || 'An error occurred while fixing the claim.'
                });
            }
        }
        catch (error) {
            showToast({
                type: 'error',
                title: 'Error fixing claim',
                message: 'An unexpected error occurred. Please try again.'
            });
        }
        finally {
            setIsFixing(false);
        }
    };
    const handleAddNote = async () => {
        if (!newNote.trim())
            return;
        try {
            const response = await callAgent('claim-processing-agent', 'add_note', {
                claimId: claim.id,
                note: newNote,
                user: 'current_user' // This would come from auth context
            });
            if (response.success) {
                showToast({
                    type: 'success',
                    title: 'Note added successfully',
                    message: 'Your note has been added to the claim.'
                });
                setNewNote('');
                // Update claim with new note
                if (onUpdate && response.data) {
                    onUpdate(response.data);
                }
            }
        }
        catch (error) {
            showToast({
                type: 'error',
                title: 'Failed to add note',
                message: 'Unable to add note. Please try again.'
            });
        }
    };
    const handleViewHistory = async () => {
        setActiveTab('history');
        // History data would be fetched here
    };
    return (_jsx("div", { className: "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50", children: _jsxs("div", { className: "bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden", children: [_jsx("div", { className: "bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6", children: _jsxs("div", { className: "flex justify-between items-start", children: [_jsxs("div", { children: [_jsxs("h2", { className: "text-2xl font-bold mb-2", children: ["Claim #", claim.claimNumber] }), _jsxs("div", { className: "flex items-center space-x-4", children: [_jsx("span", { className: `px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(claim.status)}`, children: claim.status.toUpperCase() }), _jsx("span", { className: "text-blue-100", children: formatCurrency(claim.amount) })] })] }), _jsx("button", { onClick: onClose, className: "text-white hover:text-gray-200 transition-colors", children: _jsx("svg", { className: "w-6 h-6", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M6 18L18 6M6 6l12 12" }) }) })] }) }), _jsx("div", { className: "border-b border-gray-200", children: _jsx("nav", { className: "flex -mb-px", children: ['details', 'errors', 'notes', 'history'].map((tab) => (_jsxs("button", { onClick: () => setActiveTab(tab), className: `px-6 py-3 text-sm font-medium capitalize transition-colors ${activeTab === tab
                                ? 'text-blue-600 border-b-2 border-blue-600'
                                : 'text-gray-500 hover:text-gray-700'}`, children: [tab, tab === 'errors' && claim.errors && claim.errors.length > 0 && (_jsx("span", { className: "ml-2 px-2 py-1 text-xs bg-red-100 text-red-600 rounded-full", children: claim.errors.length }))] }, tab))) }) }), _jsxs("div", { className: "p-6 overflow-y-auto", style: { maxHeight: 'calc(90vh - 200px)' }, children: [activeTab === 'details' && (_jsxs("div", { className: "grid grid-cols-2 gap-6", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Patient Information" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { children: [_jsx("label", { className: "text-sm text-gray-500", children: "Patient Name" }), _jsx("p", { className: "font-medium", children: claim.patientName })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm text-gray-500", children: "Date of Service" }), _jsx("p", { className: "font-medium", children: claim.dateOfService ? formatDate(claim.dateOfService) : 'N/A' })] })] })] }), _jsxs("div", { children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Claim Information" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { children: [_jsx("label", { className: "text-sm text-gray-500", children: "Payer" }), _jsx("p", { className: "font-medium", children: claim.payer })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm text-gray-500", children: "Provider" }), _jsx("p", { className: "font-medium", children: claim.provider || 'N/A' })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm text-gray-500", children: "Submitted Date" }), _jsx("p", { className: "font-medium", children: formatDate(claim.submittedDate) })] })] })] }), claim.diagnosisCodes && claim.diagnosisCodes.length > 0 && (_jsxs("div", { className: "col-span-2", children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Diagnosis Codes" }), _jsx("div", { className: "flex flex-wrap gap-2", children: claim.diagnosisCodes.map((code, index) => (_jsx("span", { className: "px-3 py-1 bg-gray-100 rounded-full text-sm", children: code }, index))) })] })), claim.procedureCodes && claim.procedureCodes.length > 0 && (_jsxs("div", { className: "col-span-2", children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Procedure Codes" }), _jsx("div", { className: "flex flex-wrap gap-2", children: claim.procedureCodes.map((code, index) => (_jsx("span", { className: "px-3 py-1 bg-gray-100 rounded-full text-sm", children: code }, index))) })] }))] })), activeTab === 'errors' && (_jsx("div", { children: claim.errors && claim.errors.length > 0 ? (_jsxs("div", { children: [_jsxs("div", { className: "mb-6", children: [_jsx("h3", { className: "text-lg font-semibold mb-2", children: "Detected Errors" }), _jsx("div", { className: "space-y-3", children: claim.errors.map((error, index) => (_jsxs("div", { className: "flex items-start space-x-3 p-3 bg-red-50 rounded-lg", children: [_jsx("span", { className: "text-red-500 mt-0.5", children: "\u26A0\uFE0F" }), _jsx("p", { className: "text-sm text-gray-700", children: error })] }, index))) })] }), claim.denialReason && (_jsxs("div", { className: "mb-6", children: [_jsx("h3", { className: "text-lg font-semibold mb-2", children: "Denial Reason" }), _jsx("p", { className: "p-3 bg-red-50 rounded-lg text-sm text-gray-700", children: claim.denialReason })] })), showFixPreview && fixPreview && (_jsxs("div", { className: "mb-6 p-4 bg-blue-50 rounded-lg", children: [_jsx("h3", { className: "text-lg font-semibold mb-3", children: "Fix Preview" }), _jsx("div", { className: "space-y-2", children: fixPreview.corrections?.map((correction, index) => (_jsxs("div", { className: "flex items-start space-x-2", children: [_jsx("span", { className: "text-green-500", children: "\u2713" }), _jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium", children: correction.field }), _jsxs("p", { className: "text-sm text-gray-600", children: [correction.oldValue, " \u2192 ", correction.newValue] })] })] }, index))) }), _jsxs("div", { className: "mt-4 flex space-x-3", children: [_jsx("button", { onClick: handleFixErrors, disabled: isFixing, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50", children: isFixing ? 'Applying Fixes...' : 'Apply Fixes' }), _jsx("button", { onClick: () => setShowFixPreview(false), className: "px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300", children: "Cancel" })] })] })), !showFixPreview && (_jsxs("button", { onClick: handlePreviewFix, className: "px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all flex items-center space-x-2", children: [_jsx("span", { children: "\uD83D\uDD27" }), _jsx("span", { children: "Preview Auto-Fix" })] }))] })) : (_jsxs("div", { className: "text-center py-12", children: [_jsx("span", { className: "text-6xl", children: "\u2705" }), _jsx("p", { className: "mt-4 text-lg text-gray-600", children: "No errors detected" })] })) })), activeTab === 'notes' && (_jsxs("div", { children: [_jsxs("div", { className: "mb-6", children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Add Note" }), _jsxs("div", { className: "flex space-x-3", children: [_jsx("textarea", { value: newNote, onChange: (e) => setNewNote(e.target.value), placeholder: "Enter your note here...", className: "flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent", rows: 3 }), _jsx("button", { onClick: handleAddNote, disabled: !newNote.trim(), className: "px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed", children: "Add Note" })] })] }), _jsxs("div", { children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Notes History" }), claim.notes && claim.notes.length > 0 ? (_jsx("div", { className: "space-y-3", children: claim.notes.map((note) => (_jsxs("div", { className: "p-4 bg-gray-50 rounded-lg", children: [_jsxs("div", { className: "flex justify-between items-start mb-2", children: [_jsx("span", { className: "font-medium text-sm", children: note.user }), _jsx("span", { className: "text-xs text-gray-500", children: new Date(note.timestamp).toLocaleString() })] }), _jsx("p", { className: "text-sm text-gray-700", children: note.text })] }, note.id))) })) : (_jsx("p", { className: "text-gray-500 text-center py-8", children: "No notes yet" }))] })] })), activeTab === 'history' && (_jsxs("div", { children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Claim History" }), _jsxs("div", { className: "space-y-4", children: [_jsx("div", { className: "border-l-4 border-blue-500 pl-4 py-2", children: _jsxs("div", { className: "flex justify-between items-start", children: [_jsxs("div", { children: [_jsx("p", { className: "font-medium", children: "Claim Submitted" }), _jsxs("p", { className: "text-sm text-gray-600", children: ["Initial submission to ", claim.payer] })] }), _jsx("span", { className: "text-sm text-gray-500", children: formatDate(claim.submittedDate) })] }) }), claim.status === 'denied' && (_jsx("div", { className: "border-l-4 border-red-500 pl-4 py-2", children: _jsxs("div", { className: "flex justify-between items-start", children: [_jsxs("div", { children: [_jsx("p", { className: "font-medium", children: "Claim Denied" }), _jsx("p", { className: "text-sm text-gray-600", children: claim.denialReason })] }), _jsx("span", { className: "text-sm text-gray-500", children: "2 days ago" })] }) }))] })] }))] }), _jsx("div", { className: "border-t border-gray-200 px-6 py-4 bg-gray-50", children: _jsxs("div", { className: "flex justify-between items-center", children: [_jsx("div", { className: "flex space-x-3", children: _jsx("button", { onClick: handleViewHistory, className: "px-4 py-2 text-gray-700 hover:text-gray-900 transition-colors", children: "View Full History" }) }), _jsx("button", { onClick: onClose, className: "px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors", children: "Close" })] }) })] }) }));
};
