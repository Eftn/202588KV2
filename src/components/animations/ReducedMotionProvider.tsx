import React, { createContext, useContext } from 'react';
import { MotionConfig } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

// Context for reduced motion state
interface ReducedMotionContextType {
  prefersReducedMotion: boolean;
  getMotionSafeValue: <T>(animatedValue: T, staticValue: T) => T;
  getMotionSafeTransition: (transition: any, reducedTransition?: any) => any;
}

const ReducedMotionContext = createContext<ReducedMotionContextType>({
  prefersReducedMotion: false,
  getMotionSafeValue: (animatedValue) => animatedValue,
  getMotionSafeTransition: (transition) => transition,
});

// Provider component
interface ReducedMotionProviderProps {
  children: React.ReactNode;
  forceReducedMotion?: boolean;
}

export const ReducedMotionProvider: React.FC<ReducedMotionProviderProps> = ({
  children,
  forceReducedMotion = false,
}) => {
  const systemPrefersReducedMotion = useReducedMotion();
  const prefersReducedMotion = forceReducedMotion || systemPrefersReducedMotion;

  const getMotionSafeValue = <T,>(animatedValue: T, staticValue: T): T => {
    return prefersReducedMotion ? staticValue : animatedValue;
  };

  const getMotionSafeTransition = (transition: any, reducedTransition: any = { duration: 0 }) => {
    return prefersReducedMotion ? reducedTransition : transition;
  };

  return (
    <ReducedMotionContext.Provider
      value={{
        prefersReducedMotion,
        getMotionSafeValue,
        getMotionSafeTransition,
      }}
    >
      <MotionConfig reducedMotion={prefersReducedMotion ? "always" : "never"}>
        {children}
      </MotionConfig>
    </ReducedMotionContext.Provider>
  );
};

// Hook to use reduced motion context
export const useReducedMotionContext = () => {
  const context = useContext(ReducedMotionContext);
  if (!context) {
    throw new Error('useReducedMotionContext must be used within ReducedMotionProvider');
  }
  return context;
};

// Motion-safe animation variants
export const createMotionSafeVariants = (
  variants: Record<string, any>,
  reducedVariants?: Record<string, any>
) => {
  const { prefersReducedMotion } = useReducedMotionContext();
  
  if (prefersReducedMotion && reducedVariants) {
    return reducedVariants;
  }
  
  if (prefersReducedMotion) {
    // Create reduced versions automatically
    const safeVariants: Record<string, any> = {};
    
    Object.keys(variants).forEach(key => {
      const variant = variants[key];
      safeVariants[key] = {
        ...variant,
        transition: { duration: 0 },
        // Remove motion properties
        x: variant.x !== undefined ? 0 : undefined,
        y: variant.y !== undefined ? 0 : undefined,
        scale: variant.scale !== undefined ? 1 : undefined,
        rotate: variant.rotate !== undefined ? 0 : undefined,
        // Keep opacity for accessibility
        opacity: variant.opacity,
      };
    });
    
    return safeVariants;
  }
  
  return variants;
};

// Motion-safe components
export const MotionSafeDiv = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    animate?: any;
    initial?: any;
    exit?: any;
    transition?: any;
    whileHover?: any;
    whileTap?: any;
    variants?: any;
  }
>(({ animate, initial, exit, transition, whileHover, whileTap, variants, ...props }, ref) => {
  const { prefersReducedMotion } = useReducedMotionContext();

  if (prefersReducedMotion) {
    return <div ref={ref} {...props} />;
  }

  const { motion } = require('framer-motion');
  const MotionDiv = motion.div;

  return (
    <MotionDiv
      ref={ref}
      animate={animate}
      initial={initial}
      exit={exit}
      transition={transition}
      whileHover={whileHover}
      whileTap={whileTap}
      variants={variants}
      {...props}
    />
  );
});

MotionSafeDiv.displayName = 'MotionSafeDiv';

// Accessibility announcement component
export const MotionAnnouncement: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { prefersReducedMotion } = useReducedMotionContext();

  if (!prefersReducedMotion) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      style={{
        position: 'absolute',
        left: '-10000px',
        width: '1px',
        height: '1px',
        overflow: 'hidden',
      }}
    >
      {children}
    </div>
  );
};

// Reduced motion toggle component
interface ReducedMotionToggleProps {
  onToggle?: (enabled: boolean) => void;
}

export const ReducedMotionToggle: React.FC<ReducedMotionToggleProps> = ({ onToggle }) => {
  const { prefersReducedMotion } = useReducedMotionContext();
  const [localPreference, setLocalPreference] = React.useState<boolean | null>(null);

  const handleToggle = () => {
    const newValue = !prefersReducedMotion;
    setLocalPreference(newValue);
    localStorage.setItem('reduceMotion', String(newValue));
    onToggle?.(newValue);
  };

  React.useEffect(() => {
    const stored = localStorage.getItem('reduceMotion');
    if (stored !== null) {
      setLocalPreference(stored === 'true');
    }
  }, []);

  const isEnabled = localPreference !== null ? localPreference : prefersReducedMotion;

  return (
    <button
      onClick={handleToggle}
      aria-label={`${isEnabled ? 'Enable' : 'Disable'} animations`}
      style={{
        padding: '0.5rem 1rem',
        borderRadius: '4px',
        border: '1px solid #ccc',
        background: isEnabled ? '#f0f0f0' : '#fff',
        cursor: 'pointer',
      }}
    >
      {isEnabled ? '🚫' : '✨'} Animations {isEnabled ? 'Off' : 'On'}
    </button>
  );
};

// Export all reduced motion utilities
export default {
  ReducedMotionProvider,
  useReducedMotionContext,
  createMotionSafeVariants,
  MotionSafeDiv,
  MotionAnnouncement,
  ReducedMotionToggle,
};