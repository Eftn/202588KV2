import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { X, Download, Search, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { showToast } from '../../ErrorHandling';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);
export const AppealListModal = ({ isOpen, onClose, title, filterStatus, onSelectAppeal }) => {
    const [appeals, setAppeals] = useState([]);
    const [filteredAppeals, setFilteredAppeals] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('date');
    const [showChart, setShowChart] = useState(false);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        if (isOpen) {
            loadAppeals();
        }
    }, [isOpen, filterStatus]);
    useEffect(() => {
        filterAndSortAppeals();
    }, [appeals, searchTerm, sortBy]);
    const loadAppeals = async () => {
        setLoading(true);
        try {
            // Simulate loading appeals data
            const mockAppeals = Array.from({ length: 50 }, (_, i) => ({
                id: `A-2024-${String(i + 1).padStart(3, '0')}`,
                patientName: `Patient ${i + 1}`,
                appealType: ['Medical Necessity', 'Prior Authorization', 'Coverage', 'Billing'][i % 4],
                status: filterStatus || ['pending', 'approved', 'denied'][i % 3],
                aiConfidence: Math.floor(Math.random() * 40) + 60,
                submittedDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
                lastUpdated: new Date().toISOString(),
                amount: Math.floor(Math.random() * 10000) + 1000,
                denialReason: i % 3 === 2 ? 'Insufficient documentation' : undefined
            }));
            setAppeals(mockAppeals);
        }
        catch (error) {
            showToast({
                type: 'error',
                title: 'Failed to load appeals',
                message: 'Please try again later.'
            });
        }
        finally {
            setLoading(false);
        }
    };
    const filterAndSortAppeals = () => {
        let filtered = appeals;
        // Apply search filter
        if (searchTerm) {
            filtered = filtered.filter(appeal => appeal.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                appeal.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                appeal.appealType.toLowerCase().includes(searchTerm.toLowerCase()));
        }
        // Apply sorting
        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'date':
                    return new Date(b.submittedDate).getTime() - new Date(a.submittedDate).getTime();
                case 'confidence':
                    return b.aiConfidence - a.aiConfidence;
                case 'amount':
                    return b.amount - a.amount;
                default:
                    return 0;
            }
        });
        setFilteredAppeals(filtered);
    };
    const handleExport = () => {
        const csvContent = [
            ['Appeal ID', 'Patient Name', 'Type', 'Status', 'AI Confidence', 'Amount', 'Submitted Date'],
            ...filteredAppeals.map(appeal => [
                appeal.id,
                appeal.patientName,
                appeal.appealType,
                appeal.status,
                `${appeal.aiConfidence}%`,
                `$${appeal.amount.toLocaleString()}`,
                new Date(appeal.submittedDate).toLocaleDateString()
            ])
        ].map(row => row.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `appeals_${filterStatus || 'all'}_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
        showToast({
            type: 'success',
            title: 'Export Successful',
            message: `Exported ${filteredAppeals.length} appeals to CSV`
        });
    };
    const getTrendIcon = (status) => {
        const trend = Math.random();
        if (trend > 0.6)
            return _jsx(TrendingUp, { className: "w-4 h-4 text-green-600" });
        if (trend < 0.4)
            return _jsx(TrendingDown, { className: "w-4 h-4 text-red-600" });
        return _jsx(Minus, { className: "w-4 h-4 text-gray-600" });
    };
    const chartData = {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
        datasets: [
            {
                label: 'Approved',
                data: [12, 19, 15, 25],
                borderColor: 'rgb(34, 197, 94)',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                fill: true,
            },
            {
                label: 'Denied',
                data: [8, 5, 10, 6],
                borderColor: 'rgb(239, 68, 68)',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                fill: true,
            },
            {
                label: 'Pending',
                data: [15, 12, 18, 14],
                borderColor: 'rgb(251, 191, 36)',
                backgroundColor: 'rgba(251, 191, 36, 0.1)',
                fill: true,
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
                text: 'Appeals Trend Analysis'
            }
        },
        scales: {
            y: {
                beginAtZero: true
            }
        }
    };
    if (!isOpen)
        return null;
    return (_jsx("div", { className: "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50", children: _jsxs("div", { className: "bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden", children: [_jsx("div", { className: "bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6", children: _jsxs("div", { className: "flex justify-between items-center", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-bold", children: title }), _jsx("p", { className: "text-blue-100 mt-1", children: loading ? 'Loading...' : `${filteredAppeals.length} appeals found` })] }), _jsx("button", { onClick: onClose, className: "text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors", children: _jsx(X, { className: "w-6 h-6" }) })] }) }), _jsx("div", { className: "border-b border-gray-200 p-4", children: _jsxs("div", { className: "flex flex-wrap gap-4 items-center justify-between", children: [_jsxs("div", { className: "flex gap-4 items-center flex-1", children: [_jsxs("div", { className: "relative flex-1 max-w-md", children: [_jsx(Search, { className: "absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" }), _jsx("input", { type: "text", placeholder: "Search appeals...", value: searchTerm, onChange: (e) => setSearchTerm(e.target.value), className: "pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" })] }), _jsxs("select", { value: sortBy, onChange: (e) => setSortBy(e.target.value), className: "px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500", children: [_jsx("option", { value: "date", children: "Sort by Date" }), _jsx("option", { value: "confidence", children: "Sort by AI Confidence" }), _jsx("option", { value: "amount", children: "Sort by Amount" })] })] }), _jsxs("div", { className: "flex gap-2", children: [_jsxs("button", { onClick: () => setShowChart(!showChart), className: "px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors", children: [showChart ? 'Hide' : 'Show', " Trends"] }), _jsxs("button", { onClick: handleExport, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2", children: [_jsx(Download, { className: "w-4 h-4" }), "Export"] })] })] }) }), _jsxs("div", { className: "overflow-y-auto", style: { maxHeight: 'calc(90vh - 250px)' }, children: [showChart && (_jsx("div", { className: "p-6 border-b border-gray-200", children: _jsx(Line, { data: chartData, options: chartOptions }) })), loading ? (_jsxs("div", { className: "p-12 text-center", children: [_jsx("div", { className: "animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" }), _jsx("p", { className: "mt-4 text-gray-600", children: "Loading appeals..." })] })) : (_jsx("div", { className: "p-6", children: _jsxs("table", { className: "w-full", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b border-gray-200", children: [_jsx("th", { className: "text-left py-3 px-4", children: "Appeal ID" }), _jsx("th", { className: "text-left py-3 px-4", children: "Patient" }), _jsx("th", { className: "text-left py-3 px-4", children: "Type" }), _jsx("th", { className: "text-left py-3 px-4", children: "Status" }), _jsx("th", { className: "text-left py-3 px-4", children: "AI Confidence" }), _jsx("th", { className: "text-left py-3 px-4", children: "Amount" }), _jsx("th", { className: "text-left py-3 px-4", children: "Trend" }), _jsx("th", { className: "text-left py-3 px-4", children: "Submitted" }), _jsx("th", { className: "text-left py-3 px-4", children: "Action" })] }) }), _jsx("tbody", { children: filteredAppeals.map((appeal) => (_jsxs("tr", { className: "border-b border-gray-100 hover:bg-gray-50", children: [_jsx("td", { className: "py-3 px-4 font-medium", children: appeal.id }), _jsx("td", { className: "py-3 px-4", children: appeal.patientName }), _jsx("td", { className: "py-3 px-4", children: appeal.appealType }), _jsx("td", { className: "py-3 px-4", children: _jsx("span", { className: `px-2 py-1 rounded text-sm ${appeal.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                            appeal.status === 'denied' ? 'bg-red-100 text-red-800' :
                                                                'bg-yellow-100 text-yellow-800'}`, children: appeal.status.charAt(0).toUpperCase() + appeal.status.slice(1) }) }), _jsx("td", { className: "py-3 px-4", children: _jsx("div", { className: "flex items-center gap-2", children: _jsxs("span", { className: `font-medium ${appeal.aiConfidence >= 80 ? 'text-green-600' :
                                                                appeal.aiConfidence >= 60 ? 'text-yellow-600' :
                                                                    'text-red-600'}`, children: [appeal.aiConfidence, "%"] }) }) }), _jsxs("td", { className: "py-3 px-4", children: ["$", appeal.amount.toLocaleString()] }), _jsx("td", { className: "py-3 px-4", children: getTrendIcon(appeal.status) }), _jsx("td", { className: "py-3 px-4 text-sm text-gray-600", children: new Date(appeal.submittedDate).toLocaleDateString() }), _jsx("td", { className: "py-3 px-4", children: _jsx("button", { onClick: () => onSelectAppeal && onSelectAppeal(appeal), className: "text-blue-600 hover:text-blue-800 text-sm font-medium", children: "View Details" }) })] }, appeal.id))) })] }) }))] }), _jsx("div", { className: "border-t border-gray-200 p-4 bg-gray-50", children: _jsxs("div", { className: "flex justify-between items-center", children: [_jsxs("p", { className: "text-sm text-gray-600", children: ["Showing ", filteredAppeals.length, " of ", appeals.length, " appeals"] }), _jsx("button", { onClick: onClose, className: "px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors", children: "Close" })] }) })] }) }));
};
