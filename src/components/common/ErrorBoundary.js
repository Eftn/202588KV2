import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Component } from 'react';
import { masterOrchestrator } from '../../agents/KokaviyahsGuard/core/MasterOrchestrator';
export class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        Object.defineProperty(this, "handleReset", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: () => {
                this.setState({
                    hasError: false,
                    error: null,
                    errorInfo: null
                });
            }
        });
        this.state = {
            hasError: false,
            error: null,
            errorInfo: null
        };
    }
    static getDerivedStateFromError(error) {
        // Update state so the next render will show the fallback UI
        return {
            hasError: true,
            error,
            errorInfo: null
        };
    }
    componentDidCatch(error, errorInfo) {
        // Log error to KokaviYAH'sGuard for analysis
        console.error('ErrorBoundary caught an error:', error, errorInfo);
        // Send error to KokaviYAH'sGuard agents for analysis
        this.notifyKokaviyahsGuard(error, errorInfo);
        this.setState({
            error,
            errorInfo
        });
    }
    notifyKokaviyahsGuard(error, errorInfo) {
        // Send error to the Error Detection Agent
        try {
            masterOrchestrator.sendMessage({
                from: 'ERROR_BOUNDARY',
                to: 'error-detector',
                type: 'ERROR',
                priority: 1,
                payload: {
                    error: {
                        message: error.message,
                        stack: error.stack,
                        componentStack: errorInfo.componentStack
                    },
                    timestamp: new Date().toISOString(),
                    location: window.location.pathname
                },
                requiresResponse: false
            });
        }
        catch (e) {
            console.error('Failed to notify KokaviYAH\'sGuard:', e);
        }
    }
    render() {
        if (this.state.hasError) {
            // Custom fallback UI
            if (this.props.fallback) {
                return _jsx(_Fragment, { children: this.props.fallback });
            }
            // Default error UI
            return (_jsxs("div", { className: "error-boundary-container", style: {
                    padding: '40px',
                    margin: '20px',
                    backgroundColor: '#fee',
                    border: '1px solid #fcc',
                    borderRadius: '8px',
                    fontFamily: 'Arial, sans-serif'
                }, children: [_jsx("h2", { style: { color: '#c00', marginBottom: '20px' }, children: "\uD83D\uDEA8 Something went wrong" }), _jsxs("div", { style: { marginBottom: '20px' }, children: [_jsx("p", { style: { color: '#666', marginBottom: '10px' }, children: "KokaviYAH'sGuard has detected an error and is analyzing the issue." }), this.state.error && (_jsxs("details", { style: { marginTop: '20px' }, children: [_jsx("summary", { style: { cursor: 'pointer', color: '#666' }, children: "Error Details (for developers)" }), _jsxs("pre", { style: {
                                            backgroundColor: '#f5f5f5',
                                            padding: '10px',
                                            borderRadius: '4px',
                                            overflow: 'auto',
                                            marginTop: '10px',
                                            fontSize: '12px'
                                        }, children: [this.state.error.toString(), this.state.errorInfo && this.state.errorInfo.componentStack] })] }))] }), _jsx("button", { onClick: this.handleReset, style: {
                            backgroundColor: '#007bff',
                            color: 'white',
                            border: 'none',
                            padding: '10px 20px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '16px'
                        }, onMouseOver: (e) => e.currentTarget.style.backgroundColor = '#0056b3', onMouseOut: (e) => e.currentTarget.style.backgroundColor = '#007bff', children: "Try Again" })] }));
        }
        return this.props.children;
    }
}
