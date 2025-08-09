import { useState, useRef, useCallback, useEffect } from 'react';
import { useMotionValue, useTransform, PanInfo } from 'framer-motion';

// Gesture types
export type GestureType = 'swipe' | 'pinch' | 'rotate' | 'drag' | 'longPress' | 'doubleTap';

export interface GestureHandlers {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  onPinch?: (scale: number) => void;
  onPinchEnd?: (scale: number) => void;
  onRotate?: (angle: number) => void;
  onRotateEnd?: (angle: number) => void;
  onDrag?: (x: number, y: number) => void;
  onDragEnd?: (x: number, y: number) => void;
  onLongPress?: () => void;
  onDoubleTap?: () => void;
}

export interface GestureConfig {
  swipeThreshold?: number;
  swipeVelocityThreshold?: number;
  longPressDelay?: number;
  doubleTapDelay?: number;
  enabledGestures?: GestureType[];
}

// Swipe detection hook
export const useSwipe = (
  handlers: Pick<GestureHandlers, 'onSwipeLeft' | 'onSwipeRight' | 'onSwipeUp' | 'onSwipeDown'>,
  config: { threshold?: number; velocityThreshold?: number } = {}
) => {
  const { threshold = 50, velocityThreshold = 0.3 } = config;
  
  const handleDragEnd = useCallback((event: any, info: PanInfo) => {
    const { offset, velocity } = info;
    
    // Check horizontal swipe
    if (Math.abs(offset.x) > Math.abs(offset.y)) {
      if (offset.x > threshold || velocity.x > velocityThreshold) {
        handlers.onSwipeRight?.();
      } else if (offset.x < -threshold || velocity.x < -velocityThreshold) {
        handlers.onSwipeLeft?.();
      }
    } 
    // Check vertical swipe
    else {
      if (offset.y > threshold || velocity.y > velocityThreshold) {
        handlers.onSwipeDown?.();
      } else if (offset.y < -threshold || velocity.y < -velocityThreshold) {
        handlers.onSwipeUp?.();
      }
    }
  }, [handlers, threshold, velocityThreshold]);

  return {
    drag: true,
    dragConstraints: { left: 0, right: 0, top: 0, bottom: 0 },
    dragElastic: 0.2,
    onDragEnd: handleDragEnd
  };
};

// Pinch gesture hook
export const usePinch = (
  handlers: Pick<GestureHandlers, 'onPinch' | 'onPinchEnd'>,
  config: { minScale?: number; maxScale?: number } = {}
) => {
  const { minScale = 0.5, maxScale = 3 } = config;
  const [scale, setScale] = useState(1);
  const initialDistance = useRef(0);
  const currentScale = useRef(1);

  const getDistance = (touches: React.TouchList) => {
    if (touches.length < 2) return 0;
    const [touch1, touch2] = [touches[0], touches[1]];
    return Math.hypot(
      touch2.clientX - touch1.clientX,
      touch2.clientY - touch1.clientY
    );
  };

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      initialDistance.current = getDistance(e.touches);
    }
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2 && initialDistance.current > 0) {
      const distance = getDistance(e.touches);
      const scaleDelta = distance / initialDistance.current;
      const newScale = Math.min(Math.max(currentScale.current * scaleDelta, minScale), maxScale);
      
      setScale(newScale);
      handlers.onPinch?.(newScale);
    }
  }, [handlers, minScale, maxScale]);

  const handleTouchEnd = useCallback(() => {
    currentScale.current = scale;
    handlers.onPinchEnd?.(scale);
  }, [scale, handlers]);

  return {
    scale,
    handlers: {
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd
    }
  };
};

