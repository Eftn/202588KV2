import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { Claim, Appeal, AIAgent } from '../services/mockApiService';
import { WSMessage, WSEventType } from '../services/websocketService';

export interface RealtimeUpdate {
  id: string;
  type: 'claim' | 'appeal' | 'agent' | 'metric' | 'alert';
  action: 'created' | 'updated' | 'deleted' | 'status_changed';
  data: any;
  timestamp: Date;
  metadata?: {
    userId?: string;
    source?: string;
    priority?: 'low' | 'medium' | 'high' | 'critical';
  };
}

export interface RealtimeMetrics {
  claimsPerMinute: number;
  avgProcessingTime: number;
  activeAgents: number;
  queueLength: number;
  approvalRate: number;
  denialRate: number;
  lastUpdated: Date;
}

interface RealtimeState {
  // Connection
  connectionStatus: 'connected' | 'disconnected' | 'reconnecting' | 'error';
  lastConnected?: Date;
  reconnectAttempts: number;
  
  // Data
  recentClaims: Claim[];
  recentUpdates: RealtimeUpdate[];
  liveMetrics: RealtimeMetrics;
  activeAlerts: any[];
  
  // Settings
  maxRecentItems: number;
  updateInterval: number;
  autoReconnect: boolean;
  
  // Actions
  setConnectionStatus: (status: RealtimeState['connectionStatus']) => void;
  addRealtimeUpdate: (update: Omit<RealtimeUpdate, 'id' | 'timestamp'>) => void;
  updateMetrics: (metrics: Partial<RealtimeMetrics>) => void;
  addRecentClaim: (claim: Claim) => void;
  updateClaim: (claimId: string, updates: Partial<Claim>) => void;
  addAlert: (alert: any) => void;
  removeAlert: (alertId: string) => void;
  clearRecentUpdates: () => void;
  setMaxRecentItems: (max: number) => void;
  handleWebSocketMessage: (message: WSMessage) => void;
}

export const useRealtimeStore = create<RealtimeState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    connectionStatus: 'disconnected',
    reconnectAttempts: 0,
    recentClaims: [],
    recentUpdates: [],
    liveMetrics: {
      claimsPerMinute: 0,
      avgProcessingTime: 0,
      activeAgents: 0,
      queueLength: 0,
      approvalRate: 0,
      denialRate: 0,
      lastUpdated: new Date()
    },
    activeAlerts: [],
    maxRecentItems: 100,
    updateInterval: 1000,
    autoReconnect: true,
    
    // Actions
    setConnectionStatus: (status) => set((state) => ({
      connectionStatus: status,
      lastConnected: status === 'connected' ? new Date() : state.lastConnected,
      reconnectAttempts: status === 'reconnecting' ? state.reconnectAttempts + 1 : 0
    })),
    
    addRealtimeUpdate: (update) => set((state) => {
      const newUpdate: RealtimeUpdate = {
        ...update,
        id: `update_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date()
      };
      
      const updates = [newUpdate, ...state.recentUpdates];
      return {
        recentUpdates: updates.slice(0, state.maxRecentItems)
      };
    }),
    
    updateMetrics: (metrics) => set((state) => ({
      liveMetrics: {
        ...state.liveMetrics,
        ...metrics,
        lastUpdated: new Date()
      }
    })),
    
    addRecentClaim: (claim) => set((state) => {
      const claims = [claim, ...state.recentClaims];
      
      // Also add as update
      get().addRealtimeUpdate({
        type: 'claim',
        action: 'created',
        data: claim,
        metadata: {
          priority: claim.priority
        }
      });
      
      return {
        recentClaims: claims.slice(0, state.maxRecentItems)
      };
    }),
    
    updateClaim: (claimId, updates) => set((state) => {
      const claims = state.recentClaims.map(claim =>
        claim.id === claimId ? { ...claim, ...updates } : claim
      );
      
      // Add update record
      get().addRealtimeUpdate({
        type: 'claim',
        action: 'updated',
        data: { claimId, updates }
      });
      
      return { recentClaims: claims };
    }),
    
    addAlert: (alert) => set((state) => ({
      activeAlerts: [alert, ...state.activeAlerts].slice(0, 50)
    })),
    
    removeAlert: (alertId) => set((state) => ({
      activeAlerts: state.activeAlerts.filter(a => a.id !== alertId)
    })),
    
    clearRecentUpdates: () => set({ recentUpdates: [] }),
    
    setMaxRecentItems: (max) => set({ maxRecentItems: max }),
    
    handleWebSocketMessage: (message) => {
      const { type, data } = message;
      
      switch (type) {
        case WSEventType.CLAIM_CREATED:
          get().addRecentClaim(data);
          break;
          
        case WSEventType.CLAIM_STATUS_CHANGED:
          get().updateClaim(data.claimId, { status: data.newStatus });
          break;
          
        case WSEventType.METRICS_UPDATE:
          get().updateMetrics(data);
          break;
          
        case WSEventType.SYSTEM_ALERT:
        case WSEventType.SYSTEM_NOTIFICATION:
          get().addAlert(data);
          break;
          
        case WSEventType.AI_INSIGHT_GENERATED:
        case WSEventType.AI_ANOMALY_DETECTED:
          get().addRealtimeUpdate({
            type: 'alert',
            action: 'created',
            data,
            metadata: {
              priority: 'high'
            }
          });
          break;
      }
    }
  }))
);

// Selectors
export const selectRecentUpdates = (state: RealtimeState) => state.recentUpdates;
export const selectLiveMetrics = (state: RealtimeState) => state.liveMetrics;
export const selectConnectionStatus = (state: RealtimeState) => state.connectionStatus;
export const selectActiveAlerts = (state: RealtimeState) => state.activeAlerts;

// Helper hooks
export const useRealtimeConnection = () => {
  const connectionStatus = useRealtimeStore(selectConnectionStatus);
  const setConnectionStatus = useRealtimeStore(state => state.setConnectionStatus);
  
  return { connectionStatus, setConnectionStatus };
};

export const useRealtimeMetrics = () => {
  return useRealtimeStore(selectLiveMetrics);
};

export const useRealtimeUpdates = (filter?: { type?: RealtimeUpdate['type'] }) => {
  const updates = useRealtimeStore(selectRecentUpdates);
  
  if (filter?.type) {
    return updates.filter(update => update.type === filter.type);
  }
  
  return updates;
};