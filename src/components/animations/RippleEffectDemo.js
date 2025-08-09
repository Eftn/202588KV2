import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { RippleEffect, RippleButtonComponent, IconButton, RippleCardComponent, RippleListItemComponent, withRipple, useRipple } from './RippleEffect';
const DemoContainer = styled.div `
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;
const Title = styled.h1 `
  font-size: 2.5rem;
  text-align: center;
  margin-bottom: 1rem;
  color: ${props => props.theme.colors.text};
`;
const Subtitle = styled.p `
  font-size: 1.2rem;
  text-align: center;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 3rem;
`;
const Section = styled.section `
  margin-bottom: 3rem;
`;
const SectionTitle = styled.h2 `
  font-size: 1.8rem;
  margin-bottom: 1.5rem;
  color: ${props => props.theme.colors.text};
`;
const Grid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
`;
const FlexRow = styled.div `
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 2rem;
`;
const CustomBox = styled.div `
  position: relative;
  padding: 2rem;
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  overflow: hidden;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  }
`;
const ColorBox = styled.div `
  position: relative;
  padding: 2rem;
  background: ${props => props.bgColor};
  color: white;
  border-radius: 8px;
  cursor: pointer;
  overflow: hidden;
  text-align: center;
  font-weight: 500;
`;
const ListContainer = styled.div `
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;
const IconGrid = styled.div `
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  align-items: center;
`;
// Custom component with ripple HOC
const CustomButton = styled.button `
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  }
`;
const RippleCustomButton = withRipple(CustomButton, 'rgba(255, 255, 255, 0.6)');
// Icons for demo
const HeartIcon = () => (_jsx("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" }) }));
const StarIcon = () => (_jsx("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" }) }));
const ShareIcon = () => (_jsx("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z" }) }));
export const RippleEffectDemo = () => {
    const [clickCount, setClickCount] = useState(0);
    const [selectedItem, setSelectedItem] = useState(null);
    // Custom ripple hook demo
    const { ripples, createRipple, RippleContainer } = useRipple('rgba(102, 126, 234, 0.4)', 800);
    const handleClick = () => {
        setClickCount(prev => prev + 1);
    };
    const listItems = [
        'Dashboard Overview',
        'Claims Processing',
        'Analytics & Reports',
        'User Management',
        'System Settings'
    ];
    return (_jsxs(DemoContainer, { children: [_jsx(Title, { children: "Ripple Effect Demo" }), _jsx(Subtitle, { children: "Material Design-inspired ripple animations for interactive elements" }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Button Variants" }), _jsxs(FlexRow, { children: [_jsx(RippleButtonComponent, { onClick: handleClick, variant: "primary", children: "Primary Button" }), _jsx(RippleButtonComponent, { onClick: handleClick, variant: "secondary", children: "Secondary Button" }), _jsx(RippleButtonComponent, { onClick: handleClick, variant: "success", children: "Success Button" }), _jsx(RippleButtonComponent, { onClick: handleClick, variant: "danger", children: "Danger Button" })] }), _jsxs("p", { children: ["Click count: ", clickCount] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Button Sizes" }), _jsxs(FlexRow, { children: [_jsx(RippleButtonComponent, { size: "small", onClick: handleClick, children: "Small" }), _jsx(RippleButtonComponent, { size: "medium", onClick: handleClick, children: "Medium" }), _jsx(RippleButtonComponent, { size: "large", onClick: handleClick, children: "Large" }), _jsx(RippleButtonComponent, { fullWidth: true, onClick: handleClick, children: "Full Width Button" })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Icon Buttons" }), _jsxs(IconGrid, { children: [_jsx(IconButton, { onClick: () => console.log('Heart clicked'), children: _jsx(HeartIcon, {}) }), _jsx(IconButton, { onClick: () => console.log('Star clicked'), color: "rgba(255, 193, 7, 0.3)", children: _jsx(StarIcon, {}) }), _jsx(IconButton, { onClick: () => console.log('Share clicked'), size: 56, children: _jsx(ShareIcon, {}) }), _jsx(IconButton, { disabled: true, children: _jsx(HeartIcon, {}) })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Cards with Ripple" }), _jsxs(Grid, { children: [_jsxs(RippleCardComponent, { onClick: () => console.log('Card 1 clicked'), children: [_jsx("h3", { children: "Interactive Card" }), _jsx("p", { children: "Click anywhere on this card to see the ripple effect" })] }), _jsxs(RippleCardComponent, { onClick: () => console.log('Card 2 clicked'), children: [_jsx("h3", { children: "Analytics" }), _jsx("p", { children: "View detailed analytics and reports" })] }), _jsxs(RippleCardComponent, { onClick: () => console.log('Card 3 clicked'), children: [_jsx("h3", { children: "Settings" }), _jsx("p", { children: "Configure your dashboard preferences" })] })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "List Items" }), _jsx(ListContainer, { children: listItems.map((item, index) => (_jsx(RippleListItemComponent, { onClick: () => setSelectedItem(index), children: _jsxs("div", { style: {
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }, children: [_jsx("span", { children: item }), selectedItem === index && (_jsx("span", { style: { color: '#667eea' }, children: "\u2713" }))] }) }, index))) })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Custom Colors" }), _jsxs(Grid, { children: [_jsx(RippleEffect, { color: "rgba(255, 255, 255, 0.6)", children: _jsx(ColorBox, { bgColor: "#667eea", children: "Purple Ripple" }) }), _jsx(RippleEffect, { color: "rgba(255, 255, 255, 0.4)", children: _jsx(ColorBox, { bgColor: "#48bb78", children: "Green Ripple" }) }), _jsx(RippleEffect, { color: "rgba(255, 255, 255, 0.5)", children: _jsx(ColorBox, { bgColor: "#ed8936", children: "Orange Ripple" }) }), _jsx(RippleEffect, { color: "rgba(0, 0, 0, 0.2)", children: _jsx(ColorBox, { bgColor: "#edf2f7", style: { color: '#2d3748' }, children: "Dark Ripple" }) })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Custom Components" }), _jsxs(FlexRow, { children: [_jsx(RippleCustomButton, { onClick: handleClick, children: "Custom Gradient Button" }), _jsx(RippleEffect, { color: "rgba(102, 126, 234, 0.3)", children: _jsxs(CustomBox, { onClick: handleClick, children: [_jsx("h3", { children: "Custom Box Component" }), _jsx("p", { children: "Any component can have ripple effects!" })] }) })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Custom Hook Demo" }), _jsxs(CustomBox, { onClick: createRipple, onMouseDown: createRipple, style: { position: 'relative' }, children: [_jsx("h3", { children: "useRipple Hook" }), _jsx("p", { children: "This uses the custom ripple hook for maximum control" }), _jsx("p", { children: "Click or tap to create ripples" }), _jsx(RippleContainer, {})] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Performance & Accessibility" }), _jsxs("ul", { style: { lineHeight: 1.8 }, children: [_jsx("li", { children: "\u2713 Respects reduced motion preferences" }), _jsx("li", { children: "\u2713 Lightweight CSS animations" }), _jsx("li", { children: "\u2713 Touch-friendly on mobile devices" }), _jsx("li", { children: "\u2713 Automatic cleanup of ripple elements" }), _jsx("li", { children: "\u2713 Customizable colors and duration" }), _jsx("li", { children: "\u2713 Works with any clickable element" }), _jsx("li", { children: "\u2713 TypeScript support with proper types" }), _jsx("li", { children: "\u2713 No external dependencies (except React)" })] })] })] }));
};
export default RippleEffectDemo;
