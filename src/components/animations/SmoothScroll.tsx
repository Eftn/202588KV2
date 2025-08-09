import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { motion, useScroll, useSpring, useTransform, useInView } from 'framer-motion';

// Smooth scroll container
export const SmoothScrollContainer = styled(motion.div)`
  position: relative;
  overflow-y: auto;
  height: 100%;
  scroll-behavior: smooth;
  
  /* Custom scrollbar */
  &::-webkit-scrollbar {
    width: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: ${props => props.theme.colors.gray100};
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: ${props => props.theme.colors.gray500};
    border-radius: 4px;
    transition: background 0.3s ease;
    
    &:hover {
      background: ${props => props.theme.colors.gray700};
    }
  }
`;

// Parallax section component
export const ParallaxSection = styled(motion.section)<{ speed?: number }>`
  position: relative;
  width: 100%;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
`;

// Fade in on scroll component
export const FadeInOnScroll = styled(motion.div)`
  opacity: 0;
  transform: translateY(50px);
`;

// Sticky element component
export const StickyElement = styled(motion.div)<{ top?: string }>`
  position: sticky;
  top: ${props => props.top || '0'};
  z-index: 10;
`;

// Progress indicator component
export const ScrollProgressBar = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: ${props => props.theme.colors.primary};
  transform-origin: 0%;
  z-index: 1000;
`;

// Smooth scroll hook
export const useSmoothScroll = (options?: {
  duration?: number;
  offset?: number;
  easing?: (t: number) => number;
}) => {
  const {
    duration = 800,
    offset = 0,
    easing = (t: number) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t
  } = options || {};

  const scrollToElement = (elementId: string) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    const targetPosition = element.getBoundingClientRect().top + window.pageYOffset - offset;
    const startPosition = window.pageYOffset;
    const distance = targetPosition - startPosition;
    let startTime: number | null = null;

    const animation = (currentTime: number) => {
      if (startTime === null) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);
      
      window.scrollTo(0, startPosition + distance * easing(progress));

      if (timeElapsed < duration) {
        requestAnimationFrame(animation);
      }
    };

    requestAnimationFrame(animation);
  };

  const scrollToTop = () => {
    const startPosition = window.pageYOffset;
    let startTime: number | null = null;

    const animation = (currentTime: number) => {
      if (startTime === null) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);
      
      window.scrollTo(0, startPosition * (1 - easing(progress)));

      if (timeElapsed < duration) {
        requestAnimationFrame(animation);
      }
    };

    requestAnimationFrame(animation);
  };

  return { scrollToElement, scrollToTop };
};

// Parallax scroll component
interface ParallaxScrollProps {
  children: React.ReactNode;
  speed?: number;
  offset?: number;
}

export const ParallaxScroll: React.FC<ParallaxScrollProps> = ({ 
  children, 
  speed = 0.5,
  offset = 0 
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset * speed]);

  return (
    <motion.div ref={ref} style={{ y }}>
      {children}
    </motion.div>
  );
};

// Scroll reveal component
interface ScrollRevealProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  threshold?: number;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  delay = 0,
  duration = 0.6,
  threshold = 0.1
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { 
    once: true,
    amount: threshold 
  });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
      transition={{ duration, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
};

// Scroll progress indicator
export const ScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return <ScrollProgressBar style={{ scaleX }} />;
};

// Scroll to top button
const ScrollToTopButton = styled(motion.button)`
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 999;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
  }
  
  svg {
    width: 24px;
    height: 24px;
  }
`;

export const ScrollToTop: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const { scrollToTop } = useSmoothScroll();

  useEffect(() => {
    const toggleVisibility = () => {
      setIsVisible(window.pageYOffset > 300);
    };

    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  return (
    <ScrollToTopButton
      initial={{ opacity: 0, scale: 0 }}
      animate={{ 
        opacity: isVisible ? 1 : 0,
        scale: isVisible ? 1 : 0
      }}
      transition={{ duration: 0.3 }}
      onClick={scrollToTop}
      style={{ pointerEvents: isVisible ? 'auto' : 'none' }}
    >
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z" />
      </svg>
    </ScrollToTopButton>
  );
};

// Infinite scroll component
interface InfiniteScrollProps {
  children: React.ReactNode;
  onLoadMore: () => void;
  hasMore: boolean;
  loader?: React.ReactNode;
  threshold?: number;
}

export const InfiniteScroll: React.FC<InfiniteScrollProps> = ({
  children,
  onLoadMore,
  hasMore,
  loader,
  threshold = 100
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = async () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      
      if (scrollHeight - scrollTop - clientHeight < threshold && hasMore && !isLoading) {
        setIsLoading(true);
        await onLoadMore();
        setIsLoading(false);
      }
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, [onLoadMore, hasMore, isLoading, threshold]);

  return (
    <SmoothScrollContainer ref={containerRef}>
      {children}
      {isLoading && loader}
    </SmoothScrollContainer>
  );
};

// Scroll snap container
export const ScrollSnapContainer = styled.div`
  height: 100vh;
  overflow-y: scroll;
  scroll-snap-type: y mandatory;
  scroll-behavior: smooth;
  
  &::-webkit-scrollbar {
    display: none;
  }
`;

export const ScrollSnapSection = styled.section`
  height: 100vh;
  scroll-snap-align: start;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
`;

// Horizontal scroll component
export const HorizontalScrollContainer = styled(motion.div)`
  display: flex;
  overflow-x: auto;
  scroll-behavior: smooth;
  gap: 1rem;
  padding: 1rem 0;
  
  &::-webkit-scrollbar {
    height: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: ${props => props.theme.colors.gray100};
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: ${props => props.theme.colors.gray500};
    border-radius: 4px;
  }
  
  /* Hide scrollbar for Firefox */
  scrollbar-width: thin;
  scrollbar-color: ${props => props.theme.colors.gray500} ${props => props.theme.colors.gray100};
`;

// Scroll-triggered animation variants
export const scrollAnimationVariants = {
  hidden: {
    opacity: 0,
    y: 50
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut"
    }
  }
};

// Stagger children on scroll
export const staggerScrollVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
};

export const staggerItemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut"
    }
  }
};

// Export all smooth scroll utilities
export const SmoothScroll = {
  SmoothScrollContainer,
  ParallaxSection,
  FadeInOnScroll,
  StickyElement,
  ScrollProgressBar,
  ParallaxScroll,
  ScrollReveal,
  ScrollProgress,
  ScrollToTop,
  InfiniteScroll,
  ScrollSnapContainer,
  ScrollSnapSection,
  HorizontalScrollContainer,
  useSmoothScroll,
  variants: {
    scrollAnimation: scrollAnimationVariants,
    staggerScroll: staggerScrollVariants,
    staggerItem: staggerItemVariants
  }
};

export default SmoothScroll;