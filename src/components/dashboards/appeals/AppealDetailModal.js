import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { X, FileText, Clock, TrendingUp, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { showToast } from '../../ErrorHandling';
export const AppealDetailModal = ({ appeal, isOpen, onClose, onReappeal }) => {
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(false);
    if (!isOpen)
        return null;
    const handleReappeal = async () => {
        setLoading(true);
        try {
            // Simulate re-appeal process
            await new Promise(resolve => setTimeout(resolve, 1500));
            showToast({
                type: 'success',
                title: 'Re-appeal Initiated',
                message: `Re-appeal for ${appeal.patientName} has been submitted with enhanced documentation.`
            });
            if (onReappeal) {
                onReappeal(appeal.id);
            }
            onClose();
        }
        catch (error) {
            showToast({
                type: 'error',
                title: 'Re-appeal Failed',
                message: 'Failed to submit re-appeal. Please try again.'
            });
        }
        finally {
            setLoading(false);
        }
    };
    const getStatusIcon = () => {
        switch (appeal.status) {
            case 'approved':
                return _jsx(CheckCircle, { className: "w-5 h-5 text-green-600" });
            case 'denied':
                return _jsx(XCircle, { className: "w-5 h-5 text-red-600" });
            default:
                return _jsx(Clock, { className: "w-5 h-5 text-yellow-600" });
        }
    };
    const getStatusColor = () => {
        switch (appeal.status) {
            case 'approved':
                return 'bg-green-100 text-green-800';
            case 'denied':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-yellow-100 text-yellow-800';
        }
    };
    return (_jsx("div", { className: "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50", children: _jsxs("div", { className: "bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden", children: [_jsx("div", { className: "bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6", children: _jsxs("div", { className: "flex justify-between items-start", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-bold mb-2", children: "Appeal Details" }), _jsxs("p", { className: "text-blue-100", children: ["Appeal ID: ", appeal.id] })] }), _jsx("button", { onClick: onClose, className: "text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors", children: _jsx(X, { className: "w-6 h-6" }) })] }) }), _jsx("div", { className: "border-b border-gray-200", children: _jsx("div", { className: "flex", children: ['overview', 'ai-analysis', 'documents', 'history'].map((tab) => (_jsx("button", { onClick: () => setActiveTab(tab), className: `px-6 py-3 font-medium transition-colors ${activeTab === tab
                                ? 'text-blue-600 border-b-2 border-blue-600'
                                : 'text-gray-600 hover:text-gray-800'}`, children: tab.charAt(0).toUpperCase() + tab.slice(1).replace('-', ' ') }, tab))) }) }), _jsxs("div", { className: "p-6 overflow-y-auto", style: { maxHeight: 'calc(90vh - 250px)' }, children: [activeTab === 'overview' && (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "grid grid-cols-2 gap-6", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Appeal Information" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-gray-600", children: "Patient:" }), _jsx("span", { className: "font-medium", children: appeal.patientName })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-gray-600", children: "Type:" }), _jsx("span", { className: "font-medium", children: appeal.appealType })] }), _jsxs("div", { className: "flex justify-between items-center", children: [_jsx("span", { className: "text-gray-600", children: "Status:" }), _jsxs("div", { className: "flex items-center gap-2", children: [getStatusIcon(), _jsx("span", { className: `px-2 py-1 rounded text-sm ${getStatusColor()}`, children: appeal.status.charAt(0).toUpperCase() + appeal.status.slice(1) })] })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-gray-600", children: "Submitted:" }), _jsx("span", { className: "font-medium", children: new Date(appeal.submittedDate).toLocaleDateString() })] })] })] }), _jsxs("div", { children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "AI Confidence Score" }), _jsxs("div", { className: "bg-gray-50 rounded-lg p-4", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsxs("span", { className: "text-2xl font-bold text-blue-600", children: [appeal.aiConfidence, "%"] }), _jsx(TrendingUp, { className: "w-6 h-6 text-green-600" })] }), _jsx("div", { className: "w-full bg-gray-200 rounded-full h-3", children: _jsx("div", { className: "bg-blue-600 h-3 rounded-full transition-all duration-500", style: { width: `${appeal.aiConfidence}%` } }) }), _jsxs("p", { className: "text-sm text-gray-600 mt-2", children: ["AI predicts ", appeal.aiConfidence >= 70 ? 'high' : appeal.aiConfidence >= 40 ? 'moderate' : 'low', " chance of approval"] })] })] })] }), appeal.status === 'denied' && appeal.denialReason && (_jsx("div", { className: "bg-red-50 border border-red-200 rounded-lg p-4", children: _jsxs("div", { className: "flex items-start gap-3", children: [_jsx(AlertCircle, { className: "w-5 h-5 text-red-600 mt-0.5" }), _jsxs("div", { children: [_jsx("h4", { className: "font-semibold text-red-800 mb-1", children: "Denial Reason" }), _jsx("p", { className: "text-red-700", children: appeal.denialReason })] })] }) }))] })), activeTab === 'ai-analysis' && (_jsx("div", { className: "space-y-6", children: _jsxs("div", { className: "bg-blue-50 border border-blue-200 rounded-lg p-6", children: [_jsxs("h3", { className: "text-lg font-semibold mb-4 flex items-center gap-2", children: [_jsx(TrendingUp, { className: "w-5 h-5 text-blue-600" }), "AI Recommendation"] }), _jsx("p", { className: "text-gray-700 mb-4", children: appeal.aiAnalysis?.recommendation || 'Based on historical data and case similarities, this appeal has strong merit for approval.' }), _jsx("h4", { className: "font-semibold mb-2", children: "Key Success Factors:" }), _jsx("ul", { className: "list-disc list-inside space-y-1 text-gray-700", children: (appeal.aiAnalysis?.keyFactors || [
                                            'Medical necessity clearly documented',
                                            'Prior authorization requirements met',
                                            'Supporting physician notes comprehensive',
                                            'Similar cases approved 87% of the time'
                                        ]).map((factor, index) => (_jsx("li", { children: factor }, index))) }), _jsx("div", { className: "mt-4 pt-4 border-t border-blue-200", children: _jsxs("div", { className: "flex justify-between items-center", children: [_jsx("span", { className: "text-gray-600", children: "Risk Score:" }), _jsxs("span", { className: `font-semibold ${(appeal.aiAnalysis?.riskScore || 25) < 30 ? 'text-green-600' :
                                                        (appeal.aiAnalysis?.riskScore || 25) < 70 ? 'text-yellow-600' : 'text-red-600'}`, children: [appeal.aiAnalysis?.riskScore || 25, "%"] })] }) })] }) })), activeTab === 'documents' && (_jsxs("div", { className: "space-y-4", children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Supporting Documents" }), _jsx("div", { className: "grid grid-cols-1 gap-3", children: (appeal.supportingDocuments || [
                                        'Medical_Records_2024.pdf',
                                        'Physician_Letter.pdf',
                                        'Insurance_EOB.pdf',
                                        'Treatment_Plan.pdf'
                                    ]).map((doc, index) => (_jsxs("div", { className: "flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx(FileText, { className: "w-5 h-5 text-gray-600" }), _jsx("span", { className: "font-medium", children: doc })] }), _jsx("button", { className: "text-blue-600 hover:text-blue-800 text-sm font-medium", children: "View" })] }, index))) })] })), activeTab === 'history' && (_jsxs("div", { className: "space-y-4", children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Case History Timeline" }), _jsx("div", { className: "space-y-3", children: (appeal.caseHistory || [
                                        { date: '2024-01-15', event: 'Appeal Submitted', actor: 'Patient', details: 'Initial appeal filed with supporting documentation' },
                                        { date: '2024-01-16', event: 'AI Analysis Complete', actor: 'Appeal Ace', details: 'Confidence score: 87%, recommended for expedited review' },
                                        { date: '2024-01-17', event: 'Document Verification', actor: 'Evidence Expert', details: 'All documents verified and validated' },
                                        { date: '2024-01-18', event: 'Review Assigned', actor: 'System', details: 'Assigned to senior appeals specialist' }
                                    ]).map((event, index) => (_jsxs("div", { className: "flex gap-4", children: [_jsxs("div", { className: "flex-shrink-0", children: [_jsx("div", { className: "w-3 h-3 bg-blue-600 rounded-full mt-1.5" }), index < (appeal.caseHistory?.length || 4) - 1 && (_jsx("div", { className: "w-0.5 h-full bg-gray-300 ml-1.5 mt-1" }))] }), _jsxs("div", { className: "flex-grow pb-4", children: [_jsxs("div", { className: "flex justify-between items-start mb-1", children: [_jsx("h4", { className: "font-semibold", children: event.event }), _jsx("span", { className: "text-sm text-gray-500", children: new Date(event.date).toLocaleDateString() })] }), _jsx("p", { className: "text-sm text-gray-600", children: event.actor }), event.details && (_jsx("p", { className: "text-sm text-gray-700 mt-1", children: event.details }))] })] }, index))) })] }))] }), _jsx("div", { className: "border-t border-gray-200 p-6 bg-gray-50", children: _jsxs("div", { className: "flex justify-between items-center", children: [_jsxs("div", { className: "text-sm text-gray-600", children: ["Last updated: ", new Date(appeal.lastUpdated || Date.now()).toLocaleString()] }), _jsxs("div", { className: "flex gap-3", children: [_jsx("button", { onClick: onClose, className: "px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors", children: "Close" }), appeal.status === 'denied' && (_jsx("button", { onClick: handleReappeal, disabled: loading, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed", children: loading ? 'Processing...' : 'Re-appeal' }))] })] }) })] }) }));
};
