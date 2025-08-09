import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { kokaviyahsGuardDataService } from '../../services/KokaviyahsGuardDataService';
import { AppealDetailModal } from './appeals/AppealDetailModal';
import { AppealListModal } from './appeals/AppealListModal';
import { showToast } from '../ErrorHandling';
import { TrendingUp, ChevronRight, Download } from 'lucide-react';
import { useMonitoring } from '../../contexts/MonitoringContext';
export const AppealsDashboard = () => {
    const [appealsData, setAppealsData] = useState({});
    const [lastUpdate, setLastUpdate] = useState(new Date());
    const [selectedAppeal, setSelectedAppeal] = useState(null);
    const [showAppealDetail, setShowAppealDetail] = useState(false);
    const [showAppealList, setShowAppealList] = useState(false);
    const [listFilter, setListFilter] = useState();
    const [listTitle, setListTitle] = useState('');
    const [selectedAgent, setSelectedAgent] = useState(null);
    const [showAgentDetails, setShowAgentDetails] = useState(false);
    // Use monitoring context for real-time updates
    const { latestResults, isRunning, activeAgents } = useMonitoring();
    useEffect(() => {
        // Get initial data instantly
        const initialData = kokaviyahsGuardDataService.getAppealsData();
        setAppealsData(initialData);
        // Subscribe to real-time updates
        const unsubscribe = kokaviyahsGuardDataService.subscribeToAppealsData((data) => {
            setAppealsData(data);
            setLastUpdate(new Date());
        });
        return () => unsubscribe();
    }, []);
    // React to monitoring system updates
    useEffect(() => {
        if (latestResults.size > 0) {
            console.log('[AppealsDashboard] Monitoring system detected updates');
            // Check if appeals dashboard monitoring found issues
            const appealsResult = latestResults.get('appeals');
            if (appealsResult) {
                console.log('[AppealsDashboard] Appeals monitoring result:', appealsResult);
                // If monitoring found static data issues, refresh the data
                if (appealsResult.issuesFound.some(issue => issue.type === 'static_data')) {
                    console.log('[AppealsDashboard] Static data issues detected, refreshing...');
                    const freshData = kokaviyahsGuardDataService.getAppealsData();
                    setAppealsData(freshData);
                    setLastUpdate(new Date());
                }
            }
        }
    }, [latestResults]);
    const handleCardClick = (status, title) => {
        setListFilter(status);
        setListTitle(title);
        setShowAppealList(true);
    };
    const handleTableAction = (action, appealId) => {
        const appeal = getAppealById(appealId);
        if (!appeal)
            return;
        switch (action) {
            case 'review':
            case 'view':
                setSelectedAppeal(appeal);
                setShowAppealDetail(true);
                break;
            case 're-appeal':
                handleReappeal(appealId);
                break;
        }
    };
    const getAppealById = (appealId) => {
        // Mock data for demonstration
        return {
            id: appealId,
            patientName: appealId === '#A-2024-001' ? 'John Smith' :
                appealId === '#A-2024-002' ? 'Mary Johnson' : 'Robert Davis',
            appealType: appealId === '#A-2024-001' ? 'Medical Necessity' :
                appealId === '#A-2024-002' ? 'Prior Authorization' : 'Coverage',
            status: appealId === '#A-2024-001' ? 'pending' :
                appealId === '#A-2024-002' ? 'approved' : 'denied',
            aiConfidence: appealId === '#A-2024-001' ? 87 :
                appealId === '#A-2024-002' ? 94 : 62,
            submittedDate: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
            lastUpdated: new Date().toISOString(),
            denialReason: appealId === '#A-2024-003' ? 'Insufficient medical documentation' : undefined,
            amount: Math.floor(Math.random() * 10000) + 1000
        };
    };
    const handleReappeal = async (appealId) => {
        showToast({
            type: 'info',
            title: 'Re-appeal Process Started',
            message: `Preparing re-appeal for ${appealId} with enhanced documentation...`
        });
        // Simulate re-appeal process
        setTimeout(() => {
            showToast({
                type: 'success',
                title: 'Re-appeal Submitted',
                message: `Re-appeal for ${appealId} has been submitted successfully.`
            });
        }, 2000);
    };
    const handleAgentClick = (agentName) => {
        const mockAgentData = {
            name: agentName,
            accuracy: agentName === 'Appeal Ace' ? 95 : agentName === 'Denial Destroyer' ? 88 : 92,
            casesHandled: Math.floor(Math.random() * 500) + 200,
            avgProcessingTime: `${Math.floor(Math.random() * 30) + 10} minutes`,
            successRate: agentName === 'Appeal Ace' ? 87 : agentName === 'Denial Destroyer' ? 82 : 90
        };
        setSelectedAgent(mockAgentData);
        setShowAgentDetails(true);
    };
    const handleExportData = () => {
        const exportData = {
            totalAppeals: appealsData.totalAppeals || 247,
            pendingReview: appealsData.pendingReview || 89,
            approved: appealsData.approved || 112,
            denied: appealsData.denied || 46,
            successRate: appealsData.successRate || 71,
            exportDate: new Date().toISOString()
        };
        const jsonString = JSON.stringify(exportData, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `appeals_dashboard_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        window.URL.revokeObjectURL(url);
        showToast({
            type: 'success',
            title: 'Export Successful',
            message: 'Appeals dashboard data exported successfully.'
        });
    };
    return (_jsxs("div", { className: "p-6", children: [_jsxs("div", { className: "flex justify-between items-center mb-6", children: [_jsx("h1", { className: "text-3xl font-bold", children: "Appeals Dashboard" }), _jsxs("button", { onClick: handleExportData, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2", children: [_jsx(Download, { className: "w-4 h-4" }), "Export Data"] })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: [_jsxs("div", { className: "bg-white rounded-lg shadow p-6", children: [_jsx("h2", { className: "text-xl font-semibold mb-4", children: "Appeals Overview" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex justify-between items-center p-2 rounded hover:bg-gray-50 cursor-pointer transition-colors", onClick: () => handleCardClick('pending', 'All Appeals'), children: [_jsx("span", { children: "Total Appeals" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "font-bold", children: appealsData.totalAppeals || 247 }), _jsx(ChevronRight, { className: "w-4 h-4 text-gray-400" })] })] }), _jsxs("div", { className: "flex justify-between items-center p-2 rounded hover:bg-yellow-50 cursor-pointer transition-colors", onClick: () => handleCardClick('pending', 'Pending Review Appeals'), children: [_jsx("span", { children: "Pending Review" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "font-bold text-yellow-600", children: appealsData.pendingReview || 89 }), _jsx(ChevronRight, { className: "w-4 h-4 text-yellow-600" })] })] }), _jsxs("div", { className: "flex justify-between items-center p-2 rounded hover:bg-green-50 cursor-pointer transition-colors", onClick: () => handleCardClick('approved', 'Approved Appeals'), children: [_jsx("span", { children: "Approved" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "font-bold text-green-600", children: appealsData.approved || 112 }), _jsx(ChevronRight, { className: "w-4 h-4 text-green-600" })] })] }), _jsxs("div", { className: "flex justify-between items-center p-2 rounded hover:bg-red-50 cursor-pointer transition-colors", onClick: () => handleCardClick('denied', 'Denied Appeals'), children: [_jsx("span", { children: "Denied" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "font-bold text-red-600", children: appealsData.denied || 46 }), _jsx(ChevronRight, { className: "w-4 h-4 text-red-600" })] })] })] })] }), _jsxs("div", { className: "bg-white rounded-lg shadow p-6 cursor-pointer hover:shadow-lg transition-shadow", onClick: () => {
                            setListTitle('Appeals Success Rate Trends');
                            setShowAppealList(true);
                        }, children: [_jsx("h2", { className: "text-xl font-semibold mb-4", children: "Success Rate" }), _jsxs("div", { className: "text-center", children: [_jsxs("div", { className: "text-4xl font-bold text-green-600", children: [appealsData.successRate || 71, "%"] }), _jsx("p", { className: "text-gray-600 mt-2", children: "Appeals Overturned" }), _jsx("div", { className: "mt-4", children: _jsx("div", { className: "bg-gray-200 rounded-full h-4", children: _jsx("div", { className: "bg-green-600 h-4 rounded-full transition-all duration-500", style: { width: `${appealsData.successRate || 71}%` } }) }) }), _jsxs("div", { className: "mt-4 flex items-center justify-center gap-2 text-sm text-gray-600", children: [_jsx(TrendingUp, { className: "w-4 h-4 text-green-600" }), _jsx("span", { children: "Click to view trends" })] })] })] }), _jsxs("div", { className: "bg-white rounded-lg shadow p-6", children: [_jsx("h2", { className: "text-xl font-semibold mb-4", children: "AI Agent Performance" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors", onClick: () => handleAgentClick('Appeal Ace'), children: [_jsxs("div", { className: "flex justify-between text-sm", children: [_jsx("span", { className: "font-medium", children: "Appeal Ace" }), _jsxs("span", { className: "text-green-600", children: [appealsData.agentPerformance?.appealAce || 95, "% accuracy"] })] }), _jsx("div", { className: "bg-gray-200 rounded-full h-2 mt-1", children: _jsx("div", { className: "bg-green-600 h-2 rounded-full transition-all duration-500", style: { width: `${appealsData.agentPerformance?.appealAce || 95}%` } }) })] }), _jsxs("div", { className: "cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors", onClick: () => handleAgentClick('Denial Destroyer'), children: [_jsxs("div", { className: "flex justify-between text-sm", children: [_jsx("span", { className: "font-medium", children: "Denial Destroyer" }), _jsxs("span", { className: "text-green-600", children: [appealsData.agentPerformance?.denialDestroyer || 88, "% success"] })] }), _jsx("div", { className: "bg-gray-200 rounded-full h-2 mt-1", children: _jsx("div", { className: "bg-green-600 h-2 rounded-full transition-all duration-500", style: { width: `${appealsData.agentPerformance?.denialDestroyer || 88}%` } }) })] }), _jsxs("div", { className: "cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors", onClick: () => handleAgentClick('Evidence Expert'), children: [_jsxs("div", { className: "flex justify-between text-sm", children: [_jsx("span", { className: "font-medium", children: "Evidence Expert" }), _jsxs("span", { className: "text-blue-600", children: [appealsData.agentPerformance?.evidenceExpert || 92, "% complete"] })] }), _jsx("div", { className: "bg-gray-200 rounded-full h-2 mt-1", children: _jsx("div", { className: "bg-blue-600 h-2 rounded-full transition-all duration-500", style: { width: `${appealsData.agentPerformance?.evidenceExpert || 92}%` } }) })] })] })] }), _jsxs("div", { className: "bg-white rounded-lg shadow p-6 lg:col-span-3", children: [_jsx("h2", { className: "text-xl font-semibold mb-4", children: "Recent Appeals" }), _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b", children: [_jsx("th", { className: "text-left py-2", children: "Appeal ID" }), _jsx("th", { className: "text-left py-2", children: "Patient" }), _jsx("th", { className: "text-left py-2", children: "Type" }), _jsx("th", { className: "text-left py-2", children: "Status" }), _jsx("th", { className: "text-left py-2", children: "AI Confidence" }), _jsx("th", { className: "text-left py-2", children: "Action" })] }) }), _jsxs("tbody", { children: [_jsxs("tr", { className: "border-b hover:bg-gray-50", children: [_jsx("td", { className: "py-2", children: "#A-2024-001" }), _jsx("td", { className: "py-2", children: "John Smith" }), _jsx("td", { className: "py-2", children: "Medical Necessity" }), _jsx("td", { className: "py-2", children: _jsx("span", { className: "px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-sm", children: "Pending" }) }), _jsx("td", { className: "py-2", children: "87%" }), _jsx("td", { className: "py-2", children: _jsx("button", { onClick: () => handleTableAction('review', '#A-2024-001'), className: "text-blue-600 hover:text-blue-800 text-sm font-medium", children: "Review" }) })] }), _jsxs("tr", { className: "border-b hover:bg-gray-50", children: [_jsx("td", { className: "py-2", children: "#A-2024-002" }), _jsx("td", { className: "py-2", children: "Mary Johnson" }), _jsx("td", { className: "py-2", children: "Prior Authorization" }), _jsx("td", { className: "py-2", children: _jsx("span", { className: "px-2 py-1 bg-green-100 text-green-800 rounded text-sm", children: "Approved" }) }), _jsx("td", { className: "py-2", children: "94%" }), _jsx("td", { className: "py-2", children: _jsx("button", { onClick: () => handleTableAction('view', '#A-2024-002'), className: "text-blue-600 hover:text-blue-800 text-sm font-medium", children: "View" }) })] }), _jsxs("tr", { className: "border-b hover:bg-gray-50", children: [_jsx("td", { className: "py-2", children: "#A-2024-003" }), _jsx("td", { className: "py-2", children: "Robert Davis" }), _jsx("td", { className: "py-2", children: "Coverage" }), _jsx("td", { className: "py-2", children: _jsx("span", { className: "px-2 py-1 bg-red-100 text-red-800 rounded text-sm", children: "Denied" }) }), _jsx("td", { className: "py-2", children: "62%" }), _jsx("td", { className: "py-2", children: _jsx("button", { onClick: () => handleTableAction('re-appeal', '#A-2024-003'), className: "text-blue-600 hover:text-blue-800 text-sm font-medium", children: "Re-appeal" }) })] })] })] }) })] })] }), selectedAppeal && (_jsx(AppealDetailModal, { appeal: selectedAppeal, isOpen: showAppealDetail, onClose: () => {
                    setShowAppealDetail(false);
                    setSelectedAppeal(null);
                }, onReappeal: handleReappeal })), _jsx(AppealListModal, { isOpen: showAppealList, onClose: () => {
                    setShowAppealList(false);
                    setListFilter(undefined);
                }, title: listTitle, filterStatus: listFilter, onSelectAppeal: (appeal) => {
                    setSelectedAppeal(appeal);
                    setShowAppealDetail(true);
                    setShowAppealList(false);
                } }), showAgentDetails && selectedAgent && (_jsx("div", { className: "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50", children: _jsxs("div", { className: "bg-white rounded-lg shadow-xl max-w-2xl w-full p-6", children: [_jsxs("h3", { className: "text-xl font-bold mb-4", children: [selectedAgent.name, " Performance Details"] }), _jsxs("div", { className: "grid grid-cols-2 gap-4 mb-6", children: [_jsxs("div", { className: "bg-gray-50 rounded-lg p-4", children: [_jsx("p", { className: "text-sm text-gray-600", children: "Accuracy Rate" }), _jsxs("p", { className: "text-2xl font-bold text-green-600", children: [selectedAgent.accuracy, "%"] })] }), _jsxs("div", { className: "bg-gray-50 rounded-lg p-4", children: [_jsx("p", { className: "text-sm text-gray-600", children: "Cases Handled" }), _jsx("p", { className: "text-2xl font-bold", children: selectedAgent.casesHandled })] }), _jsxs("div", { className: "bg-gray-50 rounded-lg p-4", children: [_jsx("p", { className: "text-sm text-gray-600", children: "Avg Processing Time" }), _jsx("p", { className: "text-2xl font-bold", children: selectedAgent.avgProcessingTime })] }), _jsxs("div", { className: "bg-gray-50 rounded-lg p-4", children: [_jsx("p", { className: "text-sm text-gray-600", children: "Success Rate" }), _jsxs("p", { className: "text-2xl font-bold text-blue-600", children: [selectedAgent.successRate, "%"] })] })] }), _jsxs("div", { className: "flex justify-end gap-3", children: [_jsx("button", { onClick: () => {
                                        showToast({
                                            type: 'info',
                                            title: 'Training Mode',
                                            message: `Opening training configuration for ${selectedAgent.name}...`
                                        });
                                    }, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700", children: "Configure Training" }), _jsx("button", { onClick: () => setShowAgentDetails(false), className: "px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50", children: "Close" })] })] }) })), _jsx("div", { style: {
                    position: 'fixed',
                    top: '60px',
                    right: '20px',
                    backgroundColor: '#10b981',
                    color: 'white',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    fontSize: '14px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    zIndex: 1000
                }, children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "inline-block w-2 h-2 bg-white rounded-full animate-pulse" }), "Data updated in real-time by KokaviYAH'sGuard", isRunning && activeAgents.size > 0 && (_jsxs("span", { style: { fontSize: '11px', opacity: 0.7 }, children: ["(", activeAgents.size, " agents monitoring)"] }))] }) })] }));
};
