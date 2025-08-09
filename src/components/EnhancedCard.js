import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/**
 * Enhanced Card Component
 * Renders modal cards with action buttons that trigger proper endpoints
 */
import { useState, useCallback, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FiLoader, FiCheck, FiX, FiAlertCircle } from 'react-icons/fi';
import { modalActionRegistry } from '../services/modalActionRegistry';
import { useAPIPreloader } from '../hooks/useAPIPreloader';
import { useToastContext } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
// Styled Components
const CardContainer = styled(motion.div) `
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  box-shadow: ${props => props.theme.shadows.md};
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 100%;
`;
const CardHeader = styled.div `
  padding: 20px 24px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  background: ${props => props.theme.colors.background};
`;
const CardTitle = styled.h3 `
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
`;
const CardBody = styled.div `
  padding: 24px;
  flex: 1;
  overflow-y: auto;
`;
const DataSection = styled.div `
  margin-bottom: 24px;
`;
const DataGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;
const DataCard = styled.div `
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  padding: 16px;
`;
const DataLabel = styled.div `
  font-size: 12px;
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
`;
const DataValue = styled.div `
  font-size: 16px;
  font-weight: 500;
  color: ${props => props.theme.colors.text};
`;
const DataMetric = styled.div `
  font-size: 24px;
  font-weight: 700;
  color: ${props => props.theme.colors.primary};
  margin-bottom: 4px;
`;
const CardFooter = styled.div `
  padding: 16px 24px;
  border-top: 1px solid ${props => props.theme.colors.border};
  background: ${props => props.theme.colors.background};
  
  ${props => props.$layout === 'grid' && `
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 12px;
  `}
  
  ${props => props.$layout === 'horizontal' && `
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    justify-content: flex-end;
  `}
  
  ${props => props.$layout === 'vertical' && `
    display: flex;
    flex-direction: column;
    gap: 8px;
  `}
`;
const ActionButton = styled(motion.button) `
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
  
  ${props => props.$fullWidth && `width: 100%;`}
  
  ${props => {
    const sizes = {
        small: { padding: '6px 12px', fontSize: '13px' },
        medium: { padding: '10px 20px', fontSize: '14px' },
        large: { padding: '14px 28px', fontSize: '16px' }
    };
    return `
      padding: ${sizes[props.$size].padding};
      font-size: ${sizes[props.$size].fontSize};
    `;
}}
  
  ${props => {
    const variants = {
        primary: {
            background: props.theme.colors.primary,
            color: 'white',
            '&:hover': {
                background: props.theme.colors.primaryDark,
                transform: 'translateY(-1px)',
                boxShadow: props.theme.shadows.sm
            }
        },
        secondary: {
            background: props.theme.colors.surface,
            color: props.theme.colors.text,
            border: `1px solid ${props.theme.colors.border}`,
            '&:hover': {
                background: props.theme.colors.background,
                borderColor: props.theme.colors.primary
            }
        },
        success: {
            background: props.theme.colors.success,
            color: 'white',
            '&:hover': {
                background: `${props.theme.colors.success}dd`,
                transform: 'translateY(-1px)'
            }
        },
        warning: {
            background: props.theme.colors.warning,
            color: 'white',
            '&:hover': {
                background: `${props.theme.colors.warning}dd`,
                transform: 'translateY(-1px)'
            }
        },
        danger: {
            background: props.theme.colors.errorRed,
            color: 'white',
            '&:hover': {
                background: `${props.theme.colors.errorRed}dd`,
                transform: 'translateY(-1px)'
            }
        }
    };
    return variants[props.$variant] || variants.secondary;
}}
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none !important;
  }
`;
const LoadingOverlay = styled(motion.div) `
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
`;
const StatusIcon = styled(motion.div) `
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  
  ${props => props.$status === 'loading' && `
    color: ${props.theme.colors.primary};
    animation: spin 1s linear infinite;
  `}
  
  ${props => props.$status === 'success' && `
    color: ${props.theme.colors.success};
  `}
  
  ${props => props.$status === 'error' && `
    color: ${props.theme.colors.errorRed};
  `}
  
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;
const ConfirmationDialog = styled(motion.div) `
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  box-shadow: ${props => props.theme.shadows.xl};
  z-index: 1000;
  min-width: 300px;
  max-width: 400px;
