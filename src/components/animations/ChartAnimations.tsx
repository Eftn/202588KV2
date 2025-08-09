import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styled from 'styled-components';

// Chart animation variants
export const chartVariants = {
  hidden: {
    opacity: 0,
    scale: 0.8,
    transition: { duration: 0.3 }
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: 'easeOut',
      staggerChildren: 0.1
    }
  },
  exit: {
    opacity: 0,
    scale: 0.8,
    transition: { duration: 0.3 }
  }
};

// Bar chart animation variants
export const barVariants = {
  hidden: {
    scaleY: 0,
    opacity: 0
  },
  visible: (custom: number) => ({
    scaleY: 1,
    opacity: 1,
    transition: {
      delay: custom * 0.05,
      duration: 0.5,
      ease: 'easeOut'
    }
  })
};

// Line chart animation variants
export const lineVariants = {
  hidden: {
    pathLength: 0,
    opacity: 0
  },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 1.5, ease: 'easeInOut' },
      opacity: { duration: 0.3 }
    }
  }
};

// Pie chart animation variants
export const pieVariants = {
  hidden: {
    scale: 0,
    rotate: -180,
    opacity: 0
  },
  visible: (custom: number) => ({
    scale: 1,
    rotate: 0,
    opacity: 1,
    transition: {
      delay: custom * 0.1,
      duration: 0.6,
      ease: 'backOut'
    }
  })
};

// Dot animation for scatter plots
export const dotVariants = {
  hidden: {
    scale: 0,
    opacity: 0
  },
  visible: (custom: { delay: number }) => ({
    scale: 1,
    opacity: 1,
    transition: {
      delay: custom.delay,
      duration: 0.3,
      type: 'spring',
      stiffness: 200
    }
  }),
  hover: {
    scale: 1.5,
    transition: { duration: 0.2 }
  }
};

// Animated bar component
export const AnimatedBar = styled(motion.rect)`
  transform-origin: bottom;
  cursor: pointer;
  
  &:hover {
    filter: brightness(1.1);
  }
`;

// Animated line component
export const AnimatedLine = styled(motion.path)`
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
`;

// Animated circle component for dots
export const AnimatedDot = styled(motion.circle)`
  cursor: pointer;
  
  &:hover {
    filter: brightness(1.2);
  }
`;

// Chart container with stagger animation
export const ChartContainer = styled(motion.div)`
  position: relative;
  width: 100%;
  height: 100%;
`;

// Animated axis component
export const AnimatedAxis = styled(motion.g)`
  opacity: 0;
`;

export const axisVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.5,
      ease: 'easeOut'
    }
  }
};

// Grid lines animation
export const gridLineVariants = {
  hidden: { opacity: 0, scaleX: 0 },
  visible: {
    opacity: 0.2,
    scaleX: 1,
    transition: {
      duration: 0.3,
      ease: 'easeOut'
    }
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
      ease: 'easeOut'
    }
  }
};

// Legend animation
export const legendVariants = {
  hidden: { opacity: 0, x: 20 },
  visible: (custom: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: custom * 0.1,
      duration: 0.3
    }
  })
};

// Animated chart wrapper component
interface AnimatedChartWrapperProps {
  children: React.ReactNode;
  type?: 'bar' | 'line' | 'pie' | 'scatter' | 'area';
  delay?: number;
}

