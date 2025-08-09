import React, { useState, useEffect } from 'react';
import styled, { css } from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronLeft, ChevronRight } from 'lucide-react';

// Breakpoints
export const breakpoints = {
  xs: 320,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
  xxl: 1400
};

// Media query helpers
export const media = {
  xs: `@media (min-width: ${breakpoints.xs}px)`,
  sm: `@media (min-width: ${breakpoints.sm}px)`,
  md: `@media (min-width: ${breakpoints.md}px)`,
  lg: `@media (min-width: ${breakpoints.lg}px)`,
  xl: `@media (min-width: ${breakpoints.xl}px)`,
  xxl: `@media (min-width: ${breakpoints.xxl}px)`,
  mobile: `@media (max-width: ${breakpoints.md - 1}px)`,
  tablet: `@media (min-width: ${breakpoints.md}px) and (max-width: ${breakpoints.lg - 1}px)`,
  desktop: `@media (min-width: ${breakpoints.lg}px)`
};

// Responsive Container
export const Container = styled.div<{ $fluid?: boolean }>`
  width: 100%;
  margin: 0 auto;
  padding: 0 16px;
  
  ${({ $fluid }) => !$fluid && css`
    ${media.sm} {
      max-width: 540px;
    }
    
    ${media.md} {
      max-width: 720px;
    }
    
    ${media.lg} {
      max-width: 960px;
    }
    
    ${media.xl} {
      max-width: 1140px;
    }
    
    ${media.xxl} {
      max-width: 1320px;
    }
  `}
`;

// Responsive Grid
export const Grid = styled.div<{
  $cols?: number;
  $gap?: number;
  $colsSm?: number;
  $colsMd?: number;
  $colsLg?: number;
  $colsXl?: number;
}>`
  display: grid;
  gap: ${({ $gap }) => $gap || 20}px;
  grid-template-columns: repeat(${({ $cols }) => $cols || 1}, 1fr);
  
  ${({ $colsSm }) => $colsSm && css`
    ${media.sm} {
      grid-template-columns: repeat(${$colsSm}, 1fr);
    }
  `}
  
  ${({ $colsMd }) => $colsMd && css`
    ${media.md} {
      grid-template-columns: repeat(${$colsMd}, 1fr);
    }
  `}
  
  ${({ $colsLg }) => $colsLg && css`
    ${media.lg} {
      grid-template-columns: repeat(${$colsLg}, 1fr);
    }
  `}
  
  ${({ $colsXl }) => $colsXl && css`
    ${media.xl} {
      grid-template-columns: repeat(${$colsXl}, 1fr);
    }
  `}
`;

// Responsive Flex
export const Flex = styled.div<{
  $direction?: 'row' | 'column';
  $wrap?: boolean;
  $justify?: string;
  $align?: string;
  $gap?: number;
  $directionMd?: 'row' | 'column';
  $directionLg?: 'row' | 'column';
}>`
  display: flex;
  flex-direction: ${({ $direction }) => $direction || 'row'};
  flex-wrap: ${({ $wrap }) => $wrap ? 'wrap' : 'nowrap'};
  justify-content: ${({ $justify }) => $justify || 'flex-start'};
  align-items: ${({ $align }) => $align || 'stretch'};
  gap: ${({ $gap }) => $gap || 0}px;
  
  ${({ $directionMd }) => $directionMd && css`
    ${media.md} {
      flex-direction: ${$directionMd};
    }
  `}
  
  ${({ $directionLg }) => $directionLg && css`
    ${media.lg} {
      flex-direction: ${$directionLg};
    }
  `}
`;

// Hide/Show utilities
export const HideOnMobile = styled.div`
  ${media.mobile} {
    display: none;
  }
`;

export const ShowOnMobile = styled.div`
  display: none;
  
  ${media.mobile} {
    display: block;
  }
`;

export const HideOnTablet = styled.div`
  ${media.tablet} {
    display: none;
  }
`;

export const HideOnDesktop = styled.div`
  ${media.desktop} {
    display: none;
  }
`;

// Responsive Sidebar Layout
const SidebarLayoutContainer = styled.div`
  display: flex;
  min-height: 100vh;
  position: relative;
`;

const Sidebar = styled(motion.aside)<{ $collapsed?: boolean }>`
  width: ${({ $collapsed }) => $collapsed ? '60px' : '280px'};
  background: ${({ theme }) => theme.colors.surface};
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  transition: width 0.3s ease;
  overflow: hidden;
  position: relative;
  
  ${media.mobile} {
    position: fixed;
    top: 0;
    left: 0;
    height: 100vh;
    z-index: 1000;
    width: 280px;
    transform: translateX(-100%);
    
    &.open {
      transform: translateX(0);
    }
  }
`;

const MainContent = styled.main<{ $sidebarCollapsed?: boolean }>`
  flex: 1;
  padding: 24px;
  margin-left: 0;
  transition: margin-left 0.3s ease;
  
  ${media.desktop} {
    margin-left: ${({ $sidebarCollapsed }) => $sidebarCollapsed ? '60px' : '280px'};
  }
  
  ${media.mobile} {
    padding: 16px;
  }
`;

const MobileMenuButton = styled.button`
  position: fixed;
  top: 16px;
  left: 16px;
  z-index: 1001;
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  border: none;
  border-radius: 8px;
  padding: 8px;
  cursor: pointer;
  display: none;
  
  ${media.mobile} {
    display: block;
  }
`;

const SidebarToggle = styled.button`
  position: absolute;
  right: -12px;
  top: 24px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 50%;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
  
  ${media.mobile} {
    display: none;
  }
`;

const Overlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
  display: none;
  
  ${media.mobile} {
    display: block;
  }
`;

// Responsive Sidebar Layout Component
export const ResponsiveSidebarLayout: React.FC<{
  sidebar: React.ReactNode;
  children: React.ReactNode;
  collapsible?: boolean;
}> = ({ sidebar, children, collapsible = true }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= breakpoints.md) {
        setMobileMenuOpen(false);
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  return (
    <SidebarLayoutContainer>
      <MobileMenuButton onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
        {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
      </MobileMenuButton>
      
      <AnimatePresence>
        {mobileMenuOpen && (
          <Overlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileMenuOpen(false)}
          />
        )}
      </AnimatePresence>
      
      <Sidebar
        $collapsed={sidebarCollapsed}
        className={mobileMenuOpen ? 'open' : ''}
        initial={false}
        animate={{
          x: mobileMenuOpen ? 0 : '-100%'
        }}
        transition={{ type: 'spring', damping: 20 }}
      >
        {collapsible && (
          <SidebarToggle onClick={() => setSidebarCollapsed(!sidebarCollapsed)}>
            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </SidebarToggle>
        )}
        {sidebar}
      </Sidebar>
      
      <MainContent $sidebarCollapsed={sidebarCollapsed}>
        {children}
      </MainContent>
    </SidebarLayoutContainer>
  );
};

// Responsive Card Grid
export const CardGrid = styled.div`
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  
  ${media.mobile} {
    grid-template-columns: 1fr;
    gap: 16px;
  }
`;

// Responsive Table
const TableContainer = styled.div`
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  
  ${media.mobile} {
    margin: 0 -16px;
    padding: 0 16px;
  }
`;

const ResponsiveTable = styled.table`
  width: 100%;
  min-width: 600px;
  border-collapse: collapse;
  
  th, td {
    padding: 12px;
    text-align: left;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  }
  
  ${media.mobile} {
    font-size: 14px;
    
    th, td {
      padding: 8px;
    }
  }
`;

export const Table: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <TableContainer>
    <ResponsiveTable>{children}</ResponsiveTable>
  </TableContainer>
);

// Responsive Typography
export const ResponsiveText = styled.p<{
  $sizeSm?: string;
  $sizeMd?: string;
  $sizeLg?: string;
}>`
  font-size: ${({ $sizeSm }) => $sizeSm || '14px'};
  
  ${({ $sizeMd }) => $sizeMd && css`
    ${media.md} {
      font-size: ${$sizeMd};
    }
  `}
  
  ${({ $sizeLg }) => $sizeLg && css`
    ${media.lg} {
      font-size: ${$sizeLg};
    }
  `}
`;

export const ResponsiveHeading = styled.h2<{
  $sizeSm?: string;
  $sizeMd?: string;
  $sizeLg?: string;
}>`
  font-size: ${({ $sizeSm }) => $sizeSm || '20px'};
  font-weight: 600;
  
  ${({ $sizeMd }) => $sizeMd && css`
    ${media.md} {
      font-size: ${$sizeMd};
    }
  `}
  
  ${({ $sizeLg }) => $sizeLg && css`
    ${media.lg} {
      font-size: ${$sizeLg};
    }
  `}
`;

// Responsive Spacing
export const ResponsiveSpace = styled.div<{
  $heightSm?: number;
  $heightMd?: number;
  $heightLg?: number;
}>`
  height: ${({ $heightSm }) => $heightSm || 16}px;
  
  ${({ $heightMd }) => $heightMd && css`
    ${media.md} {
      height: ${$heightMd}px;
    }
  `}
  
  ${({ $heightLg }) => $heightLg && css`
    ${media.lg} {
      height: ${$heightLg}px;
    }
  `}
`;

// Stack Component for vertical layouts
export const Stack = styled.div<{ $gap?: number; $gapMd?: number; $gapLg?: number }>`
  display: flex;
  flex-direction: column;
  gap: ${({ $gap }) => $gap || 16}px;
  
  ${({ $gapMd }) => $gapMd && css`
    ${media.md} {
      gap: ${$gapMd}px;
    }
  `}
  
  ${({ $gapLg }) => $gapLg && css`
    ${media.lg} {
      gap: ${$gapLg}px;
    }
  `}
`;

// Responsive Modal
const ModalOverlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 16px;
`;

const ModalContent = styled(motion.div)`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 12px;
  max-width: 600px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  
  ${media.mobile} {
    max-height: 100vh;
    height: 100%;
    border-radius: 0;
  }
`;

export const ResponsiveModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ isOpen, onClose, children }) => (
  <AnimatePresence>
    {isOpen && (
      <ModalOverlay
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <ModalContent
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          {children}
        </ModalContent>
      </ModalOverlay>
    )}
  </AnimatePresence>
);

// useResponsive Hook
export const useResponsive = () => {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
  });
  
  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  return {
    ...windowSize,
    isMobile: windowSize.width < breakpoints.md,
    isTablet: windowSize.width >= breakpoints.md && windowSize.width < breakpoints.lg,
    isDesktop: windowSize.width >= breakpoints.lg,
    isXs: windowSize.width < breakpoints.sm,
    isSm: windowSize.width >= breakpoints.sm && windowSize.width < breakpoints.md,
    isMd: windowSize.width >= breakpoints.md && windowSize.width < breakpoints.lg,
    isLg: windowSize.width >= breakpoints.lg && windowSize.width < breakpoints.xl,
    isXl: windowSize.width >= breakpoints.xl,
  };
};