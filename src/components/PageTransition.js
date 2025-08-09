import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { pageTransitionVariants, useReducedMotion } from '../utils/animations';
import './PageTransition.css';
export const PageTransition = ({ children, className }) => {
    const location = useLocation();
    const prefersReducedMotion = useReducedMotion();
    // Use simpler animations if user prefers reduced motion
    const variants = prefersReducedMotion
        ? {
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
        }
        : pageTransitionVariants;
    return (_jsx(AnimatePresence, { mode: "wait", children: _jsx(motion.div, { initial: "initial", animate: "animate", exit: "exit", variants: variants, className: className, children: children }, location.pathname) }));
};
// Higher-order component for wrapping pages with transitions
export const withPageTransition = (Component) => {
    return (props) => (_jsx(PageTransition, { children: _jsx(Component, { ...props }) }));
};
export const PageLayout = ({ children, title, description, className = '', }) => {
    return (_jsx(PageTransition, { className: `page-layout ${className}`, children: _jsxs("div", { className: "page-content", children: [(title || description) && (_jsxs(motion.header, { className: "page-header", initial: { opacity: 0, y: -20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.1 }, children: [title && _jsx("h1", { className: "page-title", children: title }), description && _jsx("p", { className: "page-description", children: description })] })), _jsx(motion.main, { className: "page-main", initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { delay: 0.2 }, children: children })] }) }));
};
export const AnimatedRoute = ({ children, condition = true }) => {
    if (!condition)
        return null;
    return (_jsx(motion.div, { initial: { opacity: 0, scale: 0.95 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.95 }, transition: { duration: 0.2 }, children: children }));
};
export const SectionTransition = ({ children, delay = 0, className = '', }) => {
    return (_jsx(motion.section, { className: `section-transition ${className}`, initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.3 }, children: children }));
};
export const StaggerChildren = ({ children, className = '', staggerDelay = 0.1, }) => {
    return (_jsx(motion.div, { className: `stagger-container ${className}`, initial: "hidden", animate: "visible", variants: {
            hidden: { opacity: 0 },
            visible: {
                opacity: 1,
                transition: {
                    staggerChildren: staggerDelay,
                },
            },
        }, children: React.Children.map(children, (child, index) => (_jsx(motion.div, { variants: {
                hidden: { opacity: 0, y: 20 },
                visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.3 },
                },
            }, children: child }, index))) }));
};
export const FadeTransition = ({ children, show, duration = 0.3, className = '', }) => {
    return (_jsx(AnimatePresence, { children: show && (_jsx(motion.div, { className: `fade-transition ${className}`, initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration }, children: children })) }));
};
export const SlideTransition = ({ children, show, direction = 'left', distance = 100, duration = 0.3, className = '', }) => {
    const getInitialPosition = () => {
        switch (direction) {
            case 'left':
                return { x: -distance, y: 0 };
            case 'right':
                return { x: distance, y: 0 };
            case 'up':
                return { x: 0, y: -distance };
            case 'down':
                return { x: 0, y: distance };
        }
    };
    const initialPosition = getInitialPosition();
    return (_jsx(AnimatePresence, { children: show && (_jsx(motion.div, { className: `slide-transition ${className}`, initial: { ...initialPosition, opacity: 0 }, animate: { x: 0, y: 0, opacity: 1 }, exit: { ...initialPosition, opacity: 0 }, transition: { duration }, children: children })) }));
};
// Export all transition components
export default {
    PageTransition,
    withPageTransition,
    PageLayout,
    AnimatedRoute,
    SectionTransition,
    StaggerChildren,
    FadeTransition,
    SlideTransition,
};
