import React, { Component, ErrorInfo, ReactNode, useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertTriangle, 
  RefreshCw, 
  Home, 
  Copy, 
  Send,
  X,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

// Error Types
export enum ErrorType {
  NETWORK = 'network',
  VALIDATION = 'validation',
  PERMISSION = 'permission',
  NOT_FOUND = 'not_found',
  SERVER = 'server',
  CLIENT = 'client',
  UNKNOWN = 'unknown'
}

export interface AppError extends Error {
  type?: ErrorType;
  code?: string;
  statusCode?: number;
  details?: any;
  timestamp?: string;
  correlationId?: string;
  retry?: () => void;
}

// Error Context
interface ErrorContextValue {
  errors: AppError[];
  addError: (error: AppError) => void;
  removeError: (error: AppError) => void;
  clearErrors: () => void;
}

const ErrorContext = React.createContext<ErrorContextValue | undefined>(undefined);

// Styled Components
const ErrorBoundaryContainer = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.colors.background};
  padding: 20px;
`;

const ErrorCard = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  padding: 40px;
  max-width: 600px;
  width: 100%;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  text-align: center;
`;

const ErrorIcon = styled.div`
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

const ErrorTitle = styled.h1`
  font-size: 24px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 12px;
`;

const ErrorMessage = styled.p`
  font-size: 16px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0 0 32px;
  line-height: 1.5;
`;

const ErrorActions = styled.div`
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
`;

const Button = styled.button<{ $variant?: 'primary' | 'secondary' }>`
  background: ${({ theme, $variant }) => 
    $variant === 'secondary' ? theme.colors.backgroundLight : theme.colors.primary};
  color: ${({ theme, $variant }) => 
    $variant === 'secondary' ? theme.colors.text : 'white'};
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

const ErrorDetails = styled.div`
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  text-align: left;
`;

const ErrorDetailsToggle = styled.button`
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

const ErrorDetailsContent = styled.pre`
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 8px;
  padding: 16px;
  font-size: 12px;
  overflow-x: auto;
  margin-top: 16px;
  color: ${({ theme }) => theme.colors.text};
`;

const ToastContainer = styled.div`
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 400px;
`;

const Toast = styled(motion.div)<{ $type: 'error' | 'warning' | 'success' | 'info' }>`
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

const ToastIcon = styled.div<{ $type: 'error' | 'warning' | 'success' | 'info' }>`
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

const ToastContent = styled.div`
  flex: 1;
