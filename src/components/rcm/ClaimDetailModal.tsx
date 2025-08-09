import React, { useState } from 'react';
import { useKokaviyahsGuard } from '../../hooks/useKokaviyahsGuard';
import { showToast } from '../ErrorHandling';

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
    provider?: string;
    dateOfService?: string;
    diagnosisCodes?: string[];
    procedureCodes?: string[];
    notes?: Array<{
        id: string;
        timestamp: Date;
        user: string;
        text: string;
    }>;
}

interface ClaimDetailModalProps {
    claim: Claim | null;
    isOpen: boolean;
    onClose: () => void;
    onUpdate?: (claim: Claim) => void;
}

export const ClaimDetailModal: React.FC<ClaimDetailModalProps> = ({ 
    claim, 
    isOpen, 
    onClose,
    onUpdate 
}) => {
    const [activeTab, setActiveTab] = useState<'details' | 'errors' | 'notes' | 'history'>('details');
    const [newNote, setNewNote] = useState('');
    const [isFixing, setIsFixing] = useState(false);
    const [showFixPreview, setShowFixPreview] = useState(false);
    const [fixPreview, setFixPreview] = useState<any>(null);
    
    const { callAgent } = useKokaviyahsGuard();

    if (!isOpen || !claim) return null;

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'approved': return 'bg-green-100 text-green-800';
            case 'denied': return 'bg-red-100 text-red-800';
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'processing': return 'bg-blue-100 text-blue-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const handlePreviewFix = async () => {
        if (!claim.errors || claim.errors.length === 0) return;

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
        } catch (error) {
            showToast({
                type: 'error',
                title: 'Failed to preview fixes',
                message: 'Unable to generate fix preview. Please try again.'
            });
            setShowFixPreview(false);
        }
    };

    const handleFixErrors = async () => {
        if (!claim.errors || claim.errors.length === 0) return;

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
            } else {
                showToast({
                    type: 'error',
                    title: 'Failed to fix claim errors',
                    message: response.error || 'An error occurred while fixing the claim.'
                });
            }
        } catch (error) {
            showToast({
                type: 'error',
                title: 'Error fixing claim',
                message: 'An unexpected error occurred. Please try again.'
            });
        } finally {
            setIsFixing(false);
        }
    };

    const handleAddNote = async () => {
        if (!newNote.trim()) return;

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
        } catch (error) {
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

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-2xl font-bold mb-2">Claim #{claim.claimNumber}</h2>
                            <div className="flex items-center space-x-4">
                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(claim.status)}`}>
                                    {claim.status.toUpperCase()}
                                </span>
                                <span className="text-blue-100">
                                    {formatCurrency(claim.amount)}
                                </span>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-white hover:text-gray-200 transition-colors"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200">
                    <nav className="flex -mb-px">
                        {['details', 'errors', 'notes', 'history'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab as any)}
                                className={`px-6 py-3 text-sm font-medium capitalize transition-colors ${
                                    activeTab === tab
                                        ? 'text-blue-600 border-b-2 border-blue-600'
                                        : 'text-gray-500 hover:text-gray-700'
                                }`}
                            >
                                {tab}
                                {tab === 'errors' && claim.errors && claim.errors.length > 0 && (
                                    <span className="ml-2 px-2 py-1 text-xs bg-red-100 text-red-600 rounded-full">
                                        {claim.errors.length}
                                    </span>
                                )}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 200px)' }}>
                    {activeTab === 'details' && (
                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <h3 className="text-lg font-semibold mb-4">Patient Information</h3>
                                <div className="space-y-3">
                                    <div>
                                        <label className="text-sm text-gray-500">Patient Name</label>
                                        <p className="font-medium">{claim.patientName}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm text-gray-500">Date of Service</label>
                                        <p className="font-medium">{claim.dateOfService ? formatDate(claim.dateOfService) : 'N/A'}</p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-lg font-semibold mb-4">Claim Information</h3>
                                <div className="space-y-3">
                                    <div>
                                        <label className="text-sm text-gray-500">Payer</label>
                                        <p className="font-medium">{claim.payer}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm text-gray-500">Provider</label>
                                        <p className="font-medium">{claim.provider || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm text-gray-500">Submitted Date</label>
                                        <p className="font-medium">{formatDate(claim.submittedDate)}</p>
                                    </div>
                                </div>
                            </div>

                            {claim.diagnosisCodes && claim.diagnosisCodes.length > 0 && (
                                <div className="col-span-2">
                                    <h3 className="text-lg font-semibold mb-4">Diagnosis Codes</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {claim.diagnosisCodes.map((code, index) => (
                                            <span key={index} className="px-3 py-1 bg-gray-100 rounded-full text-sm">
                                                {code}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {claim.procedureCodes && claim.procedureCodes.length > 0 && (
                                <div className="col-span-2">
                                    <h3 className="text-lg font-semibold mb-4">Procedure Codes</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {claim.procedureCodes.map((code, index) => (
                                            <span key={index} className="px-3 py-1 bg-gray-100 rounded-full text-sm">
                                                {code}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'errors' && (
                        <div>
                            {claim.errors && claim.errors.length > 0 ? (
                                <div>
                                    <div className="mb-6">
                                        <h3 className="text-lg font-semibold mb-2">Detected Errors</h3>
                                        <div className="space-y-3">
                                            {claim.errors.map((error, index) => (
                                                <div key={index} className="flex items-start space-x-3 p-3 bg-red-50 rounded-lg">
                                                    <span className="text-red-500 mt-0.5">⚠️</span>
                                                    <p className="text-sm text-gray-700">{error}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {claim.denialReason && (
                                        <div className="mb-6">
                                            <h3 className="text-lg font-semibold mb-2">Denial Reason</h3>
                                            <p className="p-3 bg-red-50 rounded-lg text-sm text-gray-700">
                                                {claim.denialReason}
                                            </p>
                                        </div>
                                    )}

                                    {/* Fix Preview */}
                                    {showFixPreview && fixPreview && (
                                        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                                            <h3 className="text-lg font-semibold mb-3">Fix Preview</h3>
                                            <div className="space-y-2">
                                                {fixPreview.corrections?.map((correction: any, index: number) => (
                                                    <div key={index} className="flex items-start space-x-2">
                                                        <span className="text-green-500">✓</span>
                                                        <div>
                                                            <p className="text-sm font-medium">{correction.field}</p>
                                                            <p className="text-sm text-gray-600">
                                                                {correction.oldValue} → {correction.newValue}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="mt-4 flex space-x-3">
                                                <button
                                                    onClick={handleFixErrors}
                                                    disabled={isFixing}
                                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                                >
                                                    {isFixing ? 'Applying Fixes...' : 'Apply Fixes'}
                                                </button>
                                                <button
                                                    onClick={() => setShowFixPreview(false)}
                                                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {/* Fix Button */}
                                    {!showFixPreview && (
                                        <button
                                            onClick={handlePreviewFix}
                                            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all flex items-center space-x-2"
                                        >
                                            <span>🔧</span>
                                            <span>Preview Auto-Fix</span>
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <span className="text-6xl">✅</span>
                                    <p className="mt-4 text-lg text-gray-600">No errors detected</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'notes' && (
                        <div>
                            <div className="mb-6">
                                <h3 className="text-lg font-semibold mb-4">Add Note</h3>
                                <div className="flex space-x-3">
                                    <textarea
                                        value={newNote}
                                        onChange={(e) => setNewNote(e.target.value)}
                                        placeholder="Enter your note here..."
                                        className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        rows={3}
                                    />
                                    <button
                                        onClick={handleAddNote}
                                        disabled={!newNote.trim()}
                                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Add Note
                                    </button>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-lg font-semibold mb-4">Notes History</h3>
                                {claim.notes && claim.notes.length > 0 ? (
                                    <div className="space-y-3">
                                        {claim.notes.map((note) => (
                                            <div key={note.id} className="p-4 bg-gray-50 rounded-lg">
                                                <div className="flex justify-between items-start mb-2">
                                                    <span className="font-medium text-sm">{note.user}</span>
                                                    <span className="text-xs text-gray-500">
                                                        {new Date(note.timestamp).toLocaleString()}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-700">{note.text}</p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-gray-500 text-center py-8">No notes yet</p>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'history' && (
                        <div>
                            <h3 className="text-lg font-semibold mb-4">Claim History</h3>
                            <div className="space-y-4">
                                {/* This would be populated with actual history data */}
                                <div className="border-l-4 border-blue-500 pl-4 py-2">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-medium">Claim Submitted</p>
                                            <p className="text-sm text-gray-600">Initial submission to {claim.payer}</p>
                                        </div>
                                        <span className="text-sm text-gray-500">{formatDate(claim.submittedDate)}</span>
                                    </div>
                                </div>
                                {claim.status === 'denied' && (
                                    <div className="border-l-4 border-red-500 pl-4 py-2">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="font-medium">Claim Denied</p>
                                                <p className="text-sm text-gray-600">{claim.denialReason}</p>
                                            </div>
                                            <span className="text-sm text-gray-500">2 days ago</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="border-t border-gray-200 px-6 py-4 bg-gray-50">
                    <div className="flex justify-between items-center">
                        <div className="flex space-x-3">
                            <button
                                onClick={handleViewHistory}
                                className="px-4 py-2 text-gray-700 hover:text-gray-900 transition-colors"
                            >
                                View Full History
                            </button>
                        </div>
                        <button
                            onClick={onClose}
                            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};