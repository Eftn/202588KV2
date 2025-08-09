// Animation timing constants
export const ANIMATION_DURATION = {
    instant: 0,
    fast: 0.15,
    normal: 0.3,
    slow: 0.5,
    verySlow: 0.8,
};
// Easing functions
export const EASING = {
    easeOut: [0.16, 1, 0.3, 1],
    easeIn: [0.4, 0, 1, 1],
    easeInOut: [0.4, 0, 0.2, 1],
    spring: { type: 'spring', stiffness: 300, damping: 30 },
    smooth: { type: 'spring', stiffness: 100, damping: 20 },
    bounce: { type: 'spring', stiffness: 400, damping: 10 },
};
// Page transition variants
export const pageTransitionVariants = {
    initial: {
        opacity: 0,
        y: 20,
    },
    animate: {
        opacity: 1,
        y: 0,
        transition: {
            duration: ANIMATION_DURATION.normal,
            ease: EASING.easeOut,
        },
    },
    exit: {
        opacity: 0,
        y: -20,
        transition: {
            duration: ANIMATION_DURATION.fast,
            ease: EASING.easeIn,
        },
    },
};
// Fade variants
export const fadeVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { duration: ANIMATION_DURATION.normal },
    },
    exit: {
        opacity: 0,
        transition: { duration: ANIMATION_DURATION.fast },
    },
};
// Slide variants
export const slideVariants = {
    left: {
        hidden: { x: -100, opacity: 0 },
        visible: {
            x: 0,
            opacity: 1,
            transition: { duration: ANIMATION_DURATION.normal, ease: EASING.easeOut },
        },
    },
    right: {
        hidden: { x: 100, opacity: 0 },
        visible: {
            x: 0,
            opacity: 1,
            transition: { duration: ANIMATION_DURATION.normal, ease: EASING.easeOut },
        },
    },
    up: {
        hidden: { y: 100, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: { duration: ANIMATION_DURATION.normal, ease: EASING.easeOut },
        },
    },
    down: {
        hidden: { y: -100, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: { duration: ANIMATION_DURATION.normal, ease: EASING.easeOut },
        },
    },
};
// Scale variants
export const scaleVariants = {
    hidden: { scale: 0.8, opacity: 0 },
    visible: {
        scale: 1,
        opacity: 1,
        transition: EASING.spring,
    },
    tap: { scale: 0.95 },
    hover: { scale: 1.05 },
};
// Card hover variants
export const cardHoverVariants = {
    rest: {
        scale: 1,
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    },
    hover: {
        scale: 1.02,
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        transition: {
            duration: ANIMATION_DURATION.fast,
            ease: EASING.easeOut,
        },
    },
    tap: {
        scale: 0.98,
        transition: {
            duration: ANIMATION_DURATION.instant,
        },
    },
};
// Button variants
export const buttonVariants = {
    rest: { scale: 1 },
    hover: {
        scale: 1.05,
        transition: {
            duration: ANIMATION_DURATION.fast,
            ease: EASING.easeOut,
        },
    },
    tap: {
        scale: 0.95,
        transition: {
            duration: ANIMATION_DURATION.instant,
        },
    },
};
// Stagger children variants
export const staggerContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.2,
        },
    },
};
export const staggerItemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: ANIMATION_DURATION.normal,
            ease: EASING.easeOut,
        },
    },
};
// Chart animation variants
export const chartVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
        opacity: 1,
        scale: 1,
        transition: {
            duration: ANIMATION_DURATION.slow,
            ease: EASING.easeOut,
        },
    },
};
// Loading skeleton variants
export const skeletonVariants = {
    initial: { opacity: 0.5 },
    animate: {
        opacity: 1,
        transition: {
            duration: 1.5,
            repeat: Infinity,
            repeatType: 'reverse',
            ease: 'easeInOut',
        },
    },
};
// Toast notification variants
export const toastVariants = {
    initial: { opacity: 0, y: 50, scale: 0.3 },
    animate: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: EASING.spring,
    },
    exit: {
        opacity: 0,
        scale: 0.5,
        transition: { duration: ANIMATION_DURATION.fast },
    },
};
// Number counter animation
export const counterAnimation = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: ANIMATION_DURATION.normal },
};
// Ripple effect for clicks
export const rippleVariants = {
    start: {
        scale: 0,
        opacity: 0.5,
    },
    end: {
        scale: 4,
        opacity: 0,
        transition: {
            duration: ANIMATION_DURATION.slow,
            ease: EASING.easeOut,
        },
    },
};
// Accordion variants
export const accordionVariants = {
    closed: {
        height: 0,
        opacity: 0,
        transition: {
            duration: ANIMATION_DURATION.normal,
            ease: EASING.easeInOut,
        },
    },
    open: {
        height: 'auto',
        opacity: 1,
        transition: {
            duration: ANIMATION_DURATION.normal,
            ease: EASING.easeInOut,
        },
    },
};
// Parallax scroll variants
export const parallaxVariants = {
    slow: {
        y: ['0%', '-10%'],
        transition: {
            duration: 0,
        },
    },
    medium: {
        y: ['0%', '-20%'],
        transition: {
            duration: 0,
        },
    },
    fast: {
        y: ['0%', '-30%'],
        transition: {
            duration: 0,
        },
    },
};
// Gesture animations
export const gestureVariants = {
    swipeLeft: {
        x: '-100%',
        opacity: 0,
        transition: {
            duration: ANIMATION_DURATION.normal,
            ease: EASING.easeIn,
        },
    },
    swipeRight: {
        x: '100%',
        opacity: 0,
        transition: {
            duration: ANIMATION_DURATION.normal,
            ease: EASING.easeIn,
        },
    },
};
// Reduced motion variants (for accessibility)
export const reducedMotionVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 },
};
// Utility function to get appropriate variants based on motion preference
export const getMotionVariants = (variants, prefersReducedMotion) => {
    return prefersReducedMotion ? reducedMotionVariants : variants;
};
// Animation helper functions
export const createSlideInVariant = (direction, distance = 100) => {
    const axis = direction === 'left' || direction === 'right' ? 'x' : 'y';
    const value = direction === 'left' || direction === 'up' ? -distance : distance;
    return {
        hidden: {
            [axis]: value,
            opacity: 0,
        },
        visible: {
            [axis]: 0,
            opacity: 1,
            transition: {
                duration: ANIMATION_DURATION.normal,
                ease: EASING.easeOut,
            },
        },
    };
};
// Hover lift effect for cards
export const hoverLiftVariants = {
    rest: {
        y: 0,
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    },
    hover: {
        y: -4,
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
        transition: {
            duration: ANIMATION_DURATION.fast,
            ease: EASING.easeOut,
        },
    },
};
// Pulse animation for notifications
export const pulseVariants = {
    initial: { scale: 1 },
    pulse: {
        scale: [1, 1.05, 1],
        transition: {
            duration: ANIMATION_DURATION.slow,
            repeat: Infinity,
            repeatDelay: 1,
        },
    },
};
// Shimmer effect for loading states
export const shimmerVariants = {
    initial: {
        backgroundPosition: '-200% 0',
    },
    animate: {
        backgroundPosition: '200% 0',
        transition: {
            duration: 1.5,
            repeat: Infinity,
            ease: 'linear',
        },
    },
};
// Export all animation presets
export const animationPresets = {
    fadeIn: fadeVariants,
    slideIn: slideVariants,
    scale: scaleVariants,
    card: cardHoverVariants,
    button: buttonVariants,
    stagger: {
        container: staggerContainerVariants,
        item: staggerItemVariants,
    },
    chart: chartVariants,
    skeleton: skeletonVariants,
    toast: toastVariants,
    counter: counterAnimation,
    ripple: rippleVariants,
    accordion: accordionVariants,
    parallax: parallaxVariants,
    gesture: gestureVariants,
    hoverLift: hoverLiftVariants,
    pulse: pulseVariants,
    shimmer: shimmerVariants,
};
// Animation orchestration for complex sequences
export const createSequenceAnimation = (steps) => {
    const animations = {};
    steps.forEach(({ element, animation, delay = 0 }) => {
        const visibleVariant = animation.visible;
        if (visibleVariant && typeof visibleVariant === 'object' && 'transition' in visibleVariant) {
            animations[element] = {
                ...animation,
                visible: {
                    ...visibleVariant,
                    transition: {
                        ...visibleVariant.transition,
                        delay,
                    },
                },
            };
        }
        else {
            animations[element] = {
                ...animation,
                visible: {
                    ...(typeof visibleVariant === 'object' ? visibleVariant : {}),
                    transition: {
                        delay,
                    },
                },
            };
        }
    });
    return animations;
};
// Custom hook for motion preferences
export const useReducedMotion = () => {
    if (typeof window === 'undefined')
        return false;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    return mediaQuery.matches;
};
