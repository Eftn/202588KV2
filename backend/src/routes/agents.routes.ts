import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../server';
import { AppError, asyncHandler } from '../middleware/error.middleware';
import { requireRole } from '../middleware/auth.middleware';
import { socketEmitter } from '../websocket/socket.handler';

const router = Router();

// Validation schemas
const updateAgentSchema = z.object({
    name: z.string().optional(),
    description: z.string().optional(),
    status: z.enum(['IDLE', 'RUNNING', 'ERROR', 'MAINTENANCE']).optional(),
    isActive: z.boolean().optional(),
    config: z.record(z.string(), z.any()).optional(),
});

const executeAgentSchema = z.object({
    input: z.record(z.string(), z.any()).optional(),
    priority: z.enum(['low', 'normal', 'high']).default('normal'),
});

const agentFiltersSchema = z.object({
    type: z.enum(['CLAIM_PROCESSOR', 'APPEAL_ANALYZER', 'FRAUD_DETECTOR', 'RULE_ENGINE', 'ML_PREDICTOR']).optional(),
    status: z.enum(['IDLE', 'RUNNING', 'ERROR', 'MAINTENANCE']).optional(),
    isActive: z.boolean().optional(),
    search: z.string().optional(),
    page: z.number().positive().default(1),
    limit: z.number().positive().max(100).default(20),
    sortBy: z.string().optional(),
    sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

// GET /api/agents
router.get('/', asyncHandler(async (req, res) => {
    const filters = agentFiltersSchema.parse(req.query);

    const where: any = {};

    if (filters.type) where.type = filters.type;
    if (filters.status) where.status = filters.status;
    if (filters.isActive !== undefined) where.isActive = filters.isActive;

    if (filters.search) {
        where.OR = [
            { name: { contains: filters.search, mode: 'insensitive' } },
            { description: { contains: filters.search, mode: 'insensitive' } },
        ];
    }

    const [agents, total] = await Promise.all([
        prisma.agent.findMany({
            where,
            include: {
                _count: {
                    select: {
                        executions: true,
                    },
                },
                executions: {
                    where: {
                        status: 'RUNNING',
                    },
                    select: {
                        id: true,
                    },
                },
            },
            skip: (filters.page - 1) * filters.limit,
            take: filters.limit,
            orderBy: filters.sortBy
                ? { [filters.sortBy]: filters.sortOrder }
                : { name: 'asc' },
        }),
        prisma.agent.count({ where }),
    ]);

    const formattedAgents = agents.map(agent => ({
        ...agent,
        activeExecutions: agent.executions.length,
        totalExecutions: agent._count.executions,
    }));

    res.json({
        success: true,
        data: formattedAgents,
        pagination: {
            page: filters.page,
            limit: filters.limit,
            total,
            pages: Math.ceil(total / filters.limit),
        },
    });
}));

// GET /api/agents/:id
router.get('/:id', asyncHandler(async (req, res) => {
    const agent = await prisma.agent.findUnique({
        where: { id: req.params.id },
        include: {
            executions: {
                orderBy: { startedAt: 'desc' },
                take: 10,
            },
            metrics: {
                orderBy: { timestamp: 'desc' },
                take: 20,
            },
        },
    });

    if (!agent) {
        throw new AppError('Agent not found', 404);
    }

    // Calculate additional statistics
    const stats = await prisma.agentExecution.groupBy({
        by: ['status'],
        where: { agentId: agent.id },
        _count: true,
    });

    const statusCounts = stats.reduce((acc, item) => {
        acc[item.status] = item._count;
        return acc;
    }, {} as Record<string, number>);

    res.json({
        success: true,
        data: {
            ...agent,
            statistics: {
                totalRuns: agent.totalRuns,
                successRate: agent.successRate,
                avgRunTime: agent.avgRunTime,
                statusBreakdown: statusCounts,
                lastRunAt: agent.lastRunAt,
            },
        },
    });
}));

// PUT /api/agents/:id
router.put('/:id', requireRole('MANAGER', 'ADMIN'), asyncHandler(async (req, res) => {
    const validatedData = updateAgentSchema.parse(req.body);

    const agent = await prisma.agent.findUnique({
        where: { id: req.params.id },
    });

    if (!agent) {
        throw new AppError('Agent not found', 404);
    }

    const updatedAgent = await prisma.agent.update({
        where: { id: req.params.id },
        data: validatedData,
    });

    // Emit real-time update
    if (socketEmitter) {
        socketEmitter.emitAgentUpdate(agent.id, updatedAgent);
    }

    res.json({
        success: true,
        data: updatedAgent,
    });
}));

// POST /api/agents/:id/execute
router.post('/:id/execute', requireRole('USER', 'MANAGER', 'ADMIN'), asyncHandler(async (req, res) => {
    const validatedData = executeAgentSchema.parse(req.body);

    const agent = await prisma.agent.findUnique({
        where: { id: req.params.id },
    });

    if (!agent) {
        throw new AppError('Agent not found', 404);
    }

    if (!agent.isActive) {
        throw new AppError('Agent is not active', 400);
    }

    if (agent.status === 'MAINTENANCE') {
        throw new AppError('Agent is under maintenance', 400);
    }

    if (agent.status === 'RUNNING') {
        throw new AppError('Agent is already running', 400);
    }

    // Create execution record
    const execution = await prisma.agentExecution.create({
        data: {
            agentId: agent.id,
            input: validatedData.input || {},
            status: 'RUNNING',
        },
    });

    // Update agent status
    await prisma.agent.update({
        where: { id: agent.id },
        data: {
            status: 'RUNNING',
            lastRunAt: new Date(),
        },
    });

    // Simulate agent execution (in real implementation, this would trigger actual processing)
    setTimeout(async () => {
        try {
            // Simulate processing time
            const duration = Math.floor(Math.random() * 5000) + 2000; // 2-7 seconds

            // Simulate success/failure
            const success = Math.random() > 0.1; // 90% success rate

            if (success) {
                // Update execution as completed
                await prisma.agentExecution.update({
                    where: { id: execution.id },
                    data: {
                        status: 'COMPLETED',
                        completedAt: new Date(),
                        duration,
                        output: {
                            result: 'Success',
                            processedItems: Math.floor(Math.random() * 100) + 1,
                            insights: ['Pattern detected', 'Anomaly found', 'Optimization suggested'],
                        },
                    },
                });

                // Update agent metrics
                const totalRuns = agent.totalRuns + 1;
                const successfulRuns = Math.floor(agent.successRate * agent.totalRuns / 100) + 1;
                const newSuccessRate = (successfulRuns / totalRuns) * 100;
                const newAvgRunTime = ((agent.avgRunTime * agent.totalRuns) + (duration / 1000)) / totalRuns;

                await prisma.agent.update({
                    where: { id: agent.id },
                    data: {
                        status: 'IDLE',
                        totalRuns,
                        successRate: newSuccessRate,
                        avgRunTime: newAvgRunTime,
                    },
                });

                // Create metric entry
                await prisma.agentMetric.create({
                    data: {
                        agentId: agent.id,
                        metricType: 'execution_time',
                        value: duration / 1000,
                    },
                });
            } else {
                // Update execution as failed
                await prisma.agentExecution.update({
                    where: { id: execution.id },
                    data: {
                        status: 'FAILED',
                        completedAt: new Date(),
                        duration,
                        error: 'Simulated error: Processing failed',
                    },
                });

                // Update agent status
                await prisma.agent.update({
                    where: { id: agent.id },
                    data: {
                        status: 'ERROR',
                        totalRuns: agent.totalRuns + 1,
                    },
                });
            }

            // Emit real-time update
            if (socketEmitter) {
                const updatedAgent = await prisma.agent.findUnique({
                    where: { id: agent.id },
                });
                socketEmitter.emitAgentUpdate(agent.id, updatedAgent);
            }
        } catch (error) {
            console.error('Error in agent execution simulation:', error);
        }
    }, 1000);

    res.json({
        success: true,
        data: {
            executionId: execution.id,
            status: 'RUNNING',
            message: 'Agent execution started',
        },
    });
}));

// PUT /api/agents/:id/status
router.put('/:id/status', requireRole('MANAGER', 'ADMIN'), asyncHandler(async (req, res) => {
    const { status } = req.body;

    if (!status || !['IDLE', 'RUNNING', 'ERROR', 'MAINTENANCE'].includes(status)) {
        throw new AppError('Invalid status', 400);
    }

    const agent = await prisma.agent.findUnique({
        where: { id: req.params.id },
    });

    if (!agent) {
        throw new AppError('Agent not found', 404);
    }

    const updatedAgent = await prisma.agent.update({
        where: { id: req.params.id },
        data: { status },
    });

    // Emit real-time update
    if (socketEmitter) {
        socketEmitter.emitAgentUpdate(agent.id, updatedAgent);
        socketEmitter.broadcast('agent:status_changed', {
            agentId: agent.id,
            oldStatus: agent.status,
            newStatus: status,
        });
    }

    res.json({
        success: true,
        data: updatedAgent,
    });
}));

// GET /api/agents/:id/executions
router.get('/:id/executions', asyncHandler(async (req, res) => {
    const { page = 1, limit = 20, status } = req.query;

    const where: any = { agentId: req.params.id };
    if (status) where.status = status;

    const [executions, total] = await Promise.all([
        prisma.agentExecution.findMany({
            where,
            orderBy: { startedAt: 'desc' },
            skip: (Number(page) - 1) * Number(limit),
            take: Number(limit),
        }),
        prisma.agentExecution.count({ where }),
    ]);

    res.json({
        success: true,
        data: executions,
        pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit)),
        },
    });
}));