`;
const ConfirmationOverlay = styled(motion.div) `
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
`;
const ConfirmationTitle = styled.h4 `
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0 0 12px 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;
const ConfirmationMessage = styled.p `
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  margin: 0 0 20px 0;
  line-height: 1.5;
`;
const ConfirmationButtons = styled.div `
  display: flex;
  gap: 12px;
  justify-content: flex-end;
`;
// Component
export const EnhancedCard = ({ modalId, data, title, children, onActionComplete, onActionError, className, showHeader = true, showFooter = true, customActions, actionButtonSize = 'medium', layout = 'horizontal' }) => {
    const [actionStates, setActionStates] = useState({});
    const [confirmationAction, setConfirmationAction] = useState(null);
    const { preloadEndpoint, invalidateCache } = useAPIPreloader();
    const toast = useToastContext();
    const { user } = useAuth();
    // Get modal configuration
    const modalConfig = modalActionRegistry.getConfiguration(modalId);
    const actions = customActions || modalConfig?.actions || [];
    const displayTitle = title || modalConfig?.title || 'Card';
    // Initialize action states
    useEffect(() => {
        const initialStates = {};
        actions.forEach(action => {
            initialStates[action.label] = {
                loading: false,
                success: false,
                error: null
            };
        });
        setActionStates(initialStates);
    }, [actions]);
    /**
     * Execute action with error handling and audit logging
     */
    const executeAction = useCallback(async (action) => {
        // Update state
        setActionStates(prev => ({
            ...prev,
            [action.label]: { loading: true, success: false, error: null }
        }));
        try {
            // Pre-execution validation
            if (action.preExecuteValidation) {
                const validationResult = action.preExecuteValidation(data);
                if (validationResult !== true) {
                    throw new Error(typeof validationResult === 'string' ? validationResult : 'Validation failed');
                }
            }
            // Replace endpoint variables
            const endpoint = modalActionRegistry.replaceEndpointVariables(action.endpoint, data);
            // Show loading toast if specified
            if (action.loadingMessage) {
                toast.info(action.loadingMessage, 'Processing...');
            }
            // Create execution context
            const context = {
                modalId,
                action,
                data,
                user: user?.email,
                timestamp: new Date().toISOString()
            };
            // Run interceptors
            await modalActionRegistry.runInterceptors(context);
            // Execute the request
            const startTime = Date.now();
            let response;
            if (action.method === 'GET') {
                // Use preloader for GET requests
                response = await preloadEndpoint(endpoint, 'high', {
                    force: true,
                    timeout: 10000
                });
            }
            else {
                // For other methods, make direct API call
                const apiResponse = await fetch(endpoint, {
                    method: action.method,
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: ['POST', 'PUT', 'DELETE'].includes(action.method) ? JSON.stringify(data) : undefined
                });
                if (!apiResponse.ok) {
                    throw new Error(`API Error: ${apiResponse.statusText}`);
                }
                response = await apiResponse.json();
            }
            const duration = Date.now() - startTime;
            // Record execution
            modalActionRegistry.recordExecution(context);
            // Audit log if enabled
            if (action.auditLog) {
                console.log('[EnhancedCard] Audit log:', {
                    action: action.label,
                    endpoint,
                    duration,
                    user: user?.email,
                    timestamp: new Date().toISOString()
                });
            }
            // Post-execution action
            if (action.postExecuteAction) {
                action.postExecuteAction(response, data);
            }
            // Success callback
            if (action.successCallback) {
                action.successCallback(response);
            }
            // Show success toast
            if (action.successMessage) {
                toast.success(action.successMessage, 'Success');
            }
            // Update state
            setActionStates(prev => ({
                ...prev,
                [action.label]: { loading: false, success: true, error: null }
            }));
            // Invalidate related cache
            if (action.method !== 'GET') {
                await invalidateCache([endpoint]);
            }
            // Call completion handler
            if (onActionComplete) {
                onActionComplete(action, response);
            }
            // Reset success state after 3 seconds
            setTimeout(() => {
                setActionStates(prev => ({
                    ...prev,
                    [action.label]: { ...prev[action.label], success: false }
                }));
            }, 3000);
        }
        catch (error) {
            console.error('[EnhancedCard] Action execution error:', error);
            // Error callback
            if (action.errorCallback) {
                action.errorCallback(error);
            }
            // Show error toast
            const errorMessage = action.errorMessage || error.message || 'Action failed';
            toast.error(errorMessage, 'Error');
            // Update state
            setActionStates(prev => ({
                ...prev,
                [action.label]: { loading: false, success: false, error: error.message }
            }));
            // Call error handler
            if (onActionError) {
                onActionError(action, error);
            }
        }
    }, [data, modalId, user, preloadEndpoint, invalidateCache, toast, onActionComplete, onActionError]);
    /**
     * Handle action click
     */
    const handleActionClick = useCallback((action) => {
        if (action.requiresConfirmation) {
            setConfirmationAction(action);
        }
        else {
            executeAction(action);
        }
    }, [executeAction]);
    /**
     * Handle confirmation
     */
    const handleConfirmation = useCallback((confirmed) => {
        if (confirmed && confirmationAction) {
            executeAction(confirmationAction);
        }
        setConfirmationAction(null);
    }, [confirmationAction, executeAction]);
    /**
     * Check if action is visible
     */
    const isActionVisible = useCallback((action) => {
        return modalActionRegistry.isActionVisible(action, data);
    }, [data]);
    return (_jsxs(_Fragment, { children: [_jsxs(CardContainer, { className: className, children: [showHeader && (_jsx(CardHeader, { children: _jsx(CardTitle, { children: displayTitle }) })), _jsxs(CardBody, { children: [data && (_jsxs(_Fragment, { children: [data.metrics && (_jsx(DataGrid, { children: Object.entries(data.metrics).map(([key, value]) => (_jsxs(DataCard, { children: [_jsx(DataLabel, { children: key }), _jsx(DataMetric, { children: String(value) })] }, key))) })), data.performance && (_jsx(DataGrid, { children: Object.entries(data.performance).map(([key, value]) => (_jsxs(DataCard, { children: [_jsx(DataLabel, { children: key }), _jsx(DataMetric, { children: String(value) })] }, key))) })), data.details && (_jsx(DataSection, { children: Object.entries(data.details).map(([key, value]) => (_jsxs("div", { style: { marginBottom: '16px' }, children: [_jsx(DataLabel, { children: key }), _jsx(DataValue, { style: {
                                                        color: key === 'Severity' && value === 'CRITICAL' ? '#DE350B' :
                                                            key === 'Severity' && value === 'WARNING' ? '#FF8B00' :
                                                                undefined
                                                    }, children: String(value) })] }, key))) })), data.analysis && (_jsx(DataSection, { children: Object.entries(data.analysis).map(([key, value]) => (_jsxs("div", { style: { marginBottom: '16px' }, children: [_jsx(DataLabel, { children: key }), _jsx(DataValue, { children: String(value) })] }, key))) })), data.description && (_jsxs(DataSection, { children: [_jsx(DataLabel, { children: "Description" }), _jsx(DataValue, { children: data.description })] }))] })), children] }), showFooter && actions.length > 0 && (_jsx(CardFooter, { "$layout": layout, children: actions.filter(isActionVisible).map((action) => {
                            const state = actionStates[action.label] || { loading: false, success: false, error: null };
                            return (_jsxs(ActionButton, { "$variant": action.variant || 'secondary', "$size": actionButtonSize, "$fullWidth": layout === 'vertical', onClick: () => handleActionClick(action), disabled: state.loading || action.disabled, whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, children: [state.loading ? (_jsx(StatusIcon, { "$status": "loading", children: _jsx(FiLoader, {}) })) : state.success ? (_jsx(StatusIcon, { "$status": "success", children: _jsx(FiCheck, {}) })) : state.error ? (_jsx(StatusIcon, { "$status": "error", children: _jsx(FiX, {}) })) : (action.icon && _jsx("span", { children: action.icon })), action.label] }, action.label));
                        }) }))] }), _jsx(AnimatePresence, { children: confirmationAction && (_jsxs(_Fragment, { children: [_jsx(ConfirmationOverlay, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: () => handleConfirmation(false) }), _jsxs(ConfirmationDialog, { initial: { scale: 0.9, opacity: 0 }, animate: { scale: 1, opacity: 1 }, exit: { scale: 0.9, opacity: 0 }, children: [_jsxs(ConfirmationTitle, { children: [_jsx(FiAlertCircle, {}), "Confirm Action"] }), _jsx(ConfirmationMessage, { children: confirmationAction.confirmationMessage || 'Are you sure you want to perform this action?' }), _jsxs(ConfirmationButtons, { children: [_jsx(ActionButton, { "$variant": "secondary", "$size": "small", onClick: () => handleConfirmation(false), children: "Cancel" }), _jsx(ActionButton, { "$variant": confirmationAction.variant || 'primary', "$size": "small", onClick: () => handleConfirmation(true), children: "Confirm" })] })] })] })) })] }));
};
export default EnhancedCard;