`;

const ToastTitle = styled.div`
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 4px;
`;

const ToastMessage = styled.div`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const ToastClose = styled.button`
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

// Error Boundary Component
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<
  { children: ReactNode; fallback?: ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: ReactNode; fallback?: ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }
  
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
      errorInfo: null
    };
  }
  
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    this.setState({
      error,
      errorInfo
    });
    
    // Log to error reporting service
    this.logErrorToService(error, errorInfo);
  }
  
  logErrorToService = (error: Error, errorInfo: ErrorInfo) => {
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
  };
  
  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
  };
  
  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      
      return (
        <ErrorBoundaryFallback
          error={this.state.error}
          errorInfo={this.state.errorInfo}
          onReset={this.handleReset}
        />
      );
    }
    
    return this.props.children;
  }
}

// Error Boundary Fallback Component
const ErrorBoundaryFallback: React.FC<{
  error: Error | null;
  errorInfo: ErrorInfo | null;
  onReset: () => void;
}> = ({ error, errorInfo, onReset }) => {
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
  
  return (
    <ErrorBoundaryContainer>
      <ErrorCard>
        <ErrorIcon>
          <AlertTriangle size={40} />
        </ErrorIcon>
        
        <ErrorTitle>Oops! Something went wrong</ErrorTitle>
        <ErrorMessage>
          We encountered an unexpected error. Don't worry, your data is safe. 
          You can try refreshing the page or going back to the dashboard.
        </ErrorMessage>
        
        <ErrorActions>
          <Button onClick={() => window.location.reload()}>
            <RefreshCw size={16} />
            Refresh Page
          </Button>
          <Button $variant="secondary" onClick={onReset}>
            <Home size={16} />
            Try Again
          </Button>
          <Button $variant="secondary" onClick={reportError}>
            <Send size={16} />
            Report Issue
          </Button>
        </ErrorActions>
        
        {error && (
          <ErrorDetails>
            <ErrorDetailsToggle onClick={() => setShowDetails(!showDetails)}>
              {showDetails ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              {showDetails ? 'Hide' : 'Show'} Error Details
            </ErrorDetailsToggle>
            
            {showDetails && (
              <>
                <ErrorDetailsContent>
{`Message: ${error.message}
Stack: ${error.stack || 'No stack trace available'}
Component Stack: ${errorInfo?.componentStack || 'No component stack available'}`}
                </ErrorDetailsContent>
                <Button 
                  $variant="secondary" 
                  onClick={copyError}
                  style={{ marginTop: '12px', marginLeft: 'auto', marginRight: 'auto' }}
                >
                  <Copy size={16} />
                  Copy Error Details
                </Button>
              </>
            )}
          </ErrorDetails>
        )}
      </ErrorCard>
    </ErrorBoundaryContainer>
  );
};

// Error Provider Component
export const ErrorProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [errors, setErrors] = useState<AppError[]>([]);
  
  const addError = (error: AppError) => {
    error.timestamp = error.timestamp || new Date().toISOString();
    error.correlationId = error.correlationId || generateCorrelationId();
    setErrors(prev => [...prev, error]);
  };
  
  const removeError = (error: AppError) => {
    setErrors(prev => prev.filter(e => e !== error));
  };
  
  const clearErrors = () => {
    setErrors([]);
  };
  
  return (
    <ErrorContext.Provider value={{ errors, addError, removeError, clearErrors }}>
      {children}
    </ErrorContext.Provider>
  );
};

// useError Hook
export const useError = () => {
  const context = React.useContext(ErrorContext);
  if (!context) {
    throw new Error('useError must be used within ErrorProvider');
  }
  return context;
};

// Toast Notification Component
interface ToastNotification {
  id: string;
  type: 'error' | 'warning' | 'success' | 'info';
  title: string;
  message?: string;
  duration?: number;
}

export const ToastNotifications: React.FC = () => {
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  
  useEffect(() => {
    const handleToast = (event: CustomEvent<ToastNotification>) => {
      const toast = { ...event.detail, id: event.detail.id || generateCorrelationId() };
      setToasts(prev => [...prev, toast]);
      
      if (toast.duration !== 0) {
        setTimeout(() => {
          removeToast(toast.id);
        }, toast.duration || 5000);
      }
    };
    
    window.addEventListener('show-toast' as any, handleToast);
    return () => window.removeEventListener('show-toast' as any, handleToast);
  }, []);
  
  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };
  
  const getIcon = (type: ToastNotification['type']) => {
    switch (type) {
      case 'error': return <AlertCircle size={20} />;
      case 'warning': return <AlertTriangle size={20} />;
      case 'success': return <CheckCircle size={20} />;
      case 'info': return <AlertCircle size={20} />;
    }
  };
  
  return (
    <ToastContainer>
      <AnimatePresence>
        {toasts.map(toast => (
          <Toast
            key={toast.id}
            $type={toast.type}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            transition={{ duration: 0.3 }}
          >
            <ToastIcon $type={toast.type}>
              {getIcon(toast.type)}
            </ToastIcon>
            <ToastContent>
              <ToastTitle>{toast.title}</ToastTitle>
              {toast.message && <ToastMessage>{toast.message}</ToastMessage>}
            </ToastContent>
            <ToastClose onClick={() => removeToast(toast.id)}>
              <X size={16} />
            </ToastClose>
          </Toast>
        ))}
      </AnimatePresence>
    </ToastContainer>
  );
};

// Error Handling Utilities
export const showToast = (notification: Omit<ToastNotification, 'id'>) => {
  const event = new CustomEvent('show-toast', {
    detail: { ...notification, id: generateCorrelationId() }
  });
  window.dispatchEvent(event);
};

export const handleApiError = (error: any): AppError => {
  const appError: AppError = new Error(error.message || 'An error occurred');
  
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
  } else if (error.request) {
    // Network error
    appError.type = ErrorType.NETWORK;
    appError.message = 'Network error - please check your connection';
  } else {
    // Client error
    appError.type = ErrorType.CLIENT;
  }
  
  return appError;
};

export const withErrorHandler = <T extends (...args: any[]) => any>(
  fn: T,
  options?: {
    showToast?: boolean;
    fallback?: any;
    retry?: boolean;
  }
): T => {
  return (async (...args: Parameters<T>) => {
    try {
      return await fn(...args);
    } catch (error) {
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
  }) as T;
};

// Utility function
const generateCorrelationId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Export everything
export default ErrorBoundary;