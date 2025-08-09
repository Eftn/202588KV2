import React from 'react';
import { css, createGlobalStyle } from 'styled-components';
import { motion } from 'framer-motion';
import { hoverVariants, glowVariants } from './HoverEffects';

// Global hover styles for all interactive elements
export const GlobalHoverStyles = createGlobalStyle`
  /* Buttons */
  button:not(.no-hover) {
    position: relative;
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    &:active:not(:disabled) {
      transform: translateY(0);
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    &:disabled {
      cursor: not-allowed;
      opacity: 0.6;
    }
  }

  /* Links */
  a:not(.no-hover) {
    position: relative;
    transition: color 0.3s ease;

    &::after {
      content: '';
      position: absolute;
      bottom: -2px;
      left: 0;
      width: 0;
      height: 2px;
      background: currentColor;
      transition: width 0.3s ease;
    }

    &:hover {
      &::after {
        width: 100%;
      }
    }
  }

  /* Cards and panels */
  .card, .panel, [data-hoverable="true"] {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    }
  }

  /* List items */
  li[data-interactive="true"], .interactive-list-item {
    position: relative;
    transition: all 0.3s ease;
    cursor: pointer;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 3px;
      height: 0;
      background: ${props => props.theme.colors.primary};
      transition: height 0.3s ease;
    }

    &:hover {
      background: ${props => props.theme.colors.surface};
      padding-left: 1rem;

      &::before {
        height: 70%;
      }
    }
  }

  /* Icons */
  .icon-button, [data-icon-hover="true"] {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      transform: scale(1.1) rotate(5deg);
      color: ${props => props.theme.colors.primary};
    }

    svg {
      transition: transform 0.3s ease;
    }

    &:hover svg {
      transform: scale(1.2);
    }
  }

  /* Input fields */
  input:not(.no-hover), textarea:not(.no-hover), select:not(.no-hover) {
    transition: all 0.3s ease;

    &:hover:not(:focus):not(:disabled) {
      border-color: ${props => props.theme.colors.primary};
    }

    &:focus {
      outline: none;
      border-color: ${props => props.theme.colors.primary};
      box-shadow: 0 0 0 3px ${props => props.theme.colors.primary}20;
    }
  }

  /* Table rows */
  tr[data-hoverable="true"], .hoverable-row {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      background: ${props => props.theme.colors.surface};
      transform: scale(1.01);
    }
  }

  /* Badges and tags */
  .badge, .tag, [data-badge="true"] {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      transform: scale(1.05);
      box-shadow: 0 0 20px ${props => props.theme.colors.primary}40;
    }
  }

  /* Dropdown items */
  .dropdown-item, [role="menuitem"] {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      background: ${props => props.theme.colors.surface};
      padding-left: 1.5rem;
    }
  }

  /* Tooltips trigger elements */
  [data-tooltip] {
    position: relative;
    cursor: help;

    &:hover::after {
      content: attr(data-tooltip);
      position: absolute;
      bottom: 100%;
      left: 50%;
      transform: translateX(-50%);
      padding: 0.5rem 1rem;
      background: ${props => props.theme.colors.gray900};
      color: white;
      font-size: 0.875rem;
      border-radius: 6px;
      white-space: nowrap;
      z-index: 1000;
      animation: fadeIn 0.3s ease;
    }
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateX(-50%) translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
  }

  /* Tabs */
  .tab, [role="tab"] {
    position: relative;
    transition: all 0.3s ease;
    cursor: pointer;

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: ${props => props.theme.colors.primary};
      transform: scaleX(0);
      transition: transform 0.3s ease;
    }

    &:hover::after {
      transform: scaleX(1);
    }

    &[aria-selected="true"]::after {
      transform: scaleX(1);
    }
  }

  /* Switches and toggles */
  .switch, [role="switch"] {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      transform: scale(1.05);
    }
  }

  /* Progress bars */
  .progress-bar {
    position: relative;
    overflow: hidden;

    &::after {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(
        90deg,
        transparent,
        rgba(255, 255, 255, 0.3),
        transparent
      );
      animation: shimmer 2s infinite;
    }
  }

  @keyframes shimmer {
    0% {
      left: -100%;
    }
    100% {
      left: 100%;
    }
  }

  /* Floating action buttons */
  .fab, [data-fab="true"] {
    transition: all 0.3s ease;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);

    &:hover {
      transform: translateY(-4px) scale(1.05);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
    }

    &:active {
      transform: translateY(-2px) scale(0.95);
    }
  }

  /* Chips */
  .chip, [data-chip="true"] {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      background: ${props => props.theme.colors.primary};
      color: white;
      transform: scale(1.05);
    }
  }

  /* Avatar hover effects */
  .avatar, [data-avatar="true"] {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      transform: scale(1.1);
      box-shadow: 0 0 0 3px ${props => props.theme.colors.primary}40;
    }
  }

  /* Notification items */
  .notification-item {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      background: ${props => props.theme.colors.surface};
      transform: translateX(4px);
    }
  }

  /* Sidebar items */
  .sidebar-item, .nav-item {
    position: relative;
    transition: all 0.3s ease;
    cursor: pointer;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 4px;
      background: ${props => props.theme.colors.primary};
      transform: scaleY(0);
      transition: transform 0.3s ease;
    }

    &:hover::before,
    &.active::before {
      transform: scaleY(1);
    }

    &:hover {
      background: ${props => props.theme.colors.surface};
      padding-left: 1rem;
    }
  }

  /* Modal close buttons */
  .modal-close, [data-modal-close="true"] {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      transform: rotate(90deg) scale(1.1);
      color: ${props => props.theme.colors.error};
    }
  }

  /* Accordion headers */
  .accordion-header, [data-accordion-header="true"] {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      background: ${props => props.theme.colors.surface};
    }

    .accordion-icon {
      transition: transform 0.3s ease;
    }

    &[aria-expanded="true"] .accordion-icon {
      transform: rotate(180deg);
    }
  }

  /* Breadcrumb items */
  .breadcrumb-item {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover:not(:last-child) {
      color: ${props => props.theme.colors.primary};
      transform: translateX(2px);
    }
  }

  /* Pagination items */
  .pagination-item {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover:not(.active):not(:disabled) {
      background: ${props => props.theme.colors.surface};
      transform: scale(1.1);
    }

    &.active {
      background: ${props => props.theme.colors.primary};
      color: white;
    }
  }

  /* File upload areas */
  .upload-area, [data-upload="true"] {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      border-color: ${props => props.theme.colors.primary};
      background: ${props => props.theme.colors.surface};
    }

    &.drag-over {
      border-color: ${props => props.theme.colors.primary};
      background: ${props => props.theme.colors.primary}10;
      transform: scale(1.02);
    }
  }

  /* Timeline items */
  .timeline-item {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      .timeline-dot {
        transform: scale(1.5);
        box-shadow: 0 0 0 8px ${props => props.theme.colors.primary}20;
      }

      .timeline-content {
        transform: translateX(8px);
      }
    }
  }

  /* Stepper items */
  .stepper-item {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover:not(.completed):not(.active) {
      .stepper-number {
        background: ${props => props.theme.colors.primary};
        color: white;
        transform: scale(1.1);
      }
    }
  }

  /* Alert close buttons */
  .alert-close {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      transform: scale(1.2);
      opacity: 1;
    }
  }

  /* Menu items with icons */
  .menu-item-with-icon {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      .menu-icon {
        transform: translateX(4px);
      }

      .menu-text {
        transform: translateX(8px);
      }
    }
  }

  /* Search suggestions */
  .search-suggestion {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      background: ${props => props.theme.colors.surface};
      padding-left: 1.5rem;

      .suggestion-icon {
        color: ${props => props.theme.colors.primary};
      }
    }
  }

  /* Rating stars */
  .rating-star {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      transform: scale(1.2);
      color: ${props => props.theme.colors.warning};
    }
  }

  /* Color picker swatches */
  .color-swatch {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      transform: scale(1.1);
      box-shadow: 0 0 0 3px ${props => props.theme.colors.primary}40;
    }
  }

  /* Code blocks */
  .code-block {
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      .copy-button {
        opacity: 1;
      }
    }

    .copy-button {
      opacity: 0;
      transition: opacity 0.3s ease;
    }
  }

  /* Gallery items */
  .gallery-item {
    transition: all 0.3s ease;
    cursor: pointer;
    overflow: hidden;

    &:hover {
      .gallery-overlay {
        opacity: 1;
      }

      .gallery-image {
        transform: scale(1.1);
      }
    }

    .gallery-overlay {
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    .gallery-image {
      transition: transform 0.3s ease;
    }
  }
`;

