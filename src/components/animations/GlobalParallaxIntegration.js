import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { DashboardParallax, ParallaxShapes } from './ParallaxEffects';
import { useParallax, useMouseParallax } from '../../hooks/useParallax';
// Higher-order component to add parallax to any component
export const withParallax = (Component, config) => {
    return React.forwardRef((props, ref) => {
        const { enableShapes = true, enableScrollIndicator = true, enableMouseParallax = false, mouseMultiplier = 0.05 } = config || {};
        const mouseParallax = enableMouseParallax ? useMouseParallax(mouseMultiplier) : null;
        return (_jsx(DashboardParallax, { enableShapes: enableShapes, enableScrollIndicator: enableScrollIndicator, children: _jsx("div", { ref: ref, style: mouseParallax ? {
                    transform: `translate(${mouseParallax.x.get()}px, ${mouseParallax.y.get()}px)`
                } : undefined, children: _jsx(Component, { ...props }) }) }));
    });
};
export const ParallaxProvider = ({ children, config }) => {
    const { enableGlobalShapes = true, enableGlobalScrollIndicator = true, shapesCount = 5 } = config || {};
    return (_jsxs(_Fragment, { children: [enableGlobalShapes && (_jsx("div", { style: {
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    zIndex: -1,
                    pointerEvents: 'none'
                }, children: _jsx(ParallaxShapes, { count: shapesCount }) })), children] }));
};
// Dashboard-specific parallax wrappers
export const ExecutiveDashboardParallax = ({ children }) => {
    return (_jsx(DashboardParallax, { enableShapes: true, enableScrollIndicator: true, children: children }));
};
export const AnalyticsDashboardParallax = ({ children }) => {
    return (_jsx(DashboardParallax, { enableShapes: false, enableScrollIndicator: true, children: children }));
};
export const ParallaxSection = ({ children, speed = 0.5, offset = 50, className }) => {
    const { ref, y } = useParallax({ speed, offset });
    return (_jsx("div", { ref: ref, className: className, style: { transform: `translateY(${y}px)` }, children: children }));
};
// Parallax card wrapper
export const ParallaxCard = withParallax(({ children, className }) => (_jsx("div", { className: className, children: children })), { enableMouseParallax: true, mouseMultiplier: 0.02 });
// Integration helpers
export const addParallaxToDashboard = (dashboardComponent) => {
    return withParallax(dashboardComponent, {
        enableShapes: true,
        enableScrollIndicator: true,
        enableMouseParallax: false
    });
};
export const addParallaxToCard = (cardComponent) => {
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
