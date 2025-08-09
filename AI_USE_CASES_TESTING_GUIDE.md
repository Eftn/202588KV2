# AI Use Cases Testing Guide

This guide explains how to test the AI Use Cases functionality in the ClaimIQ Dashboard.

## Overview

The AI Use Cases feature allows users to execute various AI-powered agents that analyze claims data, predict denials, generate appeals, and more. The system uses WebSocket communication for real-time progress updates and a mock agent execution service for demonstration purposes.

## Components Fixed

1. **Agent Execution Service** (`src/services/agentExecutionService.ts`)
   - Handles agent execution lifecycle
   - Provides real-time progress updates
   - Manages execution state and results

2. **Mock API Service** (`src/services/mockApiService.ts`)
   - Added agent execution endpoints
   - Provides mock agent configurations for each use case
   - Simulates agent execution with realistic data

3. **Use Case Service** (`src/services/useCaseService.ts`)
   - Integrates with agent execution service
   - Handles WebSocket communication
   - Manages state updates

4. **UI Components**
   - `UseCaseCard`: Fixed to properly handle agent selection
   - `UseCaseCardGrid`: Updated agent mapping for proper execution
   - `AgentCanvasModal`: Already supports real-time updates

## Testing Steps

### 1. Start the Application

First, ensure all dependencies are installed:
```bash
npm install
npm install socket.io express cors
```

Start the WebSocket server (in a separate terminal):
```bash
node websocket-server.js
```

Start the main application:
```bash
npm run dev
```

### 2. Navigate to AI Use Cases

1. Open the application in your browser (http://localhost:5173)
2. Navigate to the Executive Dashboard
3. Scroll down to the "AI Use Cases" section

### 3. Test Individual Use Cases

Click "Run Demo" on any of the following use cases:

#### Claims Processing Use Cases:
- **Automated Denial Review**: Analyzes denial patterns and suggests appeal strategies
- **Real-time Claim Validation**: Validates claims against payer rules
- **Bulk Claims Processing**: Processes multiple claims with AI optimization

#### AI Agents:
- **Denial Risk Predictor**: Predicts denial probability using ML models
- **Appeal Letter Generator**: Generates compelling appeal letters
- **Fraud Detection Agent**: Identifies potentially fraudulent claims

#### Analytics & Insights:
- **Revenue Cycle Optimizer**: Identifies revenue optimization opportunities
- **Agent Performance Analytics**: Tracks AI agent effectiveness
- **Payer Behavior Insights**: Analyzes payer-specific patterns

### 4. Expected Behavior

When you click "Run Demo" on a use case:

1. **Agent Canvas Modal Opens**
   - Shows the use case title
   - Displays execution progress overview
   - Lists all agents involved

2. **Real-time Updates**
   - Progress bars animate for each agent
   - Status changes from "Waiting" → "Processing" → "Completed"
   - Logs appear in real-time for active agents
   - Overall progress updates as agents complete

3. **Completion**
   - All agents show "Completed" status
   - Modal automatically closes after 2 seconds
   - Use case card shows "Completed" status
   - Report is generated and available

### 5. Testing Without WebSocket Server

If the WebSocket server is not running, the system will fall back to mock execution:
- Progress updates will still work through the agent execution service
- The experience will be similar but without real-time socket events

### 6. Troubleshooting

**Issue: "Endpoints are undefined"**
- Solution: This has been fixed by properly mapping use case IDs to agent IDs

**Issue: Agent canvas doesn't show progress**
- Solution: Ensure the WebSocket server is running on port 3001
- Check browser console for connection errors

**Issue: Use case gets stuck in "Running" state**
- Solution: The system has a 2-minute timeout that will mark it as error
- Check if the WebSocket server is responding

## Technical Details

### Agent Execution Flow

1. User clicks "Run Demo" → `handleLaunchUseCase` in `UseCaseCardGrid`
2. System retrieves agents for the use case
3. `useCaseService.runUseCase` is called
4. Agent execution service starts the execution
5. Progress updates flow through subscriptions
6. UI components update in real-time
7. Report is generated upon completion

### Mock Agent Implementations

Each use case has corresponding mock agents with:
- Realistic processing steps
- Progress tracking
- Detailed logs
- Simulated execution time
- Result generation

### State Management

The system uses Zustand stores for state management:
- `useCaseStore`: Manages use cases, agents, and reports
- `demoStore`: Tracks demo progress and active agents

## Summary

The AI Use Cases functionality is now fully operational with:
- ✅ Proper agent execution handling
- ✅ Real-time progress updates
- ✅ Error handling and recovery
- ✅ Mock implementations for all use cases
- ✅ Integrated state management
- ✅ WebSocket support for live updates

The system provides a realistic demonstration of AI-powered claims processing with smooth animations and meaningful progress tracking.