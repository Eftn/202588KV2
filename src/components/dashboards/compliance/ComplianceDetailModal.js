import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { X, Shield, AlertTriangle, CheckCircle, FileText } from 'lucide-react';
import { showToast } from '../../ErrorHandling';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);
export const ComplianceDetailModal = ({ isOpen, onClose, complianceScore, violations, audits, riskLevel }) => {
    const [activeTab, setActiveTab] = useState('overview');
    if (!isOpen)
        return null;
    const chartData = {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [
            {
                label: 'Compliance Score',
                data: [96.5, 97.2, 96.8, 97.5, 98.1, complianceScore],
                borderColor: 'rgb(34, 197, 94)',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                fill: true,
                tension: 0.4
            },
            {
                label: 'Industry Average',
                data: [94.0, 94.2, 94.5, 94.3, 94.8, 95.0],
                borderColor: 'rgb(156, 163, 175)',
                backgroundColor: 'rgba(156, 163, 175, 0.1)',
                fill: true,
                tension: 0.4,
                borderDash: [5, 5]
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
                text: 'Compliance Score Trend (6 Months)'
            }
        },
        scales: {
            y: {
                beginAtZero: false,
                min: 90,
                max: 100
            }
        }
    };
    const requirements = [
        { category: 'HIPAA', status: 'compliant', lastAudit: '2024-01-10', nextAudit: '2024-04-10' },
        { category: 'Medicare/Medicaid', status: 'compliant', lastAudit: '2024-01-05', nextAudit: '2024-03-05' },
        { category: 'State Regulations', status: 'warning', lastAudit: '2023-12-15', nextAudit: '2024-02-15' },
        { category: 'Coding Standards', status: 'compliant', lastAudit: '2024-01-12', nextAudit: '2024-04-12' },
        { category: 'Privacy Laws', status: 'compliant', lastAudit: '2024-01-08', nextAudit: '2024-04-08' }
    ];
    const actionItems = [
        { priority: 'high', task: 'Update privacy policy for new state regulations', dueDate: '2024-02-01', assignee: 'Compliance Team' },
        { priority: 'medium', task: 'Complete annual HIPAA training for new staff', dueDate: '2024-02-15', assignee: 'HR Department' },
        { priority: 'low', task: 'Review and update coding guidelines documentation', dueDate: '2024-03-01', assignee: 'Medical Coding Team' },
        { priority: 'high', task: 'Address Medicare billing compliance findings', dueDate: '2024-01-25', assignee: 'Billing Department' }
    ];
    const getRiskColor = (level) => {
        switch (level.toLowerCase()) {
            case 'low': return 'text-green-600';
            case 'medium': return 'text-yellow-600';
            case 'high': return 'text-red-600';
            default: return 'text-gray-600';
        }
    };
    const getStatusIcon = (status) => {
        switch (status) {
            case 'compliant':
                return _jsx(CheckCircle, { className: "w-5 h-5 text-green-600" });
            case 'warning':
                return _jsx(AlertTriangle, { className: "w-5 h-5 text-yellow-600" });
            default:
                return _jsx(X, { className: "w-5 h-5 text-red-600" });
        }
    };
    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'bg-red-100 text-red-800';
            case 'medium': return 'bg-yellow-100 text-yellow-800';
            case 'low': return 'bg-blue-100 text-blue-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    const handleExportCompliance = () => {
        showToast({
            type: 'success',
            title: 'Export Started',
            message: 'Compliance report is being generated...'
        });
    };
    return (_jsx("div", { className: "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50", children: _jsxs("div", { className: "bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-hidden", children: [_jsx("div", { className: "bg-gradient-to-r from-green-600 to-green-700 text-white p-6", children: _jsxs("div", { className: "flex justify-between items-start", children: [_jsxs("div", { children: [_jsxs("h2", { className: "text-2xl font-bold mb-2 flex items-center gap-2", children: [_jsx(Shield, { className: "w-8 h-8" }), "Compliance Overview"] }), _jsx("p", { className: "text-green-100", children: "Comprehensive compliance status and analytics" })] }), _jsx("button", { onClick: onClose, className: "text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors", children: _jsx(X, { className: "w-6 h-6" }) })] }) }), _jsx("div", { className: "border-b border-gray-200", children: _jsx("div", { className: "flex", children: ['overview', 'trends', 'requirements', 'actions'].map((tab) => (_jsx("button", { onClick: () => setActiveTab(tab), className: `px-6 py-3 font-medium transition-colors ${activeTab === tab
                                ? 'text-green-600 border-b-2 border-green-600'
                                : 'text-gray-600 hover:text-gray-800'}`, children: tab.charAt(0).toUpperCase() + tab.slice(1) }, tab))) }) }), _jsxs("div", { className: "p-6 overflow-y-auto", style: { maxHeight: 'calc(90vh - 250px)' }, children: [activeTab === 'overview' && (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-4 gap-4", children: [_jsxs("div", { className: "bg-green-50 rounded-lg p-4 border border-green-200", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsx("span", { className: "text-sm font-medium text-gray-600", children: "Compliance Score" }), _jsx(CheckCircle, { className: "w-5 h-5 text-green-600" })] }), _jsxs("p", { className: "text-3xl font-bold text-green-600", children: [complianceScore, "%"] }), _jsx("p", { className: "text-sm text-gray-600 mt-1", children: "Excellent" })] }), _jsxs("div", { className: "bg-red-50 rounded-lg p-4 border border-red-200", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsx("span", { className: "text-sm font-medium text-gray-600", children: "Active Violations" }), _jsx(AlertTriangle, { className: "w-5 h-5 text-red-600" })] }), _jsx("p", { className: "text-3xl font-bold text-red-600", children: violations }), _jsx("p", { className: "text-sm text-gray-600 mt-1", children: "Requires Action" })] }), _jsxs("div", { className: "bg-yellow-50 rounded-lg p-4 border border-yellow-200", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsx("span", { className: "text-sm font-medium text-gray-600", children: "Pending Audits" }), _jsx(FileText, { className: "w-5 h-5 text-yellow-600" })] }), _jsx("p", { className: "text-3xl font-bold text-yellow-600", children: audits }), _jsx("p", { className: "text-sm text-gray-600 mt-1", children: "In Progress" })] }), _jsxs("div", { className: "bg-blue-50 rounded-lg p-4 border border-blue-200", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsx("span", { className: "text-sm font-medium text-gray-600", children: "Risk Level" }), _jsx(Shield, { className: "w-5 h-5 text-blue-600" })] }), _jsx("p", { className: `text-3xl font-bold ${getRiskColor(riskLevel)}`, children: riskLevel }), _jsx("p", { className: "text-sm text-gray-600 mt-1", children: "Well Managed" })] })] }), _jsxs("div", { className: "bg-gray-50 rounded-lg p-6", children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Executive Summary" }), _jsxs("div", { className: "space-y-3 text-gray-700", children: [_jsxs("p", { children: ["Your organization maintains a strong compliance posture with a ", complianceScore, "% overall compliance rate, exceeding industry standards by 3.5 percentage points."] }), _jsxs("p", { children: ["Current focus areas include addressing ", violations, " active violations, primarily related to documentation requirements and procedural updates. The compliance team is actively working on remediation plans."] }), _jsxs("p", { children: ["With ", audits, " audits currently in progress, we anticipate maintaining or improving our compliance score in the coming quarter. Risk levels remain low due to proactive monitoring and quick response times."] })] })] })] })), activeTab === 'trends' && (_jsxs("div", { className: "space-y-6", children: [_jsx("div", { className: "bg-white rounded-lg", children: _jsx(Line, { data: chartData, options: chartOptions }) }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6", children: [_jsxs("div", { className: "bg-gray-50 rounded-lg p-6", children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Improvement Areas" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { children: "Documentation Accuracy" }), _jsx("span", { className: "text-green-600 font-medium", children: "+2.3%" })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { children: "Audit Response Time" }), _jsx("span", { className: "text-green-600 font-medium", children: "-15%" })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { children: "Policy Adherence" }), _jsx("span", { className: "text-green-600 font-medium", children: "+1.8%" })] })] })] }), _jsxs("div", { className: "bg-gray-50 rounded-lg p-6", children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Risk Indicators" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { children: "New Regulations" }), _jsx("span", { className: "text-yellow-600 font-medium", children: "3 pending" })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { children: "Staff Training" }), _jsx("span", { className: "text-green-600 font-medium", children: "95% complete" })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { children: "System Updates" }), _jsx("span", { className: "text-green-600 font-medium", children: "Current" })] })] })] })] })] })), activeTab === 'requirements' && (_jsxs("div", { className: "space-y-4", children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Regulatory Requirements Mapping" }), _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b border-gray-200", children: [_jsx("th", { className: "text-left py-3 px-4", children: "Category" }), _jsx("th", { className: "text-left py-3 px-4", children: "Status" }), _jsx("th", { className: "text-left py-3 px-4", children: "Last Audit" }), _jsx("th", { className: "text-left py-3 px-4", children: "Next Audit" }), _jsx("th", { className: "text-left py-3 px-4", children: "Action" })] }) }), _jsx("tbody", { children: requirements.map((req, index) => (_jsxs("tr", { className: "border-b border-gray-100 hover:bg-gray-50", children: [_jsx("td", { className: "py-3 px-4 font-medium", children: req.category }), _jsx("td", { className: "py-3 px-4", children: _jsxs("div", { className: "flex items-center gap-2", children: [getStatusIcon(req.status), _jsx("span", { className: "capitalize", children: req.status })] }) }), _jsx("td", { className: "py-3 px-4 text-sm text-gray-600", children: req.lastAudit }), _jsx("td", { className: "py-3 px-4 text-sm text-gray-600", children: req.nextAudit }), _jsx("td", { className: "py-3 px-4", children: _jsx("button", { className: "text-blue-600 hover:text-blue-800 text-sm font-medium", children: "View Details" }) })] }, index))) })] }) })] })), activeTab === 'actions' && (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex justify-between items-center mb-4", children: [_jsx("h3", { className: "text-lg font-semibold", children: "Action Items" }), _jsx("button", { onClick: () => showToast({
                                                type: 'info',
                                                title: 'Action Added',
                                                message: 'New compliance action item has been created.'
                                            }), className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm", children: "Add Action" })] }), _jsx("div", { className: "space-y-3", children: actionItems.map((item, index) => (_jsx("div", { className: "bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow", children: _jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { className: "flex-1", children: [_jsxs("div", { className: "flex items-center gap-2 mb-2", children: [_jsx("span", { className: `px-2 py-1 rounded text-xs font-medium ${getPriorityColor(item.priority)}`, children: item.priority.toUpperCase() }), _jsxs("span", { className: "text-sm text-gray-600", children: ["Due: ", item.dueDate] })] }), _jsx("p", { className: "font-medium text-gray-900", children: item.task }), _jsxs("p", { className: "text-sm text-gray-600 mt-1", children: ["Assigned to: ", item.assignee] })] }), _jsx("button", { className: "text-blue-600 hover:text-blue-800 text-sm font-medium ml-4", children: "Update" })] }) }, index))) })] }))] }), _jsx("div", { className: "border-t border-gray-200 p-6 bg-gray-50", children: _jsxs("div", { className: "flex justify-between items-center", children: [_jsxs("div", { className: "text-sm text-gray-600", children: ["Last updated: ", new Date().toLocaleString()] }), _jsxs("div", { className: "flex gap-3", children: [_jsx("button", { onClick: handleExportCompliance, className: "px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors", children: "Export Report" }), _jsx("button", { onClick: onClose, className: "px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors", children: "Close" })] })] }) })] }) }));
};
