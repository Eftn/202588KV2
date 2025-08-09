import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import {
  SwipeCard,
  DraggableListItem,
  PinchZoom,
  Rotatable,
  PullToRefresh,
  LongPress,
  DoubleTap,
  GestureWrapper
} from './GestureInteractions';
import { useGesture, useGestureRecognition } from '../../hooks/useGesture';

const DemoContainer = styled.div`
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const Section = styled.section`
  margin-bottom: 3rem;
`;

const Title = styled.h2`
  font-size: 1.5rem;
  margin-bottom: 1rem;
  color: ${props => props.theme.colors.text};
`;

const DemoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
`;

const DemoBox = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const CardContent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  text-align: center;
  
  h3 {
    font-size: 1.25rem;
    margin-bottom: 0.5rem;
  }
  
  p {
    color: ${props => props.theme.colors.textSecondary};
  }
`;

const ListContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ListItem = styled.div`
  padding: 1rem;
  background: ${props => props.theme.colors.background};
  border-radius: 8px;
`;

const ImageContainer = styled.div`
  width: 100%;
  height: 300px;
  background: url('https://via.placeholder.com/400x300') center/cover;
  border-radius: 8px;
  overflow: hidden;
`;

const RotatableBox = styled.div`
  width: 200px;
  height: 200px;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}, ${props => props.theme.colors.primaryDark});
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  margin: 0 auto;
`;

const RefreshContent = styled.div`
  min-height: 400px;
  padding: 2rem;
  background: ${props => props.theme.colors.background};
  border-radius: 8px;
`;

const ActionButton = styled.button`
  padding: 1rem 2rem;
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: ${props => props.theme.colors.primaryDark};
  }
`;

const GestureCanvas = styled(motion.div)`
  width: 100%;
  height: 300px;
  background: ${props => props.theme.colors.background};
  border: 2px dashed ${props => props.theme.colors.border};
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  cursor: crosshair;
`;

const GestureResult = styled.div`
  margin-top: 1rem;
  padding: 1rem;
  background: ${props => props.theme.colors.surface};
  border-radius: 8px;
  text-align: center;
`;

const StatusMessage = styled.div`
  margin-top: 1rem;
  padding: 0.5rem 1rem;
  background: ${props => props.theme.colors.success}20;
  color: ${props => props.theme.colors.success};
  border-radius: 4px;
  text-align: center;
