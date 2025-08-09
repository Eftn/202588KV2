import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { Parallax, MultiLayerParallax, HeroParallax, FloatingParallax, MouseParallax, TiltParallax, ParallaxCardComponent, DashboardParallax } from './ParallaxEffects';
import { useParallax, useMouseParallax, useTiltParallax } from '../../hooks/useParallax';
const DemoContainer = styled.div `
  min-height: 200vh;
  background: ${props => props.theme.colors.background};
`;
const Section = styled.section `
  padding: 4rem 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;
const Title = styled.h1 `
  font-size: 3rem;
  text-align: center;
  margin-bottom: 3rem;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}, ${props => props.theme.colors.primaryDark});
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;
const Grid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin: 4rem 0;
`;
const Card = styled(motion.div) `
  background: ${props => props.theme.colors.surface};
  padding: 2rem;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
`;
const FloatingCard = styled(Card) `
  text-align: center;
`;
const ImagePlaceholder = styled.div `
  width: 100%;
  height: 200px;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}20, ${props => props.theme.colors.primaryDark}20);
  border-radius: 12px;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: ${props => props.theme.colors.textSecondary};
`;
const LayerContent = styled.div `
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: white;
  font-size: ${props => 3 - props.layer * 0.5}rem;
  font-weight: bold;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
`;
const HeroContent = styled.div `
  text-align: center;
  color: white;
  
  h1 {
    font-size: 4rem;
    margin-bottom: 1rem;
  }
  
  p {
    font-size: 1.5rem;
    opacity: 0.9;
  }
`;
const InteractiveCard = styled(Card) `
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-5px);
  }
