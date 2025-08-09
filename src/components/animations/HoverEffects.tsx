import React from 'react';
import styled, { css, keyframes } from 'styled-components';
import { motion } from 'framer-motion';

// Hover animation variants
export const hoverVariants = {
  default: {
    scale: 1,
    transition: { duration: 0.2 }
  },
  hover: {
    scale: 1.05,
    transition: { duration: 0.2 }
  },
  tap: {
    scale: 0.95,
    transition: { duration: 0.1 }
  }
};

export const glowVariants = {
  default: {
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    transition: { duration: 0.3 }
  },
  hover: {
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
    transition: { duration: 0.3 }
  }
};

export const iconVariants = {
  default: {
    rotate: 0,
    transition: { duration: 0.3 }
  },
  hover: {
    rotate: 15,
    transition: { duration: 0.3, ease: 'easeInOut' }
  }
};

// Keyframe animations
const pulse = keyframes`
  0% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(59, 130, 246, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0);
  }
`;

const shimmer = keyframes`
  0% {
    background-position: -200% center;
  }
  100% {
    background-position: 200% center;
  }
`;

const float = keyframes`
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-5px);
  }
`;

// Hover effect mixins
export const hoverEffectMixin = css`
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  &:active {
    transform: translateY(0);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
`;

export const glowEffectMixin = css`
  position: relative;
  transition: all 0.3s ease;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(
      45deg,
      transparent 30%,
      rgba(255, 255, 255, 0.1) 50%,
      transparent 70%
    );
    background-size: 200% 200%;
    opacity: 0;
    transition: opacity 0.3s ease;
    border-radius: inherit;
  }

  &:hover::before {
    opacity: 1;
    animation: ${shimmer} 1.5s ease-in-out;
  }
`;

export const pulseEffectMixin = css`
  &:hover {
    animation: ${pulse} 1.5s infinite;
  }
`;

// Styled components with hover effects
export const HoverCard = styled(motion.div)`
  ${hoverEffectMixin}
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 1.5rem;
  position: relative;
  overflow: hidden;
`;

export const HoverButton = styled(motion.button)<{ variant?: 'primary' | 'secondary' | 'ghost' }>`
  ${hoverEffectMixin}
  ${glowEffectMixin}
  
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.875rem;
  position: relative;
  overflow: hidden;
  
  ${props => {
    switch (props.variant) {
      case 'primary':
        return css`
          background: ${props.theme.colors.primary};
          color: white;
          
          &:hover {
            background: ${props.theme.colors.primaryDark};
          }
        `;
      case 'secondary':
        return css`
          background: ${props.theme.colors.surface};
          color: ${props.theme.colors.primary};
          border: 2px solid ${props.theme.colors.primary};
          
          &:hover {
            background: ${props.theme.colors.primary};
            color: white;
          }
        `;
      case 'ghost':
        return css`
          background: transparent;
          color: ${props.theme.colors.text};
          
          &:hover {
            background: ${props.theme.colors.surface};
          }
        `;
      default:
        return css`
          background: ${props.theme.colors.primary};
          color: white;
        `;
    }
  }}
`;

export const HoverIcon = styled(motion.div)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: ${props => props.theme.colors.surface};
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: ${props => props.theme.colors.primary};
    color: white;
    transform: scale(1.1) rotate(5deg);
  }

  svg {
    transition: transform 0.3s ease;
  }

  &:hover svg {
    transform: scale(1.2);
  }
`;

export const HoverLink = styled(motion.a)`
  color: ${props => props.theme.colors.primary};
  text-decoration: none;
  position: relative;
  transition: color 0.3s ease;

  &::after {
    content: '';
    position: absolute;
    bottom: -2px;
    left: 0;
    width: 0;
    height: 2px;
    background: ${props => props.theme.colors.primary};
    transition: width 0.3s ease;
  }

  &:hover {
    color: ${props => props.theme.colors.primaryDark};

    &::after {
      width: 100%;
    }
  }
`;

export const FloatingCard = styled(motion.div)`
  ${hoverEffectMixin}
  background: ${props => props.theme.colors.surface};
  border-radius: 16px;
  padding: 2rem;
  
  &:hover {
    animation: ${float} 2s ease-in-out infinite;
  }