`;

export const GestureDemo: React.FC = () => {
  const [swipeDirection, setSwipeDirection] = useState<string>('');
  const [items, setItems] = useState(['Item 1', 'Item 2', 'Item 3', 'Item 4']);
  const [refreshing, setRefreshing] = useState(false);
  const [longPressTriggered, setLongPressTriggered] = useState(false);
  const [doubleTapCount, setDoubleTapCount] = useState(0);
  const [gestureMessage, setGestureMessage] = useState('');

  // Gesture recognition demo
  const { gesture, handlers: recognitionHandlers } = useGestureRecognition();

  // Combined gesture demo
  const {
    gestureProps,
    x,
    y,
    scale,
    rotation
  } = useGesture({
    onSwipeLeft: () => setGestureMessage('Swiped Left!'),
    onSwipeRight: () => setGestureMessage('Swiped Right!'),
    onSwipeUp: () => setGestureMessage('Swiped Up!'),
    onSwipeDown: () => setGestureMessage('Swiped Down!'),
    onPinch: (scale) => setGestureMessage(`Pinching: ${scale.toFixed(2)}x`),
    onRotate: (angle) => setGestureMessage(`Rotating: ${angle.toFixed(0)}°`),
    onDrag: (x, y) => setGestureMessage(`Dragging: (${x.toFixed(0)}, ${y.toFixed(0)})`),
    onLongPress: () => setGestureMessage('Long Press!'),
    onDoubleTap: () => setGestureMessage('Double Tap!')
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setRefreshing(false);
  };

  return (
    <DemoContainer>
      <h1>Gesture Interactions Demo</h1>

      <Section>
        <Title>Swipeable Cards</Title>
        <DemoBox>
          <SwipeCard
            onSwipeLeft={() => setSwipeDirection('Left')}
            onSwipeRight={() => setSwipeDirection('Right')}
          >
            <CardContent>
              <h3>Swipe Me!</h3>
              <p>Swipe left or right to trigger actions</p>
              {swipeDirection && (
                <StatusMessage>Swiped {swipeDirection}!</StatusMessage>
              )}
            </CardContent>
          </SwipeCard>
        </DemoBox>
      </Section>

      <Section>
        <Title>Draggable List</Title>
        <DemoBox>
          <ListContainer>
            {items.map((item, index) => (
              <DraggableListItem key={item} index={index}>
                <ListItem>{item}</ListItem>
              </DraggableListItem>
            ))}
          </ListContainer>
        </DemoBox>
      </Section>

      <Section>
        <Title>Pinch to Zoom</Title>
        <DemoBox>
          <PinchZoom>
            <ImageContainer />
          </PinchZoom>
          <p style={{ marginTop: '1rem', textAlign: 'center', color: '#666' }}>
            Use two fingers to pinch and zoom (touch devices)
          </p>
        </DemoBox>
      </Section>

      <Section>
        <Title>Rotatable Element</Title>
        <DemoBox>
          <Rotatable onRotate={(angle) => console.log('Rotation:', angle)}>
            <RotatableBox>
              Drag to Rotate
            </RotatableBox>
          </Rotatable>
        </DemoBox>
      </Section>

      <Section>
        <Title>Pull to Refresh</Title>
        <DemoBox style={{ height: '500px', overflow: 'hidden' }}>
          <PullToRefresh onRefresh={handleRefresh}>
            <RefreshContent>
              <h3>Pull down to refresh</h3>
              <p>This content will refresh when you pull down</p>
              {refreshing && <StatusMessage>Refreshing...</StatusMessage>}
            </RefreshContent>
          </PullToRefresh>
        </DemoBox>
      </Section>

      <Section>
        <Title>Long Press & Double Tap</Title>
        <DemoGrid>
          <DemoBox>
            <LongPress onLongPress={() => setLongPressTriggered(true)}>
              <ActionButton>
                Long Press Me
              </ActionButton>
            </LongPress>
            {longPressTriggered && (
              <StatusMessage>Long Press Triggered!</StatusMessage>
            )}
          </DemoBox>

          <DemoBox>
            <DoubleTap onDoubleTap={() => setDoubleTapCount(prev => prev + 1)}>
              <ActionButton>
                Double Tap Me
              </ActionButton>
            </DoubleTap>
            {doubleTapCount > 0 && (
              <StatusMessage>Double Tapped {doubleTapCount} times!</StatusMessage>
            )}
          </DemoBox>
        </DemoGrid>
      </Section>

      <Section>
        <Title>Gesture Recognition</Title>
        <DemoBox>
          <GestureCanvas {...recognitionHandlers}>
            <p>Draw a gesture here</p>
          </GestureCanvas>
          {gesture && (
            <GestureResult>
              Recognized: <strong>{gesture}</strong>
            </GestureResult>
          )}
        </DemoBox>
      </Section>

      <Section>
        <Title>Combined Gestures</Title>
        <DemoBox>
          <motion.div {...gestureProps} style={{ cursor: 'grab' }}>
            <div style={{
              width: '200px',
              height: '200px',
              background: 'linear-gradient(135deg, #667eea, #764ba2)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              margin: '0 auto',
              userSelect: 'none'
            }}>
              <div>
                <p>All Gestures</p>
                <small>Swipe, Drag, Pinch, Rotate</small>
              </div>
            </div>
          </motion.div>
          {gestureMessage && (
            <GestureResult>{gestureMessage}</GestureResult>
          )}
        </DemoBox>
      </Section>
    </DemoContainer>
  );
};

export default GestureDemo;