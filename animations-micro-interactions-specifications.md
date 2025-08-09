# Animations & Micro-Interactions Specifications

## 1. Core Animation Principles

### Performance Guidelines
- All animations must run at 60 FPS
- Use CSS transforms and opacity for best performance
- Leverage GPU acceleration with `will-change` property
- Implement reduced motion support for accessibility
- Keep animation durations between 200-400ms for optimal UX

### Animation Library
```typescript
// Framer Motion configuration
export const animationConfig = {
  spring: {
    type: "spring",
    stiffness: 300,
    damping: 30
  },
  ease: {
    type: "tween",
    ease: "easeInOut",
    duration: 0.3
  },
  bounce: {
    type: "spring",
    stiffness: 400,
    damping: 10
  }
};
```

## 2. Page Transitions

### Route Transitions
```typescript
// Page transition variants
export const pageVariants = {
  initial: {
    opacity: 0,
    x: -20
  },
  in: {
    opacity: 1,
    x: 0
  },
  out: {
    opacity: 0,
    x: 20
  }
};

export const pageTransition = {
  type: "tween",
  ease: "anticipate",
  duration: 0.4
};
```

### Dashboard Switch Animation
```typescript
// Smooth dashboard switching
export const dashboardSwitchVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 1000 : -1000,
    opacity: 0
  }),
  center: {
    zIndex: 1,
    x: 0,
    opacity: 1
  },
  exit: (direction: number) => ({
    zIndex: 0,
    x: direction < 0 ? 1000 : -1000,
    opacity: 0
  })
};
```

## 3. Component Micro-Interactions

### KPI Cards
```typescript
// KPI Card animations
export const KPICardAnimation = {
  // Hover effect
  hover: {
    scale: 1.02,
    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
    transition: { duration: 0.2 }
  },
  
  // Value change animation
  valueUpdate: {
    initial: { scale: 1.2, color: "#3B82F6" },
    animate: { scale: 1, color: "#111827" },
    transition: { duration: 0.6, ease: "easeOut" }
  },
  
  // Trend arrow animation
  trendArrow: {
    positive: {
      y: [0, -5, 0],
      transition: { duration: 1, repeat: Infinity, repeatDelay: 2 }
    },
    negative: {
      y: [0, 5, 0],
      transition: { duration: 1, repeat: Infinity, repeatDelay: 2 }
    }
  }
};

// Skeleton loading animation
export const skeletonPulse = keyframes`
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
`;
```

### Button Interactions
```typescript
// Button animations
export const buttonVariants = {
  idle: {
    scale: 1,
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
  },
  hover: {
    scale: 1.05,
    boxShadow: "0 4px 8px rgba(0,0,0,0.15)",
    transition: { duration: 0.2 }
  },
  tap: {
    scale: 0.95,
    boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
    transition: { duration: 0.1 }
  },
  loading: {
    opacity: 0.7,
    cursor: "not-allowed"
  }
};

// Ripple effect on click
export const RippleEffect = styled.span<{ x: number; y: number }>`
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.5);
  transform: translate(-50%, -50%);
  pointer-events: none;
  left: ${props => props.x}px;
  top: ${props => props.y}px;
  animation: ${keyframes`
    0% {
      width: 0;
      height: 0;
      opacity: 1;
    }
    100% {
      width: 500px;
      height: 500px;
      opacity: 0;
    }
  `} 0.6s ease-out;
`;
```

### Data Table Interactions
```typescript
// Table row animations
export const tableRowVariants = {
  hidden: {
    opacity: 0,
    x: -20
  },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: i * 0.05,
      duration: 0.3
    }
  }),
  hover: {
    backgroundColor: "rgba(59, 130, 246, 0.05)",
    transition: { duration: 0.2 }
  },
  selected: {
    backgroundColor: "rgba(59, 130, 246, 0.1)",
    borderLeft: "3px solid #3B82F6"
  }
};

// Sort animation
export const sortIconAnimation = {
  inactive: { opacity: 0.3, rotate: 0 },
  ascending: { opacity: 1, rotate: 0 },
  descending: { opacity: 1, rotate: 180 },
  transition: { duration: 0.3 }
};
```

