import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createContext, useContext } from 'react';
import { ToastProvider as ToastUIProvider } from '../components/Toast';
import { useToast } from '../hooks/useToast';
const ToastContext = createContext(undefined);
export const useToastContext = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToastContext must be used within a ToastProvider');
    }
    return context;
};
export const ToastProvider = ({ children }) => {
    const { toasts, removeToast, success, error, warning, info } = useToast();
    return (_jsxs(ToastContext.Provider, { value: { success, error, warning, info }, children: [children, _jsx(ToastUIProvider, { toasts: toasts, onClose: removeToast })] }));
};
