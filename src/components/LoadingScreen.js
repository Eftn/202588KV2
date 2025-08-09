import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import styled, { keyframes } from 'styled-components';
import { motion } from 'framer-motion';
const pulse = keyframes `
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.7;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
`;
const rotate = keyframes `
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
`;
const LoadingContainer = styled(motion.div) `
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #0a0a0a;
  z-index: 9999;
`;
const LogoContainer = styled.div `
  position: relative;
  width: 120px;
  height: 120px;
  margin-bottom: 32px;
`;
const LogoOuter = styled.div `
  position: absolute;
  width: 100%;
  height: 100%;
  border: 3px solid #00d4ff;
  border-radius: 50%;
  animation: ${rotate} 3s linear infinite;
  
  &::before {
    content: '';
    position: absolute;
    top: -3px;
    left: -3px;
    right: -3px;
    bottom: -3px;
    border-radius: 50%;
    border: 3px solid transparent;
    border-top-color: #00d4ff;
    animation: ${rotate} 1.5s linear infinite reverse;
  }
`;
const LogoInner = styled.div `
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #00d4ff 0%, #0099cc 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: ${pulse} 2s ease-in-out infinite;
  
  &::after {
    content: 'IQ';
    font-size: 24px;
    font-weight: bold;
    color: white;
    letter-spacing: 2px;
  }
`;
const LoadingText = styled(motion.div) `
  font-size: 18px;
  color: #e0e0e0;
  margin-bottom: 16px;
  text-align: center;
`;
const LoadingSubtext = styled(motion.div) `
  font-size: 14px;
  color: #888;
  text-align: center;
  max-width: 400px;
`;
const ProgressBar = styled.div `
  width: 200px;
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  margin-top: 24px;
  overflow: hidden;
`;
const ProgressFill = styled(motion.div) `
  height: 100%;
  background: linear-gradient(90deg, #00d4ff 0%, #0099cc 100%);
  border-radius: 2px;
`;
export const LoadingScreen = ({ message = 'Loading ClaimIQ...', subtext = 'Preparing your intelligent claims management experience', progress }) => {
    return (_jsxs(LoadingContainer, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.3 }, children: [_jsxs(LogoContainer, { children: [_jsx(LogoOuter, {}), _jsx(LogoInner, {})] }), _jsx(LoadingText, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.2 }, children: message }), _jsx(LoadingSubtext, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.3 }, children: subtext }), progress !== undefined && (_jsx(ProgressBar, { children: _jsx(ProgressFill, { initial: { width: 0 }, animate: { width: `${progress}%` }, transition: { duration: 0.3 } }) }))] }));
};
// Minimal loading spinner for inline use
const SpinnerContainer = styled.div `
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${props => props.size || 20}px;
  height: ${props => props.size || 20}px;
`;
const Spinner = styled.div `
  width: ${props => props.size || 20}px;
  height: ${props => props.size || 20}px;
  border: 2px solid ${props => props.color || '#00d4ff'};
  border-top-color: transparent;
  border-radius: 50%;
  animation: ${rotate} 0.8s linear infinite;
`;
export const LoadingSpinner = ({ size, color }) => {
    return (_jsx(SpinnerContainer, { size: size, children: _jsx(Spinner, { size: size, color: color }) }));
};
