import { useState, useCallback } from 'react';
export const useToast = () => {
    const [toasts, setToasts] = useState([]);
    const showToast = useCallback((type, title, message, duration) => {
        const id = `toast-${Date.now()}-${Math.random()}`;
        const newToast = {
            id,
            type,
            title,
            message,
            duration
        };
        setToasts(prev => [...prev, newToast]);
    }, []);
    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    }, []);
    const success = useCallback((title, message, duration) => {
        showToast('success', title, message, duration);
    }, [showToast]);
    const error = useCallback((title, message, duration) => {
        showToast('error', title, message, duration);
    }, [showToast]);
    const warning = useCallback((title, message, duration) => {
        showToast('warning', title, message, duration);
    }, [showToast]);
    const info = useCallback((title, message, duration) => {
        showToast('info', title, message, duration);
    }, [showToast]);
    return {
        toasts,
        showToast,
        removeToast,
        success,
        error,
        warning,
        info
    };
};
