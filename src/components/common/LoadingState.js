import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import './LoadingState.css';
export const LoadingState = ({ message = 'Loading...', size = 'medium' }) => {
    return (_jsxs("div", { className: `loading-state loading-state--${size}`, children: [_jsxs("div", { className: "loading-spinner", children: [_jsx("div", { className: "spinner-ring" }), _jsx("div", { className: "spinner-ring" }), _jsx("div", { className: "spinner-ring" }), _jsx("div", { className: "spinner-ring" })] }), _jsx("p", { className: "loading-message", children: message }), _jsxs("div", { className: "kokaviyahs-guard-indicator", children: [_jsx("span", { className: "guard-icon", children: "\uD83D\uDEE1\uFE0F" }), _jsx("span", { className: "guard-text", children: "KokaviYAH'sGuard Active" })] })] }));
};
// Skeleton loader for content
export const SkeletonLoader = ({ width = '100%', height = '20px', className = '' }) => {
    return (_jsx("div", { className: `skeleton-loader ${className}`, style: { width, height } }));
};
// Loading card for dashboard components
export const LoadingCard = ({ title }) => {
    return (_jsxs("div", { className: "loading-card", children: [title && _jsx("h3", { children: title }), _jsx(SkeletonLoader, { height: "60px", className: "mb-2" }), _jsx(SkeletonLoader, { width: "60%", height: "16px", className: "mb-1" }), _jsx(SkeletonLoader, { width: "40%", height: "16px" })] }));
};
