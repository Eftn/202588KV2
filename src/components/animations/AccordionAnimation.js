import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronRight, Plus, Minus } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
// Animation variants
const accordionVariants = {
    collapsed: {
        height: 0,
        opacity: 0,
        transition: {
            height: { duration: 0.3, ease: 'easeInOut' },
            opacity: { duration: 0.2 }
        }
    },
    expanded: {
        height: 'auto',
        opacity: 1,
        transition: {
            height: { duration: 0.3, ease: 'easeInOut' },
            opacity: { duration: 0.2, delay: 0.1 }
        }
    }
};
const iconVariants = {
    collapsed: { rotate: 0 },
    expanded: { rotate: 180 }
};
const reducedMotionVariants = {
    collapsed: { opacity: 0 },
    expanded: { opacity: 1 }
};
// Styled components
const AccordionContainer = styled.div `
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 8px;
  background: ${({ theme }) => theme.colors.surface};
`;
const AccordionHeader = styled.button `
  width: 100%;
  padding: 16px 20px;
  background: ${({ theme, $isExpanded }) => $isExpanded ? theme.colors.backgroundLight : theme.colors.surface};
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: background-color 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.backgroundLight};
  }
  
  &:focus {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: -2px;
  }
`;
const HeaderContent = styled.div `
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
`;
const Title = styled.h3 `
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  text-align: left;
`;
const Subtitle = styled.p `
  margin: 0;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: left;
`;
const IconWrapper = styled(motion.div) `
  display: flex;
  align-items: center;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const ContentWrapper = styled(motion.div) `
  overflow: hidden;
`;
const Content = styled.div `
  padding: 20px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;
