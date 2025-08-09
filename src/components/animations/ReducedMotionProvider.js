import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { createContext, useContext } from 'react';
import { MotionConfig } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';
const ReducedMotionContext = createContext({
    prefersReducedMotion: false,
    getMotionSafeValue: (animatedValue) => animatedValue,
    getMotionSafeTransition: (transition) => transition,
});
export const ReducedMotionProvider = ({ children, forceReducedMotion = false, }) => {
    const systemPrefersReducedMotion = useReducedMotion();
    const prefersReducedMotion = forceReducedMotion || systemPrefersReducedMotion;
    const getMotionSafeValue = (animatedValue, staticValue) => {
        return prefersReducedMotion ? staticValue : animatedValue;
    };
    const getMotionSafeTransition = (transition, reducedTransition = { duration: 0 }) => {
        return prefersReducedMotion ? reducedTransition : transition;
    };
    return (_jsx(ReducedMotionContext.Provider, { value: {
            prefersReducedMotion,
            getMotionSafeValue,
            getMotionSafeTransition,
        }, children: _jsx(MotionConfig, { reducedMotion: prefersReducedMotion ? "always" : "never", children: children }) }));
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
export const createMotionSafeVariants = (variants, reducedVariants) => {
    const { prefersReducedMotion } = useReducedMotionContext();
    if (prefersReducedMotion && reducedVariants) {
        return reducedVariants;
    }
    if (prefersReducedMotion) {
        // Create reduced versions automatically
        const safeVariants = {};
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
export const MotionSafeDiv = React.forwardRef(({ animate, initial, exit, transition, whileHover, whileTap, variants, ...props }, ref) => {
    const { prefersReducedMotion } = useReducedMotionContext();
    if (prefersReducedMotion) {
        return _jsx("div", { ref: ref, ...props });
    }
    const { motion } = require('framer-motion');
    const MotionDiv = motion.div;
    return (_jsx(MotionDiv, { ref: ref, animate: animate, initial: initial, exit: exit, transition: transition, whileHover: whileHover, whileTap: whileTap, variants: variants, ...props }));
});
MotionSafeDiv.displayName = 'MotionSafeDiv';
// Accessibility announcement component
export const MotionAnnouncement = ({ children }) => {
    const { prefersReducedMotion } = useReducedMotionContext();
    if (!prefersReducedMotion)
        return null;
    return (_jsx("div", { role: "status", "aria-live": "polite", "aria-atomic": "true", style: {
            position: 'absolute',
            left: '-10000px',
            width: '1px',
            height: '1px',
            overflow: 'hidden',
        }, children: children }));
};
export const ReducedMotionToggle = ({ onToggle }) => {
    const { prefersReducedMotion } = useReducedMotionContext();
    const [localPreference, setLocalPreference] = React.useState(null);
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
    return (_jsxs("button", { onClick: handleToggle, "aria-label": `${isEnabled ? 'Enable' : 'Disable'} animations`, style: {
            padding: '0.5rem 1rem',
            borderRadius: '4px',
            border: '1px solid #ccc',
            background: isEnabled ? '#f0f0f0' : '#fff',
            cursor: 'pointer',
        }, children: [isEnabled ? '🚫' : '✨', " Animations ", isEnabled ? 'Off' : 'On'] }));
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
