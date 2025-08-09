import { jsxs as _jsxs, jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { ReducedMotionProvider, useReducedMotionContext, MotionSafeDiv, ReducedMotionToggle, MotionAnnouncement } from './ReducedMotionProvider';
import { useMotionSafe, useMotionVariants, useMotionSafeTransition } from '../../hooks/useReducedMotion';
import { cardVariants, cardVariantsReduced, fadeVariants, fadeVariantsReduced, scaleVariants, scaleVariantsReduced, slideVariants, slideVariantsReduced, staggerContainerVariants, staggerContainerVariantsReduced, listItemVariants, listItemVariantsReduced } from './MotionSafeVariants';
const DemoContainer = styled.div `
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;
const Header = styled.div `
  text-align: center;
  margin-bottom: 3rem;
`;
const Title = styled.h1 `
  font-size: 2.5rem;
  margin-bottom: 1rem;
  color: ${props => props.theme.colors.text};
`;
const Subtitle = styled.p `
  font-size: 1.2rem;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 2rem;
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
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
`;
const Card = styled(motion.div) `
  background: ${props => props.theme.colors.surface};
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;
const Button = styled(motion.button) `
  padding: 0.75rem 1.5rem;
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  margin: 0.5rem;
`;
const List = styled(motion.ul) `
  list-style: none;
  padding: 0;
`;
const ListItem = styled(motion.li) `
  background: ${props => props.theme.colors.surface};
  padding: 1rem;
  margin-bottom: 0.5rem;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
`;
const StatusBadge = styled.div `
  display: inline-block;
  padding: 0.25rem 0.75rem;
  background: ${props => props.active ? props.theme.colors.success : props.theme.colors.error};
  color: white;
  border-radius: 4px;
  font-size: 0.875rem;
  margin-left: 1rem;
`;
// Demo content component
const DemoContent = () => {
    const { prefersReducedMotion } = useReducedMotionContext();
    const [showCards, setShowCards] = useState(true);
    const [selectedCard, setSelectedCard] = useState(null);
    const [items, setItems] = useState(['Item 1', 'Item 2', 'Item 3', 'Item 4']);
    // Use motion-safe variants
    const safeCardVariants = useMotionVariants(cardVariants, cardVariantsReduced);
    const safeFadeVariants = useMotionVariants(fadeVariants, fadeVariantsReduced);
    const safeScaleVariants = useMotionVariants(scaleVariants, scaleVariantsReduced);
    const safeSlideVariants = useMotionVariants(slideVariants, slideVariantsReduced);
    const safeStaggerVariants = useMotionVariants(staggerContainerVariants, staggerContainerVariantsReduced);
    const safeListItemVariants = useMotionVariants(listItemVariants, listItemVariantsReduced);
    // Motion-safe values
    const hoverScale = useMotionSafe(1.05, 1);
    const tapScale = useMotionSafe(0.95, 1);
    const transition = useMotionSafeTransition({ type: 'spring', stiffness: 300, damping: 30 }, { duration: 0 });
    return (_jsxs(_Fragment, { children: [_jsxs(MotionAnnouncement, { children: ["Animations are ", prefersReducedMotion ? 'disabled' : 'enabled', " for accessibility"] }), _jsxs(Section, { children: [_jsxs(SectionTitle, { children: ["Animation Status", _jsx(StatusBadge, { active: !prefersReducedMotion, children: prefersReducedMotion ? 'Reduced Motion' : 'Full Motion' })] }), _jsxs("p", { children: ["The system ", prefersReducedMotion ? 'has detected' : 'has not detected', " a preference for reduced motion. All animations will ", prefersReducedMotion ? 'be disabled or simplified' : 'play normally', "."] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Card Animations" }), _jsx(Button, { onClick: () => setShowCards(!showCards), whileHover: { scale: hoverScale }, whileTap: { scale: tapScale }, transition: transition, children: "Toggle Cards" }), _jsx(Grid, { style: { marginTop: '2rem' }, children: _jsx(AnimatePresence, { children: showCards && (_jsxs(_Fragment, { children: [_jsxs(Card, { variants: safeCardVariants, initial: "initial", animate: "animate", exit: "exit", whileHover: "hover", whileTap: "tap", onClick: () => setSelectedCard(1), children: [_jsx("h3", { children: "Card 1" }), _jsx("p", { children: "Click to select this card" }), selectedCard === 1 && _jsx(StatusBadge, { active: true, children: "Selected" })] }), _jsxs(Card, { variants: safeCardVariants, initial: "initial", animate: "animate", exit: "exit", whileHover: "hover", whileTap: "tap", onClick: () => setSelectedCard(2), children: [_jsx("h3", { children: "Card 2" }), _jsx("p", { children: "Hover and click animations respect motion preferences" }), selectedCard === 2 && _jsx(StatusBadge, { active: true, children: "Selected" })] }), _jsxs(Card, { variants: safeCardVariants, initial: "initial", animate: "animate", exit: "exit", whileHover: "hover", whileTap: "tap", onClick: () => setSelectedCard(3), children: [_jsx("h3", { children: "Card 3" }), _jsx("p", { children: "All transitions are instant when reduced motion is enabled" }), selectedCard === 3 && _jsx(StatusBadge, { active: true, children: "Selected" })] })] })) }) })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "List Animations" }), _jsx(Button, { onClick: () => setItems([...items, `Item ${items.length + 1}`]), whileHover: { scale: hoverScale }, whileTap: { scale: tapScale }, transition: transition, children: "Add Item" }), _jsx(Button, { onClick: () => setItems(items.slice(0, -1)), whileHover: { scale: hoverScale }, whileTap: { scale: tapScale }, transition: transition, children: "Remove Item" }), _jsx(List, { variants: safeStaggerVariants, initial: "initial", animate: "animate", style: { marginTop: '1rem' }, children: _jsx(AnimatePresence, { children: items.map((item, index) => (_jsx(ListItem, { variants: safeListItemVariants, initial: "initial", animate: "animate", exit: "exit", custom: index, children: item }, item))) }) })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Different Animation Types" }), _jsxs(Grid, { children: [_jsxs(MotionSafeDiv, { variants: safeFadeVariants, initial: "initial", animate: "animate", style: {
                                    background: 'linear-gradient(135deg, #667eea, #764ba2)',
                                    padding: '2rem',
                                    borderRadius: '12px',
                                    color: 'white',
                                    textAlign: 'center'
                                }, children: [_jsx("h3", { children: "Fade Animation" }), _jsx("p", { children: "Opacity transitions only" })] }), _jsxs(MotionSafeDiv, { variants: safeScaleVariants, initial: "initial", animate: "animate", style: {
                                    background: 'linear-gradient(135deg, #f093fb, #f5576c)',
                                    padding: '2rem',
                                    borderRadius: '12px',
                                    color: 'white',
                                    textAlign: 'center'
                                }, children: [_jsx("h3", { children: "Scale Animation" }), _jsx("p", { children: "Size transitions" })] }), _jsxs(MotionSafeDiv, { variants: safeSlideVariants, initial: "initial", animate: "animate", style: {
                                    background: 'linear-gradient(135deg, #4facfe, #00f2fe)',
                                    padding: '2rem',
                                    borderRadius: '12px',
                                    color: 'white',
                                    textAlign: 'center'
                                }, children: [_jsx("h3", { children: "Slide Animation" }), _jsx("p", { children: "Position transitions" })] })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Accessibility Features" }), _jsxs("ul", { children: [_jsx("li", { children: "\u2713 Respects system-level \"prefers-reduced-motion\" setting" }), _jsx("li", { children: "\u2713 Provides manual toggle for user preference" }), _jsx("li", { children: "\u2713 Announces animation state changes to screen readers" }), _jsx("li", { children: "\u2713 Maintains functionality without animations" }), _jsx("li", { children: "\u2713 Preserves opacity changes for visual feedback" }), _jsx("li", { children: "\u2713 Instant transitions when reduced motion is enabled" })] })] })] }));
};
// Main demo component
export const ReducedMotionDemo = () => {
    return (_jsx(ReducedMotionProvider, { children: _jsxs(DemoContainer, { children: [_jsxs(Header, { children: [_jsx(Title, { children: "Reduced Motion Support Demo" }), _jsx(Subtitle, { children: "This demo shows how animations adapt to user preferences for reduced motion" }), _jsx(ReducedMotionToggle, {})] }), _jsx(DemoContent, {})] }) }));
};
export default ReducedMotionDemo;
