import { useEffect, useState } from 'react';
// Hook to detect user's reduced motion preference
export const useReducedMotion = () => {
    const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
    useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        // Set initial value
        setPrefersReducedMotion(mediaQuery.matches);
        // Listen for changes
        const handleChange = (event) => {
            setPrefersReducedMotion(event.matches);
        };
        // Add event listener
        if (mediaQuery.addEventListener) {
            mediaQuery.addEventListener('change', handleChange);
        }
        else {
            // Fallback for older browsers
            mediaQuery.addListener(handleChange);
        }
        // Cleanup
        return () => {
            if (mediaQuery.removeEventListener) {
                mediaQuery.removeEventListener('change', handleChange);
            }
            else {
                // Fallback for older browsers
                mediaQuery.removeListener(handleChange);
            }
        };
    }, []);
    return prefersReducedMotion;
};
// Hook to get motion-safe animation values
export const useMotionSafe = (animatedValue, staticValue) => {
    const prefersReducedMotion = useReducedMotion();
    return prefersReducedMotion ? staticValue : animatedValue;
};
// Hook to get motion-safe variants
export const useMotionVariants = (variants, reducedVariants) => {
    const prefersReducedMotion = useReducedMotion();
    return prefersReducedMotion ? reducedVariants : variants;
};
// Hook for conditional animations
export const useConditionalAnimation = (animation, options) => {
    const prefersReducedMotion = useReducedMotion();
    const { reduceMotion = true, fallback = {} } = options || {};
    if (prefersReducedMotion && reduceMotion) {
        return fallback;
    }
    return animation;
};
// Hook for motion-safe transitions
export const useMotionSafeTransition = (transition, reducedTransition = { duration: 0 }) => {
    const prefersReducedMotion = useReducedMotion();
    return prefersReducedMotion ? reducedTransition : transition;
};
// Hook for motion-safe spring animations
export const useMotionSafeSpring = (springConfig) => {
    const prefersReducedMotion = useReducedMotion();
    if (prefersReducedMotion) {
        return {
            type: 'tween',
            duration: 0
        };
    }
    return {
        type: 'spring',
        ...springConfig
    };
};
export default useReducedMotion;
