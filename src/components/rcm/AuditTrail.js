import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const AuditTrail = ({ entries, className = '' }) => {
    const getResultIcon = (result) => {
        switch (result) {
            case 'success':
                return _jsx("span", { className: "text-green-500", children: "\u2713" });
            case 'failure':
                return _jsx("span", { className: "text-red-500", children: "\u2717" });
            case 'pending':
                return _jsx("span", { className: "text-yellow-500", children: "\u23F3" });
            default:
                return _jsx("span", { className: "text-gray-400", children: "\u2022" });
        }
    };
    const formatTimestamp = (date) => {
        return new Date(date).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };
    return (_jsxs("div", { className: `bg-white rounded-lg shadow ${className}`, children: [_jsx("div", { className: "px-6 py-4 border-b border-gray-200", children: _jsx("h3", { className: "text-lg font-semibold text-gray-900", children: "Audit Trail" }) }), _jsx("div", { className: "divide-y divide-gray-200 max-h-96 overflow-y-auto", children: entries.length === 0 ? (_jsx("div", { className: "px-6 py-8 text-center text-gray-500", children: "No audit entries found" })) : (entries.map((entry) => (_jsx("div", { className: "px-6 py-4 hover:bg-gray-50", children: _jsxs("div", { className: "flex items-start space-x-3", children: [_jsx("div", { className: "flex-shrink-0 mt-1", children: getResultIcon(entry.result) }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("p", { className: "text-sm font-medium text-gray-900", children: entry.action }), _jsx("p", { className: "text-xs text-gray-500", children: formatTimestamp(entry.timestamp) })] }), _jsx("p", { className: "text-sm text-gray-600 mt-1", children: entry.details }), _jsxs("div", { className: "flex items-center mt-2 space-x-4 text-xs text-gray-500", children: [_jsxs("span", { children: ["User: ", entry.user] }), entry.agentName && (_jsxs("span", { children: ["Agent: ", entry.agentName] }))] })] })] }) }, entry.id)))) })] }));
};
// Export a default set of audit entries for demo purposes
export const demoAuditEntries = [
    {
        id: '1',
        timestamp: new Date(Date.now() - 1000 * 60 * 5),
        user: 'system',
        action: 'Claim Denial Detected',
        details: 'Claim #12345 denied due to missing documentation',
        agentId: 'denial-detective',
        agentName: 'Denial Detective AI',
        result: 'success'
    },
    {
        id: '2',
        timestamp: new Date(Date.now() - 1000 * 60 * 4),
        user: 'system',
        action: 'Auto-Fix Initiated',
        details: 'Missing CPT modifier identified and corrected',
        agentId: 'code-corrector',
        agentName: 'Code Corrector AI',
        result: 'success'
    },
    {
        id: '3',
        timestamp: new Date(Date.now() - 1000 * 60 * 3),
        user: 'john.doe',
        action: 'Manual Review',
        details: 'Reviewed and approved AI-suggested corrections',
        result: 'success'
    },
    {
        id: '4',
        timestamp: new Date(Date.now() - 1000 * 60 * 2),
        user: 'system',
        action: 'Claim Resubmitted',
        details: 'Claim #12345 resubmitted with corrections',
        agentId: 'submission-agent',
        agentName: 'Submission Agent',
        result: 'pending'
    }
];
