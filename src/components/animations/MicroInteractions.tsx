import React, { useState } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';

// Micro-interaction animations
const pulse = keyframes`
  0% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(59, 130, 246, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0);
  }
`;

const shake = keyframes`
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-2px); }
  20%, 40%, 60%, 80% { transform: translateX(2px); }
`;

const bounce = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
`;

const rotate = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

const slideIn = keyframes`
  from {
    transform: translateX(-100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
`;

// Button micro-interactions
export const MicroButton = styled(motion.button)<{ 
  variant?: 'primary' | 'secondary' | 'success' | 'danger';
  size?: 'small' | 'medium' | 'large';
}>`
  position: relative;
  padding: ${props => {
    switch (props.size) {
      case 'small': return '0.5rem 1rem';
      case 'large': return '1rem 2rem';
      default: return '0.75rem 1.5rem';
    }
  }};
  font-size: ${props => {
    switch (props.size) {
      case 'small': return '0.75rem';
      case 'large': return '1.125rem';
      default: return '0.875rem';
    }
  }};
  font-weight: 600;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  overflow: hidden;
  transition: all 0.3s ease;
  
  ${props => {
    const colors = {
      primary: { bg: props.theme.colors.primary, hover: props.theme.colors.primaryDark },
      secondary: { bg: props.theme.colors.gray300, hover: props.theme.colors.gray500 },
      success: { bg: props.theme.colors.success, hover: props.theme.colors.successGreen },
      danger: { bg: props.theme.colors.error, hover: props.theme.colors.errorRed }
    };
    
    const color = colors[props.variant || 'primary'];
    
    return css`
      background: ${color.bg};
      color: ${props.variant === 'secondary' ? props.theme.colors.gray900 : 'white'};
      
      &:hover {
        background: ${color.hover};
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }
      
      &:active {
        transform: translateY(0);
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      }
    `;
  }}
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    
    &:hover {
      transform: none;
      box-shadow: none;
    }
  }
  
  /* Ripple effect */
  &::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 0;
    height: 0;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.5);
    transform: translate(-50%, -50%);
    transition: width 0.6s, height 0.6s;
  }
  
  &:active::after {
    width: 300px;
    height: 300px;
  }
`;

// Card micro-interactions
export const MicroCard = styled(motion.div)<{ 
  interactive?: boolean;
  elevation?: 'low' | 'medium' | 'high';
}>`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  
  ${props => {
    const shadows = {
      low: '0 2px 4px rgba(0, 0, 0, 0.05)',
      medium: '0 4px 12px rgba(0, 0, 0, 0.1)',
      high: '0 8px 24px rgba(0, 0, 0, 0.15)'
    };
    
    return css`
      box-shadow: ${shadows[props.elevation || 'medium']};
    `;
  }}
  
  ${props => props.interactive && css`
    cursor: pointer;
    
    &:hover {
      transform: translateY(-4px) scale(1.02);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
    }
    
    &:active {
      transform: translateY(-2px) scale(1.01);
    }
  `}
`;

// Icon button with micro-interactions
export const MicroIconButton = styled(motion.button)<{ 
  color?: string;
  size?: 'small' | 'medium' | 'large';
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${props => {
    switch (props.size) {
      case 'small': return '32px';
      case 'large': return '48px';
      default: return '40px';
    }
  }};
  height: ${props => {
    switch (props.size) {
      case 'small': return '32px';
      case 'large': return '48px';
      default: return '40px';
    }
  }};
  border: none;
  border-radius: 50%;
  background: transparent;
  color: ${props => props.color || props.theme.colors.gray700};
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  
  &:hover {
    background: ${props => props.theme.colors.gray100};
    transform: scale(1.1);
    
    svg {
      transform: rotate(15deg);
    }
  }
  
  &:active {
    transform: scale(0.95);
  }
  
  svg {
    transition: transform 0.3s ease;
  }
`;

// Toggle switch with micro-interactions
export const MicroToggle = styled.label<{ checked?: boolean }>`
  position: relative;
  display: inline-block;
  width: 48px;
  height: 24px;
  cursor: pointer;
  
  input {
    opacity: 0;
    width: 0;
    height: 0;
  }
  
  .slider {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: ${props => props.checked ? props.theme.colors.primary : props.theme.colors.gray300};
    border-radius: 24px;
    transition: all 0.3s ease;
    
    &::before {
      content: '';
      position: absolute;
      height: 18px;
      width: 18px;
      left: ${props => props.checked ? '26px' : '3px'};
      bottom: 3px;
      background: white;
      border-radius: 50%;
      transition: all 0.3s ease;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }
  }
  
  &:hover .slider::before {
    transform: scale(1.1);
  }
  
  &:active .slider::before {
    width: 22px;
  }
`;

// Checkbox with micro-interactions
export const MicroCheckbox = styled.label`
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  user-select: none;
  
  input {
    position: absolute;
    opacity: 0;
    cursor: pointer;
  }
  
  .checkmark {
    position: relative;
    height: 20px;
    width: 20px;
    background: white;
    border: 2px solid ${props => props.theme.colors.gray300};
    border-radius: 4px;
    transition: all 0.3s ease;
    margin-right: 0.5rem;
    
    &::after {
      content: '';
      position: absolute;
      display: none;
      left: 6px;
      top: 2px;
      width: 5px;
      height: 10px;
      border: solid white;
      border-width: 0 2px 2px 0;
      transform: rotate(45deg);
    }
  }
  
  input:checked ~ .checkmark {
    background: ${props => props.theme.colors.primary};
    border-color: ${props => props.theme.colors.primary};
    animation: ${bounce} 0.3s ease;
    
    &::after {
      display: block;
    }
  }
  
  &:hover .checkmark {
    border-color: ${props => props.theme.colors.primary};
    transform: scale(1.1);
  }
`;

