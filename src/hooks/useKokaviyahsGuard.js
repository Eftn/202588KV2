import { useState, useEffect, useCallback } from 'react';
import { masterOrchestrator } from '../agents/KokaviyahsGuard/core/MasterOrchestrator';
import { MessageType, MessagePriority } from '../agents/KokaviyahsGuard/core/MasterOrchestrator';
export const useKokaviyahsGuard = () => {
    const [isConnected, setIsConnected] = useState(false);
    const [agentStatuses, setAgentStatuses] = useState({});
    const [systemHealth, setSystemHealth] = useState(null);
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
        }
        catch (error) {
            console.error('❌ Failed to connect to KokaviYAH\'sGuard:', error);
            setIsConnected(false);
        }
    };
    const updateSystemHealth = () => {
        try {
            const health = masterOrchestrator.getSystemHealth();
            setSystemHealth(health);
        }
        catch (error) {
            console.error('Failed to update system health:', error);
        }
    };
    const sendAgentMessage = useCallback(async (agentId, message) => {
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
                type: message.type,
                priority: (message.priority || MessagePriority.NORMAL),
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
        }
        catch (error) {
            console.error(`❌ Error communicating with ${agentId}:`, error);
            // Trigger error recovery
            await triggerErrorRecovery(agentId, error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }, [isConnected]);
    const triggerErrorRecovery = async (agentId, error) => {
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
        }
        catch (recoveryError) {
            console.error('Failed to trigger error recovery:', recoveryError);
        }
    };
    // Agent-specific helpers
    const analyticsAgent = {
        getMetrics: (metrics, timeframe) => sendAgentMessage('analytics-agent', {
            type: 'QUERY',
            payload: { metrics, timeframe }
        }),
        analyzeTrends: (data) => sendAgentMessage('analytics-agent', {
            type: 'COMMAND',
            payload: { action: 'analyze_trends', data }
        })
    };
    const reportingAgent = {
        generateReport: (reportType, filters) => sendAgentMessage('reporting-agent', {
            type: 'COMMAND',
            payload: { action: 'generate_report', reportType, filters }
        }),
        exportPDF: (data) => sendAgentMessage('reporting-agent', {
            type: 'COMMAND',
            payload: { action: 'export_pdf', data }
        }),
        shareReport: (recipients, data) => sendAgentMessage('reporting-agent', {
            type: 'COMMAND',
            payload: { action: 'share', recipients, data }
        })
    };
    const visualizationAgent = {
        getVisualization: (type, data, options) => sendAgentMessage('visualization-agent', {
            type: 'QUERY',
            payload: { visualization: type, data, options }
        }),
        updateVisualization: (id, updates) => sendAgentMessage('visualization-agent', {
            type: 'COMMAND',
            payload: { action: 'update', id, updates }
        })
    };
    // Generic agent communication
    const callAgent = useCallback((agentId, action, data) => {
        return sendAgentMessage(agentId, {
            type: 'COMMAND',
            payload: { action, ...data }
        });
    }, [sendAgentMessage]);
    const queryAgent = useCallback((agentId, query) => {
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
