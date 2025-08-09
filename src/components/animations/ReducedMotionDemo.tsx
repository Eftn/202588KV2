import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ReducedMotionProvider,
  useReducedMotionContext,
  MotionSafeDiv,
  ReducedMotionToggle,
  MotionAnnouncement
} from './ReducedMotionProvider';
import {
  useReducedMotion,
  useMotionSafe,
  useMotionVariants,
  useConditionalAnimation,
  useMotionSafeTransition
} from '../../hooks/useReducedMotion';
import {
  cardVariants,
  cardVariantsReduced,
  fadeVariants,
  fadeVariantsReduced,
  scaleVariants,
  scaleVariantsReduced,
  slideVariants,
  slideVariantsReduced,
  staggerContainerVariants,
  staggerContainerVariantsReduced,
  listItemVariants,
  listItemVariantsReduced,
  getMotionSafeVariants
} from './MotionSafeVariants';

const DemoContainer = styled.div`
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 3rem;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  margin-bottom: 1rem;
  color: ${props => props.theme.colors.text};
`;

const Subtitle = styled.p`
  font-size: 1.2rem;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 2rem;
`;

const Section = styled.section`
  margin-bottom: 3rem;
`;

const SectionTitle = styled.h2`
  font-size: 1.8rem;
  margin-bottom: 1.5rem;
  color: ${props => props.theme.colors.text};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
`;

const Card = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const Button = styled(motion.button)`
  padding: 0.75rem 1.5rem;
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  margin: 0.5rem;
`;

const List = styled(motion.ul)`
  list-style: none;
  padding: 0;
`;

const ListItem = styled(motion.li)`
  background: ${props => props.theme.colors.surface};
  padding: 1rem;
  margin-bottom: 0.5rem;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
`;

const StatusBadge = styled.div<{ active: boolean }>`
  display: inline-block;
  padding: 0.25rem 0.75rem;
  background: ${props => props.active ? props.theme.colors.success : props.theme.colors.error};
  color: white;
  border-radius: 4px;
  font-size: 0.875rem;
  margin-left: 1rem;
`;

