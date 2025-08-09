import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import ExecutiveDashboard from '../pages/ExecutiveDashboard';
import useUseCaseStore from '../state/useCaseStore';
import useCaseService from '../services/useCaseService';

// Mock the useCaseService
vi.mock('../services/useCaseService', () => ({
  default: {
    initializeMockData: vi.fn(),
    runUseCase: vi.fn().mockImplementation(async (id: string) => {
      // Mock successful completion
      const { completeUseCase, addReport } = useUseCaseStore.getState();
      
      // Add a mock report
      addReport({
        title: 'Test Report',
        summary: 'Test summary',
        details: [{ section: 'Test Section', content: 'Test content' }],
        timestamp: new Date().toISOString(),
        useCaseId: id
      });
      
      // Complete the use case
      completeUseCase(id, { reportId: id });
      
      return { useCaseId: id };
    })
  }
}));

// Mock styled-components to avoid issues with SSR
vi.mock('styled-components', () => {
  const styled = (tag: any) => {
    return () => tag;
  };
  
  styled.div = () => 'div';
  styled.aside = () => 'aside';
  styled.main = () => 'main';
  styled.header = () => 'header';
  styled.nav = () => 'nav';
  styled.button = () => 'button';
  styled.p = () => 'p';
  styled.ul = () => 'ul';
  styled.h1 = () => 'h1';
  styled.h2 = () => 'h2';
  styled.h3 = () => 'h3';
  styled.h4 = () => 'h4';
  
  return {
    default: styled,
    createGlobalStyle: () => () => null,
    ThemeProvider: ({ children }: { children: any }) => children,
    css: (...args: any[]) => args
  };
});

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: (props: any) => <div {...props} />,
    aside: (props: any) => <aside {...props} />
  }
}));

// Setup component with necessary providers
const renderDashboard = () => {
  return render(
    <BrowserRouter>
      <ExecutiveDashboard />
    </BrowserRouter>
  );
};

describe('ExecutiveDashboard', () => {
  beforeEach(() => {
    // Reset the store before each test
    const { initializeUseCases, initializeAgents } = useUseCaseStore.getState();
    initializeUseCases([
      {
        id: 'test-use-case',
        title: 'Test Use Case',
        description: 'Test description',
        status: 'idle'
      }
    ]);
    initializeAgents([
      {
        id: 'test-agent',
        name: 'Test Agent',
        description: 'Test agent description',
        status: 'idle',
        useCaseId: 'test-use-case'
      }
    ]);
  });

  it('should initialize mock data on mount', () => {
    renderDashboard();
    expect(useCaseService.initializeMockData).toHaveBeenCalled();
  });

  it('should display use case cards', async () => {
    renderDashboard();
    
    // Wait for the dashboard to render
    await waitFor(() => {
      expect(screen.getByText('ClaimIQ Executive Dashboard')).toBeInTheDocument();
    });
    
    // Check if the use case card is rendered
    expect(screen.getByText('Test Use Case')).toBeInTheDocument();
    expect(screen.getByText('Test description')).toBeInTheDocument();
  });

  it('should run a use case when the Run Demo button is clicked', async () => {
    renderDashboard();
    
    // Find the Run Demo button and click it
    const runButton = screen.getByText('Run Demo');
    fireEvent.click(runButton);
    
    // Check if the use case service was called
    expect(useCaseService.runUseCase).toHaveBeenCalledWith('test-use-case');
    
    // Wait for the use case to complete and show the report
    await waitFor(() => {
      expect(screen.getByText('Test Report')).toBeInTheDocument();
    });
  });

  it('should reset a use case when the Reset button is clicked', async () => {
    // Set up the store with a completed use case
    const { completeUseCase } = useUseCaseStore.getState();
    completeUseCase('test-use-case', {});
    
    renderDashboard();
    
    // Find the Reset button and click it
    const resetButton = screen.getByTitle('Reset');
    fireEvent.click(resetButton);
    
    // Check if the use case was reset
    const { getUseCase } = useUseCaseStore.getState();
    const useCase = getUseCase('test-use-case');
    expect(useCase?.status).toBe('idle');
  });
});