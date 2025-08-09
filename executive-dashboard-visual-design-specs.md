# Executive Dashboard Visual Design Specifications

## ClaimIQ Brand Identity

### Logo and Brand Mark
```
ClaimIQ Logo Structure:
- Primary: Wordmark with integrated AI symbol
- Icon: Stylized "CQ" with neural network pattern
- Colors: Navy (#003366) with cyan accent (#00B4D8)
```

### Visual Design Principles
1. **Professional Healthcare Aesthetic**
   - Clean, clinical design language
   - High contrast for accessibility
   - Data-first approach with minimal decoration

2. **Trust and Reliability**
   - Consistent spacing and alignment
   - Predictable interaction patterns
   - Clear visual hierarchy

3. **AI-Forward Innovation**
   - Subtle animations for AI processes
   - Gradient accents for ML features
   - Modern, technical typography

## Component Visual Specifications

### 1. Dashboard Header
```scss
.dashboard-header {
  height: 80px;
  background: linear-gradient(135deg, #003366 0%, #0066CC 100%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  
  .logo {
    height: 40px;
    filter: brightness(0) invert(1); // White version
  }
  
  .title {
    font-size: 28px;
    font-weight: 600;
    color: white;
    letter-spacing: -0.5px;
  }
  
  .metrics-bar {
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
    border-radius: 8px;
    padding: 8px 16px;
  }
}
```

### 2. KPI Cards Design
```scss
.kpi-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 51, 102, 0.08);
  border: 1px solid #E2E8F0;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.12);
    border-color: #00B4D8;
  }
  
  .kpi-icon {
    width: 48px;
    height: 48px;
    background: linear-gradient(135deg, #00B4D8 0%, #0066CC 100%);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 24px;
    margin-bottom: 16px;
  }
  
  .kpi-value {
    font-size: 36px;
    font-weight: 700;
    color: #0F172A;
    line-height: 1;
    margin-bottom: 8px;
  }
  
  .kpi-label {
    font-size: 14px;
    color: #64748B;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    font-weight: 500;
  }
  
  .kpi-trend {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-top: 12px;
    font-size: 14px;
    
    &.positive {
      color: #00A86B;
    }
    
    &.negative {
      color: #DC3545;
    }
  }
}
```

### 3. Enhanced Denials Heatmap
```scss
.denials-heatmap {
  background: white;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 2px 8px rgba(0, 51, 102, 0.08);
  
  .heatmap-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
    
    h3 {
      font-size: 20px;
      font-weight: 600;
      color: #0F172A;
      display: flex;
      align-items: center;
      gap: 12px;
      
      .icon {
        width: 40px;
        height: 40px;
        background: #F1F5F9;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #0066CC;
      }
    }
  }
  
  .heatmap-grid {
    display: grid;
    grid-template-columns: 120px repeat(5, 1fr);
    gap: 4px;
    
    .heatmap-cell {
      min-height: 60px;
      border-radius: 8px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      position: relative;
      transition: all 0.2s ease;
      
      &:hover {
        transform: scale(1.05);
        z-index: 10;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
      }
      
      .cell-value {
        font-size: 18px;
        font-weight: 700;
        color: white;
      }
      
      .cell-label {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.9);
        margin-top: 2px;
      }
    }
  }
  
  // Color scale for heatmap
  .severity-critical { background: #DC3545; }
  .severity-high { background: #FF6B6B; }
  .severity-medium { background: #FFB000; }
  .severity-low { background: #00A86B; }
  .severity-minimal { background: #00D4AA; }
}
```

### 4. Priority Alerts Panel
```scss
.priority-alerts {
  background: white;
  border-radius: 16px;
  padding: 24px;
  max-height: 400px;
  overflow-y: auto;
  
  .alert-item {
    display: flex;
    align-items: flex-start;
    gap: 16px;
    padding: 16px;
    border-radius: 12px;
    margin-bottom: 12px;
    border: 1px solid #E2E8F0;
    transition: all 0.2s ease;
    
    &:hover {
      background: #F8FAFC;
      border-color: #CBD5E1;
      transform: translateX(4px);
    }
    
    &.critical {
      border-left: 4px solid #DC3545;
      background: #FEF2F2;
    }
    
    &.warning {
      border-left: 4px solid #FFB000;
      background: #FFFBEB;
    }
    
    &.info {
      border-left: 4px solid #0066CC;
      background: #EFF6FF;
    }
    
    .alert-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      
      &.critical {
        background: #DC3545;
        color: white;
      }
    }
    
    .alert-content {
      flex: 1;
      
      .alert-title {
        font-size: 16px;
        font-weight: 600;
        color: #0F172A;
        margin-bottom: 4px;
      }
      
      .alert-description {
        font-size: 14px;
        color: #64748B;
        line-height: 1.5;
      }
    }
    
    .alert-action {
      padding: 8px 16px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      background: #0066CC;
      color: white;
      border: none;
      
      &:hover {
        background: #003366;
        transform: translateY(-1px);
      }
    }
  }
}
```

