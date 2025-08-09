import React, { useState, useRef, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

// Ripple animation keyframes
const rippleAnimation = keyframes`
  0% {
    transform: scale(0);
    opacity: 0.8;
  }
  100% {
    transform: scale(4);
    opacity: 0;
  }
`;

// Styled components
const RippleContainer = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;
`;

const RippleSpan = styled.span<{ x: number; y: number; size: number; color: string; duration: number }>`
  position: absolute;
  border-radius: 50%;
  transform: scale(0);
  animation: ${rippleAnimation} ${props => props.duration}ms ease-out;
  background-color: ${props => props.color};
  width: ${props => props.size}px;
  height: ${props => props.size}px;
  left: ${props => props.x}px;
  top: ${props => props.y}px;
  transform-origin: center;
`;

const RippleWrapper = styled.div`
  position: relative;
  display: inline-block;
  overflow: hidden;
  border-radius: inherit;
  -webkit-tap-highlight-color: transparent;
`;

// Ripple interface
interface Ripple {
  x: number;
  y: number;
  size: number;
  id: number;
}

// Ripple effect component
interface RippleEffectProps {
  children: React.ReactNode;
  color?: string;
  duration?: number;
  disabled?: boolean;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
}

export const RippleEffect: React.FC<RippleEffectProps> = ({
  children,
  color = 'rgba(255, 255, 255, 0.5)',
  duration = 600,
  disabled = false,
  className,
  onClick
}) => {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const addRipple = (event: React.MouseEvent) => {
    if (disabled || prefersReducedMotion) return;

    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    const newRipple: Ripple = {
      x,
      y,
      size,
      id: Date.now()
    };

    setRipples(prev => [...prev, newRipple]);
  };

  const handleClick = (e: React.MouseEvent) => {
    addRipple(e);
    onClick?.(e);
  };

  useEffect(() => {
    if (ripples.length === 0) return;

    const timer = setTimeout(() => {
      setRipples(prev => prev.slice(1));
    }, duration);

    return () => clearTimeout(timer);
  }, [ripples, duration]);

  return (
    <RippleWrapper ref={containerRef} className={className} onClick={handleClick}>
      {children}
      <RippleContainer>
        {ripples.map(ripple => (
          <RippleSpan
            key={ripple.id}
            x={ripple.x}
            y={ripple.y}
            size={ripple.size}
            color={color}
            duration={duration}
          />
        ))}
      </RippleContainer>
    </RippleWrapper>
  );
};

// Button with ripple effect
const RippleButton = styled.button`
  position: relative;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 500;
  color: white;
  background-color: ${props => props.theme.colors.primary};
  border: none;
  border-radius: 8px;
  cursor: pointer;
  overflow: hidden;
  transition: all 0.3s ease;
  
  &:hover {
    background-color: ${props => props.theme.colors.primaryDark};
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
  
  &:active {
    transform: translateY(0);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

interface RippleButtonComponentProps {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'success' | 'danger';
  size?: 'small' | 'medium' | 'large';
  fullWidth?: boolean;
  className?: string;
}

export const RippleButtonComponent: React.FC<RippleButtonComponentProps> = ({
  children,
  onClick,
  disabled = false,
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
  className
}) => {
  const getButtonStyles = () => {
    const variants = {
      primary: { bg: 'primary', color: 'white' },
      secondary: { bg: 'gray500', color: 'white' },
      success: { bg: 'success', color: 'white' },
      danger: { bg: 'error', color: 'white' }
    };

    const sizes = {
      small: { padding: '8px 16px', fontSize: '14px' },
      medium: { padding: '12px 24px', fontSize: '16px' },
      large: { padding: '16px 32px', fontSize: '18px' }
    };

    return {
      ...variants[variant],
      ...sizes[size],
      width: fullWidth ? '100%' : 'auto'
    };
  };

  const styles = getButtonStyles();

  return (
    <RippleEffect color="rgba(255, 255, 255, 0.5)" disabled={disabled}>
      <RippleButton
        onClick={onClick}
        disabled={disabled}
        className={className}
        style={{
          backgroundColor: styles.bg,
          color: styles.color,
          padding: styles.padding,
          fontSize: styles.fontSize,
          width: styles.width
        }}
      >
        {children}
      </RippleButton>
    </RippleEffect>
  );
};

// Icon button with ripple
const IconButtonWrapper = styled.button`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background-color: rgba(0, 0, 0, 0.05);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

interface IconButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  color?: string;
  size?: number;
  className?: string;
}

export const IconButton: React.FC<IconButtonProps> = ({
  children,
  onClick,
  disabled = false,
  color = 'rgba(0, 0, 0, 0.3)',
  size = 48,
  className
}) => {
  return (
    <RippleEffect color={color} disabled={disabled}>
      <IconButtonWrapper
        onClick={onClick}
        disabled={disabled}
        className={className}
        style={{ width: size, height: size }}
      >
        {children}
      </IconButtonWrapper>
    </RippleEffect>
  );
};

// Card with ripple effect
const RippleCard = styled.div`
  position: relative;
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  }
`;

interface RippleCardComponentProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export const RippleCardComponent: React.FC<RippleCardComponentProps> = ({
  children,
  onClick,
  className
}) => {
  return (
    <RippleEffect color="rgba(0, 0, 0, 0.1)">
      <RippleCard onClick={onClick} className={className}>
        {children}
      </RippleCard>
    </RippleEffect>
  );
};

// List item with ripple
const RippleListItem = styled.div`
  position: relative;
  padding: 16px;
  cursor: pointer;
  transition: background-color 0.3s ease;
  
  &:hover {
    background-color: rgba(0, 0, 0, 0.02);
  }
`;

interface RippleListItemProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export const RippleListItemComponent: React.FC<RippleListItemProps> = ({
  children,
  onClick,
  className
}) => {
  return (
    <RippleEffect color="rgba(0, 0, 0, 0.1)">
      <RippleListItem onClick={onClick} className={className}>
        {children}
      </RippleListItem>
    </RippleEffect>
  );
};

// Higher-order component to add ripple to any element
export const withRipple = <P extends object>(
  Component: React.ComponentType<P>,
  rippleColor: string = 'rgba(0, 0, 0, 0.3)'
) => {
  return React.forwardRef<HTMLElement, P & { onClick?: (e: React.MouseEvent) => void }>((props, ref) => {
    const { onClick, ...componentProps } = props;
    return (
      <RippleEffect color={rippleColor} onClick={onClick}>
        <Component {...(componentProps as P)} ref={ref} />
      </RippleEffect>
    );
  });
};

// Hook for custom ripple implementation
export const useRipple = (color: string = 'rgba(0, 0, 0, 0.3)', duration: number = 600) => {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const prefersReducedMotion = useReducedMotion();

  const createRipple = (event: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion) return;

    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    const newRipple: Ripple = {
      x,
      y,
      size,
      id: Date.now()
    };

    setRipples(prev => [...prev, newRipple]);

    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== newRipple.id));
    }, duration);
  };

  return {
    ripples,
    createRipple,
    RippleContainer: () => (
      <RippleContainer>
        {ripples.map(ripple => (
          <RippleSpan
            key={ripple.id}
            x={ripple.x}
            y={ripple.y}
            size={ripple.size}
            color={color}
            duration={duration}
          />
        ))}
      </RippleContainer>
    )
  };
};

// Export all ripple components
export default {
  RippleEffect,
  RippleButtonComponent,
  IconButton,
  RippleCardComponent,
  RippleListItemComponent,
  withRipple,
  useRipple
};