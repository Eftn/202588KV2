import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { SkeletonLoader } from '../common/LoadingState';
import './KPICards.css';
export const KPICards = ({ data }) => {
    if (!data) {
        return (_jsxs("div", { className: "kpi-cards-container", children: [_jsx("div", { className: "kpi-card", children: _jsx(SkeletonLoader, { height: "120px" }) }), _jsx("div", { className: "kpi-card", children: _jsx(SkeletonLoader, { height: "120px" }) }), _jsx("div", { className: "kpi-card", children: _jsx(SkeletonLoader, { height: "120px" }) }), _jsx("div", { className: "kpi-card", children: _jsx(SkeletonLoader, { height: "120px" }) })] }));
    }
    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value);
    };
    const formatPercentage = (value) => {
        return `${value.toFixed(1)}%`;
    };
    const getTrendIcon = (trend) => {
        if (trend > 0)
            return '📈';
        if (trend < 0)
            return '📉';
        return '➡️';
    };
    const getTrendClass = (trend, inverse = false) => {
        if (inverse) {
            if (trend > 0)
                return 'trend-negative';
            if (trend < 0)
                return 'trend-positive';
        }
        else {
            if (trend > 0)
                return 'trend-positive';
            if (trend < 0)
                return 'trend-negative';
        }
        return 'trend-neutral';
    };
    return (_jsxs("div", { className: "kpi-cards-container", children: [_jsxs("div", { className: "kpi-card kpi-card--revenue", children: [_jsxs("div", { className: "kpi-header", children: [_jsx("span", { className: "kpi-icon", children: "\uD83D\uDCB0" }), _jsx("h3", { children: "Revenue Recovery" })] }), _jsx("div", { className: "kpi-value", children: formatCurrency(data.revenueRecovery.value) }), _jsxs("div", { className: `kpi-trend ${getTrendClass(data.revenueRecovery.trend)}`, children: [_jsx("span", { className: "trend-icon", children: getTrendIcon(data.revenueRecovery.trend) }), _jsxs("span", { className: "trend-value", children: [data.revenueRecovery.trend > 0 ? '+' : '', formatPercentage(data.revenueRecovery.trend)] }), _jsx("span", { className: "trend-period", children: data.revenueRecovery.period })] }), _jsx("div", { className: "kpi-footer", children: _jsx("span", { className: "kpi-agent", children: "Powered by Revenue Rex" }) })] }), _jsxs("div", { className: "kpi-card kpi-card--accuracy", children: [_jsxs("div", { className: "kpi-header", children: [_jsx("span", { className: "kpi-icon", children: "\uD83C\uDFAF" }), _jsx("h3", { children: "AI Accuracy" })] }), _jsx("div", { className: "kpi-value", children: formatPercentage(data.aiAccuracy.value) }), _jsxs("div", { className: `kpi-trend ${getTrendClass(data.aiAccuracy.trend)}`, children: [_jsx("span", { className: "trend-icon", children: getTrendIcon(data.aiAccuracy.trend) }), _jsxs("span", { className: "trend-value", children: [data.aiAccuracy.trend > 0 ? '+' : '', formatPercentage(data.aiAccuracy.trend)] })] }), _jsxs("div", { className: "kpi-benchmark", children: ["Benchmark: ", formatPercentage(data.aiAccuracy.benchmark)] }), _jsx("div", { className: "kpi-footer", children: _jsx("span", { className: "kpi-agent", children: "93+ Agents Active" }) })] }), _jsxs("div", { className: "kpi-card kpi-card--risk", children: [_jsxs("div", { className: "kpi-header", children: [_jsx("span", { className: "kpi-icon", children: "\u26A0\uFE0F" }), _jsx("h3", { children: "Risk Indicators" })] }), _jsxs("div", { className: "risk-breakdown", children: [_jsxs("div", { className: "risk-item risk-high", children: [_jsx("span", { className: "risk-label", children: "High" }), _jsx("span", { className: "risk-value", children: data.riskIndicators.high })] }), _jsxs("div", { className: "risk-item risk-medium", children: [_jsx("span", { className: "risk-label", children: "Medium" }), _jsx("span", { className: "risk-value", children: data.riskIndicators.medium })] }), _jsxs("div", { className: "risk-item risk-low", children: [_jsx("span", { className: "risk-label", children: "Low" }), _jsx("span", { className: "risk-value", children: data.riskIndicators.low })] })] }), _jsx("div", { className: "kpi-trend", children: _jsxs("span", { className: "trend-text", children: ["Trend: ", data.riskIndicators.trend] }) }), _jsx("div", { className: "kpi-footer", children: _jsx("span", { className: "kpi-agent", children: "Risk Ranger Monitoring" }) })] }), _jsxs("div", { className: "kpi-card kpi-card--denial", children: [_jsxs("div", { className: "kpi-header", children: [_jsx("span", { className: "kpi-icon", children: "\uD83D\uDEAB" }), _jsx("h3", { children: "Denial Rate" })] }), _jsx("div", { className: "kpi-value", children: formatPercentage(data.denialRate.current) }), _jsxs("div", { className: `kpi-trend ${getTrendClass(data.denialRate.current - data.denialRate.previous, true)}`, children: [_jsx("span", { className: "trend-icon", children: getTrendIcon(data.denialRate.current - data.denialRate.previous) }), _jsxs("span", { className: "trend-value", children: [data.denialRate.current > data.denialRate.previous ? '+' : '', formatPercentage(data.denialRate.current - data.denialRate.previous)] })] }), _jsxs("div", { className: "kpi-target", children: ["Target: ", formatPercentage(data.denialRate.target)] }), _jsx("div", { className: "kpi-footer", children: _jsx("span", { className: "kpi-agent", children: "PredictPro Analysis" }) })] })] }));
};
