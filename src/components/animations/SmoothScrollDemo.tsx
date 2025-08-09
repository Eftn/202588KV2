import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import {
  SmoothScrollContainer,
  ParallaxScroll,
  ScrollReveal,
  ScrollProgress,
  ScrollToTop,
  ScrollSnapContainer,
  ScrollSnapSection,
  HorizontalScrollContainer,
  StickyElement,
  useSmoothScroll,
  staggerScrollVariants,
  staggerItemVariants
} from './SmoothScroll';

const DemoContainer = styled.div`
  position: relative;
  height: 100vh;
  overflow: hidden;
`;

const Section = styled.section`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  padding: 4rem 2rem;
`;

const HeroSection = styled(Section)`
  background: linear-gradient(135deg, ${props => props.theme.colors.primary} 0%, ${props => props.theme.colors.primaryDark} 100%);
  color: white;
`;

const ContentSection = styled(Section)`
  background: ${props => props.theme.colors.background};
`;

const AlternateSection = styled(Section)`
  background: ${props => props.theme.colors.surface};
`;

const SectionContent = styled.div`
  max-width: 1200px;
  width: 100%;
  text-align: center;
`;

const Title = styled.h1`
  font-size: 4rem;
  font-weight: 700;
  margin-bottom: 2rem;
`;

const Subtitle = styled.h2`
  font-size: 2.5rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
  color: ${props => props.theme.colors.gray900};
`;

const Text = styled.p`
  font-size: 1.25rem;
  line-height: 1.8;
  max-width: 800px;
  margin: 0 auto 2rem;
  color: ${props => props.theme.colors.gray700};
`;

const Grid = styled(motion.div)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-top: 3rem;
`;

const Card = styled(motion.div)`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  }
`;

const NavBar = styled(StickyElement)`
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 1rem 2rem;
  z-index: 100;
`;

const NavLinks = styled.div`
  display: flex;
  gap: 2rem;
  justify-content: center;
  align-items: center;
`;

const NavLink = styled.button`
  background: none;
  border: none;
  color: ${props => props.theme.colors.gray700};
  font-weight: 500;
  cursor: pointer;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  transition: all 0.3s ease;
  
  &:hover {
    background: ${props => props.theme.colors.gray100};
    color: ${props => props.theme.colors.primary};
  }
`;

const ParallaxImage = styled.div`
  position: absolute;
  width: 100%;
  height: 120%;
  top: -10%;
  left: 0;
  background: url('https://source.unsplash.com/random/1920x1080?nature') center/cover;
  opacity: 0.3;
`;

const HorizontalSection = styled.div`
  padding: 4rem 2rem;
  background: ${props => props.theme.colors.surface};
`;

const HorizontalCard = styled.div`
  min-width: 300px;
  height: 400px;
  background: white;
  border-radius: 12px;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
`;

const SnapDemoContainer = styled.div`
  height: 100vh;
  overflow: hidden;
`;

export const SmoothScrollDemo: React.FC = () => {
  const { scrollToElement } = useSmoothScroll();

  const sections = [
    { id: 'hero', label: 'Hero' },
    { id: 'features', label: 'Features' },
    { id: 'parallax', label: 'Parallax' },
    { id: 'cards', label: 'Cards' },
    { id: 'horizontal', label: 'Horizontal' }
  ];

  return (
    <DemoContainer>
      <ScrollProgress />
      
      <SmoothScrollContainer>
        <NavBar top="0">
          <NavLinks>
            {sections.map(section => (
              <NavLink
                key={section.id}
                onClick={() => scrollToElement(section.id)}
              >
                {section.label}
              </NavLink>
            ))}
          </NavLinks>
        </NavBar>

        <HeroSection id="hero">
          <SectionContent>
            <ScrollReveal>
              <Title>Smooth Scroll Animations</Title>
              <Text style={{ color: 'white' }}>
                Experience buttery smooth scrolling with parallax effects,
                reveal animations, and more.
              </Text>
            </ScrollReveal>
          </SectionContent>
        </HeroSection>

        <ContentSection id="features">
          <SectionContent>
            <ScrollReveal>
              <Subtitle>Feature-Rich Scrolling</Subtitle>
              <Text>
                Our smooth scroll system includes parallax effects, scroll-triggered
                animations, sticky elements, and infinite scroll capabilities.
              </Text>
            </ScrollReveal>
            
            <Grid
              variants={staggerScrollVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
            >
              {['Smooth Navigation', 'Parallax Effects', 'Reveal Animations', 'Infinite Scroll'].map((feature, index) => (
                <Card
                  key={feature}
                  variants={staggerItemVariants}
                >
                  <h3>{feature}</h3>
                  <p>Enhanced user experience with smooth transitions and animations.</p>
                </Card>
              ))}
            </Grid>
          </SectionContent>
        </ContentSection>

        <AlternateSection id="parallax">
          <ParallaxScroll speed={0.5} offset={100}>
            <ParallaxImage />
          </ParallaxScroll>
          <SectionContent style={{ position: 'relative', zIndex: 1 }}>
            <ScrollReveal>
              <Subtitle>Parallax Scrolling</Subtitle>
              <Text>
                Create depth and visual interest with parallax scrolling effects.
                Background elements move at different speeds for an immersive experience.
              </Text>
            </ScrollReveal>
          </SectionContent>
        </AlternateSection>

        <ContentSection id="cards">
          <SectionContent>
            <ScrollReveal>
              <Subtitle>Scroll-Triggered Animations</Subtitle>
              <Text>
                Elements animate into view as you scroll, creating an engaging
                and dynamic user experience.
              </Text>
            </ScrollReveal>
            
            <Grid>
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <ScrollReveal key={num} delay={num * 0.1}>
                  <Card>
                    <h3>Card {num}</h3>
                    <p>This card animates in when scrolled into view.</p>
                  </Card>
                </ScrollReveal>
              ))}
            </Grid>
          </SectionContent>
        </ContentSection>

        <HorizontalSection id="horizontal">
          <ScrollReveal>
            <Subtitle>Horizontal Scrolling</Subtitle>
            <Text>
              Scroll horizontally through content with smooth animations.
            </Text>
          </ScrollReveal>
          
          <HorizontalScrollContainer>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
              <HorizontalCard key={num}>
                <h3>Slide {num}</h3>
                <p>Horizontal scroll content</p>
              </HorizontalCard>
            ))}
          </HorizontalScrollContainer>
        </HorizontalSection>

        <ScrollToTop />
      </SmoothScrollContainer>
    </DemoContainer>
  );
};

// Snap scroll demo component
export const SnapScrollDemo: React.FC = () => {
  const snapSections = [
    { title: 'Section 1', bg: '#3b82f6' },
    { title: 'Section 2', bg: '#10b981' },
    { title: 'Section 3', bg: '#f59e0b' },
    { title: 'Section 4', bg: '#ef4444' }
  ];

  return (
    <SnapDemoContainer>
      <ScrollSnapContainer>
        {snapSections.map((section, index) => (
          <ScrollSnapSection
            key={index}
            style={{ background: section.bg }}
          >
            <SectionContent>
              <Title style={{ color: 'white' }}>{section.title}</Title>
              <Text style={{ color: 'white' }}>
                Scroll snaps to each section for a smooth, controlled experience.
              </Text>
            </SectionContent>
          </ScrollSnapSection>
        ))}
      </ScrollSnapContainer>
    </SnapDemoContainer>
  );
};

export default SmoothScrollDemo;