// Loading button with micro-interactions
export const MicroLoadingButton = styled(MicroButton)<{ loading?: boolean }>`
  ${props => props.loading && css`
    color: transparent;
    pointer-events: none;
    
    &::before {
      content: '';
      position: absolute;
      width: 16px;
      height: 16px;
      top: 50%;
      left: 50%;
      margin-left: -8px;
      margin-top: -8px;
      border: 2px solid white;
      border-radius: 50%;
      border-top-color: transparent;
      animation: ${rotate} 0.8s linear infinite;
    }
  `}
`;

// Notification badge with micro-interactions
export const MicroBadge = styled(motion.span)<{ 
  color?: 'primary' | 'success' | 'warning' | 'danger';
  pulse?: boolean;
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 9999px;
  transition: all 0.3s ease;
  
  ${props => {
    const colors = {
      primary: props.theme.colors.primary,
      success: props.theme.colors.success,
      warning: props.theme.colors.warning,
      danger: props.theme.colors.error
    };
    
    const bgColor = colors[props.color || 'primary'];
    
    return css`
      background: ${bgColor};
      color: white;
      
      ${props.pulse && css`
        animation: ${pulse} 2s infinite;
      `}
    `;
  }}
  
  &:hover {
    transform: scale(1.1);
  }
`;

// Floating action button with micro-interactions
export const MicroFAB = styled(motion.button)<{ extended?: boolean }>`
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  width: ${props => props.extended ? 'auto' : '56px'};
  height: 56px;
  padding: ${props => props.extended ? '0 1.5rem' : '0'};
  border: none;
  border-radius: ${props => props.extended ? '28px' : '50%'};
  background: ${props => props.theme.colors.primary};
  color: white;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  z-index: 1000;
  
  &:hover {
    transform: translateY(-4px) scale(1.05);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
  }
  
  &:active {
    transform: translateY(-2px) scale(0.98);
  }
  
  svg {
    transition: transform 0.3s ease;
  }
  
  &:hover svg {
    transform: rotate(90deg);
  }
`;

// Tooltip with micro-interactions
export const MicroTooltip = styled.div<{ visible?: boolean }>`
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%) translateY(${props => props.visible ? '-8px' : '0'});
  padding: 0.5rem 1rem;
  background: ${props => props.theme.colors.gray900};
  color: white;
  font-size: 0.875rem;
  border-radius: 6px;
  white-space: nowrap;
  pointer-events: none;
  opacity: ${props => props.visible ? 1 : 0};
  transition: all 0.3s ease;
  
  &::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border: 6px solid transparent;
    border-top-color: ${props => props.theme.colors.gray900};
  }
`;

// Progress bar with micro-interactions
export const MicroProgress = styled.div<{ progress: number }>`
  width: 100%;
  height: 8px;
  background: ${props => props.theme.colors.gray300};
  border-radius: 4px;
  overflow: hidden;
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    width: ${props => props.progress}%;
    background: ${props => props.theme.colors.primary};
    border-radius: 4px;
    transition: width 0.5s ease;
  }
  
  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.3),
      transparent
    );
    animation: ${slideIn} 1.5s linear infinite;
  }
`;

// Skeleton loader with micro-interactions
export const MicroSkeleton = styled.div<{
  width?: string;
  height?: string;
  variant?: 'text' | 'circular' | 'rectangular';
}>`
  background: ${props => props.theme.colors.gray300};
  position: relative;
  overflow: hidden;
  
  ${props => {
    switch (props.variant) {
      case 'circular':
        return css`
          width: ${props.width || '40px'};
          height: ${props.height || '40px'};
          border-radius: 50%;
        `;
      case 'text':
        return css`
          width: ${props.width || '100%'};
          height: ${props.height || '1rem'};
          border-radius: 4px;
        `;
      default:
        return css`
          width: ${props.width || '100%'};
          height: ${props.height || '100px'};
          border-radius: 8px;
        `;
    }
  }}
  
  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.5),
      transparent
    );
    animation: ${slideIn} 1.5s ease-in-out infinite;
  }
`;

// Interactive chip with micro-interactions
export const MicroChip = styled(motion.div)<{ 
  deletable?: boolean;
  clickable?: boolean;
}>`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0.75rem;
  background: ${props => props.theme.colors.gray100};
  border-radius: 16px;
  font-size: 0.875rem;
  transition: all 0.3s ease;
  
  ${props => props.clickable && css`
    cursor: pointer;
    
    &:hover {
      background: ${props.theme.colors.gray300};
      transform: scale(1.05);
    }
    
    &:active {
      transform: scale(0.95);
    }
  `}
  
  .delete-icon {
    cursor: pointer;
    transition: all 0.3s ease;
    
    &:hover {
      color: ${props => props.theme.colors.error};
      transform: scale(1.2) rotate(90deg);
    }
  }
`;

// Animated counter
export const MicroCounter = styled(motion.div)`
  font-size: 2rem;
  font-weight: 700;
  color: ${props => props.theme.colors.gray900};
  
  &.updating {
    animation: ${bounce} 0.3s ease;
  }
`;

// Export all micro-interactions
export const MicroInteractions = {
  MicroButton,
  MicroCard,
  MicroIconButton,
  MicroToggle,
  MicroCheckbox,
  MicroLoadingButton,
  MicroBadge,
  MicroFAB,
  MicroTooltip,
  MicroProgress,
  MicroSkeleton,
  MicroChip,
  MicroCounter
};

export default MicroInteractions;