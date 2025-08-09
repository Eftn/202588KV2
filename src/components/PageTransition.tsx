import React, { ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { pageTransitionVariants, useReducedMotion } from '../utils/animations';
import './PageTransition.css';

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

export const PageTransition: React.FC<PageTransitionProps> = ({ children, className }) => {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  // Use simpler animations if user prefers reduced motion
  const variants = prefersReducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      }
    : pageTransitionVariants;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial="initial"
        animate="animate"
        exit="exit"
        variants={variants}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

// Higher-order component for wrapping pages with transitions
export const withPageTransition = <P extends object>(
  Component: React.ComponentType<P>
): React.FC<P> => {
  return (props: P) => (
    <PageTransition>
      <Component {...props} />
    </PageTransition>
  );
};

// Layout wrapper for consistent page structure with transitions
interface PageLayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
  className?: string;
}

export const PageLayout: React.FC<PageLayoutProps> = ({
  children,
  title,
  description,
  className = '',
}) => {
  return (
    <PageTransition className={`page-layout ${className}`}>
      <div className="page-content">
        {(title || description) && (
          <motion.header
            className="page-header"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            {title && <h1 className="page-title">{title}</h1>}
            {description && <p className="page-description">{description}</p>}
          </motion.header>
        )}
        <motion.main
          className="page-main"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {children}
        </motion.main>
      </div>
    </PageTransition>
  );
};

// Animated route component for smooth transitions
interface AnimatedRouteProps {
  children: ReactNode;
  condition?: boolean;
}

export const AnimatedRoute: React.FC<AnimatedRouteProps> = ({ 
  children, 
  condition = true 
}) => {
  if (!condition) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
};

// Section transition for content within pages
interface SectionTransitionProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export const SectionTransition: React.FC<SectionTransitionProps> = ({
  children,
  delay = 0,
  className = '',
}) => {
  return (
    <motion.section
      className={`section-transition ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
    >
      {children}
    </motion.section>
  );
};

// Staggered children animation wrapper
interface StaggerChildrenProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
}

export const StaggerChildren: React.FC<StaggerChildrenProps> = ({
  children,
  className = '',
  staggerDelay = 0.1,
}) => {
  return (
    <motion.div
      className={`stagger-container ${className}`}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
    >
      {React.Children.map(children, (child, index) => (
        <motion.div
          key={index}
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { duration: 0.3 },
            },
          }}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
};

// Fade transition component
interface FadeTransitionProps {
  children: ReactNode;
  show: boolean;
  duration?: number;
  className?: string;
}

export const FadeTransition: React.FC<FadeTransitionProps> = ({
  children,
  show,
  duration = 0.3,
  className = '',
}) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className={`fade-transition ${className}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Slide transition component
type SlideDirection = 'left' | 'right' | 'up' | 'down';

interface SlideTransitionProps {
  children: ReactNode;
  show: boolean;
  direction?: SlideDirection;
  distance?: number;
  duration?: number;
  className?: string;
}

export const SlideTransition: React.FC<SlideTransitionProps> = ({
  children,
  show,
  direction = 'left',
  distance = 100,
  duration = 0.3,
  className = '',
}) => {
  const getInitialPosition = () => {
    switch (direction) {
      case 'left':
        return { x: -distance, y: 0 };
      case 'right':
        return { x: distance, y: 0 };
      case 'up':
        return { x: 0, y: -distance };
      case 'down':
        return { x: 0, y: distance };
    }
  };

  const initialPosition = getInitialPosition();

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className={`slide-transition ${className}`}
          initial={{ ...initialPosition, opacity: 0 }}
          animate={{ x: 0, y: 0, opacity: 1 }}
          exit={{ ...initialPosition, opacity: 0 }}
          transition={{ duration }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Export all transition components
export default {
  PageTransition,
  withPageTransition,
  PageLayout,
  AnimatedRoute,
  SectionTransition,
  StaggerChildren,
  FadeTransition,
  SlideTransition,
};