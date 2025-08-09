import { useEffect, useRef, useState, useCallback } from 'react';
import { useScroll, useTransform, useSpring } from 'framer-motion';
export const useSmoothScroll = (options = {}) => {
    const { duration = 800, offset = 0, easing = (t) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t, threshold = 0.1 } = options;
    const [isScrolling, setIsScrolling] = useState(false);
    const scrollTimeoutRef = useRef();
    const scrollToElement = useCallback((elementId) => {
        const element = document.getElementById(elementId);
        if (!element)
            return;
        setIsScrolling(true);
        const targetPosition = element.getBoundingClientRect().top + window.pageYOffset - offset;
        const startPosition = window.pageYOffset;
        const distance = targetPosition - startPosition;
        let startTime = null;
        const animation = (currentTime) => {
            if (startTime === null)
                startTime = currentTime;
            const timeElapsed = currentTime - startTime;
            const progress = Math.min(timeElapsed / duration, 1);
            window.scrollTo(0, startPosition + distance * easing(progress));
            if (timeElapsed < duration) {
                requestAnimationFrame(animation);
            }
            else {
                setIsScrolling(false);
            }
        };
        requestAnimationFrame(animation);
    }, [duration, offset, easing]);
    const scrollToTop = useCallback(() => {
        setIsScrolling(true);
        const startPosition = window.pageYOffset;
        let startTime = null;
        const animation = (currentTime) => {
            if (startTime === null)
                startTime = currentTime;
            const timeElapsed = currentTime - startTime;
            const progress = Math.min(timeElapsed / duration, 1);
            window.scrollTo(0, startPosition * (1 - easing(progress)));
            if (timeElapsed < duration) {
                requestAnimationFrame(animation);
            }
            else {
                setIsScrolling(false);
            }
        };
        requestAnimationFrame(animation);
    }, [duration, easing]);
    const scrollToPosition = useCallback((position) => {
        setIsScrolling(true);
        const startPosition = window.pageYOffset;
        const distance = position - startPosition;
        let startTime = null;
        const animation = (currentTime) => {
            if (startTime === null)
                startTime = currentTime;
            const timeElapsed = currentTime - startTime;
            const progress = Math.min(timeElapsed / duration, 1);
            window.scrollTo(0, startPosition + distance * easing(progress));
            if (timeElapsed < duration) {
                requestAnimationFrame(animation);
            }
            else {
                setIsScrolling(false);
            }
        };
        requestAnimationFrame(animation);
    }, [duration, easing]);
    // Detect scroll direction
    const [scrollDirection, setScrollDirection] = useState(null);
    const lastScrollY = useRef(0);
    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.pageYOffset;
            if (currentScrollY > lastScrollY.current) {
                setScrollDirection('down');
            }
            else if (currentScrollY < lastScrollY.current) {
                setScrollDirection('up');
            }
            lastScrollY.current = currentScrollY;
            // Clear timeout and set new one
            if (scrollTimeoutRef.current) {
                clearTimeout(scrollTimeoutRef.current);
            }
            scrollTimeoutRef.current = setTimeout(() => {
                setScrollDirection(null);
            }, 150);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', handleScroll);
            if (scrollTimeoutRef.current) {
                clearTimeout(scrollTimeoutRef.current);
            }
        };
    }, []);
    return {
        scrollToElement,
        scrollToTop,
        scrollToPosition,
        isScrolling,
        scrollDirection
    };
};
// Hook for parallax scrolling
export const useParallaxScroll = (speed = 0.5, offset = 0) => {
    const { scrollY } = useScroll();
    const y = useTransform(scrollY, (value) => value * speed + offset);
    const smoothY = useSpring(y, { stiffness: 100, damping: 30 });
    return { y: smoothY };
};
// Hook for scroll progress
export const useScrollProgress = () => {
    const { scrollYProgress } = useScroll();
    const [progress, setProgress] = useState(0);
    useEffect(() => {
        const unsubscribe = scrollYProgress.onChange((value) => {
            setProgress(value);
        });
        return unsubscribe;
    }, [scrollYProgress]);
    return { progress, scrollYProgress };
};
// Hook for element visibility on scroll
export const useScrollVisibility = (threshold = 0.1, rootMargin = '0px') => {
    const ref = useRef(null);
    const [isVisible, setIsVisible] = useState(false);
    const [hasBeenVisible, setHasBeenVisible] = useState(false);
    useEffect(() => {
        const element = ref.current;
        if (!element)
            return;
        const observer = new IntersectionObserver(([entry]) => {
            const visible = entry.isIntersecting;
            setIsVisible(visible);
            if (visible && !hasBeenVisible) {
                setHasBeenVisible(true);
            }
        }, { threshold, rootMargin });
        observer.observe(element);
        return () => {
            observer.disconnect();
        };
    }, [threshold, rootMargin, hasBeenVisible]);
    return { ref, isVisible, hasBeenVisible };
};
// Hook for infinite scroll
export const useInfiniteScroll = (callback, options = {}) => {
    const { threshold = 0.1, rootMargin = '100px', hasMore = true } = options;
    const observerRef = useRef(null);
    const [isLoading, setIsLoading] = useState(false);
    useEffect(() => {
        const element = observerRef.current;
        if (!element || !hasMore || isLoading)
            return;
        const observer = new IntersectionObserver(async ([entry]) => {
            if (entry.isIntersecting && hasMore && !isLoading) {
                setIsLoading(true);
                await callback();
                setIsLoading(false);
            }
        }, { threshold, rootMargin });
        observer.observe(element);
        return () => {
            observer.disconnect();
        };
    }, [callback, threshold, rootMargin, hasMore, isLoading]);
    return { observerRef, isLoading };
};
// Hook for scroll-based animations
export const useScrollAnimation = (startValue, endValue, scrollRange = [0, 1]) => {
    const { scrollYProgress } = useScroll();
    const value = useTransform(scrollYProgress, scrollRange, [startValue, endValue]);
    return value;
};
// Hook for sticky element behavior
export const useSticky = (offset = 0) => {
    const ref = useRef(null);
    const [isSticky, setIsSticky] = useState(false);
    const [originalPosition, setOriginalPosition] = useState(0);
    useEffect(() => {
        const element = ref.current;
        if (!element)
            return;
        // Get the original position of the element
        const rect = element.getBoundingClientRect();
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        setOriginalPosition(rect.top + scrollTop - offset);
        const handleScroll = () => {
            const scrollPosition = window.pageYOffset;
            setIsSticky(scrollPosition > originalPosition);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll(); // Check initial state
        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, [offset, originalPosition]);
    return { ref, isSticky };
};
// Hook for scroll snap behavior
export const useScrollSnap = (snapPoints) => {
    const [currentSnapIndex, setCurrentSnapIndex] = useState(0);
    const isSnapping = useRef(false);
    const snapToPoint = useCallback((index) => {
        if (index < 0 || index >= snapPoints.length || isSnapping.current)
            return;
        isSnapping.current = true;
        const targetPosition = snapPoints[index];
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
        setCurrentSnapIndex(index);
        setTimeout(() => {
            isSnapping.current = false;
        }, 1000);
    }, [snapPoints]);
    const snapToNext = useCallback(() => {
        snapToPoint(Math.min(currentSnapIndex + 1, snapPoints.length - 1));
    }, [currentSnapIndex, snapToPoint, snapPoints.length]);
    const snapToPrevious = useCallback(() => {
        snapToPoint(Math.max(currentSnapIndex - 1, 0));
    }, [currentSnapIndex, snapToPoint]);
    useEffect(() => {
        const handleScroll = () => {
            if (isSnapping.current)
                return;
            const scrollPosition = window.pageYOffset;
            const windowHeight = window.innerHeight;
            const scrollCenter = scrollPosition + windowHeight / 2;
            // Find the closest snap point
            let closestIndex = 0;
            let closestDistance = Math.abs(snapPoints[0] - scrollCenter);
            snapPoints.forEach((point, index) => {
                const distance = Math.abs(point - scrollCenter);
                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestIndex = index;
                }
            });
            if (closestIndex !== currentSnapIndex) {
                setCurrentSnapIndex(closestIndex);
            }
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [snapPoints, currentSnapIndex]);
    return {
        currentSnapIndex,
        snapToPoint,
        snapToNext,
        snapToPrevious
    };
};
export default useSmoothScroll;
