import React from 'react';
import styled, { keyframes } from 'styled-components';
import { motion } from 'framer-motion';
import { Loader2, RefreshCw } from 'lucide-react';

// Animations
const shimmer = keyframes`
  0% {
    background-position: -1000px 0;
  }
  100% {
    background-position: 1000px 0;
  }
`;

const pulse = keyframes`
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
`;

const spin = keyframes`
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
`;

// Styled Components
const SkeletonBase = styled.div`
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

const SkeletonText = styled(SkeletonBase)<{ $width?: string; $height?: string }>`
  width: ${({ $width }) => $width || '100%'};
  height: ${({ $height }) => $height || '16px'};
  margin-bottom: 8px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const SkeletonBox = styled(SkeletonBase)<{ $width?: string; $height?: string }>`
  width: ${({ $width }) => $width || '100%'};
  height: ${({ $height }) => $height || '100px'};
`;

const SkeletonCircle = styled(SkeletonBase)<{ $size?: string }>`
  width: ${({ $size }) => $size || '40px'};
  height: ${({ $size }) => $size || '40px'};
  border-radius: 50%;
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  min-height: 200px;
`;

const SpinnerContainer = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const Spinner = styled.div<{ $size?: number; $color?: string }>`
  animation: ${spin} 1s linear infinite;
  color: ${({ theme, $color }) => $color || theme.colors.primary};
  
  svg {
    width: ${({ $size }) => $size || 24}px;
    height: ${({ $size }) => $size || 24}px;
  }
`;

const LoadingText = styled.p`
  margin-top: 16px;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 14px;
`;

const PulseContainer = styled.div`
  animation: ${pulse} 1.5s ease-in-out infinite;
`;

const DotsContainer = styled.span`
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

const ProgressBar = styled.div`
  width: 200px;
  height: 4px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 2px;
  overflow: hidden;
  margin-top: 16px;
`;

const ProgressFill = styled.div<{ $progress?: number }>`
  height: 100%;
  background: ${({ theme }) => theme.colors.primary};
  width: ${({ $progress }) => $progress || 0}%;
  transition: width 0.3s ease;
`;

const ErrorContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  text-align: center;
`;

const ErrorIcon = styled.div`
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

const ErrorTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 8px;
`;

const ErrorMessage = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0 0 24px;
  max-width: 400px;
`;

const RetryButton = styled.button`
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
const CardSkeletonBase = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

export const TableRowSkeleton: React.FC<{ columns: number }> = ({ columns }) => (
  <tr>
    {Array.from({ length: columns }).map((_, index) => (
      <td key={index} style={{ padding: '12px' }}>
        <SkeletonText $height="14px" $width={index === 0 ? '150px' : '100px'} />
      </td>
    ))}
  </tr>
);

export const ListItemSkeleton: React.FC = () => (
  <div style={{ display: 'flex', alignItems: 'center', padding: '16px', gap: '16px' }}>
    <SkeletonCircle />
    <div style={{ flex: 1 }}>
      <SkeletonText $width="60%" $height="16px" />
      <SkeletonText $width="40%" $height="14px" />
    </div>
  </div>
);

// Loading Components
export const LoadingSpinner: React.FC<{
  size?: number;
  color?: string;
  text?: string;
}> = ({ size = 24, color, text }) => (
  <LoadingContainer>
    <SpinnerContainer>
      <Spinner $size={size} $color={color}>
        <Loader2 />
      </Spinner>
    </SpinnerContainer>
    {text && <LoadingText>{text}</LoadingText>}
  </LoadingContainer>
);

export const LoadingDots: React.FC<{ text?: string }> = ({ text = 'Loading' }) => (
  <LoadingContainer>
    <LoadingText>
      {text}<DotsContainer />
    </LoadingText>
  </LoadingContainer>
);

export const LoadingProgress: React.FC<{
  progress: number;
  text?: string;
}> = ({ progress, text }) => (
  <LoadingContainer>
    {text && <LoadingText>{text}</LoadingText>}
    <ProgressBar>
      <ProgressFill $progress={progress} />
    </ProgressBar>
    <LoadingText style={{ marginTop: '8px' }}>{progress}%</LoadingText>
  </LoadingContainer>
);

export const LoadingPulse: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <PulseContainer>{children}</PulseContainer>
);

// Error State Component
export const ErrorState: React.FC<{
  title?: string;
  message?: string;
  onRetry?: () => void;
}> = ({ 
  title = 'Something went wrong', 
  message = 'An error occurred while loading the data.',
  onRetry 
}) => (
  <ErrorContainer>
    <ErrorIcon>
      <RefreshCw size={32} />
    </ErrorIcon>
    <ErrorTitle>{title}</ErrorTitle>
    <ErrorMessage>{message}</ErrorMessage>
    {onRetry && (
      <RetryButton onClick={onRetry}>
        <RefreshCw size={16} />
        Try Again
      </RetryButton>
    )}
  </ErrorContainer>
);

