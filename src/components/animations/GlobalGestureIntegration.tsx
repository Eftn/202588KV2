import React from 'react';
import { motion } from 'framer-motion';
import { useGesture } from '../../hooks/useGesture';

// Higher-order component to add gesture support
export const withGestures = <P extends object>(
  Component: React.ComponentType<P>,
  gestureConfig?: {
    enableSwipe?: boolean;
    enablePinch?: boolean;
    enableRotate?: boolean;
    enableDrag?: boolean;
    enableLongPress?: boolean;
    enableDoubleTap?: boolean;
    onSwipeLeft?: () => void;
    onSwipeRight?: () => void;
    onSwipeUp?: () => void;
    onSwipeDown?: () => void;
    onPinch?: (scale: number) => void;
    onRotate?: (angle: number) => void;
    onDrag?: (x: number, y: number) => void;
    onLongPress?: () => void;
    onDoubleTap?: () => void;
  }
) => {
  return React.forwardRef<HTMLDivElement, P>((props, ref) => {
    const enabledGestures = [];
    if (gestureConfig?.enableSwipe) enabledGestures.push('swipe');
    if (gestureConfig?.enablePinch) enabledGestures.push('pinch');
    if (gestureConfig?.enableRotate) enabledGestures.push('rotate');
    if (gestureConfig?.enableDrag) enabledGestures.push('drag');
    if (gestureConfig?.enableLongPress) enabledGestures.push('longPress');
    if (gestureConfig?.enableDoubleTap) enabledGestures.push('doubleTap');

    const { gestureProps } = useGesture(
      {
        onSwipeLeft: gestureConfig?.onSwipeLeft,
        onSwipeRight: gestureConfig?.onSwipeRight,
        onSwipeUp: gestureConfig?.onSwipeUp,
        onSwipeDown: gestureConfig?.onSwipeDown,
        onPinch: gestureConfig?.onPinch,
        onRotate: gestureConfig?.onRotate,
        onDrag: gestureConfig?.onDrag,
        onLongPress: gestureConfig?.onLongPress,
        onDoubleTap: gestureConfig?.onDoubleTap,
      },
      { enabledGestures: enabledGestures as any }
    );

    return (
      <motion.div ref={ref} {...gestureProps}>
        <Component {...(props as P)} />
      </motion.div>
    );
  });
};

// Gesture provider for app-wide gesture configuration
interface GestureProviderProps {
  children: React.ReactNode;
  config?: {
    swipeThreshold?: number;
    longPressDelay?: number;
    doubleTapDelay?: number;
  };
}

export const GestureProvider: React.FC<GestureProviderProps> = ({ children, config }) => {
  // Store config in context if needed for child components
  return <>{children}</>;
};

// Pre-configured gesture components
export const SwipeableContainer = ({ children, onSwipe }: {
  children: React.ReactNode;
  onSwipe?: (direction: 'left' | 'right' | 'up' | 'down') => void;
}) => {
  const { gestureProps } = useGesture({
    onSwipeLeft: () => onSwipe?.('left'),
    onSwipeRight: () => onSwipe?.('right'),
    onSwipeUp: () => onSwipe?.('up'),
    onSwipeDown: () => onSwipe?.('down'),
  }, { enabledGestures: ['swipe'] });

  return <motion.div {...gestureProps}>{children}</motion.div>;
};

export const DraggableContainer = ({ children, onDragEnd }: {
  children: React.ReactNode;
  onDragEnd?: (x: number, y: number) => void;
}) => {
  const { gestureProps } = useGesture({
    onDragEnd,
  }, { enabledGestures: ['drag'] });

  return <motion.div {...gestureProps}>{children}</motion.div>;
};

export const PinchableContainer = ({ children, onPinch }: {
  children: React.ReactNode;
  onPinch?: (scale: number) => void;
}) => {
  const { gestureProps } = useGesture({
    onPinch,
  }, { enabledGestures: ['pinch'] });

  return <motion.div {...gestureProps}>{children}</motion.div>;
};

// Gesture utilities for common patterns
export const useSwipeNavigation = (
  onNext: () => void,
  onPrevious: () => void,
  vertical = false
) => {
  return useGesture({
    onSwipeLeft: vertical ? undefined : onNext,
    onSwipeRight: vertical ? undefined : onPrevious,
    onSwipeUp: vertical ? onNext : undefined,
    onSwipeDown: vertical ? onPrevious : undefined,
  }, { enabledGestures: ['swipe'] });
};

export const useCardDismiss = (
  onDismiss: (direction: 'left' | 'right') => void
) => {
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
export const GestureEnabledCard = withGestures(
  ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div className={className}>{children}</div>
  ),
  {
    enableSwipe: true,
    enableLongPress: true,
    onSwipeLeft: () => console.log('Card swiped left'),
    onSwipeRight: () => console.log('Card swiped right'),
    onLongPress: () => console.log('Card long pressed'),
  }
);

// Export all gesture interactions
export { 
  SwipeCard,
  DraggableListItem,
  PinchZoom,
  Rotatable,
  PullToRefresh,
  LongPress,
  DoubleTap,
  GestureWrapper
} from './GestureInteractions';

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