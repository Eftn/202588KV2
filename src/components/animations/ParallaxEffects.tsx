import React, { useRef, useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, useScroll, useTransform, useSpring, MotionValue } from 'framer-motion';

// Parallax container
const ParallaxContainer = styled.div`
  position: relative;
  overflow: hidden;
  width: 100%;
`;

// Parallax layer
const ParallaxLayer = styled(motion.div)<{ zIndex?: number }>`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: ${props => props.zIndex || 0};
`;

// Hero parallax section
const HeroSection = styled.section`
  position: relative;
  height: 100vh;
  overflow: hidden;
`;

// Background layer
const BackgroundLayer = styled(motion.div)`
  position: absolute;
  top: -20%;
  left: -10%;
  width: 120%;
  height: 120%;
  background-size: cover;
  background-position: center;
`;

// Content layer
const ContentLayer = styled(motion.div)`
  position: relative;
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 2rem;
`;

// Floating element
const FloatingElement = styled(motion.div)`
  position: absolute;
`;

// Card with parallax
const ParallaxCard = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
`;

// Parallax text
const ParallaxText = styled(motion.h2)`
  font-size: 3rem;
  font-weight: bold;
  text-align: center;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}, ${props => props.theme.colors.primaryDark});
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

// Basic parallax component
interface ParallaxProps {
  children: React.ReactNode;
  offset?: number;
  speed?: number;
}

export const Parallax: React.FC<ParallaxProps> = ({ 
  children, 
  offset = 50,
  speed = 0.5 
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);
  const springY = useSpring(y, { stiffness: 100, damping: 30 });

  return (
    <motion.div ref={ref} style={{ y: springY }}>
      {children}
    </motion.div>
  );
};

// Multi-layer parallax
interface MultiLayerParallaxProps {
  layers: Array<{
    content: React.ReactNode;
    speed: number;
    offset?: number;
    zIndex?: number;
  }>;
}

export const MultiLayerParallax: React.FC<MultiLayerParallaxProps> = ({ layers }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  return (
    <ParallaxContainer ref={containerRef}>
      {layers.map((layer, index) => {
        const y = useTransform(
          scrollYProgress,
          [0, 1],
          [0, layer.offset || 100 * layer.speed]
        );

        return (
          <ParallaxLayer
            key={index}
            style={{ y }}
            zIndex={layer.zIndex || index}
          >
            {layer.content}
          </ParallaxLayer>
        );
      })}
    </ParallaxContainer>
  );
};

// Hero parallax component
interface HeroParallaxProps {
  backgroundImage: string;
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}

export const HeroParallax: React.FC<HeroParallaxProps> = ({
  backgroundImage,
  title,
  subtitle,
  children
}) => {
  const { scrollY } = useScroll();
  const backgroundY = useTransform(scrollY, [0, 500], [0, 150]);
  const contentY = useTransform(scrollY, [0, 500], [0, -50]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);

  return (
    <HeroSection>
      <BackgroundLayer
        style={{ 
          y: backgroundY,
          backgroundImage: `url(${backgroundImage})`
        }}
      />
      <ContentLayer style={{ y: contentY, opacity }}>
        <ParallaxText>{title}</ParallaxText>
        {subtitle && <p>{subtitle}</p>}
        {children}
      </ContentLayer>
    </HeroSection>
  );
};

// Floating parallax elements
interface FloatingParallaxProps {
  children: React.ReactNode;
  floatRange?: number;
  duration?: number;
}

export const FloatingParallax: React.FC<FloatingParallaxProps> = ({
  children,
  floatRange = 20,
  duration = 3
}) => {
  return (
    <motion.div
      animate={{
        y: [-floatRange, floatRange, -floatRange]
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: "easeInOut"
      }}
    >
      {children}
    </motion.div>
  );
};

// Mouse parallax
interface MouseParallaxProps {
  children: React.ReactNode;
  multiplier?: number;
}