const AccordionGroup = styled.div `
  margin: 20px 0;
`;
const GroupTitle = styled.h2 `
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 16px;
`;
export const AccordionItem = ({ title, subtitle, children, isExpanded: controlledExpanded, onToggle, icon = 'chevron', className }) => {
    const [internalExpanded, setInternalExpanded] = useState(false);
    const isControlled = controlledExpanded !== undefined;
    const isExpanded = isControlled ? controlledExpanded : internalExpanded;
    const shouldReduceMotion = useReducedMotion();
    const handleToggle = () => {
        if (isControlled && onToggle) {
            onToggle(!isExpanded);
        }
        else {
            setInternalExpanded(!internalExpanded);
        }
    };
    const getIcon = () => {
        switch (icon) {
            case 'plus':
                return isExpanded ? _jsx(Minus, { size: 20 }) : _jsx(Plus, { size: 20 });
            case 'arrow':
                return _jsx(ChevronRight, { size: 20 });
            case 'chevron':
            default:
                return _jsx(ChevronDown, { size: 20 });
        }
    };
    const variants = shouldReduceMotion ? reducedMotionVariants : accordionVariants;
    return (_jsxs(AccordionContainer, { className: className, children: [_jsxs(AccordionHeader, { onClick: handleToggle, "$isExpanded": isExpanded, "aria-expanded": isExpanded, "aria-controls": `accordion-content-${title.replace(/\s+/g, '-')}`, children: [_jsx(HeaderContent, { children: _jsxs("div", { children: [_jsx(Title, { children: title }), subtitle && _jsx(Subtitle, { children: subtitle })] }) }), _jsx(IconWrapper, { animate: isExpanded ? 'expanded' : 'collapsed', variants: icon === 'arrow' ? { collapsed: { rotate: 0 }, expanded: { rotate: 90 } } : iconVariants, transition: { duration: shouldReduceMotion ? 0 : 0.2 }, children: getIcon() })] }), _jsx(AnimatePresence, { initial: false, children: isExpanded && (_jsx(ContentWrapper, { initial: "collapsed", animate: "expanded", exit: "collapsed", variants: variants, id: `accordion-content-${title.replace(/\s+/g, '-')}`, children: _jsx(Content, { children: children }) }, "content")) })] }));
};
export const Accordion = ({ title, children, allowMultiple = true, defaultExpanded = [], className }) => {
    const [expandedItems, setExpandedItems] = useState(new Set(defaultExpanded));
    const handleItemToggle = (index) => {
        setExpandedItems(prev => {
            const newSet = new Set(prev);
            if (newSet.has(index)) {
                newSet.delete(index);
            }
            else {
                if (!allowMultiple) {
                    newSet.clear();
                }
                newSet.add(index);
            }
            return newSet;
        });
    };
    const childrenArray = React.Children.toArray(children);
    return (_jsxs(AccordionGroup, { className: className, children: [title && _jsx(GroupTitle, { children: title }), childrenArray.map((child, index) => {
                if (React.isValidElement(child) && child.type === AccordionItem) {
                    return React.cloneElement(child, {
                        key: index,
                        isExpanded: expandedItems.has(index),
                        onToggle: () => handleItemToggle(index)
                    });
                }
                return child;
            })] }));
};
export const CollapsibleSection = ({ title, children, defaultExpanded = false, className }) => {
    const [isExpanded, setIsExpanded] = useState(defaultExpanded);
    const shouldReduceMotion = useReducedMotion();
    const contentRef = useRef(null);
    const [contentHeight, setContentHeight] = useState('auto');
    useEffect(() => {
        if (contentRef.current) {
            setContentHeight(contentRef.current.scrollHeight);
        }
    }, [children]);
    return (_jsxs("div", { className: className, children: [_jsxs("button", { onClick: () => setIsExpanded(!isExpanded), style: {
                    background: 'none',
                    border: 'none',
                    padding: '8px 0',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    width: '100%',
                    textAlign: 'left'
                }, children: [_jsx(motion.div, { animate: { rotate: isExpanded ? 90 : 0 }, transition: { duration: shouldReduceMotion ? 0 : 0.2 }, children: _jsx(ChevronRight, { size: 16 }) }), _jsx("span", { style: { fontWeight: 600 }, children: title })] }), _jsx(motion.div, { ref: contentRef, initial: false, animate: {
                    height: isExpanded ? contentHeight : 0,
                    opacity: isExpanded ? 1 : 0
                }, transition: {
                    duration: shouldReduceMotion ? 0 : 0.3,
                    ease: 'easeInOut'
                }, style: { overflow: 'hidden' }, children: _jsx("div", { style: { paddingTop: 8 }, children: children }) })] }));
};
export const FAQAccordion = ({ items, title = 'Frequently Asked Questions', className }) => {
    return (_jsx(Accordion, { title: title, allowMultiple: true, className: className, children: items.map((item, index) => (_jsx(AccordionItem, { title: item.question, icon: "plus", children: _jsx("p", { style: { margin: 0, lineHeight: 1.6 }, children: item.answer }) }, index))) }));
};
export const NestedAccordion = ({ data, level = 0 }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const hasChildren = data.children && data.children.length > 0;
    const shouldReduceMotion = useReducedMotion();
    const paddingLeft = 20 + (level * 20);
    return (_jsxs("div", { style: { marginBottom: level === 0 ? 8 : 4 }, children: [_jsxs("button", { onClick: () => setIsExpanded(!isExpanded), style: {
                    background: 'none',
                    border: 'none',
                    padding: '12px',
                    paddingLeft: `${paddingLeft}px`,
                    cursor: hasChildren ? 'pointer' : 'default',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    width: '100%',
                    textAlign: 'left',
                    borderRadius: '4px',
                    transition: 'background-color 0.2s',
                }, onMouseEnter: (e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.05)';
                }, onMouseLeave: (e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                }, children: [hasChildren && (_jsx(motion.div, { animate: { rotate: isExpanded ? 90 : 0 }, transition: { duration: shouldReduceMotion ? 0 : 0.2 }, children: _jsx(ChevronRight, { size: 16 }) })), _jsx("span", { style: { fontWeight: level === 0 ? 600 : 400 }, children: data.title })] }), _jsx(AnimatePresence, { children: isExpanded && (_jsxs(motion.div, { initial: { height: 0, opacity: 0 }, animate: { height: 'auto', opacity: 1 }, exit: { height: 0, opacity: 0 }, transition: {
                        duration: shouldReduceMotion ? 0 : 0.3,
                        ease: 'easeInOut'
                    }, style: { overflow: 'hidden' }, children: [data.content && (_jsx("div", { style: { paddingLeft: `${paddingLeft + 24}px`, paddingBottom: 8 }, children: data.content })), data.children?.map((child, index) => (_jsx(NestedAccordion, { data: child, level: level + 1 }, index)))] })) })] }));
};
