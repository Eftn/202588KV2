import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import styled, { keyframes } from 'styled-components';
import { motion } from 'framer-motion';
import { Loader2, RefreshCw } from 'lucide-react';
// Animations
const shimmer = keyframes `
  0% {
    background-position: -1000px 0;
  }
  100% {
    background-position: 1000px 0;
  }
`;
const pulse = keyframes `
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
`;
const spin = keyframes `
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
`;
// Styled Components
const SkeletonBase = styled.div `
  background: linear-gradient(
    90deg,
    ${({ theme }) => theme.colors.backgroundLight} 0%,
    ${({ theme }) => theme.colors.border} 50%,
    ${({ theme }) => theme.colors.backgroundLight} 100%
  );
  background-size: 1000px 100%;
  animation: ${shimmer} 2s infinite linear;
  border-radius: 4px;
`;
const SkeletonText = styled(SkeletonBase) `
  width: ${({ $width }) => $width || '100%'};
  height: ${({ $height }) => $height || '16px'};
  margin-bottom: 8px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;
const SkeletonBox = styled(SkeletonBase) `
  width: ${({ $width }) => $width || '100%'};
  height: ${({ $height }) => $height || '100px'};
`;
const SkeletonCircle = styled(SkeletonBase) `
  width: ${({ $size }) => $size || '40px'};
  height: ${({ $size }) => $size || '40px'};
  border-radius: 50%;
