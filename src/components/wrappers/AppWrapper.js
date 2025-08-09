import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { keyManagementService } from '../../services/encryption/keyManagement';
import { sessionManager } from '../../services/auth/sessionManager';
import { auditLogger, AuditEventType } from '../../services/security/auditLogger';
import { eventInterceptor } from '../../services/events/eventInterceptor';
import { persistenceManager } from '../../services/persistence/persistenceWrapper';
import { webSocketSyncManager } from '../../services/sync/webSocketSyncManager';
import { useAuthStore } from '../../state/authStore';
import { useNotificationStore } from '../../state/notificationStore';
import { LoadingScreen } from '../LoadingScreen';
import ErrorBoundary from '../ErrorBoundary';
const AppContainer = styled.div `
  width: 100%;
  height: 100vh;
  position: relative;
  overflow: hidden;
`;
const SecurityOverlay = styled(motion.div) `
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
`;
const SecurityMessage = styled.div `
  background: #1a1a1a;
  border: 1px solid #ff4444;
  border-radius: 8px;
  padding: 24px;
  max-width: 400px;
  text-align: center;

  h3 {
    color: #ff4444;
    margin-bottom: 16px;
  }

  p {
    color: #e0e0e0;
    margin-bottom: 20px;
  }

  button {
    background: #ff4444;
    color: white;
    border: none;
    padding: 8px 16px;
    border-radius: 4px;
    cursor: pointer;
    transition: background 0.2s;

    &:hover {
      background: #ff6666;
    }
  }
`;
const MonitorPanel = styled(motion.div) `
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: rgba(26, 26, 26, 0.95);
  border: 1px solid #333;
  border-radius: 8px;
  padding: 16px;
  max-width: 300px;
  z-index: 1000;
`;
export const AppWrapper = ({ children, config = {} }) => {
    const navigate = useNavigate();
    const { isAuthenticated, user } = useAuthStore();
    const { addNotification } = useNotificationStore();
    const [isInitializing, setIsInitializing] = useState(true);
    const [securityError, setSecurityError] = useState(null);
    const [showMonitors, setShowMonitors] = useState(false);
    // Initialize services
    useEffect(() => {
        const initializeServices = async () => {
            try {
                // Key management service is already initialized
                if (config.enableEncryption !== false) {
                    // Generate a master key if needed
                    const masterKeys = await keyManagementService.listKeys('master');
                    if (masterKeys.length === 0) {
                        await keyManagementService.generateKey('master', 'ClaimIQ Master Key');
                    }
                }
                // Session manager is already initialized
                // Log app initialization
                if (config.enableAudit !== false) {
                    await auditLogger.log(AuditEventType.SERVICE_STARTED, 'success', {
                        config: {
                            ...config,
                            encryptionKey: config.encryptionKey ? '[REDACTED]' : undefined
                        }
                    });
                }
                // Initialize event tracking
                if (config.enableEventTracking !== false) {
                    eventInterceptor.start();
                }
                // Persistence manager is already initialized via IndexedDB
                // Initialize sync
                if (config.enableSync && config.syncUrl) {
                    await webSocketSyncManager.connect();
                }
                // Check session validity
                const session = await sessionManager.getCurrentSession();
                if (!session && isAuthenticated) {
                    // Session expired
                    addNotification({
                        type: 'warning',
                        message: 'Your session has expired. Please sign in again.'
                    });
                    navigate('/signin');
                }
                setIsInitializing(false);
            }
            catch (error) {
                console.error('Failed to initialize services:', error);
                setSecurityError('Failed to initialize security services');
                setIsInitializing(false);
                await auditLogger.log(AuditEventType.SYSTEM_ERROR, 'failure', {
                    error: error instanceof Error ? error.message : 'Unknown error',
                    phase: 'initialization'
                });
            }
        };
        initializeServices();
        // Cleanup
        return () => {
            if (config.enableEventTracking !== false) {
                eventInterceptor.stop();
            }
            if (config.enableSync && config.syncUrl) {
                webSocketSyncManager.disconnect();
            }
        };
    }, []);
    // Monitor authentication state
    useEffect(() => {
        if (!isInitializing) {
            const checkSession = async () => {
                const session = await sessionManager.getCurrentSession();
                if (!session && isAuthenticated) {
                    addNotification({
                        type: 'error',
                        message: 'Session invalid. Please sign in again.'
                    });
                    navigate('/signin');
                }
            };
            const interval = setInterval(checkSession, 60000); // Check every minute
            return () => clearInterval(interval);
        }
    }, [isInitializing, isAuthenticated]);
    // Handle security errors
    const handleSecurityError = () => {
        setSecurityError(null);
        navigate('/signin');
    };
    // Toggle monitors (dev mode)
    useEffect(() => {
        const handleKeyPress = (e) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'M') {
                setShowMonitors(!showMonitors);
            }
        };
        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [showMonitors]);
    if (isInitializing) {
        return _jsx(LoadingScreen, { message: "Initializing security services..." });
    }
    if (securityError) {
        return (_jsx(SecurityOverlay, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, children: _jsxs(SecurityMessage, { children: [_jsx("h3", { children: "Security Error" }), _jsx("p", { children: securityError }), _jsx("button", { onClick: handleSecurityError, children: "Return to Sign In" })] }) }));
    }
    return (_jsx(ErrorBoundary, { children: _jsxs(AppContainer, { children: [children, showMonitors && config.enableSecurityMonitoring !== false && (_jsx(MonitorPanel, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 20 }, children: _jsxs("div", { style: { fontSize: '12px', color: '#e0e0e0' }, children: [_jsx("h4", { style: { color: '#4CAF50', marginBottom: '8px' }, children: "Security Monitor" }), _jsx("p", { children: "Services Active" }), _jsx("p", { children: "Press Ctrl+Shift+M to toggle" })] }) }))] }) }));
};
// Context provider for accessing services
export const AppServicesContext = React.createContext({
    keyManager: keyManagementService,
    sessionManager: sessionManager,
    auditLogger: auditLogger,
    eventInterceptor: eventInterceptor,
    persistenceManager: persistenceManager,
    syncManager: webSocketSyncManager
});
export const AppWrapperWithContext = (props) => {
    const services = {
        keyManager: keyManagementService,
        sessionManager: sessionManager,
        auditLogger: auditLogger,
        eventInterceptor: eventInterceptor,
        persistenceManager: persistenceManager,
        syncManager: webSocketSyncManager
    };
    return (_jsx(AppServicesContext.Provider, { value: services, children: _jsx(AppWrapper, { ...props }) }));
};
// Hook to access app services
export const useAppServices = () => {
    const context = React.useContext(AppServicesContext);
    if (!context) {
        throw new Error('useAppServices must be used within AppWrapperWithContext');
    }
    return context;
};
