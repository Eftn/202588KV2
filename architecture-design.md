# ClaimIQ Enterprise Dashboard Architecture Design

## Current State Analysis

### Existing Components
1. **ExecutiveDashboard** - Main dashboard page with 5 use case cards
2. **UseCaseCard** - Individual cards for each use case with status indicators
3. **AgentCanvas** - Modal showing agent execution progress
4. **ReportPanel** - Modal for displaying final reports
5. **Sidebar** - Navigation menu
6. **Topbar** - Header with user profile and quick actions

### Current Use Cases
1. ClaimIQ Score Generator
2. Coding Accuracy Reviewer
3. Eligibility Analyzer
4. Appeal Auto-Drafter
5. Final Review Report Agent

## Architecture Overview

```mermaid
graph TB
    subgraph "Frontend Layer"
        A[Executive Dashboard] --> B[Use Case Cards]
        B --> C[Agent Canvas Modal]
        B --> D[Report Panel Modal]
        A --> E[Navigation Components]
        E --> F[Sidebar]
        E --> G[Topbar]
    end
    
    subgraph "State Management"
        H[UseCaseStore] --> I[Use Cases State]
        H --> J[Agents State]
        H --> K[Reports State]
    end
    
    subgraph "Service Layer"
        L[UseCaseService] --> M[Mock Orchestrator]
        L --> N[Agent Execution]
        L --> O[Report Generation]
    end
    
    A --> H
    H --> L
```

## Missing Pieces Identified

### 1. Role-Based Views
- **Missing**: Separate dashboard views for each user role
  - Executive Dashboard (/dashboard/executive)
  - RCM Analyst Dashboard (/dashboard/rcm)
  - Appeals Dashboard (/dashboard/appeals)
  - Compliance Dashboard (/dashboard/compliance)
  - Admin Dashboard (/dashboard/admin)

### 2. Enhanced Data Visualizations
- **Missing**: Interactive heatmaps for denial analysis
- **Missing**: KPI cards with real-time metrics
- **Missing**: Trend charts and analytics components

### 3. Journey-Specific Features
- **Missing**: Claim queue management for RCM analysts
- **Missing**: Appeal letter editor with NPI certification
- **Missing**: Audit trail viewer for compliance
- **Missing**: Rules engine editor for admins

### 4. Enhanced Agent Features
- **Missing**: Real-time WebSocket integration for live updates
- **Missing**: Agent decision tree visualization
- **Missing**: Detailed agent logs with timestamps

### 5. Export & Sharing Capabilities
- **Missing**: PDF generation service
- **Missing**: Excel export functionality
- **Missing**: Email/Slack integration for sharing

### 6. UI/UX Enhancements
- **Missing**: Loading states and skeleton screens
- **Missing**: Toast notifications for actions
- **Missing**: Breadcrumb navigation
- **Missing**: Search and filter capabilities

## Component Architecture

```mermaid
graph LR
    subgraph "Page Components"
        P1[ExecutiveDashboard]
        P2[RCMDashboard]
        P3[AppealsDashboard]
        P4[ComplianceDashboard]
        P5[AdminDashboard]
    end
    
    subgraph "Feature Components"
        F1[DenialHeatmap]
        F2[KPICards]
        F3[ClaimQueue]
        F4[AppealEditor]
        F5[AuditTrail]
        F6[RulesEngine]
    end
    
    subgraph "Shared Components"
        S1[AgentMonitor]
        S2[ReportViewer]
        S3[ExportPanel]
        S4[NotificationCenter]
    end
    
    P1 --> F1
    P1 --> F2
    P2 --> F3
    P3 --> F4
    P4 --> F5
    P5 --> F6
```

## Data Flow Architecture

```mermaid
sequenceDiagram
    participant User
    participant Dashboard
    participant Store
    participant Service
    participant Agent
    
    User->>Dashboard: Click Launch Journey
    Dashboard->>Store: Dispatch Action
    Store->>Service: Run Use Case
    Service->>Agent: Execute Agents
    Agent-->>Service: Progress Updates
    Service-->>Store: Update State
    Store-->>Dashboard: Re-render UI
    Dashboard-->>User: Show Progress
    Service->>Store: Complete with Report
    Store->>Dashboard: Show Report Modal
```

## Technology Stack Alignment
- ✅ React + TypeScript
- ✅ Styled Components with Theme
- ✅ Zustand for State Management
- ✅ Framer Motion for Animations
- ❌ WebSocket for Real-time Updates (Missing)
- ❌ PDF Generation Library (Missing)
- ❌ Data Visualization Library (Missing)

## Security & Compliance Considerations
- Role-based access control (RBAC)
- Audit logging for all actions
- NPI validation for healthcare compliance
- HIPAA-compliant data handling