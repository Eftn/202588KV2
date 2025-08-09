# Visual Design Specifications - ClaimIQ Dashboard

## Design Reference Images

Based on the dashboard images provided in `C:\Users\eftn\Pictures\Acer\ClaimIq\New folder`, the following visual specifications should be implemented:

### 1. Sign-In Page (`signin.png`)
- Clean, centered login form
- Brand logo prominently displayed
- SSO options for enterprise login
- Minimal, professional design

### 2. Landing/Home Dashboard (`landing.png`, `land2-5.png`)
- Overview dashboard with key metrics
- Quick access cards to different modules
- Welcome message with user context
- Navigation to role-specific dashboards

### 3. Executive Dashboard (`EXE DASHBOARD.png`)
- High-level KPI cards at the top
- Revenue trends and financial metrics
- Denial rate overview
- Performance indicators with trend arrows
- Clean grid layout with proper spacing

### 4. AI Insights & Actions (`EXE AI INSIGHTS ACTIONS.png`)
- AI-powered recommendations panel
- Action items with priority indicators
- Predictive analytics visualizations
- One-click action buttons

### 5. Analytics Heatmaps (`ANA HEATMAPS*.png`)
- Interactive denial heatmaps
- Geographic distribution views
- Drill-down capabilities
- Color-coded severity indicators
- Bottom panel with detailed metrics

### 6. AI Agents Dashboard (`AIAGENTS*.png`)
- Clinical AI agents view
- Financial AI agents view
- Compliance and appeals agents
- Real-time agent status
- Performance metrics per agent
- Heat visualization of agent activity

### 7. Appeals Management (`appealbtm.png`, `appealmgm*.png`)
- Appeal queue management
- Card-based review interface
- Status tracking and updates
- Appeal letter editor integration

### 8. Claims Processing (`claims.png`)
- Claims queue with filters
- Status indicators
- Quick actions menu
- Bulk processing capabilities

### 9. Compliance Dashboard (`compliance*.png`)
- Audit trail visualization
- Compliance score cards
- Risk indicators
- Regulatory tracking

### 10. Reports Center (`reports*.png`)
- Report generation interface
- Template selection
- Export options
- Scheduled reports view

### 11. Upload Center (`uploadcenter*.png`)
- File upload interface
- Processing status indicators
- Completed uploads view
- Batch upload capabilities

### 12. Software Demo Views (`SWDEMO*.png`)
- Interactive demo mode
- Build/Run/Widget views
- Tutorial overlays

## Visual Design System

### Color Palette (Extracted from Images)
```css
:root {
  /* Primary Colors */
  --primary-dark: #0A1628;      /* Dark navy background */
  --primary-blue: #1E3A8A;      /* Primary blue */
  --accent-blue: #3B82F6;       /* Bright blue for CTAs */
  --accent-cyan: #06B6D4;       /* Cyan for highlights */
  
  /* Status Colors */
  --success-green: #10B981;     /* Success indicators */
  --warning-yellow: #F59E0B;    /* Warning states */
  --error-red: #EF4444;         /* Error/critical */
  --info-purple: #8B5CF6;       /* Information */
  
  /* Neutral Colors */
  --gray-900: #111827;          /* Text primary */
  --gray-700: #374151;          /* Text secondary */
  --gray-500: #6B7280;          /* Text muted */
  --gray-300: #D1D5DB;          /* Borders */
  --gray-100: #F3F4F6;          /* Backgrounds */
  --white: #FFFFFF;             /* Card backgrounds */
  
  /* Gradient Colors */
  --gradient-start: #1E3A8A;
  --gradient-end: #3B82F6;
}
```

### Typography
```css
/* Font Family */
--font-primary: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
--font-mono: 'JetBrains Mono', 'Courier New', monospace;

/* Font Sizes */
--text-xs: 0.75rem;     /* 12px */
--text-sm: 0.875rem;    /* 14px */
--text-base: 1rem;      /* 16px */
--text-lg: 1.125rem;    /* 18px */
--text-xl: 1.25rem;     /* 20px */
--text-2xl: 1.5rem;     /* 24px */
--text-3xl: 1.875rem;   /* 30px */
--text-4xl: 2.25rem;    /* 36px */

/* Font Weights */
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

### Component Specifications

#### KPI Cards
- Background: White with subtle shadow
- Border: 1px solid var(--gray-300)
- Border radius: 8px
- Padding: 24px
- Title: var(--text-sm), var(--gray-500)
- Value: var(--text-3xl), var(--font-bold)
- Trend indicator: Color-coded arrows
- Hover: Slight elevation increase

#### Data Tables
- Header background: var(--gray-100)
- Row hover: var(--gray-50)
- Border: 1px solid var(--gray-300)
- Cell padding: 12px 16px
- Alternating row colors optional

#### Charts & Visualizations
- Use gradients for area charts
- Consistent color scheme across all charts
- Interactive tooltips on hover
- Legend positioned appropriately
- Grid lines: var(--gray-200)

#### Navigation
- Sidebar width: 280px
- Background: var(--primary-dark)
- Active item: var(--accent-blue) background
- Icons: 20px size
- Text: var(--white)

#### Buttons
```css
/* Primary Button */
.btn-primary {
  background: var(--accent-blue);
  color: white;
  padding: 10px 20px;
  border-radius: 6px;
  font-weight: 500;
  transition: all 0.2s;
}

/* Secondary Button */
.btn-secondary {
  background: transparent;
  border: 1px solid var(--gray-300);
  color: var(--gray-700);
}

/* Success Button */
.btn-success {
  background: var(--success-green);
  color: white;
}
```

### Layout Grid System
- Container max-width: 1440px
- Grid: 12-column system
- Gutter: 24px
- Margin: 24px (desktop), 16px (mobile)
- Breakpoints:
  - Mobile: < 640px
  - Tablet: 640px - 1024px
  - Desktop: > 1024px

### Animation & Transitions
```css
/* Standard transitions */
--transition-fast: 150ms ease-in-out;
--transition-base: 200ms ease-in-out;
--transition-slow: 300ms ease-in-out;

/* Hover states */
--hover-opacity: 0.8;
--hover-scale: 1.02;

/* Loading animations */
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
```

### Responsive Design Rules
1. Mobile-first approach
2. Stack cards vertically on mobile
3. Collapsible sidebar on tablet and below
4. Touch-friendly tap targets (min 44px)
5. Simplified navigation on mobile
6. Horizontal scroll for data tables

### Accessibility Requirements
1. WCAG 2.1 AA compliance
2. Proper color contrast ratios
3. Keyboard navigation support
4. Screen reader compatibility
5. Focus indicators
6. Alt text for all images
7. ARIA labels where needed

## Implementation Priority

Based on the images, implement in this order:
1. Sign-in page
2. Executive dashboard with KPI cards
3. AI Agents heat visualization
4. Analytics heatmaps
5. Appeals management interface
6. Compliance dashboard
7. Upload center
8. Reports generation

Each component should match the exact visual style shown in the reference images.