// Demo content component
const DemoContent: React.FC = () => {
  const { prefersReducedMotion } = useReducedMotionContext();
  const [showCards, setShowCards] = useState(true);
  const [selectedCard, setSelectedCard] = useState<number | null>(null);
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
  const transition = useMotionSafeTransition(
    { type: 'spring', stiffness: 300, damping: 30 },
    { duration: 0 }
  );

  return (
    <>
      <MotionAnnouncement>
        Animations are {prefersReducedMotion ? 'disabled' : 'enabled'} for accessibility
      </MotionAnnouncement>

      <Section>
        <SectionTitle>
          Animation Status
          <StatusBadge active={!prefersReducedMotion}>
            {prefersReducedMotion ? 'Reduced Motion' : 'Full Motion'}
          </StatusBadge>
        </SectionTitle>
        <p>
          The system {prefersReducedMotion ? 'has detected' : 'has not detected'} a preference for reduced motion.
          All animations will {prefersReducedMotion ? 'be disabled or simplified' : 'play normally'}.
        </p>
      </Section>

      <Section>
        <SectionTitle>Card Animations</SectionTitle>
        <Button
          onClick={() => setShowCards(!showCards)}
          whileHover={{ scale: hoverScale }}
          whileTap={{ scale: tapScale }}
          transition={transition}
        >
          Toggle Cards
        </Button>
        
        <Grid style={{ marginTop: '2rem' }}>
          <AnimatePresence>
            {showCards && (
              <>
                <Card
                  variants={safeCardVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  whileHover="hover"
                  whileTap="tap"
                  onClick={() => setSelectedCard(1)}
                >
                  <h3>Card 1</h3>
                  <p>Click to select this card</p>
                  {selectedCard === 1 && <StatusBadge active>Selected</StatusBadge>}
                </Card>

                <Card
                  variants={safeCardVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  whileHover="hover"
                  whileTap="tap"
                  onClick={() => setSelectedCard(2)}
                >
                  <h3>Card 2</h3>
                  <p>Hover and click animations respect motion preferences</p>
                  {selectedCard === 2 && <StatusBadge active>Selected</StatusBadge>}
                </Card>

                <Card
                  variants={safeCardVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  whileHover="hover"
                  whileTap="tap"
                  onClick={() => setSelectedCard(3)}
                >
                  <h3>Card 3</h3>
                  <p>All transitions are instant when reduced motion is enabled</p>
                  {selectedCard === 3 && <StatusBadge active>Selected</StatusBadge>}
                </Card>
              </>
            )}
          </AnimatePresence>
        </Grid>
      </Section>

      <Section>
        <SectionTitle>List Animations</SectionTitle>
        <Button
          onClick={() => setItems([...items, `Item ${items.length + 1}`])}
          whileHover={{ scale: hoverScale }}
          whileTap={{ scale: tapScale }}
          transition={transition}
        >
          Add Item
        </Button>
        <Button
          onClick={() => setItems(items.slice(0, -1))}
          whileHover={{ scale: hoverScale }}
          whileTap={{ scale: tapScale }}
          transition={transition}
        >
          Remove Item
        </Button>

        <List
          variants={safeStaggerVariants}
          initial="initial"
          animate="animate"
          style={{ marginTop: '1rem' }}
        >
          <AnimatePresence>
            {items.map((item, index) => (
              <ListItem
                key={item}
                variants={safeListItemVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                custom={index}
              >
                {item}
              </ListItem>
            ))}
          </AnimatePresence>
        </List>
      </Section>

      <Section>
        <SectionTitle>Different Animation Types</SectionTitle>
        <Grid>
          <MotionSafeDiv
            variants={safeFadeVariants}
            initial="initial"
            animate="animate"
            style={{
              background: 'linear-gradient(135deg, #667eea, #764ba2)',
              padding: '2rem',
              borderRadius: '12px',
              color: 'white',
              textAlign: 'center'
            }}
          >
            <h3>Fade Animation</h3>
            <p>Opacity transitions only</p>
          </MotionSafeDiv>

          <MotionSafeDiv
            variants={safeScaleVariants}
            initial="initial"
            animate="animate"
            style={{
              background: 'linear-gradient(135deg, #f093fb, #f5576c)',
              padding: '2rem',
              borderRadius: '12px',
              color: 'white',
              textAlign: 'center'
            }}
          >
            <h3>Scale Animation</h3>
            <p>Size transitions</p>
          </MotionSafeDiv>

          <MotionSafeDiv
            variants={safeSlideVariants}
            initial="initial"
            animate="animate"
            style={{
              background: 'linear-gradient(135deg, #4facfe, #00f2fe)',
              padding: '2rem',
              borderRadius: '12px',
              color: 'white',
              textAlign: 'center'
            }}
          >
            <h3>Slide Animation</h3>
            <p>Position transitions</p>
          </MotionSafeDiv>
        </Grid>
      </Section>

      <Section>
        <SectionTitle>Accessibility Features</SectionTitle>
        <ul>
          <li>✓ Respects system-level "prefers-reduced-motion" setting</li>
          <li>✓ Provides manual toggle for user preference</li>
          <li>✓ Announces animation state changes to screen readers</li>
          <li>✓ Maintains functionality without animations</li>
          <li>✓ Preserves opacity changes for visual feedback</li>
          <li>✓ Instant transitions when reduced motion is enabled</li>
        </ul>
      </Section>
    </>
  );
};

// Main demo component
export const ReducedMotionDemo: React.FC = () => {
  return (
    <ReducedMotionProvider>
      <DemoContainer>
        <Header>
          <Title>Reduced Motion Support Demo</Title>
          <Subtitle>
            This demo shows how animations adapt to user preferences for reduced motion
          </Subtitle>
          <ReducedMotionToggle />
        </Header>
        
        <DemoContent />
      </DemoContainer>
    </ReducedMotionProvider>
  );
};

export default ReducedMotionDemo;