// Rotation gesture hook
export const useRotation = (
  handlers: Pick<GestureHandlers, 'onRotate' | 'onRotateEnd'>
) => {
  const [rotation, setRotation] = useState(0);
  const startAngle = useRef(0);
  const elementRef = useRef<HTMLElement>(null);

  const getAngle = useCallback((clientX: number, clientY: number) => {
    if (!elementRef.current) return 0;
    
    const rect = elementRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    return Math.atan2(clientY - centerY, clientX - centerX) * (180 / Math.PI);
  }, []);

  const handleStart = useCallback((clientX: number, clientY: number) => {
    startAngle.current = getAngle(clientX, clientY) - rotation;
  }, [getAngle, rotation]);

  const handleMove = useCallback((clientX: number, clientY: number) => {
    const currentAngle = getAngle(clientX, clientY);
    const newRotation = currentAngle - startAngle.current;
    
    setRotation(newRotation);
    handlers.onRotate?.(newRotation);
  }, [getAngle, handlers]);

  const handleEnd = useCallback(() => {
    handlers.onRotateEnd?.(rotation);
  }, [rotation, handlers]);

  return {
    ref: elementRef,
    rotation,
    handlers: {
      onMouseDown: (e: React.MouseEvent) => handleStart(e.clientX, e.clientY),
      onMouseMove: (e: React.MouseEvent) => e.buttons === 1 && handleMove(e.clientX, e.clientY),
      onMouseUp: handleEnd,
      onTouchStart: (e: React.TouchEvent) => handleStart(e.touches[0].clientX, e.touches[0].clientY),
      onTouchMove: (e: React.TouchEvent) => handleMove(e.touches[0].clientX, e.touches[0].clientY),
      onTouchEnd: handleEnd
    }
  };
};

// Long press hook
export const useLongPress = (
  handler: () => void,
  delay: number = 500
) => {
  const timeout = useRef<NodeJS.Timeout>();
  const [isPressed, setIsPressed] = useState(false);

  const start = useCallback(() => {
    setIsPressed(true);
    timeout.current = setTimeout(() => {
      handler();
      setIsPressed(false);
    }, delay);
  }, [handler, delay]);

  const clear = useCallback(() => {
    setIsPressed(false);
    if (timeout.current) {
      clearTimeout(timeout.current);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (timeout.current) {
        clearTimeout(timeout.current);
      }
    };
  }, []);

  return {
    isPressed,
    handlers: {
      onMouseDown: start,
      onMouseUp: clear,
      onMouseLeave: clear,
      onTouchStart: start,
      onTouchEnd: clear
    }
  };
};

// Double tap hook
export const useDoubleTap = (
  handler: () => void,
  delay: number = 300
) => {
  const lastTap = useRef(0);

  const handleTap = useCallback(() => {
    const now = Date.now();
    if (now - lastTap.current < delay) {
      handler();
    }
    lastTap.current = now;
  }, [handler, delay]);

  return {
    onClick: handleTap,
    onTouchEnd: handleTap
  };
};

// Combined gesture hook
export const useGesture = (
  handlers: GestureHandlers,
  config: GestureConfig = {}
) => {
  const {
    swipeThreshold = 50,
    swipeVelocityThreshold = 0.3,
    longPressDelay = 500,
    doubleTapDelay = 300,
    enabledGestures = ['swipe', 'pinch', 'rotate', 'drag', 'longPress', 'doubleTap']
  } = config;

  // Motion values for drag
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Swipe handlers
  const swipeProps = enabledGestures.includes('swipe') ? 
    useSwipe(handlers, { threshold: swipeThreshold, velocityThreshold: swipeVelocityThreshold }) : 
    {};

  // Pinch handlers
  const pinchProps = enabledGestures.includes('pinch') ? 
    usePinch(handlers) : 
    { scale: 1, handlers: {} };

  // Rotation handlers
  const rotationProps = enabledGestures.includes('rotate') ? 
    useRotation(handlers) : 
    { rotation: 0, handlers: {} };

  // Long press handlers
  const longPressProps = enabledGestures.includes('longPress') && handlers.onLongPress ? 
    useLongPress(handlers.onLongPress, longPressDelay) : 
    { isPressed: false, handlers: {} };

  // Double tap handlers
  const doubleTapProps = enabledGestures.includes('doubleTap') && handlers.onDoubleTap ? 
    useDoubleTap(handlers.onDoubleTap, doubleTapDelay) : 
    {};

  // Drag handlers
  const dragProps = enabledGestures.includes('drag') ? {
    drag: true,
    dragMomentum: false,
    style: { x, y },
    onDrag: () => {
      handlers.onDrag?.(x.get(), y.get());
    },
    onDragEnd: () => {
      handlers.onDragEnd?.(x.get(), y.get());
    }
  } : {};

  return {
    // Motion values
    x,
    y,
    scale: pinchProps.scale,
    rotation: rotationProps.rotation,
    
    // States
    isPressed: longPressProps.isPressed,
    
    // Combined props for element
    gestureProps: {
      ...swipeProps,
      ...dragProps,
      ...pinchProps.handlers,
      ...rotationProps.handlers,
      ...longPressProps.handlers,
      ...doubleTapProps,
      style: {
        x: enabledGestures.includes('drag') ? x : undefined,
        y: enabledGestures.includes('drag') ? y : undefined,
        scale: enabledGestures.includes('pinch') ? pinchProps.scale : undefined,
        rotate: enabledGestures.includes('rotate') ? rotationProps.rotation : undefined
      }
    }
  };
};