## 4. Chart & Visualization Animations

### Chart Entry Animations
```typescript
// Line chart animation
export const lineChartAnimation = {
  initial: { pathLength: 0, opacity: 0 },
  animate: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 2, ease: "easeInOut" },
      opacity: { duration: 0.5 }
    }
  }
};

// Bar chart stagger animation
export const barChartAnimation = {
  container: {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  },
  bar: {
    hidden: { scaleY: 0, originY: 1 },
    show: {
      scaleY: 1,
      transition: {
        duration: 0.4,
        ease: "easeOut"
      }
    }
  }
};

// Pie chart animation
export const pieChartAnimation = {
  initial: { scale: 0, rotate: -90 },
  animate: {
    scale: 1,
    rotate: 0,
    transition: {
      duration: 0.8,
      ease: "easeOut"
    }
  }
};
```

### Heatmap Interactions
```typescript
// Heatmap cell interactions
export const heatmapCellVariants = {
  initial: { scale: 0, opacity: 0 },
  animate: (i: number) => ({
    scale: 1,
    opacity: 1,
    transition: {
      delay: i * 0.002,
      duration: 0.3,
      ease: "easeOut"
    }
  }),
  hover: {
    scale: 1.1,
    zIndex: 10,
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
    transition: { duration: 0.2 }
  }
};

// Tooltip animation
export const tooltipVariants = {
  hidden: {
    opacity: 0,
    scale: 0.8,
    y: 10
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.2,
      ease: "easeOut"
    }
  }
};
```

## 5. Loading & Progress Animations

### Loading States
```typescript
// Spinner animation
export const spinnerAnimation = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

// Dots loading animation
export const dotsAnimation = {
  dot: {
    y: [0, -10, 0],
    transition: {
      duration: 0.6,
      repeat: Infinity,
      ease: "easeInOut"
    }
  },
  container: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

// Progress bar animation
export const progressBarAnimation = {
  initial: { scaleX: 0, originX: 0 },
  animate: (progress: number) => ({
    scaleX: progress / 100,
    transition: {
      duration: 0.5,
      ease: "easeOut"
    }
  })
};
```

### Skeleton Screens
```typescript
// Skeleton loading animation
export const SkeletonPulse = styled.div`
  background: linear-gradient(
    90deg,
    #f0f0f0 25%,
    #e0e0e0 50%,
    #f0f0f0 75%
  );
  background-size: 200% 100%;
  animation: ${skeletonPulse} 1.5s infinite;
`;

// Content reveal animation
export const contentRevealVariants = {
  loading: {
    opacity: 0,
    filter: "blur(10px)"
  },
  loaded: {
    opacity: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.4,
      ease: "easeOut"
    }
  }
};
```

## 6. Notification & Feedback Animations

### Toast Notifications
```typescript
// Toast animation variants
export const toastVariants = {
  initial: {
    opacity: 0,
    y: 50,
    scale: 0.3
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.4,
      ease: "easeOut"
    }
  },
  exit: {
    opacity: 0,
    scale: 0.5,
    transition: {
      duration: 0.2,
      ease: "easeIn"
    }
  }
};

// Success checkmark animation
export const checkmarkAnimation = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 0.4, ease: "easeInOut" },
      opacity: { duration: 0.1 }
    }
  }
};
```

### Modal Animations
```typescript
// Modal backdrop and content
export const modalVariants = {
  backdrop: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.3 }
    }
  },
  modal: {
    hidden: {
      opacity: 0,
      scale: 0.7,
      y: 20
    },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        type: "spring",
        damping: 25,
        stiffness: 300
      }
    }
  }
};
```

## 7. Navigation Animations

