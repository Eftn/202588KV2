import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import {
  MicroButton,
  MicroCard,
  MicroIconButton,
  MicroToggle,
  MicroCheckbox,
  MicroLoadingButton,
  MicroBadge,
  MicroFAB,
  MicroTooltip,
  MicroProgress,
  MicroSkeleton,
  MicroChip,
  MicroCounter
} from './MicroInteractions';

const DemoContainer = styled.div`
  padding: 2rem;
  display: grid;
  gap: 3rem;
  background: ${props => props.theme.colors.background};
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

const TooltipWrapper = styled.div`
  position: relative;
  display: inline-block;
`;

export const MicroInteractionsDemo: React.FC = () => {
  const [isToggled, setIsToggled] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [progress, setProgress] = useState(65);
  const [counter, setCounter] = useState(0);
  const [chips, setChips] = useState(['React', 'TypeScript', 'Styled Components']);

  const handleLoadingClick = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 2000);
  };

  const handleDeleteChip = (index: number) => {
    setChips(chips.filter((_, i) => i !== index));
  };

  const handleCounterClick = () => {
    setCounter(prev => prev + 1);
  };

  return (
    <DemoContainer>
      <Section>
        <SectionTitle>Button Micro-Interactions</SectionTitle>
        <FlexRow>
          <MicroButton variant="primary" size="small">
            Small Button
          </MicroButton>
          <MicroButton variant="primary">
            Primary Button
          </MicroButton>
          <MicroButton variant="secondary">
            Secondary Button
          </MicroButton>
          <MicroButton variant="success">
            Success Button
          </MicroButton>
          <MicroButton variant="danger">
            Danger Button
          </MicroButton>
          <MicroButton variant="primary" size="large">
            Large Button
          </MicroButton>
          <MicroButton variant="primary" disabled>
            Disabled
          </MicroButton>
        </FlexRow>
      </Section>

      <Section>
        <SectionTitle>Loading & Icon Buttons</SectionTitle>
        <FlexRow>
          <MicroLoadingButton 
            loading={isLoading}
            onClick={handleLoadingClick}
          >
            {isLoading ? 'Loading...' : 'Click to Load'}
          </MicroLoadingButton>
          
          <MicroIconButton size="small">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
            </svg>
          </MicroIconButton>
          
          <MicroIconButton>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
          </MicroIconButton>
          
          <MicroIconButton size="large" color="#3b82f6">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
            </svg>
          </MicroIconButton>
        </FlexRow>
      </Section>

      <Section>
        <SectionTitle>Interactive Cards</SectionTitle>
        <Grid>
          <MicroCard interactive elevation="low">
            <h3>Low Elevation</h3>
            <p>Hover over this card to see the interaction</p>
          </MicroCard>
          
          <MicroCard interactive elevation="medium">
            <h3>Medium Elevation</h3>
            <p>This card lifts up on hover with a shadow</p>
          </MicroCard>
          
          <MicroCard interactive elevation="high">
            <h3>High Elevation</h3>
            <p>Maximum shadow depth for emphasis</p>
          </MicroCard>
          
          <MicroCard elevation="medium">
            <h3>Non-Interactive</h3>
            <p>This card doesn't have hover effects</p>
          </MicroCard>
        </Grid>
      </Section>

      <Section>
        <SectionTitle>Form Controls</SectionTitle>
        <FlexRow>
          <MicroToggle checked={isToggled}>
            <input
              type="checkbox"
              checked={isToggled}
              onChange={(e) => setIsToggled(e.target.checked)}
            />
            <span className="slider"></span>
          </MicroToggle>
          
          <MicroCheckbox>
            <input
              type="checkbox"
              checked={isChecked}
              onChange={(e) => setIsChecked(e.target.checked)}
            />
            <span className="checkmark"></span>
            <span>Check me</span>
          </MicroCheckbox>
        </FlexRow>
      </Section>

      <Section>
        <SectionTitle>Badges & Chips</SectionTitle>
        <FlexRow>
          <MicroBadge color="primary">Primary</MicroBadge>
          <MicroBadge color="success" pulse>Success</MicroBadge>
          <MicroBadge color="warning">Warning</MicroBadge>
          <MicroBadge color="danger" pulse>Danger</MicroBadge>
        </FlexRow>
        
        <FlexRow style={{ marginTop: '1rem' }}>
          {chips.map((chip, index) => (
            <MicroChip key={chip} deletable clickable>
              {chip}
              <span 
                className="delete-icon"
                onClick={() => handleDeleteChip(index)}
              >
                ×
              </span>
            </MicroChip>
          ))}
          <MicroChip clickable>
            <span onClick={() => setChips([...chips, `New ${chips.length + 1}`])}>
              + Add Chip
            </span>
          </MicroChip>
        </FlexRow>
      </Section>

      <Section>
        <SectionTitle>Progress & Loading</SectionTitle>
        <div style={{ width: '100%', maxWidth: '400px' }}>
          <MicroProgress progress={progress} />
          <FlexRow style={{ marginTop: '1rem' }}>
            <button onClick={() => setProgress(Math.max(0, progress - 10))}>-10%</button>
            <span>{progress}%</span>
            <button onClick={() => setProgress(Math.min(100, progress + 10))}>+10%</button>
          </FlexRow>
        </div>
        
        <Grid style={{ marginTop: '2rem' }}>
          <MicroSkeleton variant="text" />
          <MicroSkeleton variant="text" width="80%" />
          <MicroSkeleton variant="text" width="60%" />
        </Grid>
        
        <FlexRow style={{ marginTop: '1rem' }}>
          <MicroSkeleton variant="circular" />
          <MicroSkeleton variant="rectangular" width="200px" height="100px" />
        </FlexRow>
      </Section>

      <Section>
        <SectionTitle>Tooltips & Counters</SectionTitle>
        <FlexRow>
          <TooltipWrapper
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
          >
            <MicroButton>Hover for Tooltip</MicroButton>
            <MicroTooltip visible={showTooltip}>
              This is a helpful tooltip
            </MicroTooltip>
          </TooltipWrapper>
          
          <MicroCounter
            className={counter > 0 ? 'updating' : ''}
            onClick={handleCounterClick}
            style={{ cursor: 'pointer' }}
          >
            {counter}
          </MicroCounter>
          <span>Click the counter!</span>
        </FlexRow>
      </Section>

      <Section>
        <SectionTitle>Floating Action Button</SectionTitle>
        <p>Check the bottom right corner of the screen</p>
      </Section>

      <MicroFAB extended>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
        </svg>
        <span>Add New</span>
      </MicroFAB>
    </DemoContainer>
  );
};

export default MicroInteractionsDemo;