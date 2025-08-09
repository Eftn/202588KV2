import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import {
  RippleEffect,
  RippleButtonComponent,
  IconButton,
  RippleCardComponent,
  RippleListItemComponent,
  withRipple,
  useRipple
} from './RippleEffect';

const DemoContainer = styled.div`
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  text-align: center;
  margin-bottom: 1rem;
  color: ${props => props.theme.colors.text};
`;

const Subtitle = styled.p`
  font-size: 1.2rem;
  text-align: center;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 3rem;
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
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
`;

const FlexRow = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 2rem;
`;

const CustomBox = styled.div`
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

const ColorBox = styled.div<{ bgColor: string }>`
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

const ListContainer = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const IconGrid = styled.div`
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  align-items: center;
`;

// Custom component with ripple HOC
const CustomButton = styled.button`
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
const HeartIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
  </svg>
);

const StarIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
  </svg>
);

const ShareIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z"/>
  </svg>
);

export const RippleEffectDemo: React.FC = () => {
  const [clickCount, setClickCount] = useState(0);
  const [selectedItem, setSelectedItem] = useState<number | null>(null);
  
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

  return (
    <DemoContainer>
      <Title>Ripple Effect Demo</Title>
      <Subtitle>
        Material Design-inspired ripple animations for interactive elements
      </Subtitle>

      <Section>
        <SectionTitle>Button Variants</SectionTitle>
        <FlexRow>
          <RippleButtonComponent onClick={handleClick} variant="primary">
            Primary Button
          </RippleButtonComponent>
          
          <RippleButtonComponent onClick={handleClick} variant="secondary">
            Secondary Button
          </RippleButtonComponent>
          
          <RippleButtonComponent onClick={handleClick} variant="success">
            Success Button
          </RippleButtonComponent>
          
          <RippleButtonComponent onClick={handleClick} variant="danger">
            Danger Button
          </RippleButtonComponent>
        </FlexRow>
        
        <p>Click count: {clickCount}</p>
      </Section>

      <Section>
        <SectionTitle>Button Sizes</SectionTitle>
        <FlexRow>
          <RippleButtonComponent size="small" onClick={handleClick}>
            Small
          </RippleButtonComponent>
          
          <RippleButtonComponent size="medium" onClick={handleClick}>
            Medium
          </RippleButtonComponent>
          
          <RippleButtonComponent size="large" onClick={handleClick}>
            Large
          </RippleButtonComponent>
          
          <RippleButtonComponent fullWidth onClick={handleClick}>
            Full Width Button
          </RippleButtonComponent>
        </FlexRow>
      </Section>

      <Section>
        <SectionTitle>Icon Buttons</SectionTitle>
        <IconGrid>
          <IconButton onClick={() => console.log('Heart clicked')}>
            <HeartIcon />
          </IconButton>
          
          <IconButton onClick={() => console.log('Star clicked')} color="rgba(255, 193, 7, 0.3)">
            <StarIcon />
          </IconButton>
          
          <IconButton onClick={() => console.log('Share clicked')} size={56}>
            <ShareIcon />
          </IconButton>
          
          <IconButton disabled>
            <HeartIcon />
          </IconButton>
        </IconGrid>
      </Section>

      <Section>
        <SectionTitle>Cards with Ripple</SectionTitle>
        <Grid>
          <RippleCardComponent onClick={() => console.log('Card 1 clicked')}>
            <h3>Interactive Card</h3>
            <p>Click anywhere on this card to see the ripple effect</p>
          </RippleCardComponent>
          
          <RippleCardComponent onClick={() => console.log('Card 2 clicked')}>
            <h3>Analytics</h3>
            <p>View detailed analytics and reports</p>
          </RippleCardComponent>
          
          <RippleCardComponent onClick={() => console.log('Card 3 clicked')}>
            <h3>Settings</h3>
            <p>Configure your dashboard preferences</p>
          </RippleCardComponent>
        </Grid>
      </Section>

      <Section>
        <SectionTitle>List Items</SectionTitle>
        <ListContainer>
          {listItems.map((item, index) => (
            <RippleListItemComponent
              key={index}
              onClick={() => setSelectedItem(index)}
            >
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span>{item}</span>
                {selectedItem === index && (
                  <span style={{ color: '#667eea' }}>✓</span>
                )}
              </div>
            </RippleListItemComponent>
          ))}
        </ListContainer>
      </Section>

      <Section>
        <SectionTitle>Custom Colors</SectionTitle>
        <Grid>
          <RippleEffect color="rgba(255, 255, 255, 0.6)">
            <ColorBox bgColor="#667eea">
              Purple Ripple
            </ColorBox>
          </RippleEffect>
          
          <RippleEffect color="rgba(255, 255, 255, 0.4)">
            <ColorBox bgColor="#48bb78">
              Green Ripple
            </ColorBox>
          </RippleEffect>
          
          <RippleEffect color="rgba(255, 255, 255, 0.5)">
            <ColorBox bgColor="#ed8936">
              Orange Ripple
            </ColorBox>
          </RippleEffect>
          
          <RippleEffect color="rgba(0, 0, 0, 0.2)">
            <ColorBox bgColor="#edf2f7" style={{ color: '#2d3748' }}>
              Dark Ripple
            </ColorBox>
          </RippleEffect>
        </Grid>
      </Section>

      <Section>
        <SectionTitle>Custom Components</SectionTitle>
        <FlexRow>
          <RippleCustomButton onClick={handleClick}>
            Custom Gradient Button
          </RippleCustomButton>
          
          <RippleEffect color="rgba(102, 126, 234, 0.3)">
            <CustomBox onClick={handleClick}>
              <h3>Custom Box Component</h3>
              <p>Any component can have ripple effects!</p>
            </CustomBox>
          </RippleEffect>
        </FlexRow>
      </Section>

      <Section>
        <SectionTitle>Custom Hook Demo</SectionTitle>
        <CustomBox
          onClick={createRipple}
          onMouseDown={createRipple}
          style={{ position: 'relative' }}
        >
          <h3>useRipple Hook</h3>
          <p>This uses the custom ripple hook for maximum control</p>
          <p>Click or tap to create ripples</p>
          <RippleContainer />
        </CustomBox>
      </Section>

      <Section>
        <SectionTitle>Performance & Accessibility</SectionTitle>
        <ul style={{ lineHeight: 1.8 }}>
          <li>✓ Respects reduced motion preferences</li>
          <li>✓ Lightweight CSS animations</li>
          <li>✓ Touch-friendly on mobile devices</li>
          <li>✓ Automatic cleanup of ripple elements</li>
          <li>✓ Customizable colors and duration</li>
          <li>✓ Works with any clickable element</li>
          <li>✓ TypeScript support with proper types</li>
          <li>✓ No external dependencies (except React)</li>
        </ul>
      </Section>
    </DemoContainer>
  );
};

export default RippleEffectDemo;