// GET /api/agents/:id/metrics
router.get('/:id/metrics', asyncHandler(async (req, res) => {
    const { period = '24h', metricType } = req.query;

    const now = new Date();
    const start = new Date();

    switch (period) {
        case '1h':
            start.setHours(now.getHours() - 1);
            break;
        case '24h':
            start.setDate(now.getDate() - 1);
            break;
        case '7d':
            start.setDate(now.getDate() - 7);
            break;
        case '30d':
            start.setDate(now.getDate() - 30);
            break;
    }

    const where: any = {
        agentId: req.params.id,
        timestamp: {
            gte: start,
            lte: now,
        },
    };

    if (metricType) where.metricType = metricType;

    const metrics = await prisma.agentMetric.findMany({
        where,
        orderBy: { timestamp: 'asc' },
    });

    res.json({
        success: true,
        data: metrics,
        metadata: {
            period,
            metricType,
            dataPoints: metrics.length,
            dateRange: { start, end: now },
        },
    });
}));

// POST /api/agents/:id/reset
router.post('/:id/reset', requireRole('ADMIN'), asyncHandler(async (req, res) => {
    const agent = await prisma.agent.findUnique({
        where: { id: req.params.id },
    });

    if (!agent) {
        throw new AppError('Agent not found', 404);
    }

    // Reset agent statistics
    const resetAgent = await prisma.agent.update({
        where: { id: req.params.id },
        data: {
            status: 'IDLE',
            totalRuns: 0,
            successRate: 0,
            avgRunTime: 0,
            lastRunAt: null,
        },
    });

    // Delete all executions and metrics
    await Promise.all([
        prisma.agentExecution.deleteMany({
            where: { agentId: agent.id },
        }),
        prisma.agentMetric.deleteMany({
            where: { agentId: agent.id },
        }),
    ]);

    // Emit real-time update
    if (socketEmitter) {
        socketEmitter.emitAgentUpdate(agent.id, resetAgent);
    }

    res.json({
        success: true,
        data: resetAgent,
        message: 'Agent reset successfully',
    });
}));

export default router;