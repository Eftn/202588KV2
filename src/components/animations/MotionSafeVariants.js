// Page transition variants
export const pageVariants = {
    initial: {
        opacity: 0,
        x: -20,
    },
    animate: {
        opacity: 1,
        x: 0,
        transition: {
            duration: 0.3,
            ease: 'easeOut',
        },
    },
    exit: {
        opacity: 0,
        x: 20,
        transition: {
            duration: 0.2,
            ease: 'easeIn',
        },
    },
};
export const pageVariantsReduced = {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0 } },
    exit: { opacity: 0, transition: { duration: 0 } },
};
// Card variants
export const cardVariants = {
    initial: {
        opacity: 0,
        y: 20,
        scale: 0.95,
    },
    animate: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            duration: 0.4,
            ease: 'easeOut',
        },
    },
    hover: {
        scale: 1.02,
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
        transition: {
            duration: 0.2,
        },
    },
    tap: {
        scale: 0.98,
        transition: {
            duration: 0.1,
        },
    },
};
export const cardVariantsReduced = {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0 } },
    hover: {},
    tap: {},
};
// List item variants
export const listItemVariants = {
    initial: {
        opacity: 0,
        x: -20,
    },
    animate: (i) => ({
        opacity: 1,
        x: 0,
        transition: {
            delay: i * 0.05,
            duration: 0.3,
            ease: 'easeOut',
        },
    }),
    exit: {
        opacity: 0,
        x: 20,
        transition: {
            duration: 0.2,
        },
    },
};
export const listItemVariantsReduced = {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0 } },
    exit: { opacity: 0, transition: { duration: 0 } },
};
// Fade variants
export const fadeVariants = {
    initial: { opacity: 0 },
    animate: {
        opacity: 1,
        transition: { duration: 0.3 },
    },
    exit: {
        opacity: 0,
        transition: { duration: 0.2 },
    },
};
export const fadeVariantsReduced = {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0 } },
    exit: { opacity: 0, transition: { duration: 0 } },
};
// Scale variants
export const scaleVariants = {
    initial: {
        opacity: 0,
        scale: 0.8,
    },
    animate: {
        opacity: 1,
        scale: 1,
        transition: {
            duration: 0.3,
            ease: 'easeOut',
        },
    },
    exit: {
        opacity: 0,
        scale: 0.8,
        transition: {
            duration: 0.2,
        },
    },
};
export const scaleVariantsReduced = {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0 } },
    exit: { opacity: 0, transition: { duration: 0 } },
};
// Slide variants
export const slideVariants = {
    initial: (direction = 'left') => {
        const map = {
            left: { x: -100, y: 0 },
            right: { x: 100, y: 0 },
            up: { x: 0, y: -100 },
            down: { x: 0, y: 100 },
        };
        return {
            opacity: 0,
            ...map[direction],
        };
    },
    animate: {
        opacity: 1,
        x: 0,
        y: 0,
        transition: {
            duration: 0.4,
            ease: 'easeOut',
        },
    },
    exit: (direction = 'right') => {
        const map = {
            left: { x: -100, y: 0 },
            right: { x: 100, y: 0 },
            up: { x: 0, y: -100 },
            down: { x: 0, y: 100 },
        };
        return {
            opacity: 0,
            ...map[direction],
            transition: {
                duration: 0.3,
                ease: 'easeIn',
            },
        };
    },
};
export const slideVariantsReduced = {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0 } },
    exit: { opacity: 0, transition: { duration: 0 } },
};
// Stagger container variants
export const staggerContainerVariants = {
    initial: {},
    animate: {
        transition: {
            staggerChildren: 0.05,
            delayChildren: 0.1,
        },
    },
    exit: {
        transition: {
            staggerChildren: 0.03,
            staggerDirection: -1,
        },
    },
};
export const staggerContainerVariantsReduced = {
    initial: {},
    animate: {
        transition: {
            staggerChildren: 0,
            delayChildren: 0,
        },
    },
    exit: {},
};
// Button variants
export const buttonVariants = {
    initial: { scale: 1 },
    hover: {
        scale: 1.05,
        transition: { duration: 0.2 },
    },
    tap: {
        scale: 0.95,
        transition: { duration: 0.1 },
    },
};
export const buttonVariantsReduced = {
    initial: {},
    hover: {},
    tap: {},
};
// Modal variants
export const modalVariants = {
    initial: {
        opacity: 0,
        scale: 0.9,
        y: 20,
    },
    animate: {
        opacity: 1,
        scale: 1,
        y: 0,
        transition: {
            type: 'spring',
            damping: 25,
            stiffness: 300,
        },
    },
    exit: {
        opacity: 0,
        scale: 0.9,
        y: 20,
        transition: {
            duration: 0.2,
        },
    },
};
export const modalVariantsReduced = {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0 } },
    exit: { opacity: 0, transition: { duration: 0 } },
};
// Backdrop variants
export const backdropVariants = {
    initial: { opacity: 0 },
    animate: {
        opacity: 1,
        transition: { duration: 0.3 },
    },
    exit: {
        opacity: 0,
        transition: { duration: 0.2 },
    },
};
export const backdropVariantsReduced = {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0 } },
    exit: { opacity: 0, transition: { duration: 0 } },
};
// Utility function to get motion-safe variants
export const getMotionSafeVariants = (variants, reducedVariants, prefersReducedMotion) => {
    return prefersReducedMotion ? reducedVariants : variants;
};
// Spring configurations
export const springConfig = {
    default: {
        type: 'spring',
        damping: 25,
        stiffness: 300,
    },
    gentle: {
        type: 'spring',
        damping: 30,
        stiffness: 200,
    },
    bouncy: {
        type: 'spring',
        damping: 15,
        stiffness: 400,
    },
    stiff: {
        type: 'spring',
        damping: 40,
        stiffness: 500,
    },
};
export const springConfigReduced = {
    default: { duration: 0 },
    gentle: { duration: 0 },
    bouncy: { duration: 0 },
    stiff: { duration: 0 },
};
// Export all motion-safe variants
export default {
    pageVariants,
    pageVariantsReduced,
    cardVariants,
    cardVariantsReduced,
    listItemVariants,
    listItemVariantsReduced,
    fadeVariants,
    fadeVariantsReduced,
    scaleVariants,
    scaleVariantsReduced,
    slideVariants,
    slideVariantsReduced,
    staggerContainerVariants,
    staggerContainerVariantsReduced,
    buttonVariants,
    buttonVariantsReduced,
    modalVariants,
    modalVariantsReduced,
    backdropVariants,
    backdropVariantsReduced,
    getMotionSafeVariants,
    springConfig,
    springConfigReduced,
};
