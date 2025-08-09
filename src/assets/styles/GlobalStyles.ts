import { createGlobalStyle } from 'styled-components';
import theme from './theme';

const GlobalStyles = createGlobalStyle`
  /* Import Inter font */
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  :root {
    /* Primary Brand Colors */
    --claimiq-navy: ${theme.colors.primaryBlue};
    --claimiq-cyan: ${theme.colors.accentCyan};
    
    /* Accent & Utility Colors */
    --ai-lavender: ${theme.colors.aiLavender};
    --clinical-teal: ${theme.colors.clinicalTeal};
    --payer-gold: ${theme.colors.payerGold};
    --high-volume-red: ${theme.colors.highVolumeRed};
    
    /* Neutrals */
    --charcoal-black: ${theme.colors.charcoalBlack};
    --slate-gray: ${theme.colors.slateGray};
    --cool-white: ${theme.colors.coolWhite};
    
    /* Status Colors */
    --success-green: ${theme.colors.successGreen};
    --warning-orange: ${theme.colors.warningOrange};
    --info-blue: ${theme.colors.infoBlue};
    
    /* Additional UI Colors */
    --light-gray: ${theme.colors.lightGray};
    --medium-gray: ${theme.colors.mediumGray};
    --dark-gray: ${theme.colors.darkGray};
    --background-light: ${theme.colors.backgroundLight};
    --background-dark: ${theme.colors.backgroundDark};
  }

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  html, body {
    font-family: 'Inter', ${theme.typography.fontFamily};
    font-size: ${theme.typography.fontSizes.md};
    line-height: ${theme.typography.lineHeights.normal};
    color: ${theme.colors.charcoalBlack};
    background-color: ${theme.colors.coolWhite};
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  h1, h2, h3, h4, h5, h6 {
    font-weight: ${theme.typography.fontWeights.semiBold};
    line-height: ${theme.typography.lineHeights.tight};
    margin-bottom: ${theme.spacing.md};
  }

  h1 {
    font-size: ${theme.typography.fontSizes.xxxl};
  }

  h2 {
    font-size: ${theme.typography.fontSizes.xxl};
  }

  h3 {
    font-size: ${theme.typography.fontSizes.xl};
  }

  h4 {
    font-size: ${theme.typography.fontSizes.lg};
  }

  h5 {
    font-size: ${theme.typography.fontSizes.md};
  }

  h6 {
    font-size: ${theme.typography.fontSizes.sm};
  }

  p {
    margin-bottom: ${theme.spacing.md};
  }

  a {
    color: ${theme.colors.azureBlue};
    text-decoration: none;
    transition: color ${theme.transitions.fast};
    
    &:hover {
      color: ${theme.colors.deepNavyBlue};
    }
  }

  button {
    font-family: ${theme.typography.fontFamily};
    font-size: ${theme.typography.fontSizes.sm};
    cursor: pointer;
  }

  /* Card Styles */
  .card {
    background-color: ${theme.colors.backgroundLight};
    border-radius: ${theme.borderRadius.lg};
    box-shadow: ${theme.shadows.md};
    padding: ${theme.spacing.lg};
    border: 1px solid ${theme.colors.border};
    transition: all ${theme.transitions.normal};
    
    &:hover {
      box-shadow: ${theme.shadows.lg};
      transform: translateY(-2px);
    }
  }

  /* Button Styles */
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: ${theme.spacing.sm} ${theme.spacing.lg};
    border-radius: ${theme.borderRadius.md};
    font-weight: ${theme.typography.fontWeights.medium};
    transition: all ${theme.transitions.fast};
    border: none;
    cursor: pointer;
    font-size: ${theme.typography.fontSizes.sm};
    letter-spacing: 0.025em;
  }

  .btn-primary {
    background: linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%);
    color: white;
    box-shadow: 0 2px 4px rgba(30, 58, 95, 0.2);
    
    &:hover {
      background: linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${theme.colors.primary} 100%);
      box-shadow: 0 4px 8px rgba(30, 58, 95, 0.3);
      transform: translateY(-1px);
    }
    
    &:active {
      transform: translateY(0);
    }
  }

  .btn-secondary {
    background-color: white;
    color: ${theme.colors.primary};
    border: 2px solid ${theme.colors.primary};
    
    &:hover {
      background-color: ${theme.colors.primary};
      color: white;
      box-shadow: 0 2px 4px rgba(30, 58, 95, 0.2);
    }
  }
  
  .btn-accent {
    background: linear-gradient(135deg, ${theme.colors.accentCyan} 0%, ${theme.colors.clinicalTeal} 100%);
    color: white;
    box-shadow: 0 2px 4px rgba(0, 188, 212, 0.2);
    
    &:hover {
      box-shadow: 0 4px 8px rgba(0, 188, 212, 0.3);
      transform: translateY(-1px);
    }
  }

  /* Status Indicators */
  .status {
    display: inline-flex;
    align-items: center;
    padding: ${theme.spacing.xs} ${theme.spacing.sm};
    border-radius: ${theme.borderRadius.sm};
    font-size: ${theme.typography.fontSizes.xs};
    font-weight: ${theme.typography.fontWeights.medium};
  }

  .status-idle {
    background-color: ${theme.colors.backgroundDark};
    color: ${theme.colors.slateGray};
  }

  .status-running {
    background-color: ${theme.colors.infoBlue};
    color: white;
  }

  .status-completed {
    background-color: ${theme.colors.successGreen};
    color: white;
  }

  .status-error {
    background-color: ${theme.colors.highVolumeRed};
    color: white;
  }

  /* Scrollbar Styling */
  ::-webkit-scrollbar {
    width: 10px;
    height: 10px;
  }

  ::-webkit-scrollbar-track {
    background: ${theme.colors.backgroundDark};
    border-radius: ${theme.borderRadius.sm};
  }

  ::-webkit-scrollbar-thumb {
    background: ${theme.colors.primary};
    border-radius: ${theme.borderRadius.sm};
    opacity: 0.6;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: ${theme.colors.primaryDark};
    opacity: 1;
  }
  
  /* Professional Animations */
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  @keyframes slideIn {
    from {
      transform: translateX(-20px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes pulse {
    0% {
      transform: scale(1);
      opacity: 1;
    }
    50% {
      transform: scale(1.05);
      opacity: 0.8;
    }
    100% {
      transform: scale(1);
      opacity: 1;
    }
  }
  
  /* Utility Classes */
  .gradient-text {
    background: linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.accentCyan} 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  
  .shadow-hover {
    transition: all ${theme.transitions.normal};
    
    &:hover {
      box-shadow: ${theme.shadows.lg};
      transform: translateY(-2px);
    }
  }
  
  .glass-effect {
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);
  }
`;

export default GlobalStyles;