export const AnimatedChartWrapper: React.FC<AnimatedChartWrapperProps> = ({
  children,
  type = 'bar',
  delay = 0
}) => {
  const delayedVariants = {
    ...chartVariants,
    visible: {
      ...chartVariants.visible,
      transition: {
        ...chartVariants.visible.transition,
        delay
      }
    }
  };

  return (
    <AnimatePresence mode="wait">
      <ChartContainer
        variants={delayedVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        {children}
      </ChartContainer>
    </AnimatePresence>
  );
};

// Bar chart animation component
interface AnimatedBarChartProps {
  data: Array<{ value: number; label: string; color: string }>;
  width: number;
  height: number;
  barWidth?: number;
}

export const AnimatedBarChart: React.FC<AnimatedBarChartProps> = ({
  data,
  width,
  height,
  barWidth = 40
}) => {
  const maxValue = Math.max(...data.map(d => d.value));
  const barSpacing = (width - barWidth * data.length) / (data.length + 1);

  return (
    <svg width={width} height={height}>
      <AnimatedAxis variants={axisVariants} initial="hidden" animate="visible">
        <line x1={0} y1={height} x2={width} y2={height} stroke="#e0e0e0" strokeWidth={2} />
        <line x1={0} y1={0} x2={0} y2={height} stroke="#e0e0e0" strokeWidth={2} />
      </AnimatedAxis>
      
      {data.map((item, index) => {
        const barHeight = (item.value / maxValue) * (height - 20);
        const x = barSpacing + index * (barWidth + barSpacing);
        const y = height - barHeight;

        return (
          <AnimatedBar
            key={item.label}
            x={x}
            y={y}
            width={barWidth}
            height={barHeight}
            fill={item.color}
            variants={barVariants}
            initial="hidden"
            animate="visible"
            custom={index}
            whileHover={{ scaleY: 1.05 }}
            style={{ originY: 1 }}
          />
        );
      })}
    </svg>
  );
};

// Line chart animation component
interface AnimatedLineChartProps {
  data: Array<{ x: number; y: number }>;
  width: number;
  height: number;
  color?: string;
  strokeWidth?: number;
}

export const AnimatedLineChart: React.FC<AnimatedLineChartProps> = ({
  data,
  width,
  height,
  color = '#3b82f6',
  strokeWidth = 3
}) => {
  const maxY = Math.max(...data.map(d => d.y));
  const maxX = Math.max(...data.map(d => d.x));

  const pathData = data
    .map((point, index) => {
      const x = (point.x / maxX) * width;
      const y = height - (point.y / maxY) * height;
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');

  return (
    <svg width={width} height={height}>
      <AnimatedAxis variants={axisVariants} initial="hidden" animate="visible">
        <line x1={0} y1={height} x2={width} y2={height} stroke="#e0e0e0" strokeWidth={2} />
        <line x1={0} y1={0} x2={0} y2={height} stroke="#e0e0e0" strokeWidth={2} />
      </AnimatedAxis>
      
      <AnimatedLine
        d={pathData}
        stroke={color}
        strokeWidth={strokeWidth}
        variants={lineVariants}
        initial="hidden"
        animate="visible"
      />
      
      {data.map((point, index) => {
        const x = (point.x / maxX) * width;
        const y = height - (point.y / maxY) * height;
        
        return (
          <AnimatedDot
            key={index}
            cx={x}
            cy={y}
            r={4}
            fill={color}
            variants={dotVariants}
            initial="hidden"
            animate="visible"
            whileHover="hover"
            custom={{ delay: index * 0.05 }}
          />
        );
      })}
    </svg>
  );
};

// Animated number counter
interface AnimatedNumberProps {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  duration = 1,
  prefix = '',
  suffix = '',
  decimals = 0
}) => {
  const [displayValue, setDisplayValue] = React.useState(0);

  React.useEffect(() => {
    const startTime = Date.now();
    const endTime = startTime + duration * 1000;

    const updateValue = () => {
      const now = Date.now();
      const progress = Math.min((now - startTime) / (duration * 1000), 1);
      
      // Easing function
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentValue = easeOutQuart * value;
      
      setDisplayValue(currentValue);

      if (progress < 1) {
        requestAnimationFrame(updateValue);
      }
    };

    updateValue();
  }, [value, duration]);

  return (
    <motion.span
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {prefix}
      {displayValue.toFixed(decimals)}
      {suffix}
    </motion.span>
  );
};

// Animated progress ring
interface AnimatedProgressRingProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
}

export const AnimatedProgressRing: React.FC<AnimatedProgressRingProps> = ({
  progress,
  size = 120,
  strokeWidth = 8,
  color = '#3b82f6'
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  return (
    <svg width={size} height={size}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#e0e0e0"
        strokeWidth={strokeWidth}
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: circumference - (progress / 100) * circumference }}
        transition={{ duration: 1, ease: 'easeOut' }}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text
        x={size / 2}
        y={size / 2}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="24"
        fontWeight="bold"
        fill={color}
      >
        <AnimatedNumber value={progress} suffix="%" />
      </text>
    </svg>
  );
};

// Sparkline animation component
interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
}

export const AnimatedSparkline: React.FC<SparklineProps> = ({
  data,
  width = 100,
  height = 30,
  color = '#3b82f6'
}) => {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min;

  const points = data
    .map((value, index) => {
      const x = (index / (data.length - 1)) * width;
      const y = height - ((value - min) / range) * height;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg width={width} height={height}>
      <AnimatedLine
        d={`M ${points}`}
        fill="none"
        stroke={color}
        strokeWidth={2}
        variants={lineVariants}
        initial="hidden"
        animate="visible"
      />
    </svg>
  );
};

// Export all chart animations
export const ChartAnimations = {
  AnimatedChartWrapper,
  AnimatedBarChart,
  AnimatedLineChart,
  AnimatedNumber,
  AnimatedProgressRing,
  AnimatedSparkline,
  variants: {
    chart: chartVariants,
    bar: barVariants,
    line: lineVariants,
    pie: pieVariants,
    dot: dotVariants,
    axis: axisVariants,
    gridLine: gridLineVariants,
    tooltip: tooltipVariants,
    legend: legendVariants
  }
};

export default ChartAnimations;