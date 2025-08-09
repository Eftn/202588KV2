// ClaimIQ Theme - Professional Healthcare Design System
export const theme = {
    colors: {
        // Primary Brand Colors - ClaimIQ Professional Healthcare
        primaryBlue: '#1e3a5f', // ClaimIQ Navy
        accentBlue: '#00bcd4', // ClaimIQ Cyan
        accentCyan: '#00bcd4', // Healthcare cyan accent
        // Secondary Brand Colors
        deepNavyBlue: '#1e3a5f', // Deep professional navy
        azureBlue: '#00bcd4', // Azure for highlights
        // Status Colors - Healthcare Standards
        successGreen: '#00a86b', // Healthcare success green
        warningYellow: '#ffb000', // Warning states
        warningOrange: '#ffb000', // Kept for compatibility
        warning: '#ffb000', // Warning color for alerts
        errorRed: '#dc3545', // Medical error red
        infoPurple: '#6F42C1', // Information purple
        infoBlue: '#00bcd4', // Info blue
        // Healthcare Accent Colors
        aiLavender: '#7B68EE', // AI/ML features
        clinicalTeal: '#00bcd4', // Clinical features
        payerGold: '#ffb000', // Payer/financial
        highVolumeRed: '#dc3545', // High priority
        // Professional Neutrals
        gray900: '#0F172A', // Deep text
        gray700: '#334155', // Secondary text
        gray500: '#64748B', // Muted text
        gray300: '#CBD5E1', // Borders
        gray100: '#F1F5F9', // Light backgrounds
        white: '#FFFFFF', // Pure white
        // Legacy neutrals (keeping for backward compatibility)
        charcoalBlack: '#0F172A', // Deep professional black
        slateGray: '#334155', // Professional gray
        coolWhite: '#F8FAFC', // Cool white background
        lightGray: '#CBD5E1', // Light gray borders
        mediumGray: '#64748B', // Medium gray text
        darkGray: '#334155', // Dark gray elements
        backgroundLight: '#FFFFFF',
        backgroundDark: '#F8FAFC', // Subtle background
        // Professional Shadows
        shadow: 'rgba(0, 0, 0, 0.08)',
        shadowMd: 'rgba(0, 0, 0, 0.12)',
        shadowLg: 'rgba(0, 0, 0, 0.16)',
        // ClaimIQ Gradient Colors
        gradientStart: '#1e3a5f', // Deep navy start
        gradientEnd: '#00bcd4', // Bright cyan end
        // Component-specific colors
        primary: '#1e3a5f', // ClaimIQ primary navy
        primaryDark: '#152a47', // Darker navy for hover
        background: '#F8FAFC', // Clean background
        surface: '#FFFFFF', // Card surfaces
        text: '#0F172A', // Professional text
        textSecondary: '#64748B', // Secondary text
        border: '#E2E8F0', // Subtle borders
        success: '#00a86b', // Healthcare success
        error: '#dc3545', // Medical error
        info: '#00bcd4' // Information cyan
    },
    typography: {
        fontFamily: "'Inter', sans-serif",
        fontSizes: {
            xs: '12px',
            sm: '14px',
            md: '16px',
            lg: '18px',
            xl: '20px',
            xxl: '24px',
            xxxl: '32px'
        },
        fontWeights: {
            regular: 400,
            medium: 500,
            semiBold: 600,
            bold: 700
        },
        lineHeights: {
            tight: 1.2,
            normal: 1.5,
            loose: 1.8
        }
    },
    spacing: {
        xs: '4px',
        sm: '8px',
        md: '16px',
        lg: '24px',
        xl: '32px',
        xxl: '48px',
        xxxl: '64px'
    },
    borderRadius: {
        sm: '4px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        circle: '50%'
    },
    shadows: {
        sm: '0 2px 4px rgba(0, 0, 0, 0.05)',
        md: '0 4px 8px rgba(0, 0, 0, 0.1)',
        lg: '0 8px 16px rgba(0, 0, 0, 0.1)',
        xl: '0 12px 24px rgba(0, 0, 0, 0.15)'
    },
    transitions: {
        fast: '0.2s ease',
        normal: '0.3s ease',
        slow: '0.5s ease'
    },
    breakpoints: {
        xs: '480px',
        sm: '768px',
        md: '992px',
        lg: '1200px',
        xl: '1600px'
    }
};
export default theme;