`;
export const ParallaxDemo = () => {
    // Custom parallax hook usage
    const { ref: parallaxRef, y } = useParallax({ offset: 100, speed: 0.5 });
    const { x: mouseX, y: mouseY } = useMouseParallax(0.05);
    const { ref: tiltRef, rotateX, rotateY, onMouseMove, onMouseLeave } = useTiltParallax(15);
    return (_jsx(DashboardParallax, { enableShapes: true, enableScrollIndicator: true, children: _jsxs(DemoContainer, { children: [_jsx(HeroParallax, { backgroundImage: "https://via.placeholder.com/1920x1080/667eea/ffffff?text=Parallax+Background", title: "Parallax Effects Demo", subtitle: "Scroll down to see various parallax effects in action", children: _jsx(motion.button, { style: {
                            marginTop: '2rem',
                            padding: '1rem 2rem',
                            fontSize: '1.2rem',
                            background: 'white',
                            color: '#667eea',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer'
                        }, whileHover: { scale: 1.05 }, whileTap: { scale: 0.95 }, children: "Explore Effects" }) }), _jsxs(Section, { children: [_jsx(Title, { children: "Basic Parallax" }), _jsxs(Grid, { children: [_jsx(Parallax, { offset: 50, speed: 0.3, children: _jsxs(Card, { children: [_jsx("h3", { children: "Slow Parallax" }), _jsx("p", { children: "This card moves slowly as you scroll" }), _jsx(ImagePlaceholder, { children: "Slow Motion" })] }) }), _jsx(Parallax, { offset: 100, speed: 0.6, children: _jsxs(Card, { children: [_jsx("h3", { children: "Medium Parallax" }), _jsx("p", { children: "This card has medium parallax speed" }), _jsx(ImagePlaceholder, { children: "Medium Speed" })] }) }), _jsx(Parallax, { offset: 150, speed: 1, children: _jsxs(Card, { children: [_jsx("h3", { children: "Fast Parallax" }), _jsx("p", { children: "This card moves quickly with scroll" }), _jsx(ImagePlaceholder, { children: "Fast Motion" })] }) })] })] }), _jsxs(Section, { style: { height: '600px', position: 'relative' }, children: [_jsx(Title, { children: "Multi-Layer Parallax" }), _jsx(MultiLayerParallax, { layers: [
                                {
                                    content: _jsx(LayerContent, { layer: 0, children: "Background Layer" }),
                                    speed: 0.2,
                                    zIndex: 1
                                },
                                {
                                    content: _jsx(LayerContent, { layer: 1, children: "Middle Layer" }),
                                    speed: 0.5,
                                    zIndex: 2
                                },
                                {
                                    content: _jsx(LayerContent, { layer: 2, children: "Foreground Layer" }),
                                    speed: 0.8,
                                    zIndex: 3
                                }
                            ] })] }), _jsxs(Section, { children: [_jsx(Title, { children: "Floating Elements" }), _jsxs(Grid, { children: [_jsx(FloatingParallax, { floatRange: 10, duration: 2, children: _jsxs(FloatingCard, { children: [_jsx("h3", { children: "Gentle Float" }), _jsx("p", { children: "Subtle floating animation" })] }) }), _jsx(FloatingParallax, { floatRange: 20, duration: 3, children: _jsxs(FloatingCard, { children: [_jsx("h3", { children: "Medium Float" }), _jsx("p", { children: "More noticeable floating" })] }) }), _jsx(FloatingParallax, { floatRange: 30, duration: 4, children: _jsxs(FloatingCard, { children: [_jsx("h3", { children: "Strong Float" }), _jsx("p", { children: "Pronounced floating effect" })] }) })] })] }), _jsxs(Section, { children: [_jsx(Title, { children: "Mouse Parallax" }), _jsxs(Grid, { children: [_jsx(MouseParallax, { multiplier: 0.05, children: _jsxs(InteractiveCard, { children: [_jsx("h3", { children: "Subtle Mouse Follow" }), _jsx("p", { children: "Move your mouse to see the effect" }), _jsx(ImagePlaceholder, { children: "5% Movement" })] }) }), _jsx(MouseParallax, { multiplier: 0.1, children: _jsxs(InteractiveCard, { children: [_jsx("h3", { children: "Medium Mouse Follow" }), _jsx("p", { children: "More responsive to mouse movement" }), _jsx(ImagePlaceholder, { children: "10% Movement" })] }) }), _jsx(MouseParallax, { multiplier: 0.15, children: _jsxs(InteractiveCard, { children: [_jsx("h3", { children: "Strong Mouse Follow" }), _jsx("p", { children: "Highly responsive parallax" }), _jsx(ImagePlaceholder, { children: "15% Movement" })] }) })] })] }), _jsxs(Section, { children: [_jsx(Title, { children: "3D Tilt Effects" }), _jsxs(Grid, { children: [_jsx(TiltParallax, { tiltAmount: 10, children: _jsxs(InteractiveCard, { children: [_jsx("h3", { children: "Subtle Tilt" }), _jsx("p", { children: "Hover to see 3D tilt effect" }), _jsx(ImagePlaceholder, { children: "10\u00B0 Tilt" })] }) }), _jsx(TiltParallax, { tiltAmount: 20, children: _jsxs(InteractiveCard, { children: [_jsx("h3", { children: "Medium Tilt" }), _jsx("p", { children: "More pronounced 3D effect" }), _jsx(ImagePlaceholder, { children: "20\u00B0 Tilt" })] }) }), _jsx(TiltParallax, { tiltAmount: 30, children: _jsxs(InteractiveCard, { children: [_jsx("h3", { children: "Strong Tilt" }), _jsx("p", { children: "Maximum 3D tilt effect" }), _jsx(ImagePlaceholder, { children: "30\u00B0 Tilt" })] }) })] })] }), _jsxs(Section, { children: [_jsx(Title, { children: "Combined Parallax Effects" }), _jsxs(Grid, { children: [_jsx(ParallaxCardComponent, { title: "All Effects Combined", description: "This card combines tilt, mouse parallax, and hover effects", icon: _jsx("span", { style: { fontSize: '3rem' }, children: "\uD83D\uDE80" }), depth: 1 }), _jsx(ParallaxCardComponent, { title: "Dashboard Card", description: "Perfect for dashboard metrics and KPIs", icon: _jsx("span", { style: { fontSize: '3rem' }, children: "\uD83D\uDCCA" }), depth: 1.5 }), _jsx(ParallaxCardComponent, { title: "Interactive Element", description: "Engaging user interactions with depth", icon: _jsx("span", { style: { fontSize: '3rem' }, children: "\u2728" }), depth: 2 })] })] }), _jsxs(Section, { children: [_jsx(Title, { children: "Custom Parallax Hooks" }), _jsx(motion.div, { ref: parallaxRef, style: { y }, children: _jsxs(Card, { children: [_jsx("h3", { children: "Custom Parallax Hook" }), _jsx("p", { children: "Using useParallax hook for custom implementations" })] }) }), _jsx(motion.div, { style: { x: mouseX, y: mouseY, marginTop: '2rem' }, children: _jsxs(Card, { children: [_jsx("h3", { children: "Mouse Parallax Hook" }), _jsx("p", { children: "Following mouse movement with custom hook" })] }) }), _jsx(motion.div, { ref: tiltRef, style: {
                                rotateX,
                                rotateY,
                                transformStyle: 'preserve-3d',
                                marginTop: '2rem'
                            }, onMouseMove: onMouseMove, onMouseLeave: onMouseLeave, children: _jsxs(Card, { children: [_jsx("h3", { children: "Tilt Parallax Hook" }), _jsx("p", { children: "3D tilt effect using custom hook" })] }) })] })] }) }));
};
export default ParallaxDemo;
