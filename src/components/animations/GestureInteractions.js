import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useRef } from 'react';
import styled from 'styled-components';
import { motion, useMotionValue, useTransform, useAnimation } from 'framer-motion';
// Swipeable card component
export const SwipeableCard = styled(motion.div) `
  position: relative;
  width: 300px;
  height: 400px;
  background: white;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  cursor: grab;
  overflow: hidden;
  
  &:active {
    cursor: grabbing;
  }
`;
// Draggable component
export const DraggableItem = styled(motion.div) `
  position: relative;
  padding: 1rem;
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: move;
  user-select: none;
  
  &:active {
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
  }
`;
// Pinch to zoom container
export const PinchZoomContainer = styled(motion.div) `
  position: relative;
  overflow: hidden;
  touch-action: none;
  width: 100%;
  height: 100%;
`;
// Rotatable element
export const RotatableElement = styled(motion.div) `
  position: relative;
  display: inline-block;
  cursor: grab;
  
  &:active {
    cursor: grabbing;
  }
`;
// Pull to refresh container
export const PullToRefreshContainer = styled(motion.div) `
  position: relative;
  overflow-y: auto;
  height: 100%;
`;
// Long press element
export const LongPressElement = styled(motion.div) `
  position: relative;
  user-select: none;
  cursor: pointer;
`;
// Gesture variants
export const swipeVariants = {
    center: { x: 0, rotate: 0 },
    left: { x: -500, rotate: -30 },
    right: { x: 500, rotate: 30 }
};
export const dragVariants = {
    drag: {
        scale: 1.1,
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.3)"
    }
};
export const SwipeCard = ({ children, onSwipeLeft, onSwipeRight, threshold = 100 }) => {
    const x = useMotionValue(0);
    const rotate = useTransform(x, [-200, 0, 200], [-30, 0, 30]);
    const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0.5, 1, 1, 1, 0.5]);
    const handleDragEnd = (event, info) => {
        if (info.offset.x > threshold && onSwipeRight) {
            onSwipeRight();
        }
        else if (info.offset.x < -threshold && onSwipeLeft) {
            onSwipeLeft();
        }
    };
    return (_jsx(SwipeableCard, { drag: "x", dragConstraints: { left: -200, right: 200 }, style: { x, rotate, opacity }, onDragEnd: handleDragEnd, whileDrag: { scale: 1.05 }, children: children }));
};
export const DraggableListItem = ({ children, onReorder, index }) => {
    const y = useMotionValue(0);
    const boxShadow = useTransform(y, [-100, 0, 100], ["0 10px 30px rgba(0, 0, 0, 0.3)", "0 2px 8px rgba(0, 0, 0, 0.1)", "0 10px 30px rgba(0, 0, 0, 0.3)"]);
    return (_jsx(DraggableItem, { drag: "y", dragConstraints: { top: -50, bottom: 50 }, dragElastic: 0.2, style: { y, boxShadow }, whileDrag: { scale: 1.05, zIndex: 1 }, layout: true, children: children }));
};
export const PinchZoom = ({ children, minScale = 0.5, maxScale = 3 }) => {
    const [scale, setScale] = useState(1);
    const scaleRef = useRef(1);
    const distanceRef = useRef(0);
    const handleTouchStart = (e) => {
        if (e.touches.length === 2) {
            const touch1 = e.touches[0];
            const touch2 = e.touches[1];
            const distance = Math.hypot(touch2.clientX - touch1.clientX, touch2.clientY - touch1.clientY);
            distanceRef.current = distance;
        }
    };
    const handleTouchMove = (e) => {
        if (e.touches.length === 2) {
            const touch1 = e.touches[0];
            const touch2 = e.touches[1];
            const distance = Math.hypot(touch2.clientX - touch1.clientX, touch2.clientY - touch1.clientY);
            const scaleDelta = distance / distanceRef.current;
            const newScale = Math.min(Math.max(scaleRef.current * scaleDelta, minScale), maxScale);
            setScale(newScale);
        }
    };
    const handleTouchEnd = () => {
        scaleRef.current = scale;
    };
    return (_jsx(PinchZoomContainer, { onTouchStart: handleTouchStart, onTouchMove: handleTouchMove, onTouchEnd: handleTouchEnd, animate: { scale }, transition: { type: "spring", stiffness: 300, damping: 30 }, children: children }));
};
export const Rotatable = ({ children, onRotate }) => {
    const [rotation, setRotation] = useState(0);
    const startAngleRef = useRef(0);
    const elementRef = useRef(null);
    const getAngle = (clientX, clientY) => {
        if (!elementRef.current)
            return 0;
        const rect = elementRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        return Math.atan2(clientY - centerY, clientX - centerX) * (180 / Math.PI);
    };
    const handleStart = (clientX, clientY) => {
        startAngleRef.current = getAngle(clientX, clientY) - rotation;
    };
    const handleMove = (clientX, clientY) => {
        const currentAngle = getAngle(clientX, clientY);
        const newRotation = currentAngle - startAngleRef.current;
        setRotation(newRotation);
        onRotate?.(newRotation);
    };
    return (_jsx(RotatableElement, { ref: elementRef, animate: { rotate: rotation }, onMouseDown: (e) => handleStart(e.clientX, e.clientY), onMouseMove: (e) => e.buttons === 1 && handleMove(e.clientX, e.clientY), onTouchStart: (e) => handleStart(e.touches[0].clientX, e.touches[0].clientY), onTouchMove: (e) => handleMove(e.touches[0].clientX, e.touches[0].clientY), children: children }));
};
export const PullToRefresh = ({ children, onRefresh, threshold = 80 }) => {
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [pullDistance, setPullDistance] = useState(0);
    const startYRef = useRef(0);
    const handleTouchStart = (e) => {
        startYRef.current = e.touches[0].clientY;
    };
    const handleTouchMove = (e) => {
        const currentY = e.touches[0].clientY;
        const distance = currentY - startYRef.current;
        if (distance > 0 && window.scrollY === 0) {
            setPullDistance(Math.min(distance, threshold * 1.5));
        }
    };
    const handleTouchEnd = async () => {
        if (pullDistance > threshold) {
            setIsRefreshing(true);
            await onRefresh();
            setIsRefreshing(false);
        }
        setPullDistance(0);
    };
    return (_jsxs(PullToRefreshContainer, { onTouchStart: handleTouchStart, onTouchMove: handleTouchMove, onTouchEnd: handleTouchEnd, animate: { y: isRefreshing ? threshold : pullDistance }, transition: { type: "spring", stiffness: 300, damping: 30 }, children: [pullDistance > 0 && (_jsx(motion.div, { style: {
                    position: 'absolute',
                    top: -50,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    opacity: pullDistance / threshold
                }, children: isRefreshing ? 'Refreshing...' : 'Pull to refresh' })), children] }));
};
export const LongPress = ({ children, onLongPress, duration = 500 }) => {
    const [isPressed, setIsPressed] = useState(false);
    const timeoutRef = useRef();
    const controls = useAnimation();
    const handleStart = () => {
        setIsPressed(true);
        controls.start({
            scale: 0.95,
            transition: { duration: duration / 1000 }
        });
        timeoutRef.current = setTimeout(() => {
            onLongPress();
            controls.start({ scale: 1 });
        }, duration);
    };
    const handleEnd = () => {
        setIsPressed(false);
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        controls.start({ scale: 1 });
    };
    return (_jsx(LongPressElement, { animate: controls, onMouseDown: handleStart, onMouseUp: handleEnd, onMouseLeave: handleEnd, onTouchStart: handleStart, onTouchEnd: handleEnd, whileTap: { scale: 0.95 }, children: children }));
};
export const DoubleTap = ({ children, onDoubleTap, delay = 300 }) => {
    const lastTapRef = useRef(0);
    const handleTap = () => {
        const now = Date.now();
        if (now - lastTapRef.current < delay) {
            onDoubleTap();
        }
        lastTapRef.current = now;
    };
    return (_jsx(motion.div, { onClick: handleTap, onTouchEnd: handleTap, whileTap: { scale: 0.95 }, children: children }));
};
export const GestureWrapper = ({ children, onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, onPinch, onRotate, swipeThreshold = 50 }) => {
    const startX = useRef(0);
    const startY = useRef(0);
    const handleDragEnd = (event, info) => {
        const { offset } = info;
        if (Math.abs(offset.x) > Math.abs(offset.y)) {
            // Horizontal swipe
            if (offset.x > swipeThreshold && onSwipeRight) {
                onSwipeRight();
            }
            else if (offset.x < -swipeThreshold && onSwipeLeft) {
                onSwipeLeft();
            }
        }
        else {
            // Vertical swipe
            if (offset.y > swipeThreshold && onSwipeDown) {
                onSwipeDown();
            }
            else if (offset.y < -swipeThreshold && onSwipeUp) {
                onSwipeUp();
            }
        }
    };
    return (_jsx(motion.div, { drag: true, dragConstraints: { left: 0, right: 0, top: 0, bottom: 0 }, dragElastic: 0.2, onDragEnd: handleDragEnd, style: { touchAction: 'none' }, children: children }));
};
// Export all gesture interactions
export const GestureInteractions = {
    SwipeCard,
    DraggableListItem,
    PinchZoom,
    Rotatable,
    PullToRefresh,
    LongPress,
    DoubleTap,
    GestureWrapper,
    variants: {
        swipe: swipeVariants,
        drag: dragVariants
    }
};
export default GestureInteractions;