`;

export const GlowingBadge = styled(motion.span)`
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  background: ${props => props.theme.colors.primary};
  color: white;
  transition: all 0.3s ease;

  &:hover {
    transform: scale(1.05);
    box-shadow: 0 0 20px ${props => props.theme.colors.primary}40;
  }
`;

// Interactive list item with hover effect
export const HoverListItem = styled(motion.li)`
  padding: 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 3px;
    height: 0;
    background: ${props => props.theme.colors.primary};
    transition: height 0.3s ease;
  }

  &:hover {
    background: ${props => props.theme.colors.surface};
    padding-left: 1.5rem;

    &::before {
      height: 70%;
    }
  }
`;

// Magnetic hover effect component
export const MagneticHover: React.FC<{ children: React.ReactNode; strength?: number }> = ({ 
  children, 
  strength = 0.3 
}) => {
  const [position, setPosition] = React.useState({ x: 0, y: 0 });
  const ref = React.useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const distanceX = (e.clientX - centerX) * strength;
    const distanceY = (e.clientY - centerY) * strength;
    
    setPosition({ x: distanceX, y: distanceY });
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: 'spring', stiffness: 150, damping: 15 }}
      style={{ display: 'inline-block' }}
    >
      {children}
    </motion.div>
  );
};

// 3D tilt hover effect component
export const TiltHover: React.FC<{ children: React.ReactNode; maxTilt?: number }> = ({ 
  children, 
  maxTilt = 15 
}) => {
  const [tilt, setTilt] = React.useState({ x: 0, y: 0 });
  const ref = React.useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const percentX = (e.clientX - centerX) / (rect.width / 2);
    const percentY = (e.clientY - centerY) / (rect.height / 2);
    
    setTilt({
      x: percentY * maxTilt,
      y: -percentX * maxTilt
    });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ 
        rotateX: tilt.x,
        rotateY: tilt.y
      }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      style={{ 
        display: 'inline-block',
        transformStyle: 'preserve-3d',
        perspective: 1000
      }}
    >
      {children}
    </motion.div>
  );
};

// Ripple effect component
export const RippleButton = styled.button`
  position: relative;
  overflow: hidden;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  background: ${props => props.theme.colors.primary};
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  &::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 0;
    height: 0;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.5);
    transform: translate(-50%, -50%);
    transition: width 0.6s, height 0.6s;
  }

  &:active::before {
    width: 300px;
    height: 300px;
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
`;

// Additional hover components

// Glow card
export const GlowCard = styled(motion.div)`
  ${hoverEffectMixin}
  position: relative;
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 1.5rem;
  
  &::before {
    content: '';
    position: absolute;
    inset: -2px;
    background: linear-gradient(45deg, #ff0080, #ff8c00, #40e0d0, #ff0080);
    background-size: 400%;
    border-radius: 12px;
    opacity: 0;
    transition: opacity 0.3s ease;
    animation: glowAnimation 3s ease infinite;
    z-index: -1;
  }
  
  &:hover::before {
    opacity: 1;
  }
  
  @keyframes glowAnimation {
    0%, 100% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
  }
`;

// Elastic button
export const ElasticButton = styled(motion.button)`
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  background: ${props => props.theme.colors.primary};
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  
  &:hover {
    transform: scale(1.05);
  }
  
  &:active {
    transform: scale(0.95);
  }
`;

// Pulse icon
export const PulseIcon = styled(motion.div)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    inset: -8px;
    border-radius: 50%;
    border: 2px solid currentColor;
    opacity: 0;
    animation: pulseAnimation 2s infinite;
  }
  
  @keyframes pulseAnimation {
    0% {
      transform: scale(0.8);
      opacity: 1;
    }
    100% {
      transform: scale(1.2);
      opacity: 0;
    }
  }
`;

// Shine button
export const ShineButton = styled(motion.button)`
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  background: ${props => props.theme.colors.primary};
  color: white;
  font-weight: 600;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  
  &::before {
    content: '';
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: linear-gradient(
      45deg,
      transparent 30%,
      rgba(255, 255, 255, 0.5) 50%,
      transparent 70%
    );
    transform: rotate(45deg) translateX(-100%);
    transition: transform 0.6s;
  }
  
  &:hover::before {
    transform: rotate(45deg) translateX(100%);
  }
`;

// Border animation card
export const BorderAnimationCard = styled(motion.div)`
  ${hoverEffectMixin}
  position: relative;
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 1.5rem;
  
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 12px;
    padding: 2px;
    background: linear-gradient(45deg, #ff0080, #ff8c00, #40e0d0);
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    opacity: 0;
    transition: opacity 0.3s;
  }
  
  &:hover::before {
    opacity: 1;
  }
`;

// Scale icon
export const ScaleIcon = styled(motion.div)`
  display: inline-flex;
  transition: transform 0.3s ease;
  cursor: pointer;
  
  &:hover {
    transform: scale(1.2);
  }
`;

// Rotate icon
export const RotateIcon = styled(motion.div)`
  display: inline-flex;
  transition: transform 0.3s ease;
  cursor: pointer;
  
  &:hover {
    transform: rotate(180deg);
  }
`;

// Flip card
export const FlipCard = styled(motion.div)`
  ${hoverEffectMixin}
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.6s;
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  min-height: 200px;
  
  &:hover {
    transform: rotateY(180deg);
  }
  
  .flip-card-front,
  .flip-card-back {
    position: absolute;
    width: 100%;
    height: 100%;
    backface-visibility: hidden;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 2rem;
    border-radius: 12px;
  }
  
  .flip-card-back {
    transform: rotateY(180deg);
    background: ${props => props.theme.colors.primary};
    color: white;
  }
`;

// Slide reveal
export const SlideReveal = styled(motion.div)`
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: ${props => props.theme.colors.primary}20;
    transition: left 0.3s ease;
    z-index: 1;
    pointer-events: none;
  }
  
  &:hover::before {
    left: 0;
  }
`;

// Fade in scale
export const FadeInScale = styled(motion.div)`
  opacity: 0.8;
  transform: scale(0.95);
  transition: all 0.3s ease;
  
  &:hover {
    opacity: 1;
    transform: scale(1);
  }
`;

// Stagger container
export const StaggerContainer = styled(motion.div)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
`;

// Stagger item
export const StaggerItem = styled(motion.div)`
  opacity: 0;
  transform: translateY(20px);
  animation: staggerIn 0.5s ease forwards;
  
  ${StaggerContainer}:hover & {
    animation: staggerBounce 0.5s ease;
  }
  
  &:nth-child(1) { animation-delay: 0s; }
  &:nth-child(2) { animation-delay: 0.1s; }
  &:nth-child(3) { animation-delay: 0.2s; }
  &:nth-child(4) { animation-delay: 0.3s; }
  
  @keyframes staggerIn {
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  @keyframes staggerBounce {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }
`;

// Morph button
export const MorphButton = styled(motion.button)`
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  background: ${props => props.theme.colors.primary};
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    border-radius: 20px;
    letter-spacing: 2px;
  }
`;

// Spring button
export const SpringButton = styled(motion.button)`
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  background: ${props => props.theme.colors.primary};
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    animation: spring 0.6s ease;
  }
  
  @keyframes spring {
    0% { transform: scale(1); }
    25% { transform: scale(0.95); }
    50% { transform: scale(1.1); }
    75% { transform: scale(0.98); }
    100% { transform: scale(1); }
  }
`;

// Tilt card component (renamed from TiltHover)
export const TiltCard = styled(motion.div)`
  ${hoverEffectMixin}
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 1.5rem;
  transform-style: preserve-3d;
  perspective: 1000px;
`;

// Export all hover utilities
export const HoverEffects = {
  HoverCard,
  HoverButton,
  HoverIcon,
  HoverLink,
  FloatingCard,
  GlowingBadge,
  HoverListItem,
  MagneticHover,
  TiltHover,
  RippleButton,
  GlowCard,
  ElasticButton,
  PulseIcon,
  ShineButton,
  BorderAnimationCard,
  ScaleIcon,
  RotateIcon,
  FlipCard,
  SlideReveal,
  FadeInScale,
  StaggerContainer,
  StaggerItem,
  MorphButton,
  SpringButton,
  TiltCard,
  variants: {
    hover: hoverVariants,
    glow: glowVariants,
    icon: iconVariants
  },
  mixins: {
    hover: hoverEffectMixin,
    glow: glowEffectMixin,
    pulse: pulseEffectMixin
  }
};

export default HoverEffects;