// Skeleton Screens
export const DashboardSkeleton: React.FC = () => (
  <div style={{ padding: '24px' }}>
    {/* Header */}
    <div style={{ marginBottom: '32px' }}>
      <SkeletonText $width="200px" $height="32px" />
      <SkeletonText $width="300px" $height="16px" style={{ marginTop: '8px' }} />
    </div>
    
    {/* KPI Cards */}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '32px' }}>
      {Array.from({ length: 4 }).map((_, i) => (
        <CardSkeletonBase key={i}>
          <SkeletonText $width="100px" $height="14px" />
          <SkeletonText $width="150px" $height="32px" style={{ marginTop: '12px' }} />
          <SkeletonBox $height="40px" style={{ marginTop: '16px' }} />
        </CardSkeletonBase>
      ))}
    </div>
    
    {/* Charts */}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>
      {Array.from({ length: 2 }).map((_, i) => (
        <CardSkeletonBase key={i}>
          <SkeletonText $width="150px" $height="20px" />
          <SkeletonBox $height="300px" style={{ marginTop: '20px' }} />
        </CardSkeletonBase>
      ))}
    </div>
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number; columns?: number }> = ({
  rows = 5,
  columns = 5
}) => (
  <CardSkeletonBase>
    <table style={{ width: '100%' }}>
      <thead>
        <tr>
          {Array.from({ length: columns }).map((_, i) => (
            <th key={i} style={{ padding: '12px', textAlign: 'left' }}>
              <SkeletonText $width="100px" $height="14px" />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }).map((_, i) => (
          <TableRowSkeleton key={i} columns={columns} />
        ))}
      </tbody>
    </table>
  </CardSkeletonBase>
);

export const FormSkeleton: React.FC = () => (
  <CardSkeletonBase>
    <SkeletonText $width="200px" $height="24px" />
    <div style={{ marginTop: '24px' }}>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} style={{ marginBottom: '20px' }}>
          <SkeletonText $width="100px" $height="14px" />
          <SkeletonBox $height="40px" style={{ marginTop: '8px' }} />
        </div>
      ))}
    </div>
    <div style={{ display: 'flex', gap: '12px', marginTop: '32px' }}>
      <SkeletonBox $width="100px" $height="40px" />
      <SkeletonBox $width="100px" $height="40px" />
    </div>
  </CardSkeletonBase>
);

// Animated Loading States
export const FadeInLoader: React.FC<{ children: React.ReactNode; loading: boolean }> = ({ 
  children, 
  loading 
}) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: loading ? 0.5 : 1 }}
    transition={{ duration: 0.3 }}
  >
    {children}
  </motion.div>
);

export const SlideInLoader: React.FC<{ 
  children: React.ReactNode; 
  loading: boolean;
  direction?: 'left' | 'right' | 'up' | 'down';
}> = ({ children, loading, direction = 'up' }) => {
  const variants = {
    left: { x: -20 },
    right: { x: 20 },
    up: { y: 20 },
    down: { y: -20 }
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, ...variants[direction] }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {loading ? <LoadingSpinner /> : children}
    </motion.div>
  );
};

// Placeholder Component
export const ContentPlaceholder: React.FC<{
  lines?: number;
  showImage?: boolean;
}> = ({ lines = 3, showImage = false }) => (
  <div>
    {showImage && <SkeletonBox $height="200px" style={{ marginBottom: '16px' }} />}
    {Array.from({ length: lines }).map((_, i) => (
      <SkeletonText 
        key={i} 
        $width={i === lines - 1 ? '60%' : '100%'} 
      />
    ))}
  </div>
);

// Loading Overlay
const Overlay = styled.div<{ $visible: boolean }>`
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

export const LoadingOverlay: React.FC<{
  visible: boolean;
  text?: string;
}> = ({ visible, text }) => (
  <Overlay $visible={visible}>
    <LoadingSpinner size={48} text={text} />
  </Overlay>
);

// Skeleton Utilities
export const SkeletonTheme: React.FC<{
  children: React.ReactNode;
  color?: string;
  highlightColor?: string;
}> = ({ children, color, highlightColor }) => {
  // This would typically use context to provide theme values
  // For now, we'll just render children
  return <>{children}</>;
};

// Export all components
export {
  SkeletonText,
  SkeletonBox,
  SkeletonCircle,
  CardSkeletonBase as CardSkeleton,
  shimmer,
  pulse,
  spin
};