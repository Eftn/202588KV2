// Type definitions for styled-components theme
import 'styled-components';

declare module 'styled-components' {
  export interface DefaultTheme {
    colors: {
      // Primary Colors
      primaryBlue: string;
      accentBlue: string;
      accentCyan: string;
      
      // Legacy colors
      deepNavyBlue: string;
      azureBlue: string;
      
      // Status Colors
      successGreen: string;
      warningYellow: string;
      warningOrange: string;
      warning: string;
      errorRed: string;
      infoPurple: string;
      infoBlue: string;
      
      // Accent & Utility Colors
      aiLavender: string;
      clinicalTeal: string;
      payerGold: string;
      highVolumeRed: string;
      
      // Neutrals
      gray900: string;
      gray700: string;
      gray500: string;
      gray300: string;
      gray100: string;
      white: string;
      
      // Legacy neutrals
      charcoalBlack: string;
      slateGray: string;
      coolWhite: string;
      lightGray: string;
      mediumGray: string;
      darkGray: string;
      backgroundLight: string;
      backgroundDark: string;
      
      // Shadows
      shadow: string;
      shadowMd: string;
      shadowLg: string;
      
      // Gradient Colors
      gradientStart: string;
      gradientEnd: string;
      
      // Component-specific colors
      primary: string;
      primaryDark: string;
      background: string;
      surface: string;
      text: string;
      textSecondary: string;
      border: string;
      success: string;
      error: string;
      info: string;
    };
    typography: {
      fontFamily: string;
      fontSizes: {
        xs: string;
        sm: string;
        md: string;
        lg: string;
        xl: string;
        xxl: string;
        xxxl: string;
      };
      fontWeights: {
        regular: number;
        medium: number;
        semiBold: number;
        bold: number;
      };
      lineHeights: {
        tight: number;
        normal: number;
        loose: number;
      };
    };
    spacing: {
      xs: string;
      sm: string;
      md: string;
      lg: string;
      xl: string;
      xxl: string;
      xxxl: string;
    };
    borderRadius: {
      sm: string;
      md: string;
      lg: string;
      xl: string;
      circle: string;
    };
    shadows: {
      sm: string;
      md: string;
      lg: string;
      xl: string;
    };
    transitions: {
      fast: string;
      normal: string;
      slow: string;
    };
    breakpoints: {
      xs: string;
      sm: string;
      md: string;
      lg: string;
      xl: string;
    };
  }
}

// Type definitions for react-router-dom NavLink
declare module 'react-router-dom' {
  import { NavLinkProps as BaseNavLinkProps } from 'react-router-dom';
  
  export interface NavLinkProps extends Omit<BaseNavLinkProps, 'className'> {
    className?: string | ((props: { isActive: boolean; isPending: boolean }) => string | undefined);
  }
}

// Global type augmentations
declare global {
  interface Window {
    // Add any window properties if needed
  }
}

export {};