`;
const LoadingContainer = styled.div `
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  min-height: 200px;
`;
const SpinnerContainer = styled.div `
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;
const Spinner = styled.div `
  animation: ${spin} 1s linear infinite;
  color: ${({ theme, $color }) => $color || theme.colors.primary};
  
  svg {
    width: ${({ $size }) => $size || 24}px;
    height: ${({ $size }) => $size || 24}px;
  }
`;
const LoadingText = styled.p `
  margin-top: 16px;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 14px;
`;
const PulseContainer = styled.div `
  animation: ${pulse} 1.5s ease-in-out infinite;
`;
const DotsContainer = styled.span `
  &::after {
    content: '.';
    animation: dots 1.5s steps(3, end) infinite;
  }
  
  @keyframes dots {
    0%, 20% {
      content: '.';
    }
    40% {
      content: '..';
    }
    60%, 100% {
      content: '...';
    }
  }
`;
const ProgressBar = styled.div `
  width: 200px;
  height: 4px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 2px;
  overflow: hidden;
  margin-top: 16px;
`;
const ProgressFill = styled.div `
  height: 100%;
  background: ${({ theme }) => theme.colors.primary};
  width: ${({ $progress }) => $progress || 0}%;
  transition: width 0.3s ease;
`;
const ErrorContainer = styled.div `
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  text-align: center;
`;
const ErrorIcon = styled.div `
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: ${({ theme }) => `${theme.colors.error}20`};
  color: ${({ theme }) => theme.colors.error};
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
`;
const ErrorTitle = styled.h3 `
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 8px;
`;
const ErrorMessage = styled.p `
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0 0 24px;
  max-width: 400px;
`;
const RetryButton = styled.button `
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  border: none;
  border-radius: 6px;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.primaryDark};
    transform: translateY(-1px);
  }
`;
// Component Skeletons
const CardSkeletonBase = styled.div `
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;
export const TableRowSkeleton = ({ columns }) => (_jsx("tr", { children: Array.from({ length: columns }).map((_, index) => (_jsx("td", { style: { padding: '12px' }, children: _jsx(SkeletonText, { "$height": "14px", "$width": index === 0 ? '150px' : '100px' }) }, index))) }));
export const ListItemSkeleton = () => (_jsxs("div", { style: { display: 'flex', alignItems: 'center', padding: '16px', gap: '16px' }, children: [_jsx(SkeletonCircle, {}), _jsxs("div", { style: { flex: 1 }, children: [_jsx(SkeletonText, { "$width": "60%", "$height": "16px" }), _jsx(SkeletonText, { "$width": "40%", "$height": "14px" })] })] }));
// Loading Components
export const LoadingSpinner = ({ size = 24, color, text }) => (_jsxs(LoadingContainer, { children: [_jsx(SpinnerContainer, { children: _jsx(Spinner, { "$size": size, "$color": color, children: _jsx(Loader2, {}) }) }), text && _jsx(LoadingText, { children: text })] }));
export const LoadingDots = ({ text = 'Loading' }) => (_jsx(LoadingContainer, { children: _jsxs(LoadingText, { children: [text, _jsx(DotsContainer, {})] }) }));
export const LoadingProgress = ({ progress, text }) => (_jsxs(LoadingContainer, { children: [text && _jsx(LoadingText, { children: text }), _jsx(ProgressBar, { children: _jsx(ProgressFill, { "$progress": progress }) }), _jsxs(LoadingText, { style: { marginTop: '8px' }, children: [progress, "%"] })] }));
export const LoadingPulse = ({ children }) => (_jsx(PulseContainer, { children: children }));
// Error State Component
export const ErrorState = ({ title = 'Something went wrong', message = 'An error occurred while loading the data.', onRetry }) => (_jsxs(ErrorContainer, { children: [_jsx(ErrorIcon, { children: _jsx(RefreshCw, { size: 32 }) }), _jsx(ErrorTitle, { children: title }), _jsx(ErrorMessage, { children: message }), onRetry && (_jsxs(RetryButton, { onClick: onRetry, children: [_jsx(RefreshCw, { size: 16 }), "Try Again"] }))] }));
// Skeleton Screens
export const DashboardSkeleton = () => (_jsxs("div", { style: { padding: '24px' }, children: [_jsxs("div", { style: { marginBottom: '32px' }, children: [_jsx(SkeletonText, { "$width": "200px", "$height": "32px" }), _jsx(SkeletonText, { "$width": "300px", "$height": "16px", style: { marginTop: '8px' } })] }), _jsx("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '32px' }, children: Array.from({ length: 4 }).map((_, i) => (_jsxs(CardSkeletonBase, { children: [_jsx(SkeletonText, { "$width": "100px", "$height": "14px" }), _jsx(SkeletonText, { "$width": "150px", "$height": "32px", style: { marginTop: '12px' } }), _jsx(SkeletonBox, { "$height": "40px", style: { marginTop: '16px' } })] }, i))) }), _jsx("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }, children: Array.from({ length: 2 }).map((_, i) => (_jsxs(CardSkeletonBase, { children: [_jsx(SkeletonText, { "$width": "150px", "$height": "20px" }), _jsx(SkeletonBox, { "$height": "300px", style: { marginTop: '20px' } })] }, i))) })] }));
export const TableSkeleton = ({ rows = 5, columns = 5 }) => (_jsx(CardSkeletonBase, { children: _jsxs("table", { style: { width: '100%' }, children: [_jsx("thead", { children: _jsx("tr", { children: Array.from({ length: columns }).map((_, i) => (_jsx("th", { style: { padding: '12px', textAlign: 'left' }, children: _jsx(SkeletonText, { "$width": "100px", "$height": "14px" }) }, i))) }) }), _jsx("tbody", { children: Array.from({ length: rows }).map((_, i) => (_jsx(TableRowSkeleton, { columns: columns }, i))) })] }) }));
export const FormSkeleton = () => (_jsxs(CardSkeletonBase, { children: [_jsx(SkeletonText, { "$width": "200px", "$height": "24px" }), _jsx("div", { style: { marginTop: '24px' }, children: Array.from({ length: 4 }).map((_, i) => (_jsxs("div", { style: { marginBottom: '20px' }, children: [_jsx(SkeletonText, { "$width": "100px", "$height": "14px" }), _jsx(SkeletonBox, { "$height": "40px", style: { marginTop: '8px' } })] }, i))) }), _jsxs("div", { style: { display: 'flex', gap: '12px', marginTop: '32px' }, children: [_jsx(SkeletonBox, { "$width": "100px", "$height": "40px" }), _jsx(SkeletonBox, { "$width": "100px", "$height": "40px" })] })] }));
// Animated Loading States
export const FadeInLoader = ({ children, loading }) => (_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: loading ? 0.5 : 1 }, transition: { duration: 0.3 }, children: children }));
export const SlideInLoader = ({ children, loading, direction = 'up' }) => {
    const variants = {
        left: { x: -20 },
        right: { x: 20 },
        up: { y: 20 },
        down: { y: -20 }
    };
    return (_jsx(motion.div, { initial: { opacity: 0, ...variants[direction] }, animate: { opacity: 1, x: 0, y: 0 }, transition: { duration: 0.3 }, children: loading ? _jsx(LoadingSpinner, {}) : children }));
};
// Placeholder Component
export const ContentPlaceholder = ({ lines = 3, showImage = false }) => (_jsxs("div", { children: [showImage && _jsx(SkeletonBox, { "$height": "200px", style: { marginBottom: '16px' } }), Array.from({ length: lines }).map((_, i) => (_jsx(SkeletonText, { "$width": i === lines - 1 ? '60%' : '100%' }, i)))] }));
// Loading Overlay
const Overlay = styled.div `
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  opacity: ${({ $visible }) => $visible ? 1 : 0};
  pointer-events: ${({ $visible }) => $visible ? 'all' : 'none'};
  transition: opacity 0.3s ease;
`;
export const LoadingOverlay = ({ visible, text }) => (_jsx(Overlay, { "$visible": visible, children: _jsx(LoadingSpinner, { size: 48, text: text }) }));
// Skeleton Utilities
export const SkeletonTheme = ({ children, color, highlightColor }) => {
    // This would typically use context to provide theme values
    // For now, we'll just render children
    return _jsx(_Fragment, { children: children });
};
// Export all components
export { SkeletonText, SkeletonBox, SkeletonCircle, CardSkeletonBase as CardSkeleton, shimmer, pulse, spin };
