import React from 'react';
import { RippleEffect } from './RippleEffect';

// Global ripple configuration
interface RippleConfig {
  color?: string;
  duration?: number;
  disabled?: boolean;
}

const defaultRippleConfig: RippleConfig = {
  color: 'rgba(0, 0, 0, 0.3)',
  duration: 600,
  disabled: false
};

// Context for global ripple configuration
const RippleConfigContext = React.createContext<RippleConfig>(defaultRippleConfig);

// Provider component
interface RippleProviderProps {
  children: React.ReactNode;
  config?: RippleConfig;
}

export const RippleProvider: React.FC<RippleProviderProps> = ({ children, config = {} }) => {
  const mergedConfig = { ...defaultRippleConfig, ...config };
  
  return (
    <RippleConfigContext.Provider value={mergedConfig}>
      {children}
    </RippleConfigContext.Provider>
  );
};

// Hook to use ripple configuration
export const useRippleConfig = () => {
  return React.useContext(RippleConfigContext);
};

// Enhanced button with automatic ripple
export const Button = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { rippleColor?: string }
>(({ children, onClick, rippleColor, ...props }, ref) => {
  const config = useRippleConfig();
  
  return (
    <RippleEffect 
      color={rippleColor || config.color} 
      duration={config.duration}
      disabled={config.disabled || props.disabled}
    >
      <button ref={ref} onClick={onClick} {...props}>
        {children}
      </button>
    </RippleEffect>
  );
});

Button.displayName = 'Button';

// Enhanced link with automatic ripple
export const Link = React.forwardRef<
  HTMLAnchorElement,
  React.AnchorHTMLAttributes<HTMLAnchorElement> & { rippleColor?: string }
>(({ children, onClick, rippleColor, ...props }, ref) => {
  const config = useRippleConfig();
  
  return (
    <RippleEffect 
      color={rippleColor || config.color} 
      duration={config.duration}
      disabled={config.disabled}
    >
      <a ref={ref} onClick={onClick} {...props}>
        {children}
      </a>
    </RippleEffect>
  );
});

Link.displayName = 'Link';

// Enhanced div with automatic ripple
export const ClickableDiv = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { rippleColor?: string; rippleDisabled?: boolean }
>(({ children, onClick, rippleColor, rippleDisabled, ...props }, ref) => {
  const config = useRippleConfig();
  
  return (
    <RippleEffect 
      color={rippleColor || config.color} 
      duration={config.duration}
      disabled={rippleDisabled || config.disabled}
    >
      <div ref={ref} onClick={onClick} {...props}>
        {children}
      </div>
    </RippleEffect>
  );
});

ClickableDiv.displayName = 'ClickableDiv';

// Utility to add ripple to existing components
export const addRippleToComponent = <P extends object>(
  Component: React.ComponentType<P>,
  defaultColor?: string
) => {
  return React.forwardRef<any, P & { rippleColor?: string; rippleDisabled?: boolean }>(
    ({ rippleColor, rippleDisabled, ...props }, ref) => {
      const config = useRippleConfig();
      
      return (
        <RippleEffect
          color={rippleColor || defaultColor || config.color}
          duration={config.duration}
          disabled={rippleDisabled || config.disabled}
        >
          <Component {...(props as P)} ref={ref} />
        </RippleEffect>
      );
    }
  );
};

// Pre-configured ripple components for common use cases
export const PrimaryButton = addRippleToComponent(
  styled.button`
    padding: 12px 24px;
    background: ${props => props.theme.colors.primary};
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s ease;
    
    &:hover {
      background: ${props => props.theme.colors.primaryDark};
      transform: translateY(-2px);
    }
    
    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,
  'rgba(255, 255, 255, 0.5)'
);

export const SecondaryButton = addRippleToComponent(
  styled.button`
    padding: 12px 24px;
    background: transparent;
    color: ${props => props.theme.colors.primary};
    border: 2px solid ${props => props.theme.colors.primary};
    border-radius: 8px;
    font-size: 16px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s ease;
    
    &:hover {
      background: ${props => props.theme.colors.primary}10;
      transform: translateY(-2px);
    }
    
    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,
  'rgba(102, 126, 234, 0.3)'
);

export const Card = addRippleToComponent(
  styled.div`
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
  `,
  'rgba(0, 0, 0, 0.1)'
);

// Styled components import (for the pre-configured components)
import styled from 'styled-components';

// Export all ripple integration utilities
export default {
  RippleProvider,
  useRippleConfig,
  Button,
  Link,
  ClickableDiv,
  addRippleToComponent,
  PrimaryButton,
  SecondaryButton,
  Card
};