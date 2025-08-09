import { create } from 'zustand';
import { UseCase, Agent, Report, UseCaseStatus, AgentStatus } from './types';

interface UseCaseState {
  useCases: UseCase[];
  agents: Agent[];
  reports: Report[];
  activeUseCaseId: string | null;
  
  // Use Case Actions
  initializeUseCases: (useCases: UseCase[]) => void;
  getUseCase: (id: string) => UseCase | undefined;
  startUseCase: (id: string) => void;
  completeUseCase: (id: string, result?: any) => void;
  failUseCase: (id: string, error: string) => void;
  resetUseCase: (id: string) => void;
  setActiveUseCase: (id: string | null) => void;
  updateUseCaseProgress: (id: string, progress: number) => void;
  
  // Agent Actions
  initializeAgents: (agents: Agent[]) => void;
  getAgentsForUseCase: (useCaseId: string) => Agent[];
  startAgent: (id: string) => void;
  completeAgent: (id: string) => void;
  failAgent: (id: string) => void;
  updateAgentProgress: (id: string, progress: number) => void;
  addAgentLog: (id: string, log: string) => void;
  
  // Report Actions
  addReport: (report: Report) => void;
  getReportForUseCase: (useCaseId: string) => Report | undefined;
}

const useUseCaseStore = create<UseCaseState>((set, get) => ({
  useCases: [],
  agents: [],
  reports: [],
  activeUseCaseId: null,
  
  // Use Case Actions
  initializeUseCases: (useCases) => set({ useCases }),
  
  getUseCase: (id) => {
    return get().useCases.find(useCase => useCase.id === id);
  },
  
  startUseCase: (id) => {
    set(state => ({
      useCases: state.useCases.map(useCase => 
        useCase.id === id 
          ? { 
              ...useCase, 
              status: 'running' as UseCaseStatus, 
              startTime: new Date().toISOString(),
              endTime: undefined,
              error: undefined,
              progress: 0
            } 
          : useCase
      ),
      activeUseCaseId: id
    }));
  },
  
  completeUseCase: (id, result) => {
    set(state => ({
      useCases: state.useCases.map(useCase => 
        useCase.id === id 
          ? { 
              ...useCase, 
              status: 'completed' as UseCaseStatus, 
              endTime: new Date().toISOString(),
              result,
              progress: 100
            } 
          : useCase
      )
    }));
  },
  
  failUseCase: (id, error) => {
    set(state => ({
      useCases: state.useCases.map(useCase => 
        useCase.id === id 
          ? { 
              ...useCase, 
              status: 'error' as UseCaseStatus, 
              endTime: new Date().toISOString(),
              error
            } 
          : useCase
      )
    }));
  },
  
  resetUseCase: (id) => {
    set(state => ({
      useCases: state.useCases.map(useCase => 
        useCase.id === id 
          ? { 
              ...useCase, 
              status: 'idle' as UseCaseStatus, 
              startTime: undefined,
              endTime: undefined,
              error: undefined,
              result: undefined,
              progress: undefined
            } 
          : useCase
      )
    }));
    
    // Reset associated agents
    const agents = get().getAgentsForUseCase(id);
    agents.forEach(agent => {
      set(state => ({
        agents: state.agents.map(a => 
          a.id === agent.id 
            ? { 
                ...a, 
                status: 'idle' as AgentStatus, 
                progress: undefined,
                logs: []
              } 
            : a
        )
      }));
    });
  },
  
  setActiveUseCase: (id) => {
    set({ activeUseCaseId: id });
  },
  
  updateUseCaseProgress: (id, progress) => {
    set(state => ({
      useCases: state.useCases.map(useCase => 
        useCase.id === id 
          ? { ...useCase, progress } 
          : useCase
      )
    }));
  },
  
  // Agent Actions
  initializeAgents: (agents) => set({ agents }),
  
  getAgentsForUseCase: (useCaseId) => {
    return get().agents.filter(agent => agent.useCaseId === useCaseId);
  },
  
  startAgent: (id) => {
    set(state => ({
      agents: state.agents.map(agent => 
        agent.id === id 
          ? { 
              ...agent, 
              status: 'active' as AgentStatus, 
              progress: 0,
              logs: []
            } 
          : agent
      )
    }));
  },
  
  completeAgent: (id) => {
    set(state => ({
      agents: state.agents.map(agent => 
        agent.id === id 
          ? { 
              ...agent, 
              status: 'completed' as AgentStatus, 
              progress: 100
            } 
          : agent
      )
    }));
  },
  
  failAgent: (id) => {
    set(state => ({
      agents: state.agents.map(agent => 
        agent.id === id 
          ? { 
              ...agent, 
              status: 'error' as AgentStatus
            } 
          : agent
      )
    }));
  },
  
  updateAgentProgress: (id, progress) => {
    set(state => ({
      agents: state.agents.map(agent => 
        agent.id === id 
          ? { ...agent, progress } 
          : agent
      )
    }));
  },
  
  addAgentLog: (id, log) => {
    set(state => ({
      agents: state.agents.map(agent => 
        agent.id === id 
          ? { 
              ...agent, 
              logs: [...(agent.logs || []), log]
            } 
          : agent
      )
    }));
  },
  
  // Report Actions
  addReport: (report) => {
    set(state => {
      const existingReportIndex = state.reports.findIndex(r => r.useCaseId === report.useCaseId);
      
      if (existingReportIndex >= 0) {
        const updatedReports = [...state.reports];
        updatedReports[existingReportIndex] = report;
        return { reports: updatedReports };
      } else {
        return { reports: [...state.reports, report] };
      }
    });
  },
  
  getReportForUseCase: (useCaseId) => {
    return get().reports.find(report => report.useCaseId === useCaseId);
  }
}));

export default useUseCaseStore;