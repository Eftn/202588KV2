import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { X, Shield, AlertTriangle, CheckCircle, Clock, TrendingUp } from 'lucide-react';
import { showToast } from '../../ErrorHandling';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);
export const CategoryDetailModal = ({ isOpen, onClose, category, complianceScore }) => {
    const [activeTab, setActiveTab] = useState('overview');
    const [selectedViolation, setSelectedViolation] = useState(null);
    if (!isOpen)
        return null;
    // Mock violations data
    const violations = [
        {
            id: 'V-001',
            description: 'Missing patient consent forms for data sharing',
            severity: 'high',
            dateIdentified: '2024-01-10',
            status: 'in-progress',
            remediationSteps: [
                'Identify all affected patient records',
                'Generate consent forms for missing records',
                'Contact patients for signature collection',
                'Update database with consent status'
            ],
            assignedTo: 'Compliance Team'
        },
        {
            id: 'V-002',
            description: 'Outdated privacy policy on website',
            severity: 'medium',
            dateIdentified: '2024-01-12',
            status: 'resolved',
            remediationSteps: [
                'Review current privacy regulations',
                'Update policy document',
                'Legal review and approval',
                'Publish updated policy'
            ],
            assignedTo: 'Legal Department'
        },
        {
            id: 'V-003',
            description: 'Incomplete audit trail for system access',
            severity: 'low',
            dateIdentified: '2024-01-15',
            status: 'open',
            remediationSteps: [
                'Configure audit logging',
                'Test logging functionality',
                'Document audit procedures',
                'Train IT staff'
            ],
            assignedTo: 'IT Security'
        }
    ];
    const chartData = {
        labels: ['Q1 2023', 'Q2 2023', 'Q3 2023', 'Q4 2023', 'Q1 2024'],
        datasets: [
            {
                label: 'Compliance Score',
                data: [94, 95, 96, 97, complianceScore],
                backgroundColor: 'rgba(34, 197, 94, 0.8)',
                borderColor: 'rgb(34, 197, 94)',
                borderWidth: 1
            },
            {
                label: 'Violations',
                data: [8, 6, 4, 3, violations.filter(v => v.status !== 'resolved').length],
                backgroundColor: 'rgba(239, 68, 68, 0.8)',
                borderColor: 'rgb(239, 68, 68)',
                borderWidth: 1
            }
        ]
    };
    const chartOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: `${category} Compliance Trends`
            }
        },
        scales: {
            y: {
                beginAtZero: true
            }
        }
    };
    const timelineEvents = [
        { date: '2024-01-15', event: 'Quarterly audit completed', type: 'audit' },
        { date: '2024-01-12', event: 'Policy update implemented', type: 'update' },
        { date: '2024-01-10', event: 'New violation identified', type: 'violation' },
        { date: '2024-01-05', event: 'Staff training completed', type: 'training' },
        { date: '2023-12-20', event: 'Regulatory review passed', type: 'success' },
        { date: '2023-12-15', event: 'Corrective action plan submitted', type: 'action' }
    ];
    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'high': return 'bg-red-100 text-red-800';
            case 'medium': return 'bg-yellow-100 text-yellow-800';
            case 'low': return 'bg-blue-100 text-blue-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    const getStatusIcon = (status) => {
        switch (status) {
            case 'resolved':
                return _jsx(CheckCircle, { className: "w-5 h-5 text-green-600" });
            case 'in-progress':
                return _jsx(Clock, { className: "w-5 h-5 text-yellow-600" });
            default:
                return _jsx(AlertTriangle, { className: "w-5 h-5 text-red-600" });
        }
    };
    const getEventIcon = (type) => {
        switch (type) {
            case 'audit': return '📋';
            case 'update': return '🔄';
            case 'violation': return '⚠️';
            case 'training': return '🎓';
            case 'success': return '✅';
            case 'action': return '📝';
            default: return '📌';
        }
    };
    const handleRemediationAction = (violationId, action) => {
        showToast({
            type: 'success',
            title: 'Action Initiated',
            message: `${action} for violation ${violationId} has been started.`
        });
    };
    return (_jsx("div", { className: "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50", children: _jsxs("div", { className: "bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-hidden", children: [_jsx("div", { className: "bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6", children: _jsxs("div", { className: "flex justify-between items-start", children: [_jsxs("div", { children: [_jsxs("h2", { className: "text-2xl font-bold mb-2", children: [category, " Compliance Details"] }), _jsxs("div", { className: "flex items-center gap-4", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Shield, { className: "w-5 h-5" }), _jsxs("span", { children: ["Score: ", complianceScore, "%"] })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(AlertTriangle, { className: "w-5 h-5" }), _jsxs("span", { children: [violations.filter(v => v.status !== 'resolved').length, " Active Violations"] })] })] })] }), _jsx("button", { onClick: onClose, className: "text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors", children: _jsx(X, { className: "w-6 h-6" }) })] }) }), _jsx("div", { className: "border-b border-gray-200", children: _jsx("div", { className: "flex", children: ['overview', 'violations', 'timeline', 'remediation'].map((tab) => (_jsx("button", { onClick: () => setActiveTab(tab), className: `px-6 py-3 font-medium transition-colors ${activeTab === tab
                                ? 'text-blue-600 border-b-2 border-blue-600'
                                : 'text-gray-600 hover:text-gray-800'}`, children: tab.charAt(0).toUpperCase() + tab.slice(1) }, tab))) }) }), _jsxs("div", { className: "p-6 overflow-y-auto", style: { maxHeight: 'calc(90vh - 250px)' }, children: [activeTab === 'overview' && (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "bg-gray-50 rounded-lg p-6", children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Category Overview" }), _jsxs("p", { className: "text-gray-700 mb-4", children: [category, " compliance is currently at ", complianceScore, "% with ", violations.filter(v => v.status !== 'resolved').length, " active violations requiring attention. Regular audits and proactive monitoring have helped maintain high compliance standards."] }), _jsx(Bar, { data: chartData, options: chartOptions })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4", children: [_jsxs("div", { className: "bg-white border border-gray-200 rounded-lg p-4", children: [_jsx("h4", { className: "font-semibold mb-2", children: "Last Audit" }), _jsx("p", { className: "text-2xl font-bold text-blue-600", children: "Jan 15, 2024" }), _jsx("p", { className: "text-sm text-gray-600", children: "Passed with minor findings" })] }), _jsxs("div", { className: "bg-white border border-gray-200 rounded-lg p-4", children: [_jsx("h4", { className: "font-semibold mb-2", children: "Next Audit" }), _jsx("p", { className: "text-2xl font-bold text-yellow-600", children: "Apr 15, 2024" }), _jsx("p", { className: "text-sm text-gray-600", children: "Scheduled quarterly review" })] }), _jsxs("div", { className: "bg-white border border-gray-200 rounded-lg p-4", children: [_jsx("h4", { className: "font-semibold mb-2", children: "Compliance Trend" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(TrendingUp, { className: "w-6 h-6 text-green-600" }), _jsx("span", { className: "text-2xl font-bold text-green-600", children: "+3%" })] }), _jsx("p", { className: "text-sm text-gray-600", children: "Improvement over last quarter" })] })] })] })), activeTab === 'violations' && (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex justify-between items-center mb-4", children: [_jsx("h3", { className: "text-lg font-semibold", children: "Current Violations" }), _jsx("button", { className: "text-sm text-blue-600 hover:text-blue-800", children: "Export Violations Report" })] }), violations.map((violation) => (_jsxs("div", { className: "bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow", children: [_jsxs("div", { className: "flex items-start justify-between mb-3", children: [_jsxs("div", { className: "flex items-center gap-3", children: [getStatusIcon(violation.status), _jsxs("div", { children: [_jsx("h4", { className: "font-semibold", children: violation.id }), _jsxs("p", { className: "text-sm text-gray-600", children: ["Identified: ", violation.dateIdentified] })] })] }), _jsx("span", { className: `px-2 py-1 rounded text-xs font-medium ${getSeverityColor(violation.severity)}`, children: violation.severity.toUpperCase() })] }), _jsx("p", { className: "text-gray-700 mb-3", children: violation.description }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("span", { className: "text-sm text-gray-600", children: ["Assigned to: ", violation.assignedTo] }), _jsx("button", { onClick: () => setSelectedViolation(violation), className: "text-blue-600 hover:text-blue-800 text-sm font-medium", children: "View Details" })] })] }, violation.id)))] })), activeTab === 'timeline' && (_jsxs("div", { className: "space-y-4", children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Compliance Timeline" }), _jsx("div", { className: "space-y-3", children: timelineEvents.map((event, index) => (_jsxs("div", { className: "flex gap-4", children: [_jsx("div", { className: "flex-shrink-0", children: _jsx("div", { className: "w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center", children: _jsx("span", { className: "text-lg", children: getEventIcon(event.type) }) }) }), _jsx("div", { className: "flex-grow", children: _jsx("div", { className: "flex justify-between items-start", children: _jsxs("div", { children: [_jsx("h4", { className: "font-medium", children: event.event }), _jsx("p", { className: "text-sm text-gray-600", children: new Date(event.date).toLocaleDateString() })] }) }) })] }, index))) })] })), activeTab === 'remediation' && (_jsxs("div", { className: "space-y-6", children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Remediation Plans" }), selectedViolation ? (_jsxs("div", { className: "bg-gray-50 rounded-lg p-6", children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsxs("h4", { className: "font-semibold", children: [selectedViolation.id, ": ", selectedViolation.description] }), _jsx("button", { onClick: () => setSelectedViolation(null), className: "text-gray-600 hover:text-gray-800", children: _jsx(X, { className: "w-5 h-5" }) })] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("h5", { className: "font-medium mb-2", children: "Remediation Steps:" }), _jsx("ol", { className: "list-decimal list-inside space-y-2", children: selectedViolation.remediationSteps.map((step, index) => (_jsx("li", { className: "text-gray-700", children: step }, index))) })] }), _jsxs("div", { className: "flex gap-3 mt-4", children: [_jsx("button", { onClick: () => handleRemediationAction(selectedViolation.id, 'Started remediation'), className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700", children: "Start Remediation" }), _jsx("button", { onClick: () => handleRemediationAction(selectedViolation.id, 'Requested assistance'), className: "px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50", children: "Request Assistance" })] })] })] })) : (_jsx("p", { className: "text-gray-600 text-center py-8", children: "Select a violation from the Violations tab to view remediation details." }))] }))] }), _jsx("div", { className: "border-t border-gray-200 p-6 bg-gray-50", children: _jsxs("div", { className: "flex justify-between items-center", children: [_jsxs("div", { className: "text-sm text-gray-600", children: ["Category compliance last updated: ", new Date().toLocaleString()] }), _jsx("button", { onClick: onClose, className: "px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors", children: "Close" })] }) })] }) }));
};
