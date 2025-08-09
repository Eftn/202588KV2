import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { Component, useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, RefreshCw, Home, Copy, Send, X, ChevronDown, ChevronUp, AlertCircle, CheckCircle } from 'lucide-react';
// Error Types
export var ErrorType;
(function (ErrorType) {
    ErrorType["NETWORK"] = "network";
    ErrorType["VALIDATION"] = "validation";
    ErrorType["PERMISSION"] = "permission";
    ErrorType["NOT_FOUND"] = "not_found";
    ErrorType["SERVER"] = "server";
    ErrorType["CLIENT"] = "client";
    ErrorType["UNKNOWN"] = "unknown";
})(ErrorType || (ErrorType = {}));
const ErrorContext = React.createContext(undefined);
// Styled Components
const ErrorBoundaryContainer = styled.div `
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.colors.background};
  padding: 20px;
`;
const ErrorCard = styled.div `
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  padding: 40px;
  max-width: 600px;
  width: 100%;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  text-align: center;
`;
const ErrorIcon = styled.div `
  width: 80px;
  height: 80px;
  margin: 0 auto 24px;
  background: ${({ theme }) => theme.colors.error}20;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.error};
`;
const ErrorTitle = styled.h1 `
  font-size: 24px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 12px;
`;
const ErrorMessage = styled.p `
  font-size: 16px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0 0 32px;
  line-height: 1.5;
`;
const ErrorActions = styled.div `
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
`;
const Button = styled.button `
  background: ${({ theme, $variant }) => $variant === 'secondary' ? theme.colors.backgroundLight : theme.colors.primary};
  color: ${({ theme, $variant }) => $variant === 'secondary' ? theme.colors.text : 'white'};
  border: none;
  border-radius: 8px;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
`;
const ErrorDetails = styled.div `
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  text-align: left;
`;
const ErrorDetailsToggle = styled.button `
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.primary};
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 0 auto;
`;
const ErrorDetailsContent = styled.pre `
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 8px;
  padding: 16px;
  font-size: 12px;
  overflow-x: auto;
  margin-top: 16px;
  color: ${({ theme }) => theme.colors.text};
`;
const ToastContainer = styled.div `
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 400px;
`;
const Toast = styled(motion.div) `
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: flex-start;
  gap: 12px;
  border-left: 4px solid ${({ theme, $type }) => {
    switch ($type) {
        case 'error': return theme.colors.error;
        case 'warning': return theme.colors.warning;
        case 'success': return theme.colors.success;
        case 'info': return theme.colors.info;
    }
}};
`;
const ToastIcon = styled.div `
  color: ${({ theme, $type }) => {
    switch ($type) {
        case 'error': return theme.colors.error;
        case 'warning': return theme.colors.warning;
        case 'success': return theme.colors.success;
        case 'info': return theme.colors.info;
    }
}};
  flex-shrink: 0;
`;
const ToastContent = styled.div `
  flex: 1;
`;
const ToastTitle = styled.div `
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 4px;
`;
const ToastMessage = styled.div `
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const ToastClose = styled.button `
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  
  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;
