import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import AgentCanvas from '../../components/AgentCanvas';
import { theme } from '../../assets/styles/theme';
import type { Agent } from '../../components/AgentCanvas';

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

const renderWithTheme = (component: React.ReactElement) => {
  return render(
    <ThemeProvider theme={theme}>
      {component}
    </ThemeProvider>
  );
};

describe('AgentCanvas', () => {
  const mockAgents: Agent[] = [
    {
      id: '1',
      name: 'Data Processor',
      status: 'active',
      description: 'Processing claim data',
      progress: 65,
      logs: ['Starting data processing...', 'Validating claim information...']
    },
    {
      id: '2',
      name: 'Validation Agent',
      status: 'idle',
      description: 'Waiting for data',
      logs: []
    },
    {
      id: '3',
      name: 'Decision Engine',
      status: 'completed',
      description: 'Decision made',
      logs: ['Analysis complete', 'Decision: Approved']
    },
    {
      id: '4',
      name: 'Error Handler',
      status: 'error',
      description: 'Error occurred',
      logs: ['Error: Invalid data format']
    }
  ];

  const mockOnClose = vi.fn();
  const defaultProps = {
    agents: mockAgents,
    title: 'Test Workflow',
    onClose: mockOnClose
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing', () => {
    renderWithTheme(<AgentCanvas {...defaultProps} />);
    expect(screen.getByText('Test Workflow - Agent Canvas')).toBeInTheDocument();
  });

  it('displays all agents', () => {
    renderWithTheme(<AgentCanvas {...defaultProps} />);
    expect(screen.getByText('Data Processor')).toBeInTheDocument();
    expect(screen.getByText('Validation Agent')).toBeInTheDocument();
    expect(screen.getByText('Decision Engine')).toBeInTheDocument();
    expect(screen.getByText('Error Handler')).toBeInTheDocument();
  });

  it('shows agent descriptions', () => {
    renderWithTheme(<AgentCanvas {...defaultProps} />);
    expect(screen.getByText('Processing claim data')).toBeInTheDocument();
    expect(screen.getByText('Waiting for data')).toBeInTheDocument();
    expect(screen.getByText('Decision made')).toBeInTheDocument();
    expect(screen.getByText('Error occurred')).toBeInTheDocument();
  });

  it('displays correct status labels', () => {
    renderWithTheme(<AgentCanvas {...defaultProps} />);
    expect(screen.getByText('Processing')).toBeInTheDocument();
    expect(screen.getByText('Waiting')).toBeInTheDocument();
    expect(screen.getByText('Completed')).toBeInTheDocument();
    expect(screen.getByText('Error')).toBeInTheDocument();
  });

  it('shows progress bar for active agents', () => {
    renderWithTheme(<AgentCanvas {...defaultProps} />);
    const progressBars = screen.getAllByRole('progressbar', { hidden: true });
    expect(progressBars.length).toBeGreaterThan(0);
  });

  it('calls onClose when close button is clicked', () => {
    renderWithTheme(<AgentCanvas {...defaultProps} />);
    const closeButton = screen.getByText('×');
    fireEvent.click(closeButton);
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('expands agent to show logs when clicked', async () => {
    renderWithTheme(<AgentCanvas {...defaultProps} />);
    
    // Active agents should be auto-expanded
    await waitFor(() => {
      expect(screen.getByText('Starting data processing...')).toBeInTheDocument();
      expect(screen.getByText('Validating claim information...')).toBeInTheDocument();
    });
  });

  it('shows completed agent logs when expanded', async () => {
    renderWithTheme(<AgentCanvas {...defaultProps} />);
    
    // Click on completed agent
    const completedAgent = screen.getByText('Decision Engine').closest('div[status="completed"]');
    if (completedAgent) {
      fireEvent.click(completedAgent);
    }
    
    await waitFor(() => {
      expect(screen.getByText('Analysis complete')).toBeInTheDocument();
      expect(screen.getByText('Decision: Approved')).toBeInTheDocument();
    });
  });

  it('shows error agent logs', async () => {
    renderWithTheme(<AgentCanvas {...defaultProps} />);
    
    // Click on error agent
    const errorAgent = screen.getByText('Error Handler').closest('div[status="error"]');
    if (errorAgent) {
      fireEvent.click(errorAgent);
    }
    
    await waitFor(() => {
      expect(screen.getByText('Error: Invalid data format')).toBeInTheDocument();
    });
  });

  it('renders flow arrows between agents', () => {
    renderWithTheme(<AgentCanvas {...defaultProps} />);
    const flowLines = document.querySelectorAll('.flow-line');
    expect(flowLines.length).toBe(mockAgents.length - 1);
  });

  it('handles empty agent list', () => {
    renderWithTheme(<AgentCanvas {...defaultProps} agents={[]} />);
    expect(screen.getByText('Test Workflow - Agent Canvas')).toBeInTheDocument();
    // Should not crash with empty agents
  });

  it('toggles agent expansion on click', async () => {
    renderWithTheme(<AgentCanvas {...defaultProps} />);
    
    const idleAgent = screen.getByText('Validation Agent').closest('div');
    if (idleAgent) {
      // First click - expand
      fireEvent.click(idleAgent);
      
      // Since this agent has no logs, nothing should appear
      expect(screen.queryByText('Starting data processing...')).toBeInTheDocument(); // From auto-expanded active agent
      
      // Click active agent to collapse
      const activeAgent = screen.getByText('Data Processor').closest('div');
      if (activeAgent) {
        fireEvent.click(activeAgent);
        
        await waitFor(() => {
          // Logs should be hidden after collapse
          expect(screen.queryByText('Starting data processing...')).not.toBeInTheDocument();
        });
      }
    }
  });

  it('applies correct styling based on agent status', () => {
    renderWithTheme(<AgentCanvas {...defaultProps} />);
    
    const activeCard = screen.getByText('Data Processor').closest('div[status="active"]');
    const idleCard = screen.getByText('Validation Agent').closest('div[status="idle"]');
    const completedCard = screen.getByText('Decision Engine').closest('div[status="completed"]');
    const errorCard = screen.getByText('Error Handler').closest('div[status="error"]');
    
    expect(activeCard).toBeTruthy();
    expect(idleCard).toBeTruthy();
    expect(completedCard).toBeTruthy();
    expect(errorCard).toBeTruthy();
  });
});