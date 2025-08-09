import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import {
  Parallax,
  MultiLayerParallax,
  HeroParallax,
  FloatingParallax,
  MouseParallax,
  TiltParallax,
  ParallaxCardComponent,
  ParallaxScrollIndicator,
  ParallaxShapes,
  DashboardParallax
} from './ParallaxEffects';
import { useParallax, useMouseParallax, useTiltParallax } from '../../hooks/useParallax';

const DemoContainer = styled.div`
  min-height: 200vh;
  background: ${props => props.theme.colors.background};
`;

const Section = styled.section`
  padding: 4rem 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const Title = styled.h1`
  font-size: 3rem;
  text-align: center;
  margin-bottom: 3rem;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}, ${props => props.theme.colors.primaryDark});
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin: 4rem 0;
`;

const Card = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  padding: 2rem;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
`;

const FloatingCard = styled(Card)`
  text-align: center;
`;

const ImagePlaceholder = styled.div`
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

const LayerContent = styled.div<{ layer: number }>`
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

const HeroContent = styled.div`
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

const InteractiveCard = styled(Card)`
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-5px);
  }
`;

export const ParallaxDemo: React.FC = () => {
  // Custom parallax hook usage
  const { ref: parallaxRef, y } = useParallax({ offset: 100, speed: 0.5 });
  const { x: mouseX, y: mouseY } = useMouseParallax(0.05);
  const { ref: tiltRef, rotateX, rotateY, onMouseMove, onMouseLeave } = useTiltParallax(15);

  return (
    <DashboardParallax enableShapes enableScrollIndicator>
      <DemoContainer>
        {/* Hero Section with Parallax */}
        <HeroParallax
          backgroundImage="https://via.placeholder.com/1920x1080/667eea/ffffff?text=Parallax+Background"
          title="Parallax Effects Demo"
          subtitle="Scroll down to see various parallax effects in action"
        >
          <motion.button
            style={{
              marginTop: '2rem',
              padding: '1rem 2rem',
              fontSize: '1.2rem',
              background: 'white',
              color: '#667eea',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Explore Effects
          </motion.button>
        </HeroParallax>

        {/* Basic Parallax Section */}
        <Section>
          <Title>Basic Parallax</Title>
          <Grid>
            <Parallax offset={50} speed={0.3}>
              <Card>
                <h3>Slow Parallax</h3>
                <p>This card moves slowly as you scroll</p>
                <ImagePlaceholder>Slow Motion</ImagePlaceholder>
              </Card>
            </Parallax>

            <Parallax offset={100} speed={0.6}>
              <Card>
                <h3>Medium Parallax</h3>
                <p>This card has medium parallax speed</p>
                <ImagePlaceholder>Medium Speed</ImagePlaceholder>
              </Card>
            </Parallax>

            <Parallax offset={150} speed={1}>
              <Card>
                <h3>Fast Parallax</h3>
                <p>This card moves quickly with scroll</p>
                <ImagePlaceholder>Fast Motion</ImagePlaceholder>
              </Card>
            </Parallax>
          </Grid>
        </Section>

        {/* Multi-Layer Parallax */}
        <Section style={{ height: '600px', position: 'relative' }}>
          <Title>Multi-Layer Parallax</Title>
          <MultiLayerParallax
            layers={[
              {
                content: <LayerContent layer={0}>Background Layer</LayerContent>,
                speed: 0.2,
                zIndex: 1
              },
              {
                content: <LayerContent layer={1}>Middle Layer</LayerContent>,
                speed: 0.5,
                zIndex: 2
              },
              {
                content: <LayerContent layer={2}>Foreground Layer</LayerContent>,
                speed: 0.8,
                zIndex: 3
              }
            ]}
          />
        </Section>

        {/* Floating Elements */}
        <Section>
          <Title>Floating Elements</Title>
          <Grid>
            <FloatingParallax floatRange={10} duration={2}>
              <FloatingCard>
                <h3>Gentle Float</h3>
                <p>Subtle floating animation</p>
              </FloatingCard>
            </FloatingParallax>

            <FloatingParallax floatRange={20} duration={3}>
              <FloatingCard>
                <h3>Medium Float</h3>
                <p>More noticeable floating</p>
              </FloatingCard>
            </FloatingParallax>

            <FloatingParallax floatRange={30} duration={4}>
              <FloatingCard>
                <h3>Strong Float</h3>
                <p>Pronounced floating effect</p>
              </FloatingCard>
            </FloatingParallax>
          </Grid>
        </Section>

        {/* Mouse Parallax */}
        <Section>
          <Title>Mouse Parallax</Title>
          <Grid>
            <MouseParallax multiplier={0.05}>
              <InteractiveCard>
                <h3>Subtle Mouse Follow</h3>
                <p>Move your mouse to see the effect</p>
                <ImagePlaceholder>5% Movement</ImagePlaceholder>
              </InteractiveCard>
            </MouseParallax>

            <MouseParallax multiplier={0.1}>
              <InteractiveCard>
                <h3>Medium Mouse Follow</h3>
                <p>More responsive to mouse movement</p>
                <ImagePlaceholder>10% Movement</ImagePlaceholder>
              </InteractiveCard>
            </MouseParallax>

            <MouseParallax multiplier={0.15}>
              <InteractiveCard>
                <h3>Strong Mouse Follow</h3>
                <p>Highly responsive parallax</p>
                <ImagePlaceholder>15% Movement</ImagePlaceholder>
              </InteractiveCard>
            </MouseParallax>
          </Grid>
        </Section>

        {/* Tilt Parallax */}
        <Section>
          <Title>3D Tilt Effects</Title>
          <Grid>
            <TiltParallax tiltAmount={10}>
              <InteractiveCard>
                <h3>Subtle Tilt</h3>
                <p>Hover to see 3D tilt effect</p>
                <ImagePlaceholder>10° Tilt</ImagePlaceholder>
              </InteractiveCard>
            </TiltParallax>

            <TiltParallax tiltAmount={20}>
              <InteractiveCard>
                <h3>Medium Tilt</h3>
                <p>More pronounced 3D effect</p>
                <ImagePlaceholder>20° Tilt</ImagePlaceholder>
              </InteractiveCard>
            </TiltParallax>

            <TiltParallax tiltAmount={30}>
              <InteractiveCard>
                <h3>Strong Tilt</h3>
                <p>Maximum 3D tilt effect</p>
                <ImagePlaceholder>30° Tilt</ImagePlaceholder>
              </InteractiveCard>
            </TiltParallax>
          </Grid>
        </Section>

        {/* Combined Effects */}
        <Section>
          <Title>Combined Parallax Effects</Title>
          <Grid>
            <ParallaxCardComponent
              title="All Effects Combined"
              description="This card combines tilt, mouse parallax, and hover effects"
              icon={<span style={{ fontSize: '3rem' }}>🚀</span>}
              depth={1}
            />

            <ParallaxCardComponent
              title="Dashboard Card"
              description="Perfect for dashboard metrics and KPIs"
              icon={<span style={{ fontSize: '3rem' }}>📊</span>}
              depth={1.5}
            />

            <ParallaxCardComponent
              title="Interactive Element"
              description="Engaging user interactions with depth"
              icon={<span style={{ fontSize: '3rem' }}>✨</span>}
              depth={2}
            />
          </Grid>
        </Section>

        {/* Custom Hook Demo */}
        <Section>
          <Title>Custom Parallax Hooks</Title>
          <motion.div
            ref={parallaxRef}
            style={{ y }}
          >
            <Card>
              <h3>Custom Parallax Hook</h3>
              <p>Using useParallax hook for custom implementations</p>
            </Card>
          </motion.div>

          <motion.div
            style={{ x: mouseX, y: mouseY, marginTop: '2rem' }}
          >
            <Card>
              <h3>Mouse Parallax Hook</h3>
              <p>Following mouse movement with custom hook</p>
            </Card>
          </motion.div>

          <motion.div
            ref={tiltRef}
            style={{ 
              rotateX, 
              rotateY,
              transformStyle: 'preserve-3d',
              marginTop: '2rem'
            }}
            onMouseMove={onMouseMove}
            onMouseLeave={onMouseLeave}
          >
            <Card>
              <h3>Tilt Parallax Hook</h3>
              <p>3D tilt effect using custom hook</p>
            </Card>
          </motion.div>
        </Section>
      </DemoContainer>
    </DashboardParallax>
  );
};

export default ParallaxDemo;