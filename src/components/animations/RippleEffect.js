import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useRef, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { useReducedMotion } from '../../hooks/useReducedMotion';
// Ripple animation keyframes
const rippleAnimation = keyframes `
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
const RippleContainer = styled.div `
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;
`;
const RippleSpan = styled.span `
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
const RippleWrapper = styled.div `
  position: relative;
  display: inline-block;
  overflow: hidden;
  border-radius: inherit;
  -webkit-tap-highlight-color: transparent;
`;
export const RippleEffect = ({ children, color = 'rgba(255, 255, 255, 0.5)', duration = 600, disabled = false, className, onClick }) => {
    const [ripples, setRipples] = useState([]);
    const containerRef = useRef(null);
    const prefersReducedMotion = useReducedMotion();
    const addRipple = (event) => {
        if (disabled || prefersReducedMotion)
            return;
        const container = containerRef.current;
        if (!container)
            return;
        const rect = container.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 2;
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;
        const newRipple = {
            x,
            y,
            size,
            id: Date.now()
        };
        setRipples(prev => [...prev, newRipple]);
    };
    const handleClick = (e) => {
        addRipple(e);
        onClick?.(e);
    };
    useEffect(() => {
        if (ripples.length === 0)
            return;
        const timer = setTimeout(() => {
            setRipples(prev => prev.slice(1));
        }, duration);
        return () => clearTimeout(timer);
    }, [ripples, duration]);
    return (_jsxs(RippleWrapper, { ref: containerRef, className: className, onClick: handleClick, children: [children, _jsx(RippleContainer, { children: ripples.map(ripple => (_jsx(RippleSpan, { x: ripple.x, y: ripple.y, size: ripple.size, color: color, duration: duration }, ripple.id))) })] }));
};
// Button with ripple effect
const RippleButton = styled.button `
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
export const RippleButtonComponent = ({ children, onClick, disabled = false, variant = 'primary', size = 'medium', fullWidth = false, className }) => {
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
    return (_jsx(RippleEffect, { color: "rgba(255, 255, 255, 0.5)", disabled: disabled, children: _jsx(RippleButton, { onClick: onClick, disabled: disabled, className: className, style: {
                backgroundColor: styles.bg,
                color: styles.color,
                padding: styles.padding,
                fontSize: styles.fontSize,
                width: styles.width
            }, children: children }) }));
};
// Icon button with ripple
const IconButtonWrapper = styled.button `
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
export const IconButton = ({ children, onClick, disabled = false, color = 'rgba(0, 0, 0, 0.3)', size = 48, className }) => {
    return (_jsx(RippleEffect, { color: color, disabled: disabled, children: _jsx(IconButtonWrapper, { onClick: onClick, disabled: disabled, className: className, style: { width: size, height: size }, children: children }) }));
};
// Card with ripple effect
const RippleCard = styled.div `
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
export const RippleCardComponent = ({ children, onClick, className }) => {
    return (_jsx(RippleEffect, { color: "rgba(0, 0, 0, 0.1)", children: _jsx(RippleCard, { onClick: onClick, className: className, children: children }) }));
};
// List item with ripple
const RippleListItem = styled.div `
  position: relative;
  padding: 16px;
  cursor: pointer;
  transition: background-color 0.3s ease;
  
  &:hover {
    background-color: rgba(0, 0, 0, 0.02);
  }
`;
export const RippleListItemComponent = ({ children, onClick, className }) => {
    return (_jsx(RippleEffect, { color: "rgba(0, 0, 0, 0.1)", children: _jsx(RippleListItem, { onClick: onClick, className: className, children: children }) }));
};
// Higher-order component to add ripple to any element
export const withRipple = (Component, rippleColor = 'rgba(0, 0, 0, 0.3)') => {
    return React.forwardRef((props, ref) => {
        const { onClick, ...componentProps } = props;
        return (_jsx(RippleEffect, { color: rippleColor, onClick: onClick, children: _jsx(Component, { ...componentProps, ref: ref }) }));
    });
};
// Hook for custom ripple implementation
export const useRipple = (color = 'rgba(0, 0, 0, 0.3)', duration = 600) => {
    const [ripples, setRipples] = useState([]);
    const prefersReducedMotion = useReducedMotion();
    const createRipple = (event) => {
        if (prefersReducedMotion)
            return;
        const element = event.currentTarget;
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 2;
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;
        const newRipple = {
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
        RippleContainer: () => (_jsx(RippleContainer, { children: ripples.map(ripple => (_jsx(RippleSpan, { x: ripple.x, y: ripple.y, size: ripple.size, color: color, duration: duration }, ripple.id))) }))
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
