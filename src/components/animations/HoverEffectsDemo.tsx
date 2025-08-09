import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import {
  HoverButton,
  HoverCard,
  MagneticHover,
  TiltCard,
  RippleButton,
  GlowCard,
  FloatingCard,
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
  SpringButton
} from './HoverEffects';
import { withHoverEffect } from './GlobalHoverIntegration';

const DemoContainer = styled.div`
  padding: 2rem;
  display: grid;
  gap: 3rem;
`;

const Section = styled.div`
  display: grid;
  gap: 1.5rem;
`;

const SectionTitle = styled.h2`
  color: ${props => props.theme.colors.gray900};
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 1rem;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
`;

const FlexRow = styled.div`
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  align-items: center;
`;

// Example custom component to wrap with hover effect
const CustomCard = styled.div`
  padding: 1.5rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const EnhancedCustomCard = withHoverEffect(CustomCard, 'scale');

export const HoverEffectsDemo: React.FC = () => {
  return (
    <DemoContainer>
      <Section>
        <SectionTitle>Button Hover Effects</SectionTitle>
        <FlexRow>
          <HoverButton>Hover Button</HoverButton>
          <ElasticButton>Elastic Button</ElasticButton>
          <RippleButton>Ripple Effect</RippleButton>
          <ShineButton>Shine Effect</ShineButton>
          <MorphButton>Morph Button</MorphButton>
          <SpringButton>Spring Button</SpringButton>
        </FlexRow>
      </Section>

      <Section>
        <SectionTitle>Card Hover Effects</SectionTitle>
        <Grid>
          <HoverCard>
            <h3>Hover Card</h3>
            <p>Basic hover effect with shadow and lift</p>
          </HoverCard>
          
          <GlowCard>
            <h3>Glow Card</h3>
            <p>Glowing border effect on hover</p>
          </GlowCard>
          
          <FloatingCard>
            <h3>Floating Card</h3>
            <p>Floating animation effect</p>
          </FloatingCard>
          
          <BorderAnimationCard>
            <h3>Border Animation</h3>
            <p>Animated border on hover</p>
          </BorderAnimationCard>
        </Grid>
      </Section>

      <Section>
        <SectionTitle>Advanced Effects</SectionTitle>
        <Grid>
          <MagneticHover>
            <HoverCard>
              <h3>Magnetic Hover</h3>
              <p>Follows cursor movement</p>
            </HoverCard>
          </MagneticHover>
          
          <TiltCard>
            <h3>3D Tilt Card</h3>
            <p>Tilts based on mouse position</p>
          </TiltCard>
          
          <FlipCard>
            <div className="flip-card-front">
              <h3>Flip Card Front</h3>
              <p>Hover to flip</p>
            </div>
            <div className="flip-card-back">
              <h3>Flip Card Back</h3>
              <p>Revealed content</p>
            </div>
          </FlipCard>
        </Grid>
      </Section>

      <Section>
        <SectionTitle>Icon Animations</SectionTitle>
        <FlexRow>
          <ScaleIcon>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
            </svg>
          </ScaleIcon>
          
          <RotateIcon>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </RotateIcon>
          
          <PulseIcon>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
          </PulseIcon>
        </FlexRow>
      </Section>

      <Section>
        <SectionTitle>Reveal Animations</SectionTitle>
        <Grid>
          <SlideReveal>
            <HoverCard>
              <h3>Slide Reveal</h3>
              <p>Content slides in on hover</p>
            </HoverCard>
          </SlideReveal>
          
          <FadeInScale>
            <HoverCard>
              <h3>Fade & Scale</h3>
              <p>Fades in with scale effect</p>
            </HoverCard>
          </FadeInScale>
        </Grid>
      </Section>

      <Section>
        <SectionTitle>Stagger Animation</SectionTitle>
        <StaggerContainer>
          <StaggerItem>
            <HoverCard>Item 1</HoverCard>
          </StaggerItem>
          <StaggerItem>
            <HoverCard>Item 2</HoverCard>
          </StaggerItem>
          <StaggerItem>
            <HoverCard>Item 3</HoverCard>
          </StaggerItem>
          <StaggerItem>
            <HoverCard>Item 4</HoverCard>
          </StaggerItem>
        </StaggerContainer>
      </Section>

      <Section>
        <SectionTitle>HOC Enhanced Components</SectionTitle>
        <Grid>
          <EnhancedCustomCard>
            <h3>Enhanced Card</h3>
            <p>Using withHoverEffect HOC</p>
          </EnhancedCustomCard>
        </Grid>
      </Section>

      <Section>
        <SectionTitle>Interactive List Items</SectionTitle>
        <div>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li data-interactive="true" style={{ padding: '1rem', marginBottom: '0.5rem' }}>
              Interactive List Item 1
            </li>
            <li data-interactive="true" style={{ padding: '1rem', marginBottom: '0.5rem' }}>
              Interactive List Item 2
            </li>
            <li data-interactive="true" style={{ padding: '1rem', marginBottom: '0.5rem' }}>
              Interactive List Item 3
            </li>
          </ul>
        </div>
      </Section>

      <Section>
        <SectionTitle>Data Attributes Demo</SectionTitle>
        <FlexRow>
          <div data-hoverable="true" style={{ padding: '1rem', background: 'white', borderRadius: '8px' }}>
            Hoverable Element
          </div>
          
          <div data-badge="true" style={{ padding: '0.5rem 1rem', background: '#007bff', color: 'white', borderRadius: '20px' }}>
            Badge
          </div>
          
          <div data-chip="true" style={{ padding: '0.5rem 1rem', background: '#e0e0e0', borderRadius: '16px' }}>
            Chip
          </div>
          
          <div data-fab="true" style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#007bff', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            +
          </div>
        </FlexRow>
      </Section>
    </DemoContainer>
  );
};

export default HoverEffectsDemo;