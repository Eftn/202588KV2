import React, { useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCheckCircle, FiXCircle, FiAlertCircle, FiInfo, FiX } from 'react-icons/fi';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

interface ToastProps {
  toast: ToastMessage;
  onClose: (id: string) => void;
}

const ToastContainer = styled(motion.div)<{ $type: ToastType }>`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => {
    switch (props.$type) {
      case 'success': return props.theme.colors.success + '30';
      case 'error': return props.theme.colors.errorRed + '30';
      case 'warning': return props.theme.colors.warning + '30';
      case 'info': return props.theme.colors.primary + '30';
    }
  }};
  border-radius: 8px;
  box-shadow: ${props => props.theme.shadows.lg};
  min-width: 300px;
  max-width: 400px;
  position: relative;
`;

const IconWrapper = styled.div<{ $type: ToastType }>`
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => {
    switch (props.$type) {
      case 'success': return props.theme.colors.success;
      case 'error': return props.theme.colors.errorRed;
      case 'warning': return props.theme.colors.warning;
      case 'info': return props.theme.colors.primary;
    }
  }};
`;

const Content = styled.div`
  flex: 1;
`;

const Title = styled.div`
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;

const Message = styled.div`
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  line-height: 1.5;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  padding: 4px;
  cursor: pointer;
  color: ${props => props.theme.colors.textSecondary};
  transition: color 0.2s;
  
  &:hover {
    color: ${props => props.theme.colors.text};
  }
`;

const ProgressBar = styled(motion.div)<{ $type: ToastType }>`
  position: absolute;
  bottom: 0;
  left: 0;
  height: 3px;
  background: ${props => {
    switch (props.$type) {
      case 'success': return props.theme.colors.success;
      case 'error': return props.theme.colors.errorRed;
      case 'warning': return props.theme.colors.warning;
      case 'info': return props.theme.colors.primary;
    }
  }};
  border-radius: 0 0 8px 8px;
`;

const getIcon = (type: ToastType) => {
  switch (type) {
    case 'success': return <FiCheckCircle size={20} />;
    case 'error': return <FiXCircle size={20} />;
    case 'warning': return <FiAlertCircle size={20} />;
    case 'info': return <FiInfo size={20} />;
  }
};

export const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  const duration = toast.duration || 5000;

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose(toast.id);
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [toast.id, duration, onClose]);

  return (
    <ToastContainer
      $type={toast.type}
      initial={{ opacity: 0, x: 300, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 300, scale: 0.9 }}
      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
      layout
    >
      <IconWrapper $type={toast.type}>
        {getIcon(toast.type)}
      </IconWrapper>
      <Content>
        <Title>{toast.title}</Title>
        {toast.message && <Message>{toast.message}</Message>}
      </Content>
      <CloseButton onClick={() => onClose(toast.id)}>
        <FiX size={16} />
      </CloseButton>
      {duration > 0 && (
        <ProgressBar
          $type={toast.type}
          initial={{ width: '100%' }}
          animate={{ width: '0%' }}
          transition={{ duration: duration / 1000, ease: 'linear' }}
        />
      )}
    </ToastContainer>
  );
};

// Toast Container Component
const ToastListContainer = styled.div`
  position: fixed;
  top: 80px;
  right: 20px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

interface ToastProviderProps {
  toasts: ToastMessage[];
  onClose: (id: string) => void;
}

export const ToastProvider: React.FC<ToastProviderProps> = ({ toasts, onClose }) => {
  return (
    <ToastListContainer>
      <AnimatePresence mode="sync">
        {toasts.map(toast => (
          <Toast key={toast.id} toast={toast} onClose={onClose} />
        ))}
      </AnimatePresence>
    </ToastListContainer>
  );
};

// Toast Hook
export const useToast = () => {
  const [toasts, setToasts] = React.useState<ToastMessage[]>([]);

  const showToast = React.useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { ...toast, id }]);
  }, []);

  const hideToast = React.useCallback((id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  const success = React.useCallback((title: string, message?: string) => {
    showToast({ type: 'success', title, message });
  }, [showToast]);

  const error = React.useCallback((title: string, message?: string) => {
    showToast({ type: 'error', title, message });
  }, [showToast]);

  const warning = React.useCallback((title: string, message?: string) => {
    showToast({ type: 'warning', title, message });
  }, [showToast]);

  const info = React.useCallback((title: string, message?: string) => {
    showToast({ type: 'info', title, message });
  }, [showToast]);

  return {
    toasts,
    showToast,
    hideToast,
    success,
    error,
    warning,
    info
  };
};