### Sidebar Interactions
```typescript
// Sidebar menu animations
export const sidebarVariants = {
  open: {
    x: 0,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 30
    }
  },
  closed: {
    x: -280,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 30
    }
  }
};

// Menu item hover effect
export const menuItemVariants = {
  idle: {
    backgroundColor: "transparent",
    paddingLeft: "16px"
  },
  hover: {
    backgroundColor: "rgba(59, 130, 246, 0.1)",
    paddingLeft: "24px",
    transition: { duration: 0.2 }
  },
  active: {
    backgroundColor: "rgba(59, 130, 246, 0.2)",
    borderLeft: "4px solid #3B82F6"
  }
};
```

### Breadcrumb Animation
```typescript
// Breadcrumb trail animation
export const breadcrumbVariants = {
  container: {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  },
  item: {
    hidden: { opacity: 0, x: -10 },
    show: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.3 }
    }
  }
};
```

## 8. AI Assistant Animations

### Chat Interface
```typescript
// Message bubble animations
export const messageVariants = {
  initial: {
    opacity: 0,
    y: 20,
    scale: 0.8
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.3,
      ease: "easeOut"
    }
  }
};

// Typing indicator
export const typingIndicatorVariants = {
  dot: {
    y: [0, -5, 0],
    opacity: [0.5, 1, 0.5],
    transition: {
      duration: 0.6,
      repeat: Infinity,
      ease: "easeInOut"
    }
  },
  container: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

// AI thinking animation
export const aiThinkingAnimation = keyframes`
  0%, 100% {
    transform: scale(1) rotate(0deg);
    opacity: 0.5;
  }
  50% {
    transform: scale(1.1) rotate(180deg);
    opacity: 1;
  }
`;
```

## 9. Gesture Animations

### Drag and Drop
```typescript
// Draggable item animations
export const draggableVariants = {
  idle: {
    scale: 1,
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
  },
  drag: {
    scale: 1.05,
    boxShadow: "0 8px 16px rgba(0,0,0,0.2)",
    cursor: "grabbing"
  }
};

// Drop zone animation
export const dropZoneVariants = {
  idle: {
    backgroundColor: "transparent",
    borderColor: "#D1D5DB"
  },
  active: {
    backgroundColor: "rgba(59, 130, 246, 0.05)",
    borderColor: "#3B82F6",
    borderStyle: "dashed",
    transition: { duration: 0.2 }
  }
};
```

### Swipe Gestures
```typescript
// Swipeable card animation
export const swipeableVariants = {
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({
    x: direction > 0 ? 200 : -200,
    opacity: 0,
    transition: { duration: 0.3 }
  })
};
```

## 10. Performance Optimizations

### Reduced Motion Support
```typescript
// Respect user preferences
export const useReducedMotion = () => {
  const [reducedMotion, setReducedMotion] = useState(false);
  
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    
    const handleChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };
    
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);
  
  return reducedMotion;
};

// Conditional animation wrapper
export const AnimationWrapper: React.FC<{ children: ReactNode }> = ({ children }) => {
  const reducedMotion = useReducedMotion();
  
  if (reducedMotion) {
    return <>{children}</>;
  }
  
  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {children}
    </motion.div>
  );
};
```

### GPU Acceleration
```css
/* Force GPU acceleration for smooth animations */
.animated-element {
  will-change: transform, opacity;
  transform: translateZ(0);
  backface-visibility: hidden;
  perspective: 1000px;
}

/* Remove will-change after animation */
.animation-complete {
  will-change: auto;
}
```

## Implementation Checklist

### New Animation Tasks:
1. [ ] Install Framer Motion animation library
2. [ ] Create animation constants and variants file
3. [ ] Implement page transition wrapper component
4. [ ] Add hover effects to all interactive elements
5. [ ] Create loading skeleton components
6. [ ] Build animated toast notification system
7. [ ] Implement chart entry animations
8. [ ] Add micro-interactions to buttons and cards
9. [ ] Create smooth scroll animations
10. [ ] Build gesture-based interactions
11. [ ] Add parallax effects to dashboards
12. [ ] Implement reduced motion support
13. [ ] Create animated number counters
14. [ ] Add ripple effects to clickable elements
15. [ ] Build smooth accordion animations