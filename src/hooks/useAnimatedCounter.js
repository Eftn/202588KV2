import { useState, useEffect, useRef } from 'react';
import { useMotionValue, animate } from 'framer-motion';
import { useReducedMotion } from './useReducedMotion';
export const useAnimatedCounter = ({ from = 0, to, duration = 2, delay = 0, decimals = 0, ease = 'easeOut', onStart, onComplete, onUpdate }) => {
    const prefersReducedMotion = useReducedMotion();
    const [value, setValue] = useState(prefersReducedMotion ? to : from);
    const [isAnimating, setIsAnimating] = useState(false);
    const motionValue = useMotionValue(from);
    const previousToRef = useRef(to);
    const animationRef = useRef(null);
    useEffect(() => {
        // Skip animation if reduced motion is preferred
        if (prefersReducedMotion) {
            setValue(to);
            onUpdate?.(to);
            onComplete?.();
            return;
        }
        // Only animate if the value has changed
        if (previousToRef.current !== to) {
            setIsAnimating(true);
            onStart?.();
            // Cancel any existing animation
            if (animationRef.current) {
                animationRef.current.stop();
            }
            // Start new animation
            animationRef.current = animate(motionValue, to, {
                duration,
                delay,
                ease,
                onUpdate: (latest) => {
                    setValue(latest);
                    onUpdate?.(latest);
                },
                onComplete: () => {
                    setIsAnimating(false);
                    onComplete?.();
                }
            });
            previousToRef.current = to;
        }
        return () => {
            if (animationRef.current) {
                animationRef.current.stop();
            }
        };
    }, [to, duration, delay, ease, motionValue, onStart, onComplete, onUpdate, prefersReducedMotion]);
    // Format the value
    const formattedValue = value.toFixed(decimals);
    return {
        value,
        formattedValue,
        isAnimating,
        progress: (value - from) / (to - from)
    };
};
// Hook for animated percentage
export const useAnimatedPercentage = (percentage, options) => {
    const { value, formattedValue, isAnimating, progress } = useAnimatedCounter({
        ...options,
        to: percentage,
        decimals: options?.decimals ?? 1
    });
    return {
        value,
        formattedValue: `${formattedValue}%`,
        isAnimating,
        progress
    };
};
// Hook for animated currency
export const useAnimatedCurrency = (amount, options) => {
    const { currency = '$', ...counterOptions } = options || {};
    const { value, formattedValue, isAnimating, progress } = useAnimatedCounter({
        ...counterOptions,
        to: amount,
        decimals: counterOptions.decimals ?? 2
    });
    // Format with thousands separator
    const parts = formattedValue.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const formatted = parts.join('.');
    return {
        value,
        formattedValue: `${currency}${formatted}`,
        isAnimating,
        progress
    };
};
// Hook for batch animated counters
export const useAnimatedCounters = (counters) => {
    const results = counters.map(counter => useAnimatedCounter(counter));
    const isAnyAnimating = results.some(result => result.isAnimating);
    return {
        counters: results,
        isAnyAnimating
    };
};
// Hook for animated counter with auto-increment
export const useAutoIncrementCounter = (initialValue, incrementBy = 1, intervalMs = 1000, maxValue) => {
    const [currentValue, setCurrentValue] = useState(initialValue);
    const intervalRef = useRef();
    useEffect(() => {
        intervalRef.current = setInterval(() => {
            setCurrentValue(prev => {
                const next = prev + incrementBy;
                if (maxValue !== undefined && next > maxValue) {
                    return maxValue;
                }
                return next;
            });
        }, intervalMs);
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [incrementBy, intervalMs, maxValue]);
    const counter = useAnimatedCounter({
        to: currentValue,
        duration: intervalMs / 1000 * 0.8 // Slightly faster than interval
    });
    return {
        ...counter,
        currentValue,
        reset: () => setCurrentValue(initialValue),
        pause: () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        },
        resume: () => {
            intervalRef.current = setInterval(() => {
                setCurrentValue(prev => {
                    const next = prev + incrementBy;
                    if (maxValue !== undefined && next > maxValue) {
                        return maxValue;
                    }
                    return next;
                });
            }, intervalMs);
        }
    };
};
// Hook for animated counter with easing functions
export const useEasedCounter = (to, options) => {
    const { easingFunction, ...counterOptions } = options || {};
    // Default easing functions
    const easingFunctions = {
        easeInQuad: (t) => t * t,
        easeOutQuad: (t) => t * (2 - t),
        easeInOutQuad: (t) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
        easeInCubic: (t) => t * t * t,
        easeOutCubic: (t) => (--t) * t * t + 1,
        easeInOutCubic: (t) => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
        easeInElastic: (t) => {
            const c4 = (2 * Math.PI) / 3;
            return t === 0 ? 0 : t === 1 ? 1 : -Math.pow(2, 10 * t - 10) * Math.sin((t * 10 - 10.75) * c4);
        },
        easeOutElastic: (t) => {
            const c4 = (2 * Math.PI) / 3;
            return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
        },
        easeOutBounce: (t) => {
            const n1 = 7.5625;
            const d1 = 2.75;
            if (t < 1 / d1) {
                return n1 * t * t;
            }
            else if (t < 2 / d1) {
                return n1 * (t -= 1.5 / d1) * t + 0.75;
            }
            else if (t < 2.5 / d1) {
                return n1 * (t -= 2.25 / d1) * t + 0.9375;
            }
            else {
                return n1 * (t -= 2.625 / d1) * t + 0.984375;
            }
        }
    };
    const selectedEasing = easingFunction || easingFunctions.easeOutCubic;
    return useAnimatedCounter({
        ...counterOptions,
        to,
        onUpdate: (value) => {
            if (counterOptions.onUpdate) {
                const progress = counterOptions.from !== undefined
                    ? (value - counterOptions.from) / (to - counterOptions.from)
                    : value / to;
                const easedProgress = selectedEasing(Math.min(1, Math.max(0, progress)));
                const easedValue = counterOptions.from !== undefined
                    ? counterOptions.from + (to - counterOptions.from) * easedProgress
                    : to * easedProgress;
                counterOptions.onUpdate(easedValue);
            }
        }
    });
};
export default {
    useAnimatedCounter,
    useAnimatedPercentage,
    useAnimatedCurrency,
    useAnimatedCounters,
    useAutoIncrementCounter,
    useEasedCounter
};
