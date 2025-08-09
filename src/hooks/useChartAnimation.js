import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
export const useChartAnimation = (options = {}) => {
    const { threshold = 0.1, triggerOnce = true, delay = 0, duration = 1000 } = options;
    const ref = useRef(null);
    const isInView = useInView(ref, {
        once: triggerOnce,
        amount: threshold
    });
    const [isAnimating, setIsAnimating] = useState(false);
    const [hasAnimated, setHasAnimated] = useState(false);
    useEffect(() => {
        if (isInView && !hasAnimated) {
            const timer = setTimeout(() => {
                setIsAnimating(true);
                setHasAnimated(true);
                // Reset animation state after duration
                setTimeout(() => {
                    setIsAnimating(false);
                }, duration);
            }, delay);
            return () => clearTimeout(timer);
        }
    }, [isInView, hasAnimated, delay, duration]);
    const resetAnimation = () => {
        setHasAnimated(false);
        setIsAnimating(false);
    };
    return {
        ref,
        isInView,
        isAnimating,
        hasAnimated,
        resetAnimation
    };
};
// Hook for animated number counting
export const useAnimatedNumber = (endValue, duration = 1000, startValue = 0) => {
    const [value, setValue] = useState(startValue);
    const [isAnimating, setIsAnimating] = useState(false);
    const animationRef = useRef();
    const animate = () => {
        setIsAnimating(true);
        const startTime = Date.now();
        const diff = endValue - startValue;
        const updateValue = () => {
            const now = Date.now();
            const progress = Math.min((now - startTime) / duration, 1);
            // Easing function (easeOutQuart)
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const currentValue = startValue + diff * easeOutQuart;
            setValue(currentValue);
            if (progress < 1) {
                animationRef.current = requestAnimationFrame(updateValue);
            }
            else {
                setIsAnimating(false);
            }
        };
        updateValue();
    };
    useEffect(() => {
        animate();
        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [endValue, duration, startValue]);
    return { value, isAnimating };
};
// Hook for staggered animations
export const useStaggerAnimation = (itemCount, staggerDelay = 100, baseDelay = 0) => {
    const [visibleItems, setVisibleItems] = useState([]);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });
    useEffect(() => {
        if (isInView) {
            const timers = [];
            for (let i = 0; i < itemCount; i++) {
                const timer = setTimeout(() => {
                    setVisibleItems(prev => [...prev, i]);
                }, baseDelay + i * staggerDelay);
                timers.push(timer);
            }
            return () => {
                timers.forEach(timer => clearTimeout(timer));
            };
        }
    }, [isInView, itemCount, staggerDelay, baseDelay]);
    const isItemVisible = (index) => visibleItems.includes(index);
    const resetAnimation = () => {
        setVisibleItems([]);
    };
    return {
        ref,
        isItemVisible,
        visibleItems,
        resetAnimation
    };
};
// Hook for chart data updates with animation
export const useAnimatedChartData = (data, animationDuration = 500) => {
    const [animatedData, setAnimatedData] = useState(data);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const previousDataRef = useRef(data);
    useEffect(() => {
        if (JSON.stringify(previousDataRef.current) !== JSON.stringify(data)) {
            setIsTransitioning(true);
            const timer = setTimeout(() => {
                setAnimatedData(data);
                previousDataRef.current = data;
                setIsTransitioning(false);
            }, animationDuration);
            return () => clearTimeout(timer);
        }
    }, [data, animationDuration]);
    return {
        animatedData,
        isTransitioning
    };
};
// Hook for progress animations
export const useProgressAnimation = (targetProgress, duration = 1000) => {
    const [progress, setProgress] = useState(0);
    const [isAnimating, setIsAnimating] = useState(false);
    const animationRef = useRef();
    useEffect(() => {
        setIsAnimating(true);
        const startTime = Date.now();
        const startProgress = progress;
        const diff = targetProgress - startProgress;
        const animate = () => {
            const now = Date.now();
            const elapsed = now - startTime;
            const t = Math.min(elapsed / duration, 1);
            // Easing
            const easeOutCubic = 1 - Math.pow(1 - t, 3);
            const currentProgress = startProgress + diff * easeOutCubic;
            setProgress(currentProgress);
            if (t < 1) {
                animationRef.current = requestAnimationFrame(animate);
            }
            else {
                setIsAnimating(false);
            }
        };
        animate();
        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [targetProgress, duration]);
    return { progress, isAnimating };
};
// Hook for sparkline animations
export const useSparklineAnimation = (data, duration = 1500) => {
    const [visiblePoints, setVisiblePoints] = useState(0);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });
    useEffect(() => {
        if (isInView && data.length > 0) {
            const pointDelay = duration / data.length;
            let currentPoint = 0;
            const interval = setInterval(() => {
                if (currentPoint < data.length) {
                    setVisiblePoints(currentPoint + 1);
                    currentPoint++;
                }
                else {
                    clearInterval(interval);
                }
            }, pointDelay);
            return () => clearInterval(interval);
        }
    }, [isInView, data, duration]);
    const getVisibleData = () => data.slice(0, visiblePoints);
    return {
        ref,
        visiblePoints,
        getVisibleData,
        isComplete: visiblePoints === data.length
    };
};
export default useChartAnimation;
