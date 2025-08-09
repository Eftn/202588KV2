import { useRef, useState, useEffect } from 'react';
import { useScroll, useTransform, useSpring, MotionValue, useMotionValue } from 'framer-motion';

// Parallax configuration
export interface ParallaxConfig {
  offset?: number;
  speed?: number;
  springConfig?: {
    stiffness?: number;
    damping?: number;
  };
}

// Basic parallax hook
export const useParallax = (config: ParallaxConfig = {}) => {
  const { offset = 50, speed = 0.5, springConfig = { stiffness: 100, damping: 30 } } = config;
  const ref = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], [-offset * speed, offset * speed]);
  const springY = useSpring(y, springConfig);

  return {
    ref,
    y: springY,
    scrollYProgress
  };
};

// Mouse parallax hook
export const useMouseParallax = (multiplier: number = 0.1) => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  
  const springConfig = { damping: 25, stiffness: 150 };
  const x = useSpring(mouseX, springConfig);
  const y = useSpring(mouseY, springConfig);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      
      mouseX.set((clientX - centerX) * multiplier);
      mouseY.set((clientY - centerY) * multiplier);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY, multiplier]);

  return { x, y };
};

// Tilt parallax hook
export const useTiltParallax = (tiltAmount: number = 10) => {
  const ref = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const x = (e.clientX - centerX) / (rect.width / 2);
    const y = (e.clientY - centerY) / (rect.height / 2);

    setRotation({
      x: -y * tiltAmount,
      y: x * tiltAmount
    });
  };

  const handleMouseLeave = () => {
    setRotation({ x: 0, y: 0 });
  };

  return {
    ref,
    rotateX: rotation.x,
    rotateY: rotation.y,
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave
  };
};

// Scroll-based parallax layers
export const useParallaxLayers = (layerConfigs: Array<{ speed: number; offset?: number }>) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const layers = layerConfigs.map(config => {
    const y = useTransform(
      scrollYProgress,
      [0, 1],
      [0, (config.offset || 100) * config.speed]
    );
    return useSpring(y, { stiffness: 100, damping: 30 });
  });

  return {
    containerRef,
    layers,
    scrollYProgress
  };
};

// Floating animation hook
export const useFloatingAnimation = (
  floatRange: number = 20,
  duration: number = 3
) => {
  return {
    animate: {
      y: [-floatRange, floatRange, -floatRange]
    },
    transition: {
      duration,
      repeat: Infinity,
      ease: "easeInOut"
    }
  };
};

// Scroll progress hook
export const useScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleY = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  
  return {
    scrollYProgress,
    scaleY
  };
};

// Viewport-based parallax
export const useViewportParallax = (
  startOffset: string = "0 1",
  endOffset: string = "1 0",
  outputRange: number[] = [0, 100]
) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: [startOffset as any, endOffset as any]
  });

  const y = useTransform(scrollYProgress, [0, 1], outputRange);
  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [0, 1, 0]);

  return {
    ref,
    y,
    opacity,
    scrollYProgress
  };
};

// Combined parallax effects
export const useAdvancedParallax = (config: {
  enableMouse?: boolean;
  enableScroll?: boolean;
  enableTilt?: boolean;
  mouseMultiplier?: number;
  scrollOffset?: number;
  tiltAmount?: number;
}) => {
  const {
    enableMouse = true,
    enableScroll = true,
    enableTilt = true,
    mouseMultiplier = 0.1,
    scrollOffset = 50,
    tiltAmount = 10
  } = config;

  const mouseParallax = enableMouse ? useMouseParallax(mouseMultiplier) : { x: 0, y: 0 };
  const scrollParallax = enableScroll ? useParallax({ offset: scrollOffset }) : { ref: null, y: 0 };
  const tiltParallax = enableTilt ? useTiltParallax(tiltAmount) : {
    ref: null,
    rotateX: 0,
    rotateY: 0,
    onMouseMove: () => {},
    onMouseLeave: () => {}
  };

  return {
    ref: scrollParallax.ref || tiltParallax.ref,
    x: mouseParallax.x,
    y: enableScroll ? scrollParallax.y : mouseParallax.y,
    rotateX: tiltParallax.rotateX,
    rotateY: tiltParallax.rotateY,
    handlers: {
      onMouseMove: tiltParallax.onMouseMove,
      onMouseLeave: tiltParallax.onMouseLeave
    }
  };
};

// Performance-optimized parallax
export const useOptimizedParallax = (config: ParallaxConfig = {}) => {
  const [isInView, setIsInView] = useState(false);
  const parallax = useParallax(config);

  useEffect(() => {
    if (!parallax.ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.1 }
    );

    observer.observe(parallax.ref.current);
    return () => observer.disconnect();
  }, [parallax.ref]);

  return {
    ...parallax,
    isInView,
    shouldAnimate: isInView
  };
};

// Parallax with fade
export const useParallaxFade = (config: ParallaxConfig = {}) => {
  const parallax = useParallax(config);
  const opacity = useTransform(parallax.scrollYProgress, [0, 0.5, 1], [0, 1, 0]);

  return {
    ...parallax,
    opacity
  };
};

export default {
  useParallax,
  useMouseParallax,
  useTiltParallax,
  useParallaxLayers,
  useFloatingAnimation,
  useScrollProgress,
  useViewportParallax,
  useAdvancedParallax,
  useOptimizedParallax,
  useParallaxFade
};