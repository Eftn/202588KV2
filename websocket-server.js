const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: ["http://localhost:5173", "http://localhost:3000", "http://localhost:5174"],
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(cors());
app.use(express.json());

// Store active executions
const activeExecutions = new Map();

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    // Handle use case execution
    socket.on('usecase:execute', async (data) => {
        const { useCaseId } = data;
        console.log(`Executing use case: ${useCaseId}`);

        // Store execution state
        activeExecutions.set(useCaseId, {
            status: 'running',
            progress: 0,
            startTime: Date.now()
        });

        // Emit initial status
        socket.emit('usecase:status', {
            useCaseId,
            status: 'running',
            progress: 0,
            message: 'Initializing agents...'
        });

        // Simulate agent execution
        simulateAgentExecution(socket, useCaseId);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});

// Simulate agent execution with progress updates
function simulateAgentExecution(socket, useCaseId) {
    const agents = getAgentsForUseCase(useCaseId);
    let currentAgentIndex = 0;

    const executeNextAgent = () => {
        if (currentAgentIndex >= agents.length) {
            // All agents completed
            socket.emit('usecase:status', {
                useCaseId,
                status: 'completed',
                progress: 100,
                message: 'All agents completed successfully'
            });

            // Generate and emit report
            const report = generateMockReport(useCaseId);
            socket.emit('usecase:report', {
                useCaseId,
                report
            });

            activeExecutions.delete(useCaseId);
            return;
        }

        const agent = agents[currentAgentIndex];
        const agentProgress = (currentAgentIndex / agents.length) * 100;

        // Start agent
        socket.emit('agent:status', {
            agentId: agent.id,
            status: 'running',
            progress: 0
        });

        socket.emit('usecase:progress', {
            useCaseId,
            progress: agentProgress
        });

        // Simulate agent progress
        let progress = 0;
        const progressInterval = setInterval(() => {
            progress += 20;

            if (progress <= 100) {
                socket.emit('agent:progress', {
                    agentId: agent.id,
                    progress
                });

                // Emit logs
                if (progress % 40 === 0) {
                    socket.emit('agent:log', {
                        agentId: agent.id,
                        log: agent.logs[Math.floor((progress / 100) * agent.logs.length)]
                    });
                }
            } else {
                clearInterval(progressInterval);

                // Complete agent
                socket.emit('agent:status', {
                    agentId: agent.id,
                    status: 'completed',
                    progress: 100
                });

                // Move to next agent
                currentAgentIndex++;
                setTimeout(executeNextAgent, 1000);
            }
        }, 500);
    };

    // Start execution
    executeNextAgent();
}

// Get agents for a use case
function getAgentsForUseCase(useCaseId) {
    const agentConfigs = {
        'data-collection': [
            {
                id: 'data-collection',
                name: 'Data Collection Agent',
                logs: [
                    'Connecting to data sources...',
                    'Retrieving claims data...',
                    'Processing records...',
                    'Validating data integrity...',
                    'Data collection complete'
                ]
            }
        ],
        'pattern-analysis': [
            {
                id: 'pattern-analysis',
                name: 'Pattern Analysis Agent',
                logs: [
                    'Loading analysis models...',
                    'Analyzing denial patterns...',
                    'Identifying trends...',
                    'Generating insights...',
                    'Analysis complete'
                ]
            }
        ],
        'strategy-generator': [
            {
                id: 'strategy-generator',
                name: 'Strategy Generator Agent',
                logs: [
                    'Evaluating current strategies...',
                    'Analyzing performance metrics...',
                    'Generating recommendations...',
                    'Optimizing strategies...',
                    'Strategy generation complete'
                ]
            }
        ],
        'denial-predictor': [
            {
                id: 'denial-predictor',
                name: 'Denial Risk Predictor',
                logs: [
                    'Loading predictive models...',
                    'Analyzing claim attributes...',
                    'Calculating risk scores...',
                    'Identifying risk factors...',
                    'Prediction complete'
                ]
            }
        ],
        'appeal-generator': [
            {
                id: 'appeal-generator',
                name: 'Appeal Letter Generator',
                logs: [
                    'Analyzing denial reasons...',
                    'Researching similar cases...',
                    'Drafting appeal letter...',
                    'Adding supporting evidence...',
                    'Appeal generation complete'
                ]
            }
        ],
        'fraud-detector': [
            {
                id: 'fraud-detector',
                name: 'Fraud Detection Agent',
                logs: [
                    'Initializing fraud detection...',
                    'Scanning for anomalies...',
                    'Cross-referencing patterns...',
                    'Analyzing risk indicators...',
                    'Fraud detection complete'
                ]
            }
        ]
    };

    // Map UI use case IDs to agent IDs
    const useCaseMapping = {
        'auto-denial-review': 'pattern-analysis',
        'claim-validation': 'data-collection',
        'bulk-processing': 'data-collection',
        'revenue-optimizer': 'strategy-generator',
        'performance-analytics': 'pattern-analysis',
        'payer-insights': 'pattern-analysis'
    };

    const mappedId = useCaseMapping[useCaseId] || useCaseId;
    return agentConfigs[mappedId] || agentConfigs['data-collection'];
}

// Generate mock report
function generateMockReport(useCaseId) {
    return {
        id: `report-${Date.now()}`,
        useCaseId,
        title: `${useCaseId} Analysis Report`,
        summary: 'This report provides comprehensive analysis results from the AI agent execution.',
        details: [
            {
                section: 'Key Findings',
                content: 'The analysis revealed significant patterns and opportunities for optimization.'
            },
            {
                section: 'Recommendations',
                content: 'Based on the analysis, we recommend implementing the suggested strategies.'
            }
        ],
        metrics: [
            {
                name: 'Accuracy',
                value: '94.5%',
                change: '+2.3%',
                trend: 'up'
            },
            {
                name: 'Processing Time',
                value: '2.3s',
                change: '-0.5s',
                trend: 'down'
            }
        ],
        timestamp: new Date().toISOString()
    };
}

// API endpoints
app.post('/api/usecases/:id/execute', (req, res) => {
    const { id } = req.params;

    // Emit execution event to all connected clients
    io.emit('usecase:execute', { useCaseId: id });

    res.json({
        success: true,
        message: 'Use case execution started',
        executionId: `exec-${Date.now()}`
    });
});

app.get('/api/usecases/:id/status', (req, res) => {
    const { id } = req.params;
    const execution = activeExecutions.get(id);

    if (execution) {
        res.json({
            useCaseId: id,
            ...execution
        });
    } else {
        res.json({
            useCaseId: id,
            status: 'idle'
        });
    }
});

// Start server
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
    console.log(`WebSocket server running on port ${PORT}`);
});