import { jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import React from 'react';
import { motion } from 'framer-motion';
import { useGesture } from '../../hooks/useGesture';
// Higher-order component to add gesture support
export const withGestures = (Component, gestureConfig) => {
    return React.forwardRef((props, ref) => {
        const enabledGestures = [];
        if (gestureConfig?.enableSwipe)
            enabledGestures.push('swipe');
        if (gestureConfig?.enablePinch)
            enabledGestures.push('pinch');
        if (gestureConfig?.enableRotate)
            enabledGestures.push('rotate');
        if (gestureConfig?.enableDrag)
            enabledGestures.push('drag');
        if (gestureConfig?.enableLongPress)
            enabledGestures.push('longPress');
        if (gestureConfig?.enableDoubleTap)
            enabledGestures.push('doubleTap');
        const { gestureProps } = useGesture({
            onSwipeLeft: gestureConfig?.onSwipeLeft,
            onSwipeRight: gestureConfig?.onSwipeRight,
            onSwipeUp: gestureConfig?.onSwipeUp,
            onSwipeDown: gestureConfig?.onSwipeDown,
            onPinch: gestureConfig?.onPinch,
            onRotate: gestureConfig?.onRotate,
            onDrag: gestureConfig?.onDrag,
            onLongPress: gestureConfig?.onLongPress,
            onDoubleTap: gestureConfig?.onDoubleTap,
        }, { enabledGestures: enabledGestures });
        return (_jsx(motion.div, { ref: ref, ...gestureProps, children: _jsx(Component, { ...props }) }));
    });
};
export const GestureProvider = ({ children, config }) => {
    // Store config in context if needed for child components
    return _jsx(_Fragment, { children: children });
};
// Pre-configured gesture components
export const SwipeableContainer = ({ children, onSwipe }) => {
    const { gestureProps } = useGesture({
        onSwipeLeft: () => onSwipe?.('left'),
        onSwipeRight: () => onSwipe?.('right'),
        onSwipeUp: () => onSwipe?.('up'),
        onSwipeDown: () => onSwipe?.('down'),
    }, { enabledGestures: ['swipe'] });
    return _jsx(motion.div, { ...gestureProps, children: children });
};
export const DraggableContainer = ({ children, onDragEnd }) => {
    const { gestureProps } = useGesture({
        onDragEnd,
    }, { enabledGestures: ['drag'] });
    return _jsx(motion.div, { ...gestureProps, children: children });
};
export const PinchableContainer = ({ children, onPinch }) => {
    const { gestureProps } = useGesture({
        onPinch,
    }, { enabledGestures: ['pinch'] });
    return _jsx(motion.div, { ...gestureProps, children: children });
};
// Gesture utilities for common patterns
export const useSwipeNavigation = (onNext, onPrevious, vertical = false) => {
    return useGesture({
        onSwipeLeft: vertical ? undefined : onNext,
        onSwipeRight: vertical ? undefined : onPrevious,
        onSwipeUp: vertical ? onNext : undefined,
        onSwipeDown: vertical ? onPrevious : undefined,
    }, { enabledGestures: ['swipe'] });
};
export const useCardDismiss = (onDismiss) => {
    return useGesture({
        onSwipeLeft: () => onDismiss('left'),
        onSwipeRight: () => onDismiss('right'),
    }, {
        enabledGestures: ['swipe'],
        swipeThreshold: 100,
        swipeVelocityThreshold: 0.5
    });
};
export const useZoomableImage = () => {
    const [scale, setScale] = React.useState(1);
    const { gestureProps } = useGesture({
        onPinch: setScale,
        onDoubleTap: () => setScale(scale === 1 ? 2 : 1),
    }, { enabledGestures: ['pinch', 'doubleTap'] });
    return { scale, gestureProps };
};
// Integration examples for existing components
export const GestureEnabledCard = withGestures(({ children, className }) => (_jsx("div", { className: className, children: children })), {
    enableSwipe: true,
    enableLongPress: true,
    onSwipeLeft: () => console.log('Card swiped left'),
    onSwipeRight: () => console.log('Card swiped right'),
    onLongPress: () => console.log('Card long pressed'),
});
// Export all gesture interactions
export { SwipeCard, DraggableListItem, PinchZoom, Rotatable, PullToRefresh, LongPress, DoubleTap, GestureWrapper } from './GestureInteractions';
export default {
    withGestures,
    GestureProvider,
    SwipeableContainer,
    DraggableContainer,
    PinchableContainer,
    useSwipeNavigation,
    useCardDismiss,
    useZoomableImage,
};
