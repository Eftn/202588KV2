import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { SwipeCard, DraggableListItem, PinchZoom, Rotatable, PullToRefresh, LongPress, DoubleTap } from './GestureInteractions';
import { useGesture, useGestureRecognition } from '../../hooks/useGesture';
const DemoContainer = styled.div `
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;
const Section = styled.section `
  margin-bottom: 3rem;
`;
const Title = styled.h2 `
  font-size: 1.5rem;
  margin-bottom: 1rem;
  color: ${props => props.theme.colors.text};
`;
const DemoGrid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
`;
const DemoBox = styled.div `
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;
const CardContent = styled.div `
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
const ListContainer = styled.div `
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;
const ListItem = styled.div `
  padding: 1rem;
  background: ${props => props.theme.colors.background};
  border-radius: 8px;
`;
const ImageContainer = styled.div `
  width: 100%;
  height: 300px;
  background: url('https://via.placeholder.com/400x300') center/cover;
  border-radius: 8px;
  overflow: hidden;
`;
const RotatableBox = styled.div `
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
const RefreshContent = styled.div `
  min-height: 400px;
  padding: 2rem;
  background: ${props => props.theme.colors.background};
  border-radius: 8px;
`;
const ActionButton = styled.button `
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
const GestureCanvas = styled(motion.div) `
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
const GestureResult = styled.div `
  margin-top: 1rem;
  padding: 1rem;
  background: ${props => props.theme.colors.surface};
  border-radius: 8px;
  text-align: center;
`;
const StatusMessage = styled.div `
  margin-top: 1rem;
  padding: 0.5rem 1rem;
  background: ${props => props.theme.colors.success}20;
  color: ${props => props.theme.colors.success};
  border-radius: 4px;
  text-align: center;
`;
export const GestureDemo = () => {
    const [swipeDirection, setSwipeDirection] = useState('');
    const [items, setItems] = useState(['Item 1', 'Item 2', 'Item 3', 'Item 4']);
    const [refreshing, setRefreshing] = useState(false);
    const [longPressTriggered, setLongPressTriggered] = useState(false);
    const [doubleTapCount, setDoubleTapCount] = useState(0);
    const [gestureMessage, setGestureMessage] = useState('');
    // Gesture recognition demo
    const { gesture, handlers: recognitionHandlers } = useGestureRecognition();
    // Combined gesture demo
    const { gestureProps, x, y, scale, rotation } = useGesture({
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
    return (_jsxs(DemoContainer, { children: [_jsx("h1", { children: "Gesture Interactions Demo" }), _jsxs(Section, { children: [_jsx(Title, { children: "Swipeable Cards" }), _jsx(DemoBox, { children: _jsx(SwipeCard, { onSwipeLeft: () => setSwipeDirection('Left'), onSwipeRight: () => setSwipeDirection('Right'), children: _jsxs(CardContent, { children: [_jsx("h3", { children: "Swipe Me!" }), _jsx("p", { children: "Swipe left or right to trigger actions" }), swipeDirection && (_jsxs(StatusMessage, { children: ["Swiped ", swipeDirection, "!"] }))] }) }) })] }), _jsxs(Section, { children: [_jsx(Title, { children: "Draggable List" }), _jsx(DemoBox, { children: _jsx(ListContainer, { children: items.map((item, index) => (_jsx(DraggableListItem, { index: index, children: _jsx(ListItem, { children: item }) }, item))) }) })] }), _jsxs(Section, { children: [_jsx(Title, { children: "Pinch to Zoom" }), _jsxs(DemoBox, { children: [_jsx(PinchZoom, { children: _jsx(ImageContainer, {}) }), _jsx("p", { style: { marginTop: '1rem', textAlign: 'center', color: '#666' }, children: "Use two fingers to pinch and zoom (touch devices)" })] })] }), _jsxs(Section, { children: [_jsx(Title, { children: "Rotatable Element" }), _jsx(DemoBox, { children: _jsx(Rotatable, { onRotate: (angle) => console.log('Rotation:', angle), children: _jsx(RotatableBox, { children: "Drag to Rotate" }) }) })] }), _jsxs(Section, { children: [_jsx(Title, { children: "Pull to Refresh" }), _jsx(DemoBox, { style: { height: '500px', overflow: 'hidden' }, children: _jsx(PullToRefresh, { onRefresh: handleRefresh, children: _jsxs(RefreshContent, { children: [_jsx("h3", { children: "Pull down to refresh" }), _jsx("p", { children: "This content will refresh when you pull down" }), refreshing && _jsx(StatusMessage, { children: "Refreshing..." })] }) }) })] }), _jsxs(Section, { children: [_jsx(Title, { children: "Long Press & Double Tap" }), _jsxs(DemoGrid, { children: [_jsxs(DemoBox, { children: [_jsx(LongPress, { onLongPress: () => setLongPressTriggered(true), children: _jsx(ActionButton, { children: "Long Press Me" }) }), longPressTriggered && (_jsx(StatusMessage, { children: "Long Press Triggered!" }))] }), _jsxs(DemoBox, { children: [_jsx(DoubleTap, { onDoubleTap: () => setDoubleTapCount(prev => prev + 1), children: _jsx(ActionButton, { children: "Double Tap Me" }) }), doubleTapCount > 0 && (_jsxs(StatusMessage, { children: ["Double Tapped ", doubleTapCount, " times!"] }))] })] })] }), _jsxs(Section, { children: [_jsx(Title, { children: "Gesture Recognition" }), _jsxs(DemoBox, { children: [_jsx(GestureCanvas, { ...recognitionHandlers, children: _jsx("p", { children: "Draw a gesture here" }) }), gesture && (_jsxs(GestureResult, { children: ["Recognized: ", _jsx("strong", { children: gesture })] }))] })] }), _jsxs(Section, { children: [_jsx(Title, { children: "Combined Gestures" }), _jsxs(DemoBox, { children: [_jsx(motion.div, { ...gestureProps, style: { cursor: 'grab' }, children: _jsx("div", { style: {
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
                                    }, children: _jsxs("div", { children: [_jsx("p", { children: "All Gestures" }), _jsx("small", { children: "Swipe, Drag, Pinch, Rotate" })] }) }) }), gestureMessage && (_jsx(GestureResult, { children: gestureMessage }))] })] })] }));
};
export default GestureDemo;