export const MouseParallax: React.FC<MouseParallaxProps> = ({
  children,
  multiplier = 0.1
}) => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const springConfig = { damping: 25, stiffness: 150 };
  const x = useSpring(mousePosition.x * multiplier, springConfig);
  const y = useSpring(mousePosition.y * multiplier, springConfig);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      setMousePosition({
        x: (clientX - centerX) / centerX,
        y: (clientY - centerY) / centerY
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <motion.div style={{ x, y }}>
      {children}
    </motion.div>
  );
};

// Tilt parallax on hover
interface TiltParallaxProps {
  children: React.ReactNode;
  tiltAmount?: number;
}

export const TiltParallax: React.FC<TiltParallaxProps> = ({
  children,
  tiltAmount = 10
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const x = (e.clientX - centerX) / (rect.width / 2);
    const y = (e.clientY - centerY) / (rect.height / 2);

    setRotateX(-y * tiltAmount);
    setRotateY(x * tiltAmount);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ rotateX, rotateY }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      style={{ transformStyle: "preserve-3d" }}
    >
      {children}
    </motion.div>
  );
};

// Parallax card component
interface ParallaxCardComponentProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  depth?: number;
}

export const ParallaxCardComponent: React.FC<ParallaxCardComponentProps> = ({
  title,
  description,
  icon,
  depth = 1
}) => {
  return (
    <TiltParallax tiltAmount={15}>
      <MouseParallax multiplier={depth * 10}>
        <ParallaxCard
          whileHover={{ scale: 1.05 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          {icon && <div style={{ marginBottom: '1rem' }}>{icon}</div>}
          <h3>{title}</h3>
          <p>{description}</p>
        </ParallaxCard>
      </MouseParallax>
    </TiltParallax>
  );
};

// Parallax scroll indicator
export const ParallaxScrollIndicator: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleY = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  return (
    <motion.div
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        width: '4px',
        height: '100%',
        background: 'rgba(0, 0, 0, 0.1)',
        zIndex: 1000
      }}
    >
      <motion.div
        style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(to bottom, #667eea, #764ba2)',
          transformOrigin: 'top',
          scaleY
        }}
      />
    </motion.div>
  );
};

// Parallax background shapes
interface ParallaxShapesProps {
  count?: number;
}

export const ParallaxShapes: React.FC<ParallaxShapesProps> = ({ count = 5 }) => {
  const shapes = Array.from({ length: count }, (_, i) => ({
    id: i,
    size: Math.random() * 200 + 50,
    x: Math.random() * 100,
    y: Math.random() * 100,
    speed: Math.random() * 0.5 + 0.1
  }));

  return (
    <>
      {shapes.map(shape => (
        <Parallax key={shape.id} speed={shape.speed}>
          <FloatingElement
            style={{
              left: `${shape.x}%`,
              top: `${shape.y}%`,
              width: shape.size,
              height: shape.size,
              background: `radial-gradient(circle, rgba(102, 126, 234, 0.1), transparent)`,
              borderRadius: '50%',
              filter: 'blur(2px)'
            }}
          />
        </Parallax>
      ))}
    </>
  );
};

// Dashboard parallax wrapper
interface DashboardParallaxProps {
  children: React.ReactNode;
  enableShapes?: boolean;
  enableScrollIndicator?: boolean;
}

export const DashboardParallax: React.FC<DashboardParallaxProps> = ({
  children,
  enableShapes = true,
  enableScrollIndicator = true
}) => {
  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {enableShapes && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: -1 }}>
          <ParallaxShapes />
        </div>
      )}
      {enableScrollIndicator && <ParallaxScrollIndicator />}
      {children}
    </div>
  );
};

// Export all parallax effects
export const ParallaxEffects = {
  Parallax,
  MultiLayerParallax,
  HeroParallax,
  FloatingParallax,
  MouseParallax,
  TiltParallax,
  ParallaxCard: ParallaxCardComponent,
  ParallaxScrollIndicator,
  ParallaxShapes,
  DashboardParallax
};

export default ParallaxEffects;