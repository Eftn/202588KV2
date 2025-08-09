import React, { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { ChevronDown, ChevronRight, Plus, Minus } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

// Animation variants
const accordionVariants: Variants = {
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

const iconVariants: Variants = {
  collapsed: { rotate: 0 },
  expanded: { rotate: 180 }
};

const reducedMotionVariants: Variants = {
  collapsed: { opacity: 0 },
  expanded: { opacity: 1 }
};

// Styled components
const AccordionContainer = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 8px;
  background: ${({ theme }) => theme.colors.surface};
`;

const AccordionHeader = styled.button<{ $isExpanded: boolean }>`
  width: 100%;
  padding: 16px 20px;
  background: ${({ theme, $isExpanded }) => 
    $isExpanded ? theme.colors.backgroundLight : theme.colors.surface};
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

const HeaderContent = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
`;

const Title = styled.h3`
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  text-align: left;
`;

const Subtitle = styled.p`
  margin: 0;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: left;
`;

const IconWrapper = styled(motion.div)`
  display: flex;
  align-items: center;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const ContentWrapper = styled(motion.div)`
  overflow: hidden;
`;

const Content = styled.div`
  padding: 20px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

const AccordionGroup = styled.div`
  margin: 20px 0;
`;

const GroupTitle = styled.h2`
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 16px;
`;

// Accordion Item Component
interface AccordionItemProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  isExpanded?: boolean;
  onToggle?: (expanded: boolean) => void;
  icon?: 'chevron' | 'plus' | 'arrow';
  className?: string;
}

export const AccordionItem: React.FC<AccordionItemProps> = ({
  title,
  subtitle,
  children,
  isExpanded: controlledExpanded,
  onToggle,
  icon = 'chevron',
  className
}) => {
  const [internalExpanded, setInternalExpanded] = useState(false);
  const isControlled = controlledExpanded !== undefined;
  const isExpanded = isControlled ? controlledExpanded : internalExpanded;
  const shouldReduceMotion = useReducedMotion();

  const handleToggle = () => {
    if (isControlled && onToggle) {
      onToggle(!isExpanded);
    } else {
      setInternalExpanded(!internalExpanded);
    }
  };

  const getIcon = () => {
    switch (icon) {
      case 'plus':
        return isExpanded ? <Minus size={20} /> : <Plus size={20} />;
      case 'arrow':
        return <ChevronRight size={20} />;
      case 'chevron':
      default:
        return <ChevronDown size={20} />;
    }
  };

  const variants = shouldReduceMotion ? reducedMotionVariants : accordionVariants;

  return (
    <AccordionContainer className={className}>
      <AccordionHeader
        onClick={handleToggle}
        $isExpanded={isExpanded}
        aria-expanded={isExpanded}
        aria-controls={`accordion-content-${title.replace(/\s+/g, '-')}`}
      >
        <HeaderContent>
          <div>
            <Title>{title}</Title>
            {subtitle && <Subtitle>{subtitle}</Subtitle>}
          </div>
        </HeaderContent>
        <IconWrapper
          animate={isExpanded ? 'expanded' : 'collapsed'}
          variants={icon === 'arrow' ? { collapsed: { rotate: 0 }, expanded: { rotate: 90 } } : iconVariants}
          transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
        >
          {getIcon()}
        </IconWrapper>
      </AccordionHeader>
      
      <AnimatePresence initial={false}>
        {isExpanded && (
          <ContentWrapper
            key="content"
            initial="collapsed"
            animate="expanded"
            exit="collapsed"
            variants={variants}
            id={`accordion-content-${title.replace(/\s+/g, '-')}`}
          >
            <Content>{children}</Content>
          </ContentWrapper>
        )}
      </AnimatePresence>
    </AccordionContainer>
  );
};

// Accordion Group Component
interface AccordionGroupProps {
  title?: string;
  children: React.ReactNode;
  allowMultiple?: boolean;
  defaultExpanded?: number[];
  className?: string;
}

export const Accordion: React.FC<AccordionGroupProps> = ({
  title,
  children,
  allowMultiple = true,
  defaultExpanded = [],
  className
}) => {
  const [expandedItems, setExpandedItems] = useState<Set<number>>(
    new Set(defaultExpanded)
  );

  const handleItemToggle = (index: number) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        if (!allowMultiple) {
          newSet.clear();
        }
        newSet.add(index);
      }
      
      return newSet;
    });
  };

  const childrenArray = React.Children.toArray(children);

  return (
    <AccordionGroup className={className}>
      {title && <GroupTitle>{title}</GroupTitle>}
      {childrenArray.map((child, index) => {
        if (React.isValidElement(child) && child.type === AccordionItem) {
          return React.cloneElement(child as React.ReactElement<AccordionItemProps>, {
            key: index,
            isExpanded: expandedItems.has(index),
            onToggle: () => handleItemToggle(index)
          });
        }
        return child;
      })}
    </AccordionGroup>
  );
};

// Collapsible Section Component (simpler alternative)
interface CollapsibleSectionProps {
  title: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
  className?: string;
}

export const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  children,
  defaultExpanded = false,
  className
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const shouldReduceMotion = useReducedMotion();
  const contentRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState<number | 'auto'>('auto');

  useEffect(() => {
    if (contentRef.current) {
      setContentHeight(contentRef.current.scrollHeight);
    }
  }, [children]);

  return (
    <div className={className}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        style={{
          background: 'none',
          border: 'none',
          padding: '8px 0',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          width: '100%',
          textAlign: 'left'
        }}
      >
        <motion.div
          animate={{ rotate: isExpanded ? 90 : 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
        >
          <ChevronRight size={16} />
        </motion.div>
        <span style={{ fontWeight: 600 }}>{title}</span>
      </button>
      
      <motion.div
        ref={contentRef}
        initial={false}
        animate={{
          height: isExpanded ? contentHeight : 0,
          opacity: isExpanded ? 1 : 0
        }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.3,
          ease: 'easeInOut'
        }}
        style={{ overflow: 'hidden' }}
      >
        <div style={{ paddingTop: 8 }}>{children}</div>
      </motion.div>
    </div>
  );
};

// FAQ Accordion Component
interface FAQItem {
  question: string;
  answer: string;
}

interface FAQAccordionProps {
  items: FAQItem[];
  title?: string;
  className?: string;
}

export const FAQAccordion: React.FC<FAQAccordionProps> = ({
  items,
  title = 'Frequently Asked Questions',
  className
}) => {
  return (
    <Accordion title={title} allowMultiple={true} className={className}>
      {items.map((item, index) => (
        <AccordionItem
          key={index}
          title={item.question}
          icon="plus"
        >
          <p style={{ margin: 0, lineHeight: 1.6 }}>{item.answer}</p>
        </AccordionItem>
      ))}
    </Accordion>
  );
};

// Nested Accordion Component
interface NestedAccordionProps {
  data: {
    title: string;
    content?: React.ReactNode;
    children?: NestedAccordionProps['data'][];
  };
  level?: number;
}

export const NestedAccordion: React.FC<NestedAccordionProps> = ({
  data,
  level = 0
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasChildren = data.children && data.children.length > 0;
  const shouldReduceMotion = useReducedMotion();

  const paddingLeft = 20 + (level * 20);

  return (
    <div style={{ marginBottom: level === 0 ? 8 : 4 }}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        style={{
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
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.05)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'transparent';
        }}
      >
        {hasChildren && (
          <motion.div
            animate={{ rotate: isExpanded ? 90 : 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
          >
            <ChevronRight size={16} />
          </motion.div>
        )}
        <span style={{ fontWeight: level === 0 ? 600 : 400 }}>{data.title}</span>
      </button>
      
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.3,
              ease: 'easeInOut'
            }}
            style={{ overflow: 'hidden' }}
          >
            {data.content && (
              <div style={{ paddingLeft: `${paddingLeft + 24}px`, paddingBottom: 8 }}>
                {data.content}
              </div>
            )}
            {data.children?.map((child, index) => (
              <NestedAccordion key={index} data={child} level={level + 1} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};