// HOC to add hover effects to any component
export const withHoverEffect = <P extends object>(
  Component: React.ComponentType<P>,
  variant: 'scale' | 'glow' | 'float' | 'tilt' = 'scale'
) => {
  return React.forwardRef<any, P>((props, ref) => {
    const getVariant = () => {
      switch (variant) {
        case 'scale':
          return hoverVariants;
        case 'glow':
          return glowVariants;
        default:
          return hoverVariants;
      }
    };

    return (
      <motion.div
        ref={ref}
        variants={getVariant()}
        initial="default"
        whileHover="hover"
        whileTap="tap"
        style={{ display: 'inline-block' }}
      >
        <Component {...(props as P)} />
      </motion.div>
    );
  });
};

// Hover effect provider to enable/disable globally
interface HoverEffectContextType {
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
}

const HoverEffectContext = React.createContext<HoverEffectContextType>({
  enabled: true,
  setEnabled: () => {}
});

export const HoverEffectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [enabled, setEnabled] = React.useState(true);

  // Check for reduced motion preference
  React.useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setEnabled(!mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setEnabled(!e.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return (
    <HoverEffectContext.Provider value={{ enabled, setEnabled }}>
      {enabled && <GlobalHoverStyles />}
      {children}
    </HoverEffectContext.Provider>
  );
};

export const useHoverEffects = () => React.useContext(HoverEffectContext);

// Utility function to apply hover class names
export const getHoverClassName = (
  baseClass: string,
  options?: {
    noHover?: boolean;
    hoverType?: 'scale' | 'glow' | 'float' | 'tilt';
    interactive?: boolean;
  }
): string => {
  if (options?.noHover) {
    return `${baseClass} no-hover`;
  }

  const classes = [baseClass];
  
  if (options?.interactive) {
    classes.push('interactive-list-item');
  }

  if (options?.hoverType) {
    classes.push(`hover-${options.hoverType}`);
  }

  return classes.join(' ');
};

export default GlobalHoverStyles;