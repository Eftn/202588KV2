import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import styled from 'styled-components';
import { HoverButton, HoverCard, MagneticHover, TiltCard, RippleButton, GlowCard, FloatingCard, ElasticButton, PulseIcon, ShineButton, BorderAnimationCard, ScaleIcon, RotateIcon, FlipCard, SlideReveal, FadeInScale, StaggerContainer, StaggerItem, MorphButton, SpringButton } from './HoverEffects';
import { withHoverEffect } from './GlobalHoverIntegration';
const DemoContainer = styled.div `
  padding: 2rem;
  display: grid;
  gap: 3rem;
`;
const Section = styled.div `
  display: grid;
  gap: 1.5rem;
`;
const SectionTitle = styled.h2 `
  color: ${props => props.theme.colors.gray900};
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 1rem;
`;
const Grid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
`;
const FlexRow = styled.div `
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  align-items: center;
`;
// Example custom component to wrap with hover effect
const CustomCard = styled.div `
  padding: 1.5rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;
const EnhancedCustomCard = withHoverEffect(CustomCard, 'scale');
export const HoverEffectsDemo = () => {
    return (_jsxs(DemoContainer, { children: [_jsxs(Section, { children: [_jsx(SectionTitle, { children: "Button Hover Effects" }), _jsxs(FlexRow, { children: [_jsx(HoverButton, { children: "Hover Button" }), _jsx(ElasticButton, { children: "Elastic Button" }), _jsx(RippleButton, { children: "Ripple Effect" }), _jsx(ShineButton, { children: "Shine Effect" }), _jsx(MorphButton, { children: "Morph Button" }), _jsx(SpringButton, { children: "Spring Button" })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Card Hover Effects" }), _jsxs(Grid, { children: [_jsxs(HoverCard, { children: [_jsx("h3", { children: "Hover Card" }), _jsx("p", { children: "Basic hover effect with shadow and lift" })] }), _jsxs(GlowCard, { children: [_jsx("h3", { children: "Glow Card" }), _jsx("p", { children: "Glowing border effect on hover" })] }), _jsxs(FloatingCard, { children: [_jsx("h3", { children: "Floating Card" }), _jsx("p", { children: "Floating animation effect" })] }), _jsxs(BorderAnimationCard, { children: [_jsx("h3", { children: "Border Animation" }), _jsx("p", { children: "Animated border on hover" })] })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Advanced Effects" }), _jsxs(Grid, { children: [_jsx(MagneticHover, { children: _jsxs(HoverCard, { children: [_jsx("h3", { children: "Magnetic Hover" }), _jsx("p", { children: "Follows cursor movement" })] }) }), _jsxs(TiltCard, { children: [_jsx("h3", { children: "3D Tilt Card" }), _jsx("p", { children: "Tilts based on mouse position" })] }), _jsxs(FlipCard, { children: [_jsxs("div", { className: "flip-card-front", children: [_jsx("h3", { children: "Flip Card Front" }), _jsx("p", { children: "Hover to flip" })] }), _jsxs("div", { className: "flip-card-back", children: [_jsx("h3", { children: "Flip Card Back" }), _jsx("p", { children: "Revealed content" })] })] })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Icon Animations" }), _jsxs(FlexRow, { children: [_jsx(ScaleIcon, { children: _jsx("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" }) }) }), _jsx(RotateIcon, { children: _jsx("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" }) }) }), _jsx(PulseIcon, { children: _jsx("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" }) }) })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Reveal Animations" }), _jsxs(Grid, { children: [_jsx(SlideReveal, { children: _jsxs(HoverCard, { children: [_jsx("h3", { children: "Slide Reveal" }), _jsx("p", { children: "Content slides in on hover" })] }) }), _jsx(FadeInScale, { children: _jsxs(HoverCard, { children: [_jsx("h3", { children: "Fade & Scale" }), _jsx("p", { children: "Fades in with scale effect" })] }) })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Stagger Animation" }), _jsxs(StaggerContainer, { children: [_jsx(StaggerItem, { children: _jsx(HoverCard, { children: "Item 1" }) }), _jsx(StaggerItem, { children: _jsx(HoverCard, { children: "Item 2" }) }), _jsx(StaggerItem, { children: _jsx(HoverCard, { children: "Item 3" }) }), _jsx(StaggerItem, { children: _jsx(HoverCard, { children: "Item 4" }) })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "HOC Enhanced Components" }), _jsx(Grid, { children: _jsxs(EnhancedCustomCard, { children: [_jsx("h3", { children: "Enhanced Card" }), _jsx("p", { children: "Using withHoverEffect HOC" })] }) })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Interactive List Items" }), _jsx("div", { children: _jsxs("ul", { style: { listStyle: 'none', padding: 0 }, children: [_jsx("li", { "data-interactive": "true", style: { padding: '1rem', marginBottom: '0.5rem' }, children: "Interactive List Item 1" }), _jsx("li", { "data-interactive": "true", style: { padding: '1rem', marginBottom: '0.5rem' }, children: "Interactive List Item 2" }), _jsx("li", { "data-interactive": "true", style: { padding: '1rem', marginBottom: '0.5rem' }, children: "Interactive List Item 3" })] }) })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Data Attributes Demo" }), _jsxs(FlexRow, { children: [_jsx("div", { "data-hoverable": "true", style: { padding: '1rem', background: 'white', borderRadius: '8px' }, children: "Hoverable Element" }), _jsx("div", { "data-badge": "true", style: { padding: '0.5rem 1rem', background: '#007bff', color: 'white', borderRadius: '20px' }, children: "Badge" }), _jsx("div", { "data-chip": "true", style: { padding: '0.5rem 1rem', background: '#e0e0e0', borderRadius: '16px' }, children: "Chip" }), _jsx("div", { "data-fab": "true", style: { width: '56px', height: '56px', borderRadius: '50%', background: '#007bff', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }, children: "+" })] })] })] }));
};
export default HoverEffectsDemo;
