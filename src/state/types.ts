// Use Case Types
export type UseCaseStatus = 'idle' | 'running' | 'completed' | 'error';

export interface UseCase {
  id: string;
  title: string;
  description: string;
  status: UseCaseStatus;
  progress?: number;
  result?: any;
  error?: string;
  startTime?: string;
  endTime?: string;
}

// Agent Types
export type AgentStatus = 'idle' | 'active' | 'completed' | 'error';

export interface Agent {
  id: string;
  name: string;
  status: AgentStatus;
  description: string;
  progress?: number;
  logs?: string[];
  useCaseId: string;
}

// Report Types
export interface ReportMetric {
  name: string;
  value: string | number;
  change?: string | number;
  trend?: 'up' | 'down' | 'neutral';
}

export interface ReportSection {
  section: string;
  content: string;
}

export interface Report {
  title: string;
  summary: string;
  details: ReportSection[];
  metrics?: ReportMetric[];
  recommendations?: string[];
  timestamp: string;
  useCaseId: string;
}