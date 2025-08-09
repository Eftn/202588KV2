import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type PersonaType = 'executive' | 'manager' | 'analyst' | 'operator';

interface DemoSettings {
  autoPlay: boolean;
  playbackSpeed: number;
  showTooltips: boolean;
  highlightInteractions: boolean;
  narrationEnabled: boolean;
}

interface DemoState {
  // Demo Mode
  isDemoMode: boolean;
  currentPersona: PersonaType;
  demoSettings: DemoSettings;
  demoProgress: number;
  isPlaying: boolean;

  // Demo Bar specific state
  isActive: boolean;
  currentStep: number;
  currentScenario: string | null;

  // Use Case Execution Tracking
  activeUseCase: string | null;
  useCaseProgress: number;
  useCaseStatus: 'idle' | 'running' | 'completed' | 'error';
  activeAgents: Array<{
    id: string;
    name: string;
    status: string;
    progress: number;
  }>;

  // Session
  sessionId: string;
  sessionStartTime: string | null;
  recordedActions: Array<{
    timestamp: string;
    action: string;
    component: string;
    data?: any;
  }>;

  // Additional properties for compatibility
  showTooltips: boolean;
  autoPlay: boolean;
  playbackSpeed: number;
  completedScenarios: string[];
  device?: string;

  // Actions
  toggleDemoMode: () => void;
  setPersona: (persona: PersonaType) => void;
  updateDemoSettings: (settings: Partial<DemoSettings>) => void;
  setDemoProgress: (progress: number) => void;
  playDemo: () => void;
  pauseDemo: () => void;
  resetDemo: () => void;

  // Demo Bar actions
  startDemo: (scenario: string) => void;
  endDemo: () => void;
  togglePlayPause: () => void;
  nextStep: () => void;
  previousStep: () => void;

  // Use Case Tracking actions
  setActiveUseCase: (useCaseId: string | null) => void;
  updateUseCaseProgress: (progress: number) => void;
  updateUseCaseStatus: (status: 'idle' | 'running' | 'completed' | 'error') => void;
  updateActiveAgents: (agents: Array<{ id: string; name: string; status: string; progress: number }>) => void;

  // Session Actions
  startSession: () => void;
  endSession: () => void;
  recordAction: (action: string, component: string, data?: any) => void;
  clearRecordedActions: () => void;

  // Additional actions for compatibility
  setShowTooltips: (value: boolean) => void;
  setAutoPlay: (value: boolean) => void;
  setPlaybackSpeed: (value: number) => void;
  setDevice?: (device: string) => void;
}

const defaultDemoSettings: DemoSettings = {
  autoPlay: true,
  playbackSpeed: 1,
  showTooltips: true,
  highlightInteractions: true,
  narrationEnabled: false,
};

