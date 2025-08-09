import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { kokaviyahsGuardDataService } from '../../services/KokaviyahsGuardDataService';
import { ComplianceDetailModal } from './compliance/ComplianceDetailModal';
import { CategoryDetailModal } from './compliance/CategoryDetailModal';
import { ActivityDetailModal } from './compliance/ActivityDetailModal';
import { showToast } from '../ErrorHandling';
import { TrendingUp, ChevronRight, Download, Bell } from 'lucide-react';
import { useMonitoring } from '../../contexts/MonitoringContext';
export const ComplianceDashboard = () => {
    const [complianceData, setComplianceData] = useState({});
    const [lastUpdate, setLastUpdate] = useState(new Date());
    // Use monitoring context for real-time updates
    const { latestResults, isRunning, activeAgents } = useMonitoring();
    const [showComplianceDetail, setShowComplianceDetail] = useState(false);
    const [showCategoryDetail, setShowCategoryDetail] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedCategoryScore, setSelectedCategoryScore] = useState(0);
    const [showActivityDetail, setShowActivityDetail] = useState(false);
    const [selectedActivity, setSelectedActivity] = useState(null);
    const [alerts, setAlerts] = useState([
        {
            id: '1',
            type: 'error',
            agent: 'Rule Ranger',
            title: 'Rule Ranger Alert',
            message: 'New CMS regulation update requires policy revision',
            priority: 'high',
            timestamp: new Date().toISOString(),
            acknowledged: false
        },
        {
            id: '2',
            type: 'warning',
            agent: 'Audit Ace',
            title: 'Audit Ace Notice',
            message: 'Upcoming HIPAA audit scheduled for next week',
            priority: 'medium',
            timestamp: new Date().toISOString(),
            acknowledged: false
        },
        {
            id: '3',
            type: 'info',
            agent: 'Policy Pro',
            title: 'Policy Pro Update',
            message: '3 policies updated to reflect new guidelines',
            priority: 'low',
            timestamp: new Date().toISOString(),
            acknowledged: false
        }
    ]);
    const [sortedAlerts, setSortedAlerts] = useState([]);
    useEffect(() => {
        // Get initial data instantly
        const initialData = kokaviyahsGuardDataService.getComplianceData();
        setComplianceData(initialData);
        // Subscribe to real-time updates
        const unsubscribe = kokaviyahsGuardDataService.subscribeToComplianceData((data) => {
            setComplianceData(data);
            setLastUpdate(new Date());
        });
        return () => unsubscribe();
    }, []);
    // React to monitoring system updates
    useEffect(() => {
        if (latestResults.size > 0) {
            console.log('[ComplianceDashboard] Monitoring system detected updates');
            // Check if compliance dashboard monitoring found issues
            const complianceResult = latestResults.get('compliance');
            if (complianceResult) {
                console.log('[ComplianceDashboard] Compliance monitoring result:', complianceResult);
                // If monitoring found static data issues, refresh the data
                if (complianceResult.issuesFound.some(issue => issue.type === 'static_data')) {
                    console.log('[ComplianceDashboard] Static data issues detected, refreshing...');
                    const freshData = kokaviyahsGuardDataService.getComplianceData();
                    setComplianceData(freshData);
                    setLastUpdate(new Date());
                }
            }
        }
    }, [latestResults]);
    useEffect(() => {
        // Sort alerts by priority
        const sorted = [...alerts].sort((a, b) => {
            const priorityOrder = { high: 0, medium: 1, low: 2 };
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        });
        setSortedAlerts(sorted);
    }, [alerts]);
    const handleComplianceScoreClick = () => {
        setShowComplianceDetail(true);
    };
    const handleCategoryClick = (category, score) => {
        setSelectedCategory(category);
        setSelectedCategoryScore(score);
        setShowCategoryDetail(true);
    };
    const handleAlertClick = (alert) => {
        // Mark alert as acknowledged
        setAlerts(prev => prev.map(a => a.id === alert.id ? { ...a, acknowledged: true } : a));
        showToast({
            type: 'info',
            title: 'Alert Details',
            message: `${alert.title}: ${alert.message}`
        });
    };
    const handleAlertAction = (alert, action) => {
        switch (action) {
            case 'acknowledge':
                setAlerts(prev => prev.map(a => a.id === alert.id ? { ...a, acknowledged: true } : a));
                showToast({
                    type: 'success',
                    title: 'Alert Acknowledged',
                    message: `${alert.title} has been acknowledged.`
                });
                break;
            case 'dismiss':
                setAlerts(prev => prev.filter(a => a.id !== alert.id));
                showToast({
                    type: 'info',
                    title: 'Alert Dismissed',
                    message: `${alert.title} has been dismissed.`
                });
                break;
            case 'action':
                showToast({
                    type: 'info',
                    title: 'Action Initiated',
                    message: `Taking action on ${alert.title}...`
                });
                break;
        }
    };
    const handleActivityAction = (action, activity) => {
        const activityData = {
            id: `ACT-${Date.now()}`,
            date: activity.date || '2024-01-15',
            activity: activity.activity || 'Policy Review',
            category: activity.category || 'HIPAA',
            aiAgent: activity.aiAgent || 'Policy Pro',
            status: activity.status === 'Completed' ? 'completed' :
                activity.status === 'In Progress' ? 'in-progress' : 'pending',
            type: action === 'View Report' ? 'report' :
                action === 'Certificate' ? 'certificate' : 'review'
        };
        setSelectedActivity(activityData);
        setShowActivityDetail(true);
    };
    const handleExportData = () => {
        const exportData = {
            overallCompliance: complianceData.overallCompliance || 98.5,
            activeViolations: complianceData.activeViolations || 3,
            pendingAudits: complianceData.pendingAudits || 7,
            riskLevel: complianceData.riskLevel || 'Low',
            categoryCompliance: complianceData.categoryCompliance || {},
            exportDate: new Date().toISOString()
        };
        const jsonString = JSON.stringify(exportData, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `compliance_dashboard_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        window.URL.revokeObjectURL(url);
        showToast({
            type: 'success',
            title: 'Export Successful',
            message: 'Compliance dashboard data exported successfully.'
        });
    };
    const getAlertIcon = (type) => {
        switch (type) {
            case 'error':
                return '⚠️';
            case 'warning':
                return '⚡';
            case 'info':
                return 'ℹ️';
            default:
                return '📌';
        }
    };
    const getAlertBgColor = (type) => {
        switch (type) {
            case 'error':
                return 'bg-red-50 hover:bg-red-100';
            case 'warning':
                return 'bg-yellow-50 hover:bg-yellow-100';
            case 'info':
                return 'bg-blue-50 hover:bg-blue-100';
            default:
                return 'bg-gray-50 hover:bg-gray-100';
        }
    };
    return (_jsxs("div", { className: "p-6", children: [_jsxs("div", { className: "flex justify-between items-center mb-6", children: [_jsx("h1", { className: "text-3xl font-bold", children: "Compliance Dashboard" }), _jsxs("button", { onClick: handleExportData, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2", children: [_jsx(Download, { className: "w-4 h-4" }), "Export Data"] })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6", children: [_jsxs("div", { className: "bg-white rounded-lg shadow p-6 cursor-pointer hover:shadow-lg transition-shadow", onClick: handleComplianceScoreClick, children: [_jsx("h2", { className: "text-lg font-semibold mb-2", children: "Overall Compliance" }), _jsxs("div", { className: "text-center", children: [_jsxs("div", { className: "text-4xl font-bold text-green-600", children: [complianceData.overallCompliance || 98.5, "%"] }), _jsx("p", { className: "text-gray-600 mt-1", children: "Compliant" }), _jsxs("div", { className: "mt-3 flex items-center justify-center gap-2 text-sm text-gray-600", children: [_jsx(TrendingUp, { className: "w-4 h-4 text-green-600" }), _jsx("span", { children: "Click for details" })] })] })] }), _jsxs("div", { className: "bg-white rounded-lg shadow p-6", children: [_jsx("h2", { className: "text-lg font-semibold mb-2", children: "Active Violations" }), _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "text-4xl font-bold text-red-600", children: complianceData.activeViolations || 3 }), _jsx("p", { className: "text-gray-600 mt-1", children: "Requires Action" })] })] }), _jsxs("div", { className: "bg-white rounded-lg shadow p-6", children: [_jsx("h2", { className: "text-lg font-semibold mb-2", children: "Pending Audits" }), _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "text-4xl font-bold text-yellow-600", children: complianceData.pendingAudits || 7 }), _jsx("p", { className: "text-gray-600 mt-1", children: "In Progress" })] })] }), _jsxs("div", { className: "bg-white rounded-lg shadow p-6", children: [_jsx("h2", { className: "text-lg font-semibold mb-2", children: "Risk Level" }), _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "text-4xl font-bold text-green-600", children: complianceData.riskLevel || 'Low' }), _jsx("p", { className: "text-gray-600 mt-1", children: "Well Managed" })] })] }), _jsxs("div", { className: "bg-white rounded-lg shadow p-6 lg:col-span-2", children: [_jsx("h2", { className: "text-xl font-semibold mb-4", children: "Compliance by Category" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors", onClick: () => handleCategoryClick('HIPAA', complianceData.categoryCompliance?.hipaa || 100), children: [_jsxs("div", { className: "flex justify-between mb-1", children: [_jsx("span", { className: "font-medium", children: "HIPAA" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("span", { className: "text-green-600", children: [complianceData.categoryCompliance?.hipaa || 100, "%"] }), _jsx(ChevronRight, { className: "w-4 h-4 text-gray-400" })] })] }), _jsx("div", { className: "bg-gray-200 rounded-full h-2", children: _jsx("div", { className: "bg-green-600 h-2 rounded-full transition-all duration-500", style: { width: `${complianceData.categoryCompliance?.hipaa || 100}%` } }) })] }), _jsxs("div", { className: "cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors", onClick: () => handleCategoryClick('Medicare/Medicaid', complianceData.categoryCompliance?.medicare || 98), children: [_jsxs("div", { className: "flex justify-between mb-1", children: [_jsx("span", { className: "font-medium", children: "Medicare/Medicaid" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("span", { className: "text-green-600", children: [complianceData.categoryCompliance?.medicare || 98, "%"] }), _jsx(ChevronRight, { className: "w-4 h-4 text-gray-400" })] })] }), _jsx("div", { className: "bg-gray-200 rounded-full h-2", children: _jsx("div", { className: "bg-green-600 h-2 rounded-full transition-all duration-500", style: { width: `${complianceData.categoryCompliance?.medicare || 98}%` } }) })] }), _jsxs("div", { className: "cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors", onClick: () => handleCategoryClick('State Regulations', complianceData.categoryCompliance?.stateRegulations || 95), children: [_jsxs("div", { className: "flex justify-between mb-1", children: [_jsx("span", { className: "font-medium", children: "State Regulations" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("span", { className: "text-yellow-600", children: [complianceData.categoryCompliance?.stateRegulations || 95, "%"] }), _jsx(ChevronRight, { className: "w-4 h-4 text-gray-400" })] })] }), _jsx("div", { className: "bg-gray-200 rounded-full h-2", children: _jsx("div", { className: "bg-yellow-600 h-2 rounded-full transition-all duration-500", style: { width: `${complianceData.categoryCompliance?.stateRegulations || 95}%` } }) })] }), _jsxs("div", { className: "cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors", onClick: () => handleCategoryClick('Coding Standards', complianceData.categoryCompliance?.codingStandards || 99), children: [_jsxs("div", { className: "flex justify-between mb-1", children: [_jsx("span", { className: "font-medium", children: "Coding Standards" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("span", { className: "text-green-600", children: [complianceData.categoryCompliance?.codingStandards || 99, "%"] }), _jsx(ChevronRight, { className: "w-4 h-4 text-gray-400" })] })] }), _jsx("div", { className: "bg-gray-200 rounded-full h-2", children: _jsx("div", { className: "bg-green-600 h-2 rounded-full transition-all duration-500", style: { width: `${complianceData.categoryCompliance?.codingStandards || 99}%` } }) })] })] })] }), _jsxs("div", { className: "bg-white rounded-lg shadow p-6 lg:col-span-2", children: [_jsxs("div", { className: "flex justify-between items-center mb-4", children: [_jsx("h2", { className: "text-xl font-semibold", children: "AI Agent Alerts" }), _jsx("button", { onClick: () => {
                                            const sorted = [...sortedAlerts].reverse();
                                            setSortedAlerts(sorted);
                                        }, className: "text-sm text-blue-600 hover:text-blue-800", children: "Sort by Priority" })] }), _jsx("div", { className: "space-y-3 max-h-64 overflow-y-auto", children: sortedAlerts.map((alert) => (_jsxs("div", { className: `flex items-start space-x-3 p-3 rounded cursor-pointer transition-all ${getAlertBgColor(alert.type)} ${alert.acknowledged ? 'opacity-60' : ''}`, onClick: () => handleAlertClick(alert), children: [_jsx("span", { className: "text-xl", children: getAlertIcon(alert.type) }), _jsx("div", { className: "flex-1", children: _jsxs("div", { className: "flex justify-between items-start", children: [_jsxs("div", { children: [_jsx("p", { className: "font-medium", children: alert.title }), _jsx("p", { className: "text-sm text-gray-600", children: alert.message })] }), _jsxs("div", { className: "flex gap-1", children: [!alert.acknowledged && (_jsx("button", { onClick: (e) => {
                                                                    e.stopPropagation();
                                                                    handleAlertAction(alert, 'acknowledge');
                                                                }, className: "p-1 hover:bg-white hover:bg-opacity-50 rounded", title: "Acknowledge", children: _jsx(Bell, { className: "w-4 h-4" }) })), _jsx("button", { onClick: (e) => {
                                                                    e.stopPropagation();
                                                                    handleAlertAction(alert, 'dismiss');
                                                                }, className: "p-1 hover:bg-white hover:bg-opacity-50 rounded", title: "Dismiss", children: "\u00D7" })] })] }) })] }, alert.id))) })] }), _jsxs("div", { className: "bg-white rounded-lg shadow p-6 lg:col-span-4", children: [_jsx("h2", { className: "text-xl font-semibold mb-4", children: "Recent Compliance Activities" }), _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b", children: [_jsx("th", { className: "text-left py-2", children: "Date" }), _jsx("th", { className: "text-left py-2", children: "Activity" }), _jsx("th", { className: "text-left py-2", children: "Category" }), _jsx("th", { className: "text-left py-2", children: "AI Agent" }), _jsx("th", { className: "text-left py-2", children: "Status" }), _jsx("th", { className: "text-left py-2", children: "Action" })] }) }), _jsxs("tbody", { children: [_jsxs("tr", { className: "border-b hover:bg-gray-50", children: [_jsx("td", { className: "py-2", children: "2024-01-15" }), _jsx("td", { className: "py-2", children: "Policy Review" }), _jsx("td", { className: "py-2", children: "HIPAA" }), _jsx("td", { className: "py-2", children: "Policy Pro" }), _jsx("td", { className: "py-2", children: _jsx("span", { className: "px-2 py-1 bg-green-100 text-green-800 rounded text-sm", children: "Completed" }) }), _jsx("td", { className: "py-2", children: _jsx("button", { onClick: () => handleActivityAction('View Report', {
                                                                    date: '2024-01-15',
                                                                    activity: 'Policy Review',
                                                                    category: 'HIPAA',
                                                                    aiAgent: 'Policy Pro',
                                                                    status: 'Completed'
                                                                }), className: "text-blue-600 hover:text-blue-800 text-sm font-medium", children: "View Report" }) })] }), _jsxs("tr", { className: "border-b hover:bg-gray-50", children: [_jsx("td", { className: "py-2", children: "2024-01-14" }), _jsx("td", { className: "py-2", children: "Risk Assessment" }), _jsx("td", { className: "py-2", children: "Medicare" }), _jsx("td", { className: "py-2", children: "Risk Radar" }), _jsx("td", { className: "py-2", children: _jsx("span", { className: "px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-sm", children: "In Progress" }) }), _jsx("td", { className: "py-2", children: _jsx("button", { onClick: () => handleActivityAction('Review', {
                                                                    date: '2024-01-14',
                                                                    activity: 'Risk Assessment',
                                                                    category: 'Medicare',
                                                                    aiAgent: 'Risk Radar',
                                                                    status: 'In Progress'
                                                                }), className: "text-blue-600 hover:text-blue-800 text-sm font-medium", children: "Review" }) })] }), _jsxs("tr", { className: "border-b hover:bg-gray-50", children: [_jsx("td", { className: "py-2", children: "2024-01-13" }), _jsx("td", { className: "py-2", children: "Compliance Training" }), _jsx("td", { className: "py-2", children: "General" }), _jsx("td", { className: "py-2", children: "Compliance Cop" }), _jsx("td", { className: "py-2", children: _jsx("span", { className: "px-2 py-1 bg-green-100 text-green-800 rounded text-sm", children: "Completed" }) }), _jsx("td", { className: "py-2", children: _jsx("button", { onClick: () => handleActivityAction('Certificate', {
                                                                    date: '2024-01-13',
                                                                    activity: 'Compliance Training',
                                                                    category: 'General',
                                                                    aiAgent: 'Compliance Cop',
                                                                    status: 'Completed'
                                                                }), className: "text-blue-600 hover:text-blue-800 text-sm font-medium", children: "Certificate" }) })] })] })] }) })] })] }), _jsx(ComplianceDetailModal, { isOpen: showComplianceDetail, onClose: () => setShowComplianceDetail(false), complianceScore: complianceData.overallCompliance || 98.5, violations: complianceData.activeViolations || 3, audits: complianceData.pendingAudits || 7, riskLevel: complianceData.riskLevel || 'Low' }), _jsx(CategoryDetailModal, { isOpen: showCategoryDetail, onClose: () => setShowCategoryDetail(false), category: selectedCategory, complianceScore: selectedCategoryScore }), selectedActivity && (_jsx(ActivityDetailModal, { isOpen: showActivityDetail, onClose: () => {
                    setShowActivityDetail(false);
                    setSelectedActivity(null);
                }, activity: selectedActivity })), _jsx("div", { style: {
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
