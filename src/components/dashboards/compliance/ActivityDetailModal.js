import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { X, FileText, Download, Eye, Award, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { showToast } from '../../ErrorHandling';
export const ActivityDetailModal = ({ isOpen, onClose, activity }) => {
    const [activeTab, setActiveTab] = useState('overview');
    const [showDocumentViewer, setShowDocumentViewer] = useState(false);
    const [selectedDocument, setSelectedDocument] = useState(null);
    if (!isOpen)
        return null;
    const getStatusIcon = () => {
        switch (activity.status) {
            case 'completed':
                return _jsx(CheckCircle, { className: "w-6 h-6 text-green-600" });
            case 'in-progress':
                return _jsx(Clock, { className: "w-6 h-6 text-yellow-600" });
            default:
                return _jsx(AlertCircle, { className: "w-6 h-6 text-gray-600" });
        }
    };
    const getStatusColor = () => {
        switch (activity.status) {
            case 'completed':
                return 'bg-green-100 text-green-800';
            case 'in-progress':
                return 'bg-yellow-100 text-yellow-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };
    const getActivityIcon = () => {
        switch (activity.type) {
            case 'report':
                return _jsx(FileText, { className: "w-6 h-6 text-blue-600" });
            case 'certificate':
                return _jsx(Award, { className: "w-6 h-6 text-purple-600" });
            default:
                return _jsx(CheckCircle, { className: "w-6 h-6 text-gray-600" });
        }
    };
    const handleViewDocument = (document) => {
        setSelectedDocument(document);
        setShowDocumentViewer(true);
        showToast({
            type: 'info',
            title: 'Opening Document',
            message: `Loading ${document}...`
        });
    };
    const handleDownloadReport = () => {
        showToast({
            type: 'success',
            title: 'Download Started',
            message: `Downloading ${activity.activity} report...`
        });
    };
    const handleApprove = () => {
        showToast({
            type: 'success',
            title: 'Activity Approved',
            message: `${activity.activity} has been approved and marked as complete.`
        });
        onClose();
    };
    const handleRequestChanges = () => {
        showToast({
            type: 'info',
            title: 'Changes Requested',
            message: 'A request for changes has been sent to the responsible team.'
        });
    };
    const mockDetails = activity.details || {
        description: `This ${activity.type} was conducted by ${activity.aiAgent} as part of regular ${activity.category} compliance monitoring.`,
        findings: [
            'All required documentation is up to date',
            'Staff training completion rate at 98%',
            'Minor procedural updates recommended',
            'No critical violations found'
        ],
        recommendations: [
            'Update training materials to reflect new regulations',
            'Schedule quarterly review meetings',
            'Implement automated compliance tracking',
            'Enhance documentation procedures'
        ],
        attachments: [
            `${activity.category}_Report_2024.pdf`,
            'Compliance_Checklist.xlsx',
            'Audit_Evidence.zip',
            'Training_Records.pdf'
        ],
        completionTime: '2 hours 15 minutes',
        score: 95
    };
    return (_jsxs(_Fragment, { children: [_jsx("div", { className: "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50", children: _jsxs("div", { className: "bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden", children: [_jsx("div", { className: "bg-gradient-to-r from-purple-600 to-purple-700 text-white p-6", children: _jsxs("div", { className: "flex justify-between items-start", children: [_jsxs("div", { className: "flex items-start gap-4", children: [_jsx("div", { className: "bg-white bg-opacity-20 rounded-lg p-3", children: getActivityIcon() }), _jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-bold mb-2", children: activity.activity }), _jsxs("div", { className: "flex items-center gap-4 text-purple-100", children: [_jsx("span", { children: activity.category }), _jsx("span", { children: "\u2022" }), _jsx("span", { children: new Date(activity.date).toLocaleDateString() }), _jsx("span", { children: "\u2022" }), _jsxs("span", { children: ["AI Agent: ", activity.aiAgent] })] })] })] }), _jsx("button", { onClick: onClose, className: "text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors", children: _jsx(X, { className: "w-6 h-6" }) })] }) }), _jsx("div", { className: "bg-gray-50 border-b border-gray-200 px-6 py-3", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-3", children: [getStatusIcon(), _jsx("span", { className: `px-3 py-1 rounded-full text-sm font-medium ${getStatusColor()}`, children: activity.status.charAt(0).toUpperCase() + activity.status.slice(1).replace('-', ' ') })] }), mockDetails.score && (_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-sm text-gray-600", children: "Compliance Score:" }), _jsxs("span", { className: "text-2xl font-bold text-green-600", children: [mockDetails.score, "%"] })] }))] }) }), _jsx("div", { className: "border-b border-gray-200", children: _jsx("div", { className: "flex", children: ['overview', 'documents', 'actions'].map((tab) => (_jsx("button", { onClick: () => setActiveTab(tab), className: `px-6 py-3 font-medium transition-colors ${activeTab === tab
                                        ? 'text-purple-600 border-b-2 border-purple-600'
                                        : 'text-gray-600 hover:text-gray-800'}`, children: tab.charAt(0).toUpperCase() + tab.slice(1) }, tab))) }) }), _jsxs("div", { className: "p-6 overflow-y-auto", style: { maxHeight: 'calc(90vh - 300px)' }, children: [activeTab === 'overview' && (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-lg font-semibold mb-3", children: "Activity Description" }), _jsx("p", { className: "text-gray-700", children: mockDetails.description })] }), mockDetails.findings && mockDetails.findings.length > 0 && (_jsxs("div", { children: [_jsx("h3", { className: "text-lg font-semibold mb-3", children: "Key Findings" }), _jsx("ul", { className: "space-y-2", children: mockDetails.findings.map((finding, index) => (_jsxs("li", { className: "flex items-start gap-2", children: [_jsx(CheckCircle, { className: "w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" }), _jsx("span", { className: "text-gray-700", children: finding })] }, index))) })] })), mockDetails.recommendations && mockDetails.recommendations.length > 0 && (_jsxs("div", { children: [_jsx("h3", { className: "text-lg font-semibold mb-3", children: "Recommendations" }), _jsx("ul", { className: "space-y-2", children: mockDetails.recommendations.map((rec, index) => (_jsxs("li", { className: "flex items-start gap-2", children: [_jsx("div", { className: "w-2 h-2 bg-purple-600 rounded-full mt-2 flex-shrink-0" }), _jsx("span", { className: "text-gray-700", children: rec })] }, index))) })] })), _jsxs("div", { className: "grid grid-cols-2 gap-4 pt-4", children: [_jsxs("div", { className: "bg-gray-50 rounded-lg p-4", children: [_jsx("p", { className: "text-sm text-gray-600 mb-1", children: "Completion Time" }), _jsx("p", { className: "font-semibold", children: mockDetails.completionTime })] }), _jsxs("div", { className: "bg-gray-50 rounded-lg p-4", children: [_jsx("p", { className: "text-sm text-gray-600 mb-1", children: "Next Review" }), _jsx("p", { className: "font-semibold", children: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toLocaleDateString() })] })] })] })), activeTab === 'documents' && (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex justify-between items-center mb-4", children: [_jsx("h3", { className: "text-lg font-semibold", children: "Related Documents" }), _jsxs("button", { onClick: handleDownloadReport, className: "flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors", children: [_jsx(Download, { className: "w-4 h-4" }), "Download All"] })] }), _jsx("div", { className: "grid grid-cols-1 gap-3", children: mockDetails.attachments?.map((doc, index) => (_jsxs("div", { className: "flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx(FileText, { className: "w-5 h-5 text-gray-600" }), _jsxs("div", { children: [_jsx("p", { className: "font-medium", children: doc }), _jsxs("p", { className: "text-sm text-gray-600", children: [Math.floor(Math.random() * 500 + 100), " KB \u2022 ", new Date(activity.date).toLocaleDateString()] })] })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("button", { onClick: () => handleViewDocument(doc), className: "p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors", children: _jsx(Eye, { className: "w-5 h-5" }) }), _jsx("button", { onClick: () => showToast({
                                                                    type: 'success',
                                                                    title: 'Download Started',
                                                                    message: `Downloading ${doc}...`
                                                                }), className: "p-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors", children: _jsx(Download, { className: "w-5 h-5" }) })] })] }, index))) }), activity.type === 'certificate' && (_jsxs("div", { className: "mt-6 p-6 bg-purple-50 rounded-lg text-center", children: [_jsx(Award, { className: "w-12 h-12 text-purple-600 mx-auto mb-3" }), _jsx("h4", { className: "font-semibold mb-2", children: "Compliance Certificate Available" }), _jsx("p", { className: "text-sm text-gray-600 mb-4", children: "This activity has been verified and a compliance certificate is ready for download." }), _jsx("button", { className: "px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors", children: "Download Certificate" })] }))] })), activeTab === 'actions' && (_jsxs("div", { className: "space-y-6", children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Available Actions" }), activity.status === 'in-progress' && (_jsx("div", { className: "space-y-4", children: _jsxs("div", { className: "bg-yellow-50 border border-yellow-200 rounded-lg p-4", children: [_jsx("p", { className: "text-yellow-800 mb-3", children: "This activity is currently in progress and requires your review before completion." }), _jsxs("div", { className: "flex gap-3", children: [_jsx("button", { onClick: handleApprove, className: "px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors", children: "Approve & Complete" }), _jsx("button", { onClick: handleRequestChanges, className: "px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors", children: "Request Changes" })] })] }) })), _jsxs("div", { className: "space-y-3", children: [_jsxs("button", { onClick: () => showToast({
                                                        type: 'info',
                                                        title: 'Scheduling',
                                                        message: 'Opening calendar to schedule follow-up...'
                                                    }), className: "w-full text-left p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors", children: [_jsx("h4", { className: "font-medium mb-1", children: "Schedule Follow-up" }), _jsx("p", { className: "text-sm text-gray-600", children: "Set a reminder for the next review or audit" })] }), _jsxs("button", { onClick: () => showToast({
                                                        type: 'info',
                                                        title: 'Sharing',
                                                        message: 'Opening share dialog...'
                                                    }), className: "w-full text-left p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors", children: [_jsx("h4", { className: "font-medium mb-1", children: "Share with Team" }), _jsx("p", { className: "text-sm text-gray-600", children: "Send this report to relevant stakeholders" })] }), _jsxs("button", { onClick: () => showToast({
                                                        type: 'info',
                                                        title: 'Archive',
                                                        message: 'Activity has been archived.'
                                                    }), className: "w-full text-left p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors", children: [_jsx("h4", { className: "font-medium mb-1", children: "Archive Activity" }), _jsx("p", { className: "text-sm text-gray-600", children: "Move this activity to the archive" })] })] })] }))] }), _jsx("div", { className: "border-t border-gray-200 p-6 bg-gray-50", children: _jsxs("div", { className: "flex justify-between items-center", children: [_jsxs("div", { className: "text-sm text-gray-600", children: ["Activity ID: ", activity.id, " \u2022 Last modified: ", new Date().toLocaleString()] }), _jsx("button", { onClick: onClose, className: "px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors", children: "Close" })] }) })] }) }), showDocumentViewer && selectedDocument && (_jsx("div", { className: "fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[60]", children: _jsxs("div", { className: "bg-white rounded-lg shadow-xl max-w-4xl w-full h-[80vh] overflow-hidden", children: [_jsxs("div", { className: "bg-gray-100 p-4 flex justify-between items-center", children: [_jsx("h3", { className: "font-semibold", children: selectedDocument }), _jsx("button", { onClick: () => {
                                        setShowDocumentViewer(false);
                                        setSelectedDocument(null);
                                    }, className: "text-gray-600 hover:text-gray-800", children: _jsx(X, { className: "w-6 h-6" }) })] }), _jsx("div", { className: "p-8 h-full overflow-auto", children: _jsxs("div", { className: "bg-gray-50 rounded-lg p-12 text-center", children: [_jsx(FileText, { className: "w-16 h-16 text-gray-400 mx-auto mb-4" }), _jsx("p", { className: "text-gray-600", children: "Document preview would appear here" }), _jsx("p", { className: "text-sm text-gray-500 mt-2", children: "In a real implementation, this would display the actual document content" })] }) })] }) }))] }));
};
