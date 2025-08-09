import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { AppealsDashboard } from './AppealsDashboard';
import { ComplianceDashboard } from './ComplianceDashboard';
export const DashboardTest = () => {
    const [activeTab, setActiveTab] = useState('appeals');
    return (_jsxs("div", { className: "min-h-screen bg-gray-100", children: [_jsx("div", { className: "bg-white shadow", children: _jsx("div", { className: "max-w-7xl mx-auto px-4", children: _jsxs("div", { className: "flex space-x-8", children: [_jsx("button", { onClick: () => setActiveTab('appeals'), className: `py-4 px-6 border-b-2 font-medium text-sm transition-colors ${activeTab === 'appeals'
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'}`, children: "Appeals Dashboard" }), _jsx("button", { onClick: () => setActiveTab('compliance'), className: `py-4 px-6 border-b-2 font-medium text-sm transition-colors ${activeTab === 'compliance'
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'}`, children: "Compliance Dashboard" })] }) }) }), _jsx("div", { className: "max-w-7xl mx-auto", children: activeTab === 'appeals' ? _jsx(AppealsDashboard, {}) : _jsx(ComplianceDashboard, {}) }), _jsxs("div", { className: "fixed bottom-4 left-4 bg-white rounded-lg shadow-lg p-4 max-w-sm", children: [_jsx("h3", { className: "font-semibold mb-2", children: "Interactive Features to Test:" }), _jsxs("ul", { className: "text-sm space-y-1 text-gray-600", children: [_jsx("li", { children: "\u2713 Click on overview cards to see detailed views" }), _jsx("li", { children: "\u2713 Click table action buttons (Review, View, Re-appeal)" }), _jsx("li", { children: "\u2713 Click on AI agent performance bars" }), _jsx("li", { children: "\u2713 Test export functionality" }), _jsx("li", { children: "\u2713 Interact with compliance categories" }), _jsx("li", { children: "\u2713 Click and manage AI agent alerts" }), _jsx("li", { children: "\u2713 View activity reports and certificates" }), _jsx("li", { children: "\u2713 Check real-time update indicators" })] })] })] }));
};