export class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        Object.defineProperty(this, "logErrorToService", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: (error, errorInfo) => {
                // In production, send to error tracking service
                const errorData = {
                    message: error.message,
                    stack: error.stack,
                    componentStack: errorInfo.componentStack,
                    timestamp: new Date().toISOString(),
                    userAgent: navigator.userAgent,
                    url: window.location.href
                };
                console.log('Error logged:', errorData);
            }
        });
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
        return {
            hasError: true,
            error,
            errorInfo: null
        };
    }
    componentDidCatch(error, errorInfo) {
        console.error('Error caught by boundary:', error, errorInfo);
        this.setState({
            error,
            errorInfo
        });
        // Log to error reporting service
        this.logErrorToService(error, errorInfo);
    }
    render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }
            return (_jsx(ErrorBoundaryFallback, { error: this.state.error, errorInfo: this.state.errorInfo, onReset: this.handleReset }));
        }
        return this.props.children;
    }
}
// Error Boundary Fallback Component
const ErrorBoundaryFallback = ({ error, errorInfo, onReset }) => {
    const [showDetails, setShowDetails] = useState(false);
    const copyError = () => {
        const errorText = `
Error: ${error?.message || 'Unknown error'}
Stack: ${error?.stack || 'No stack trace'}
Component Stack: ${errorInfo?.componentStack || 'No component stack'}
    `;
        navigator.clipboard.writeText(errorText);
    };
    const reportError = () => {
        // Open email client with error details
        const subject = encodeURIComponent('Error Report');
        const body = encodeURIComponent(`
Error encountered in ClaimIQ Dashboard:

Message: ${error?.message || 'Unknown error'}
Time: ${new Date().toISOString()}
URL: ${window.location.href}

Please investigate this issue.
    `);
        window.open(`mailto:support@claimiq.com?subject=${subject}&body=${body}`);
    };
    return (_jsx(ErrorBoundaryContainer, { children: _jsxs(ErrorCard, { children: [_jsx(ErrorIcon, { children: _jsx(AlertTriangle, { size: 40 }) }), _jsx(ErrorTitle, { children: "Oops! Something went wrong" }), _jsx(ErrorMessage, { children: "We encountered an unexpected error. Don't worry, your data is safe. You can try refreshing the page or going back to the dashboard." }), _jsxs(ErrorActions, { children: [_jsxs(Button, { onClick: () => window.location.reload(), children: [_jsx(RefreshCw, { size: 16 }), "Refresh Page"] }), _jsxs(Button, { "$variant": "secondary", onClick: onReset, children: [_jsx(Home, { size: 16 }), "Try Again"] }), _jsxs(Button, { "$variant": "secondary", onClick: reportError, children: [_jsx(Send, { size: 16 }), "Report Issue"] })] }), error && (_jsxs(ErrorDetails, { children: [_jsxs(ErrorDetailsToggle, { onClick: () => setShowDetails(!showDetails), children: [showDetails ? _jsx(ChevronUp, { size: 16 }) : _jsx(ChevronDown, { size: 16 }), showDetails ? 'Hide' : 'Show', " Error Details"] }), showDetails && (_jsxs(_Fragment, { children: [_jsx(ErrorDetailsContent, { children: `Message: ${error.message}
Stack: ${error.stack || 'No stack trace available'}
Component Stack: ${errorInfo?.componentStack || 'No component stack available'}` }), _jsxs(Button, { "$variant": "secondary", onClick: copyError, style: { marginTop: '12px', marginLeft: 'auto', marginRight: 'auto' }, children: [_jsx(Copy, { size: 16 }), "Copy Error Details"] })] }))] }))] }) }));
};
// Error Provider Component
export const ErrorProvider = ({ children }) => {
    const [errors, setErrors] = useState([]);
    const addError = (error) => {
        error.timestamp = error.timestamp || new Date().toISOString();
        error.correlationId = error.correlationId || generateCorrelationId();
        setErrors(prev => [...prev, error]);
    };
    const removeError = (error) => {
        setErrors(prev => prev.filter(e => e !== error));
    };
    const clearErrors = () => {
        setErrors([]);
    };
    return (_jsx(ErrorContext.Provider, { value: { errors, addError, removeError, clearErrors }, children: children }));
};
// useError Hook
export const useError = () => {
    const context = React.useContext(ErrorContext);
    if (!context) {
        throw new Error('useError must be used within ErrorProvider');
    }
    return context;
};
export const ToastNotifications = () => {
    const [toasts, setToasts] = useState([]);
    useEffect(() => {
        const handleToast = (event) => {
            const toast = { ...event.detail, id: event.detail.id || generateCorrelationId() };
            setToasts(prev => [...prev, toast]);
            if (toast.duration !== 0) {
                setTimeout(() => {
                    removeToast(toast.id);
                }, toast.duration || 5000);
            }
        };
        window.addEventListener('show-toast', handleToast);
        return () => window.removeEventListener('show-toast', handleToast);
    }, []);
    const removeToast = (id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };
    const getIcon = (type) => {
        switch (type) {
            case 'error': return _jsx(AlertCircle, { size: 20 });
            case 'warning': return _jsx(AlertTriangle, { size: 20 });
            case 'success': return _jsx(CheckCircle, { size: 20 });
            case 'info': return _jsx(AlertCircle, { size: 20 });
        }
    };
    return (_jsx(ToastContainer, { children: _jsx(AnimatePresence, { children: toasts.map(toast => (_jsxs(Toast, { "$type": toast.type, initial: { opacity: 0, x: 100 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: 100 }, transition: { duration: 0.3 }, children: [_jsx(ToastIcon, { "$type": toast.type, children: getIcon(toast.type) }), _jsxs(ToastContent, { children: [_jsx(ToastTitle, { children: toast.title }), toast.message && _jsx(ToastMessage, { children: toast.message })] }), _jsx(ToastClose, { onClick: () => removeToast(toast.id), children: _jsx(X, { size: 16 }) })] }, toast.id))) }) }));
};
// Error Handling Utilities
export const showToast = (notification) => {
    const event = new CustomEvent('show-toast', {
        detail: { ...notification, id: generateCorrelationId() }
    });
    window.dispatchEvent(event);
};
export const handleApiError = (error) => {
    const appError = new Error(error.message || 'An error occurred');
    if (error.response) {
        // Server error
        appError.type = ErrorType.SERVER;
        appError.statusCode = error.response.status;
        appError.details = error.response.data;
        switch (error.response.status) {
            case 401:
                appError.type = ErrorType.PERMISSION;
                appError.message = 'You are not authorized to perform this action';
                break;
            case 403:
                appError.type = ErrorType.PERMISSION;
                appError.message = 'Access denied';
                break;
            case 404:
                appError.type = ErrorType.NOT_FOUND;
                appError.message = 'The requested resource was not found';
                break;
            case 422:
                appError.type = ErrorType.VALIDATION;
                appError.message = 'Validation error';
                break;
            case 500:
                appError.message = 'Internal server error';
                break;
        }
    }
    else if (error.request) {
        // Network error
        appError.type = ErrorType.NETWORK;
        appError.message = 'Network error - please check your connection';
    }
    else {
        // Client error
        appError.type = ErrorType.CLIENT;
    }
    return appError;
};
export const withErrorHandler = (fn, options) => {
    return (async (...args) => {
        try {
            return await fn(...args);
        }
        catch (error) {
            const appError = handleApiError(error);
            if (options?.showToast) {
                showToast({
                    type: 'error',
                    title: 'Error',
                    message: appError.message
                });
            }
            if (options?.retry) {
                appError.retry = () => fn(...args);
            }
            if (options?.fallback !== undefined) {
                return options.fallback;
            }
            throw appError;
        }
    });
};
// Utility function
const generateCorrelationId = () => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};
// Export everything
export default ErrorBoundary;
