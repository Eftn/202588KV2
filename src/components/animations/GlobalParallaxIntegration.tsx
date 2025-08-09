import React from 'react';
import { DashboardParallax, ParallaxShapes } from './ParallaxEffects';
import { useParallax, useMouseParallax } from '../../hooks/useParallax';

// Higher-order component to add parallax to any component
export const withParallax = <P extends object>(
  Component: React.ComponentType<P>,
  config?: {
    enableShapes?: boolean;
    enableScrollIndicator?: boolean;
    enableMouseParallax?: boolean;
    mouseMultiplier?: number;
  }
) => {
  return React.forwardRef<HTMLDivElement, P>((props, ref) => {
    const {
      enableShapes = true,
      enableScrollIndicator = true,
      enableMouseParallax = false,
      mouseMultiplier = 0.05
    } = config || {};

    const mouseParallax = enableMouseParallax ? useMouseParallax(mouseMultiplier) : null;

    return (
      <DashboardParallax
        enableShapes={enableShapes}
        enableScrollIndicator={enableScrollIndicator}
      >
        <div ref={ref} style={mouseParallax ? {
          transform: `translate(${mouseParallax.x.get()}px, ${mouseParallax.y.get()}px)`
        } : undefined}>
          <Component {...(props as P)} />
        </div>
      </DashboardParallax>
    );
  });
};

// Parallax provider for app-wide configuration
interface ParallaxProviderProps {
  children: React.ReactNode;
  config?: {
    enableGlobalShapes?: boolean;
    enableGlobalScrollIndicator?: boolean;
    shapesCount?: number;
  };
}

export const ParallaxProvider: React.FC<ParallaxProviderProps> = ({ 
  children, 
  config 
}) => {
  const {
    enableGlobalShapes = true,
    enableGlobalScrollIndicator = true,
    shapesCount = 5
  } = config || {};

  return (
    <>
      {enableGlobalShapes && (
        <div style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          width: '100%', 
          height: '100%', 
          zIndex: -1,
          pointerEvents: 'none'
        }}>
          <ParallaxShapes count={shapesCount} />
        </div>
      )}
      {children}
    </>
  );
};

// Dashboard-specific parallax wrappers
export const ExecutiveDashboardParallax: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <DashboardParallax enableShapes enableScrollIndicator>
      {children}
    </DashboardParallax>
  );
};

export const AnalyticsDashboardParallax: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <DashboardParallax enableShapes={false} enableScrollIndicator>
      {children}
    </DashboardParallax>
  );
};

// Parallax section wrapper
interface ParallaxSectionProps {
  children: React.ReactNode;
  speed?: number;
  offset?: number;
  className?: string;
}

export const ParallaxSection: React.FC<ParallaxSectionProps> = ({
  children,
  speed = 0.5,
  offset = 50,
  className
}) => {
  const { ref, y } = useParallax({ speed, offset });

  return (
    <div 
      ref={ref} 
      className={className}
      style={{ transform: `translateY(${y}px)` }}
    >
      {children}
    </div>
  );
};

// Parallax card wrapper
export const ParallaxCard = withParallax(
  ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div className={className}>{children}</div>
  ),
  { enableMouseParallax: true, mouseMultiplier: 0.02 }
);

// Integration helpers
export const addParallaxToDashboard = (dashboardComponent: React.ComponentType) => {
  return withParallax(dashboardComponent, {
    enableShapes: true,
    enableScrollIndicator: true,
    enableMouseParallax: false
  });
};

export const addParallaxToCard = (cardComponent: React.ComponentType) => {
  return withParallax(cardComponent, {
    enableShapes: false,
    enableScrollIndicator: false,
    enableMouseParallax: true,
    mouseMultiplier: 0.05
  });
};

// Export all parallax integrations
export default {
  withParallax,
  ParallaxProvider,
  ExecutiveDashboardParallax,
  AnalyticsDashboardParallax,
  ParallaxSection,
  ParallaxCard,
  addParallaxToDashboard,
  addParallaxToCard
};