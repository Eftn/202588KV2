import { useState, useEffect, useCallback } from 'react';
import { masterOrchestrator } from '../agents/KokaviyahsGuard/core/MasterOrchestrator';
import { MessageType, MessagePriority } from '../agents/KokaviyahsGuard/core/MasterOrchestrator';

interface AgentMessage {
    type: string;
    payload: any;
    priority?: number;
}

interface AgentResponse {
    success: boolean;
    data?: any;
    error?: string;
    confidence?: number;
}

export const useKokaviyahsGuard = () => {
    const [isConnected, setIsConnected] = useState(false);
    const [agentStatuses, setAgentStatuses] = useState<Record<string, string>>({});
    const [systemHealth, setSystemHealth] = useState<any>(null);

    useEffect(() => {
        // Initialize connection to KokaviYAH'sGuard
        initializeConnection();

        // Set up health monitoring
        const healthInterval = setInterval(updateSystemHealth, 5000);

        return () => {
            clearInterval(healthInterval);
        };
    }, []);

    const initializeConnection = async () => {
        try {
            // Initialize the master orchestrator if not already done
            if (!masterOrchestrator.getSystemHealth().totalAgents) {
                await masterOrchestrator.initialize();
            }
            setIsConnected(true);
            console.log('✅ Connected to KokaviYAH\'sGuard');
        } catch (error) {
            console.error('❌ Failed to connect to KokaviYAH\'sGuard:', error);
            setIsConnected(false);
        }
    };

    const updateSystemHealth = () => {
        try {
            const health = masterOrchestrator.getSystemHealth();
            setSystemHealth(health);
        } catch (error) {
            console.error('Failed to update system health:', error);
        }
    };

    const sendAgentMessage = useCallback(async (
        agentId: string,
        message: AgentMessage
    ): Promise<AgentResponse> => {
        if (!isConnected) {
            return {
                success: false,
                error: 'Not connected to KokaviYAH\'sGuard'
            };
        }

        try {
            console.log(`📤 Sending message to ${agentId}:`, message);

            const response = await masterOrchestrator.sendMessage({
                from: 'UI_LAYER',
                to: agentId,
                type: message.type as MessageType,
                priority: (message.priority || MessagePriority.NORMAL) as MessagePriority,
                payload: message.payload,
                requiresResponse: true,
                timeout: 10000 // 10 second timeout
            });

            console.log(`📥 Received response from ${agentId}:`, response);

            return {
                success: true,
                data: response,
                confidence: response?.confidence || 100
            };
        } catch (error) {
            console.error(`❌ Error communicating with ${agentId}:`, error);

            // Trigger error recovery
            await triggerErrorRecovery(agentId, error);

            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }, [isConnected]);

    const triggerErrorRecovery = async (agentId: string, error: any) => {
        try {
            // Send error to recovery agents
            await masterOrchestrator.sendMessage({
                from: 'UI_LAYER',
                to: 'error-detector',
                type: MessageType.ERROR,
                priority: MessagePriority.HIGH,
                payload: {
                    failedAgent: agentId,
                    error: error instanceof Error ? {
                        message: error.message,
                        stack: error.stack
                    } : error,
                    timestamp: new Date().toISOString(),
                    context: 'UI_AGENT_COMMUNICATION'
                },
                requiresResponse: false
            });
        } catch (recoveryError) {
            console.error('Failed to trigger error recovery:', recoveryError);
        }
    };

    // Agent-specific helpers
    const analyticsAgent = {
        getMetrics: (metrics: string[], timeframe: string) =>
            sendAgentMessage('analytics-agent', {
                type: 'QUERY',
                payload: { metrics, timeframe }
            }),

        analyzeTrends: (data: any) =>
            sendAgentMessage('analytics-agent', {
                type: 'COMMAND',
                payload: { action: 'analyze_trends', data }
            })
    };

    const reportingAgent = {
        generateReport: (reportType: string, filters: any) =>
            sendAgentMessage('reporting-agent', {
                type: 'COMMAND',
                payload: { action: 'generate_report', reportType, filters }
            }),

        exportPDF: (data: any) =>
            sendAgentMessage('reporting-agent', {
                type: 'COMMAND',
                payload: { action: 'export_pdf', data }
            }),

        shareReport: (recipients: string[], data: any) =>
            sendAgentMessage('reporting-agent', {
                type: 'COMMAND',
                payload: { action: 'share', recipients, data }
            })
    };

    const visualizationAgent = {
        getVisualization: (type: string, data: any, options?: any) =>
            sendAgentMessage('visualization-agent', {
                type: 'QUERY',
                payload: { visualization: type, data, options }
            }),

        updateVisualization: (id: string, updates: any) =>
            sendAgentMessage('visualization-agent', {
                type: 'COMMAND',
                payload: { action: 'update', id, updates }
            })
    };

    // Generic agent communication
    const callAgent = useCallback((agentId: string, action: string, data?: any) => {
        return sendAgentMessage(agentId, {
            type: 'COMMAND',
            payload: { action, ...data }
        });
    }, [sendAgentMessage]);

    const queryAgent = useCallback((agentId: string, query: any) => {
        return sendAgentMessage(agentId, {
            type: 'QUERY',
            payload: query
        });
    }, [sendAgentMessage]);

    return {
        // Connection status
        isConnected,
        systemHealth,
        agentStatuses,

        // Generic methods
        sendAgentMessage,
        callAgent,
        queryAgent,

        // Agent-specific helpers
        analyticsAgent,
        reportingAgent,
        visualizationAgent,

        // Utility methods
        initializeConnection,
        updateSystemHealth
    };
};