const useDemoStore = create<DemoState>()(
  persist(
    (set, get) => ({
      // Initial State
      isDemoMode: false,
      currentPersona: 'executive',
      demoSettings: defaultDemoSettings,
      demoProgress: 0,
      isPlaying: false,
      sessionId: '',
      sessionStartTime: null,
      recordedActions: [],

      // Demo Bar specific state
      isActive: false,
      currentStep: 0,
      currentScenario: null,

      // Use Case Execution Tracking
      activeUseCase: null,
      useCaseProgress: 0,
      useCaseStatus: 'idle',
      activeAgents: [],

      // Additional properties for compatibility
      showTooltips: defaultDemoSettings.showTooltips,
      autoPlay: defaultDemoSettings.autoPlay,
      playbackSpeed: defaultDemoSettings.playbackSpeed,
      completedScenarios: [],
      device: undefined,

      // Demo Actions
      toggleDemoMode: () => set(state => ({
        isDemoMode: !state.isDemoMode,
        demoProgress: 0,
        isPlaying: false
      })),

      setPersona: (persona) => set({
        currentPersona: persona,
        demoProgress: 0,
        isPlaying: false
      }),

      updateDemoSettings: (settings) => set(state => ({
        demoSettings: { ...state.demoSettings, ...settings }
      })),

      setDemoProgress: (progress) => set({ demoProgress: progress }),

      playDemo: () => set({ isPlaying: true }),

      pauseDemo: () => set({ isPlaying: false }),

      resetDemo: () => set({
        demoProgress: 0,
        isPlaying: false,
        recordedActions: [],
        currentStep: 0
      }),

      // Demo Bar actions
      startDemo: (scenario) => set({
        isActive: true,
        currentScenario: scenario,
        currentStep: 0,
        isPlaying: true
      }),

      endDemo: () => set({
        isActive: false,
        currentScenario: null,
        currentStep: 0,
        isPlaying: false
      }),

      togglePlayPause: () => set(state => ({
        isPlaying: !state.isPlaying
      })),

      nextStep: () => set(state => ({
        currentStep: Math.min(state.currentStep + 1, 4) // Max 5 steps (0-4)
      })),

      previousStep: () => set(state => ({
        currentStep: Math.max(state.currentStep - 1, 0)
      })),

      // Session Actions
      startSession: () => {
        const sessionId = `demo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        set({
          sessionId,
          sessionStartTime: new Date().toISOString(),
          recordedActions: []
        });
      },

      endSession: () => set({
        sessionStartTime: null,
        recordedActions: []
      }),

      recordAction: (action, component, data) => {
        const { recordedActions } = get();
        set({
          recordedActions: [
            ...recordedActions,
            {
              timestamp: new Date().toISOString(),
              action,
              component,
              data
            }
          ]
        });
      },

      clearRecordedActions: () => set({ recordedActions: [] }),

      // Use Case Tracking actions
      setActiveUseCase: (useCaseId) => set({
        activeUseCase: useCaseId,
        useCaseProgress: 0,
        useCaseStatus: useCaseId ? 'running' : 'idle',
        activeAgents: []
      }),

      updateUseCaseProgress: (progress) => set({ useCaseProgress: progress }),

      updateUseCaseStatus: (status) => set({ useCaseStatus: status }),

      updateActiveAgents: (agents) => set({ activeAgents: agents }),

      // Additional actions for compatibility
      setShowTooltips: (value) => set(state => ({
        showTooltips: value,
        demoSettings: { ...state.demoSettings, showTooltips: value }
      })),

      setAutoPlay: (value) => set(state => ({
        autoPlay: value,
        demoSettings: { ...state.demoSettings, autoPlay: value }
      })),

      setPlaybackSpeed: (value) => set(state => ({
        playbackSpeed: value,
        demoSettings: { ...state.demoSettings, playbackSpeed: value }
      })),

      setDevice: (device) => set({ device })
    }),
    {
      name: 'demo-storage',
      partialize: (state) => ({
        currentPersona: state.currentPersona,
        demoSettings: state.demoSettings,
      })
    }
  )
);

// Export as both default and named export for compatibility
export default useDemoStore;
export { useDemoStore };

// Helper function to get demo progress
export const getDemoProgress = () => {
  const state = useDemoStore.getState();
  const completedCount = state.completedScenarios?.length || 0;
  const totalScenarios = demoScenarios.length;

  return {
    currentStep: state.currentStep,
    totalSteps: 5,
    percentage: (state.currentStep / 5) * 100,
    isPlaying: state.isPlaying,
    scenario: state.currentScenario,
    completed: completedCount,
    total: totalScenarios
  };
};

// Demo scenarios configuration
export const demoScenarios = [
  {
    id: 'claims-processing',
    name: 'Claims Processing Workflow',
    description: 'Walk through the complete claims processing lifecycle',
    steps: [
      'View incoming claims queue',
      'Analyze claim details and documentation',
      'Apply AI-powered decision support',
      'Process approval or denial',
      'Generate outcome notification'
    ],
    estimatedTime: '5 minutes'
  },
  {
    id: 'appeals-management',
    name: 'Appeals Management',
    description: 'Handle claim appeals from submission to resolution',
    steps: [
      'Review appeal submission',
      'Analyze original denial reasons',
      'Gather additional documentation',
      'Make appeal decision',
      'Update claim status'
    ],
    estimatedTime: '4 minutes'
  },
  {
    id: 'analytics-dashboard',
    name: 'Analytics & Insights',
    description: 'Explore real-time analytics and performance metrics',
    steps: [
      'View executive dashboard',
      'Drill down into metrics',
      'Analyze denial patterns',
      'Review geographic hotspots',
      'Export custom reports'
    ],
    estimatedTime: '3 minutes'
  },
  {
    id: 'ai-automation',
    name: 'AI Automation Setup',
    description: 'Configure and deploy AI agents for automation',
    steps: [
      'Select automation use case',
      'Configure AI parameters',
      'Test automation workflow',
      'Review results',
      'Deploy to production'
    ],
    estimatedTime: '6 minutes'
  }
];