// Gesture recognition hook for complex gestures
export const useGestureRecognition = () => {
  const [gesture, setGesture] = useState<string | null>(null);
  const points = useRef<{ x: number; y: number; time: number }[]>([]);
  const isRecording = useRef(false);

  const startRecording = useCallback((x: number, y: number) => {
    isRecording.current = true;
    points.current = [{ x, y, time: Date.now() }];
    setGesture(null);
  }, []);

  const recordPoint = useCallback((x: number, y: number) => {
    if (!isRecording.current) return;
    
    const lastPoint = points.current[points.current.length - 1];
    const distance = Math.hypot(x - lastPoint.x, y - lastPoint.y);
    
    // Only record if moved significantly
    if (distance > 5) {
      points.current.push({ x, y, time: Date.now() });
    }
  }, []);

  const endRecording = useCallback(() => {
    if (!isRecording.current) return;
    
    isRecording.current = false;
    const recognizedGesture = recognizeGesture(points.current);
    setGesture(recognizedGesture);
  }, []);

  // Simple gesture recognition
  const recognizeGesture = (gesturePoints: typeof points.current): string | null => {
    if (gesturePoints.length < 3) return null;
    
    const startPoint = gesturePoints[0];
    const endPoint = gesturePoints[gesturePoints.length - 1];
    const deltaX = endPoint.x - startPoint.x;
    const deltaY = endPoint.y - startPoint.y;
    const distance = Math.hypot(deltaX, deltaY);
    
    // Check for circle
    const midPoint = gesturePoints[Math.floor(gesturePoints.length / 2)];
    const radius = Math.hypot(midPoint.x - startPoint.x, midPoint.y - startPoint.y);
    const endDistance = Math.hypot(endPoint.x - startPoint.x, endPoint.y - startPoint.y);
    
    if (Math.abs(endDistance) < radius * 0.3 && distance > radius * 1.5) {
      return 'circle';
    }
    
    // Check for straight lines
    if (Math.abs(deltaX) > Math.abs(deltaY) * 2) {
      return deltaX > 0 ? 'swipe-right' : 'swipe-left';
    }
    
    if (Math.abs(deltaY) > Math.abs(deltaX) * 2) {
      return deltaY > 0 ? 'swipe-down' : 'swipe-up';
    }
    
    // Check for diagonal
    if (distance > 50) {
      if (deltaX > 0 && deltaY > 0) return 'diagonal-down-right';
      if (deltaX < 0 && deltaY > 0) return 'diagonal-down-left';
      if (deltaX > 0 && deltaY < 0) return 'diagonal-up-right';
      if (deltaX < 0 && deltaY < 0) return 'diagonal-up-left';
    }
    
    return null;
  };

  return {
    gesture,
    handlers: {
      onMouseDown: (e: React.MouseEvent) => startRecording(e.clientX, e.clientY),
      onMouseMove: (e: React.MouseEvent) => recordPoint(e.clientX, e.clientY),
      onMouseUp: endRecording,
      onTouchStart: (e: React.TouchEvent) => startRecording(e.touches[0].clientX, e.touches[0].clientY),
      onTouchMove: (e: React.TouchEvent) => recordPoint(e.touches[0].clientX, e.touches[0].clientY),
      onTouchEnd: endRecording
    }
  };
};

export default useGesture;