### 5. AI Insights Panel
```scss
.ai-insights-panel {
  background: linear-gradient(135deg, #F8FAFC 0%, #EFF6FF 100%);
  border: 1px solid #CBD5E1;
  border-radius: 16px;
  padding: 24px;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(0, 102, 204, 0.1) 0%, transparent 70%);
    animation: pulse 4s ease-in-out infinite;
  }
  
  .ai-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: linear-gradient(135deg, #6F42C1 0%, #0066CC 100%);
    color: white;
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
    margin-bottom: 16px;
    
    .pulse-dot {
      width: 6px;
      height: 6px;
      background: white;
      border-radius: 50%;
      animation: pulse 2s infinite;
    }
  }
  
  .insight-card {
    background: white;
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 16px;
    box-shadow: 0 2px 8px rgba(0, 51, 102, 0.08);
    border: 1px solid #E2E8F0;
    position: relative;
    
    .confidence-indicator {
      position: absolute;
      top: 16px;
      right: 16px;
      font-size: 12px;
      color: #64748B;
      
      .confidence-bar {
        width: 60px;
        height: 4px;
        background: #E2E8F0;
        border-radius: 2px;
        overflow: hidden;
        margin-top: 4px;
        
        .fill {
          height: 100%;
          background: linear-gradient(90deg, #00A86B 0%, #00D4AA 100%);
          transition: width 0.3s ease;
        }
      }
    }
  }
}
```

## Animation Specifications

### 1. Loading Skeletons
```scss
@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

.skeleton {
  background: linear-gradient(
    90deg,
    #F1F5F9 25%,
    #E2E8F0 50%,
    #F1F5F9 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 8px;
}
```

### 2. AI Processing Animation
```scss
@keyframes ai-process {
  0% {
    transform: scale(1) rotate(0deg);
    opacity: 1;
  }
  50% {
    transform: scale(1.1) rotate(180deg);
    opacity: 0.8;
  }
  100% {
    transform: scale(1) rotate(360deg);
    opacity: 1;
  }
}

.ai-processing {
  animation: ai-process 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
```

### 3. Data Update Pulse
```scss
@keyframes data-pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(0, 180, 216, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(0, 180, 216, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(0, 180, 216, 0);
  }
}

.data-updated {
  animation: data-pulse 2s ease-out;
}
```

## Responsive Design Breakpoints

```scss
// Breakpoint variables
$mobile: 480px;
$tablet: 768px;
$desktop: 1024px;
$wide: 1440px;

// Grid system
.dashboard-grid {
  display: grid;
  gap: 24px;
  padding: 24px;
  
  @media (max-width: $mobile) {
    grid-template-columns: 1fr;
    padding: 16px;
    gap: 16px;
  }
  
  @media (min-width: $tablet) {
    grid-template-columns: repeat(2, 1fr);
  }
  
  @media (min-width: $desktop) {
    grid-template-columns: repeat(3, 1fr);
  }
  
  @media (min-width: $wide) {
    grid-template-columns: repeat(4, 1fr);
    max-width: 1600px;
    margin: 0 auto;
  }
}
```

## Accessibility Guidelines

### Color Contrast Requirements
- Normal text: 4.5:1 minimum contrast ratio
- Large text: 3:1 minimum contrast ratio
- Interactive elements: 3:1 minimum contrast ratio

### Focus States
```scss
.interactive-element {
  &:focus {
    outline: 2px solid #0066CC;
    outline-offset: 2px;
  }
  
  &:focus:not(:focus-visible) {
    outline: none;
  }
  
  &:focus-visible {
    outline: 2px solid #0066CC;
    outline-offset: 2px;
  }
}
```

### Screen Reader Support
- All interactive elements must have descriptive labels
- Use semantic HTML elements
- Provide alternative text for icons and images
- Announce dynamic content changes

## Icon Library

Using Lucide React icons for consistency:
- Dashboard: `LayoutDashboard`
- Analytics: `TrendingUp`
- AI/ML: `Brain`
- Alerts: `AlertTriangle`
- Success: `CheckCircle`
- Error: `XCircle`
- Info: `Info`
- Settings: `Settings`
- Export: `Download`
- Refresh: `RefreshCw`