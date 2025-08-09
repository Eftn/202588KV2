import { useState, useCallback, useRef, useEffect } from 'react';
export const useMicroInteraction = (options = {}) => {
    const { scale = 1.05, duration = 200, hapticFeedback = false, sound = false } = options;
    const [isActive, setIsActive] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const timeoutRef = useRef();
    const handleInteractionStart = useCallback(() => {
        setIsActive(true);
        if (hapticFeedback && 'vibrate' in navigator) {
            navigator.vibrate(10);
        }
        if (sound) {
            // Play a subtle click sound
            const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmFgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
            audio.volume = 0.1;
            audio.play().catch(() => { });
        }
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => {
            setIsActive(false);
        }, duration);
    }, [duration, hapticFeedback, sound]);
    const handleInteractionEnd = useCallback(() => {
        setIsActive(false);
    }, []);
    const handleMouseEnter = useCallback(() => {
        setIsHovered(true);
    }, []);
    const handleMouseLeave = useCallback(() => {
        setIsHovered(false);
        setIsActive(false);
    }, []);
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);
    const interactionProps = {
        onMouseDown: handleInteractionStart,
        onMouseUp: handleInteractionEnd,
        onMouseEnter: handleMouseEnter,
        onMouseLeave: handleMouseLeave,
        onTouchStart: handleInteractionStart,
        onTouchEnd: handleInteractionEnd,
    };
    const transform = isActive ? `scale(${scale})` : isHovered ? `scale(${1 + (scale - 1) * 0.5})` : 'scale(1)';
    return {
        isActive,
        isHovered,
        interactionProps,
        transform,
        style: {
            transform,
            transition: `transform ${duration}ms ease-out`
        }
    };
};
// Hook for ripple effect
export const useRipple = () => {
    const [ripples, setRipples] = useState([]);
    const containerRef = useRef(null);
    const addRipple = useCallback((event) => {
        if (!containerRef.current)
            return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const id = Date.now();
        setRipples(prev => [...prev, { x, y, id }]);
        setTimeout(() => {
            setRipples(prev => prev.filter(ripple => ripple.id !== id));
        }, 600);
    }, []);
    return {
        ripples,
        addRipple,
        containerRef
    };
};
// Hook for shake animation
export const useShake = () => {
    const [isShaking, setIsShaking] = useState(false);
    const shake = useCallback((duration = 500) => {
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), duration);
    }, []);
    return {
        isShaking,
        shake,
        shakeStyle: isShaking ? {
            animation: 'shake 0.5s ease-in-out'
        } : {}
    };
};
// Hook for pulse animation
export const usePulse = (interval = 2000) => {
    const [isPulsing, setIsPulsing] = useState(true);
    useEffect(() => {
        if (!isPulsing)
            return;
        const timer = setInterval(() => {
            // Force re-render to restart animation
            setIsPulsing(false);
            setTimeout(() => setIsPulsing(true), 50);
        }, interval);
        return () => clearInterval(timer);
    }, [isPulsing, interval]);
    return {
        isPulsing,
        pulseStyle: isPulsing ? {
            animation: `pulse ${interval}ms infinite`
        } : {}
    };
};
// Hook for bounce animation
export const useBounce = () => {
    const [isBouncing, setIsBouncing] = useState(false);
    const bounce = useCallback((duration = 300) => {
        setIsBouncing(true);
        setTimeout(() => setIsBouncing(false), duration);
    }, []);
    return {
        isBouncing,
        bounce,
        bounceStyle: isBouncing ? {
            animation: 'bounce 0.3s ease-in-out'
        } : {}
    };
};
// Hook for loading state with skeleton
export const useLoadingState = (isLoading, delay = 0) => {
    const [showSkeleton, setShowSkeleton] = useState(false);
    useEffect(() => {
        if (isLoading) {
            const timer = setTimeout(() => setShowSkeleton(true), delay);
            return () => clearTimeout(timer);
        }
        else {
            setShowSkeleton(false);
        }
    }, [isLoading, delay]);
    return showSkeleton;
};
// Hook for tooltip behavior
export const useTooltip = (delay = 500) => {
    const [isVisible, setIsVisible] = useState(false);
    const timeoutRef = useRef();
    const showTooltip = useCallback(() => {
        timeoutRef.current = setTimeout(() => setIsVisible(true), delay);
    }, [delay]);
    const hideTooltip = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        setIsVisible(false);
    }, []);
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);
    return {
        isVisible,
        tooltipProps: {
            onMouseEnter: showTooltip,
            onMouseLeave: hideTooltip,
            onFocus: showTooltip,
            onBlur: hideTooltip
        }
    };
};
// Hook for progress animation
export const useProgressAnimation = (targetValue, duration = 1000) => {
    const [progress, setProgress] = useState(0);
    const animationRef = useRef();
    const startTimeRef = useRef();
    const startValueRef = useRef(0);
    useEffect(() => {
        const animate = (timestamp) => {
            if (!startTimeRef.current) {
                startTimeRef.current = timestamp;
                startValueRef.current = progress;
            }
            const elapsed = timestamp - startTimeRef.current;
            const t = Math.min(elapsed / duration, 1);
            // Easing function
            const easeOutCubic = 1 - Math.pow(1 - t, 3);
            const currentProgress = startValueRef.current + (targetValue - startValueRef.current) * easeOutCubic;
            setProgress(currentProgress);
            if (t < 1) {
                animationRef.current = requestAnimationFrame(animate);
            }
        };
        animationRef.current = requestAnimationFrame(animate);
        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
            startTimeRef.current = undefined;
        };
    }, [targetValue, duration]);
    return progress;
};
// Hook for notification badge
export const useNotificationBadge = (count) => {
    const [isNew, setIsNew] = useState(false);
    const prevCountRef = useRef(count);
    useEffect(() => {
        if (count > prevCountRef.current) {
            setIsNew(true);
            const timer = setTimeout(() => setIsNew(false), 500);
            return () => clearTimeout(timer);
        }
        prevCountRef.current = count;
    }, [count]);
    return {
        isNew,
        badgeStyle: {
            animation: isNew ? 'bounce 0.5s ease-in-out' : undefined
        }
    };
};
export default useMicroInteraction;
