import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../server';
import { AppError, asyncHandler } from '../middleware/error.middleware';
import { requireRole } from '../middleware/auth.middleware';
import { trackEntityChange } from '../middleware/audit.middleware';
import { socketEmitter } from '../websocket/socket.handler';

const router = Router();

// Validation schemas
const createAppealSchema = z.object({
    claimId: z.string(),
    appealReason: z.string().min(10),
    supportingDocs: z.array(z.string()).optional(),
    priority: z.enum(['URGENT', 'HIGH', 'NORMAL', 'LOW']).optional(),
    dueDate: z.string().datetime().optional(),
});

const updateAppealSchema = z.object({
    status: z.enum(['DRAFT', 'PENDING', 'IN_REVIEW', 'APPROVED', 'DENIED', 'WITHDRAWN']).optional(),
    priority: z.enum(['URGENT', 'HIGH', 'NORMAL', 'LOW']).optional(),
    appealReason: z.string().min(10).optional(),
    supportingDocs: z.array(z.string()).optional(),
    outcome: z.enum(['APPROVED', 'DENIED', 'PARTIAL', 'WITHDRAWN']).optional(),
    outcomeReason: z.string().optional(),
    assignedToId: z.string().optional(),
    successScore: z.number().min(0).max(100).optional(),
});

const appealFiltersSchema = z.object({
    status: z.enum(['DRAFT', 'PENDING', 'IN_REVIEW', 'APPROVED', 'DENIED', 'WITHDRAWN']).optional(),
    priority: z.enum(['URGENT', 'HIGH', 'NORMAL', 'LOW']).optional(),
    claimId: z.string().optional(),
    outcome: z.enum(['APPROVED', 'DENIED', 'PARTIAL', 'WITHDRAWN']).optional(),
    dateFrom: z.string().datetime().optional(),
    dateTo: z.string().datetime().optional(),
    search: z.string().optional(),
    page: z.number().positive().default(1),
    limit: z.number().positive().max(100).default(20),
    sortBy: z.string().optional(),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// GET /api/appeals
router.get('/', asyncHandler(async (req, res) => {
    const filters = appealFiltersSchema.parse(req.query);

    const where: any = {};

    if (filters.status) where.status = filters.status;
    if (filters.priority) where.priority = filters.priority;
    if (filters.claimId) where.claimId = filters.claimId;
    if (filters.outcome) where.outcome = filters.outcome;

    if (filters.dateFrom || filters.dateTo) {
        where.createdAt = {};
        if (filters.dateFrom) where.createdAt.gte = new Date(filters.dateFrom);
        if (filters.dateTo) where.createdAt.lte = new Date(filters.dateTo);
    }

    if (filters.search) {
        where.OR = [
            { appealNumber: { contains: filters.search, mode: 'insensitive' } },
            { appealReason: { contains: filters.search, mode: 'insensitive' } },
            { claim: { claimNumber: { contains: filters.search, mode: 'insensitive' } } },
        ];
    }

    const [appeals, total] = await Promise.all([
        prisma.appeal.findMany({
            where,
            include: {
                claim: {
                    include: {
                        patient: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                            },
                        },
                        provider: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                        payer: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                },
                createdBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                assignedTo: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                _count: {
                    select: {
                        documents: true,
                    },
                },
            },
            skip: (filters.page - 1) * filters.limit,
            take: filters.limit,
            orderBy: filters.sortBy
                ? { [filters.sortBy]: filters.sortOrder }
                : { createdAt: 'desc' },
        }),
        prisma.appeal.count({ where }),
    ]);

    res.json({
        success: true,
        data: appeals,
        pagination: {
            page: filters.page,
            limit: filters.limit,
            total,
            pages: Math.ceil(total / filters.limit),
        },
    });
}));

// GET /api/appeals/:id
router.get('/:id', asyncHandler(async (req, res) => {
    const appeal = await prisma.appeal.findUnique({
        where: { id: req.params.id },
        include: {
            claim: {
                include: {
                    patient: true,
                    provider: true,
                    payer: true,
                    documents: true,
                    notes: {
                        orderBy: { createdAt: 'desc' },
                        take: 5,
                    },
                },
            },
            createdBy: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
            assignedTo: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
            documents: true,
            auditLogs: {
                orderBy: { createdAt: 'desc' },
                take: 10,
                include: {
                    user: {
                        select: {
                            name: true,
                            email: true,
                        },
                    },
                },
            },
        },
    });

    if (!appeal) {
        throw new AppError('Appeal not found', 404);
    }

    res.json({
        success: true,
        data: appeal,
    });
}));

// POST /api/appeals
router.post('/', requireRole('USER', 'MANAGER', 'ADMIN'), asyncHandler(async (req, res) => {
    const validatedData = createAppealSchema.parse(req.body);

    // Verify claim exists
    const claim = await prisma.claim.findUnique({
        where: { id: validatedData.claimId },
    });

    if (!claim) {
        throw new AppError('Claim not found', 404);
    }

    // Generate appeal number
    const appealCount = await prisma.appeal.count();
    const appealNumber = `APL-${String(appealCount + 1).padStart(6, '0')}`;

    const appeal = await prisma.appeal.create({
        data: {
            appealNumber,
            claimId: validatedData.claimId,
            appealReason: validatedData.appealReason,
            supportingDocs: validatedData.supportingDocs || [],
            priority: validatedData.priority || 'NORMAL',
            dueDate: validatedData.dueDate ? new Date(validatedData.dueDate) : null,
            createdById: req.user!.id,
            assignedToId: req.user!.id,
        },
        include: {
            claim: {
                include: {
                    patient: true,
                    provider: true,
                    payer: true,
                },
            },
            createdBy: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
        },
    });

    // Emit real-time update
    if (socketEmitter) {
        socketEmitter.broadcast('appeal:created', appeal);
        socketEmitter.emitClaimUpdate(claim.id, { appealCreated: appeal });
    }

    res.status(201).json({
        success: true,
        data: appeal,
    });
}));

// PUT /api/appeals/:id
router.put('/:id', requireRole('USER', 'MANAGER', 'ADMIN'), trackEntityChange('appeal'), asyncHandler(async (req, res) => {
    const validatedData = updateAppealSchema.parse(req.body);

    // Get current appeal
    const currentAppeal = await prisma.appeal.findUnique({
        where: { id: req.params.id },
    });

    if (!currentAppeal) {
        throw new AppError('Appeal not found', 404);
    }

    // Update dates based on status changes
    const updateData: any = { ...validatedData };

    if (validatedData.status === 'PENDING' && currentAppeal.status === 'DRAFT') {
        updateData.submittedDate = new Date();
    }

    if (validatedData.outcome && !currentAppeal.outcome) {
        updateData.resolvedDate = new Date();
    }

    // Update appeal
    const appeal = await prisma.appeal.update({
        where: { id: req.params.id },
        data: updateData,
        include: {
            claim: {
                include: {
                    patient: true,
                    provider: true,
                    payer: true,
                },
            },
            assignedTo: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
        },
    });

    // Emit real-time update
    if (socketEmitter) {
        socketEmitter.emitAppealUpdate(appeal.id, appeal);
        socketEmitter.emitClaimUpdate(appeal.claimId, { appealUpdated: appeal });
    }

    res.json({
        success: true,
        data: appeal,
    });
}));

// DELETE /api/appeals/:id
router.delete('/:id', requireRole('ADMIN'), asyncHandler(async (req, res) => {
    const appeal = await prisma.appeal.findUnique({
        where: { id: req.params.id },
    });

    if (!appeal) {
        throw new AppError('Appeal not found', 404);
    }

    // Soft delete by updating status
    await prisma.appeal.update({
        where: { id: req.params.id },
        data: { status: 'WITHDRAWN' },
    });

    // Emit real-time update
    if (socketEmitter) {
        socketEmitter.emitAppealUpdate(appeal.id, { id: appeal.id, status: 'WITHDRAWN' });
        socketEmitter.emitClaimUpdate(appeal.claimId, { appealWithdrawn: appeal.id });
    }

    res.json({
        success: true,
        message: 'Appeal withdrawn successfully',
    });
}));

// POST /api/appeals/:id/submit
router.post('/:id/submit', requireRole('USER', 'MANAGER', 'ADMIN'), asyncHandler(async (req, res) => {
    const appeal = await prisma.appeal.findUnique({
        where: { id: req.params.id },
    });

    if (!appeal) {
        throw new AppError('Appeal not found', 404);
    }

    if (appeal.status !== 'DRAFT') {
        throw new AppError('Appeal has already been submitted', 400);
    }

    const updatedAppeal = await prisma.appeal.update({
        where: { id: req.params.id },
        data: {
            status: 'PENDING',
            submittedDate: new Date(),
        },
        include: {
            claim: {
                include: {
                    patient: true,
                    provider: true,
                    payer: true,
                },
            },
        },
    });

    // Emit real-time update
    if (socketEmitter) {
        socketEmitter.emitAppealUpdate(appeal.id, updatedAppeal);
        socketEmitter.broadcast('appeal:submitted', updatedAppeal);
    }

    res.json({
        success: true,
        data: updatedAppeal,
    });
}));

// GET /api/appeals/analytics/summary
router.get('/analytics/summary', asyncHandler(async (_req, res) => {
    const [
        totalAppeals,
        pendingAppeals,
        approvedAppeals,
        deniedAppeals,
        avgSuccessScore,
        appealsByStatus,
        appealsByOutcome,
    ] = await Promise.all([
        prisma.appeal.count(),
        prisma.appeal.count({ where: { status: 'PENDING' } }),
        prisma.appeal.count({ where: { outcome: 'APPROVED' } }),
        prisma.appeal.count({ where: { outcome: 'DENIED' } }),
        prisma.appeal.aggregate({
            _avg: { successScore: true },
            where: { successScore: { not: null } },
        }),
        prisma.appeal.groupBy({
            by: ['status'],
            _count: true,
        }),
        prisma.appeal.groupBy({
            by: ['outcome'],
            _count: true,
            where: { outcome: { not: null } },
        }),
    ]);

    const totalResolved = appealsByOutcome.reduce((sum, item) => sum + item._count, 0);
    const successRate = totalResolved > 0
        ? ((approvedAppeals / totalResolved) * 100).toFixed(1)
        : '0';

    res.json({
        success: true,
        data: {
            totalAppeals,
            pendingAppeals,
            approvedAppeals,
            deniedAppeals,
            successRate: parseFloat(successRate),
            avgSuccessScore: avgSuccessScore._avg.successScore || 0,
            statusBreakdown: appealsByStatus.reduce((acc, item) => {
                acc[item.status] = item._count;
                return acc;
            }, {} as Record<string, number>),
            outcomeBreakdown: appealsByOutcome.reduce((acc, item) => {
                acc[item.outcome!] = item._count;
                return acc;
            }, {} as Record<string, number>),
        },
    });
}));

// POST /api/appeals/:id/generate-letter
router.post('/:id/generate-letter', requireRole('USER', 'MANAGER', 'ADMIN'), asyncHandler(async (req, res) => {
    const appeal = await prisma.appeal.findUnique({
        where: { id: req.params.id },
        include: {
            claim: {
                include: {
                    patient: true,
                    provider: true,
                    payer: true,
                },
            },
        },
    });

    if (!appeal) {
        throw new AppError('Appeal not found', 404);
    }

    // This would integrate with an AI service to generate the letter
    // For now, return a template
    const letter = {
        id: appeal.id,
        appealNumber: appeal.appealNumber,
        generatedAt: new Date(),
        content: `
Dear ${appeal.claim.payer.name},

I am writing to appeal your denial of claim ${appeal.claim.claimNumber} for patient ${appeal.claim.patient.firstName} ${appeal.claim.patient.lastName}.

${appeal.appealReason}

Based on the medical necessity and documentation provided, I respectfully request that you reconsider this denial and approve the claim for payment.

Sincerely,
${appeal.claim.provider.name}
    `.trim(),
        successProbability: 85,
        suggestions: [
            'Include specific medical codes and documentation',
            'Reference similar approved claims',
            'Emphasize medical necessity',
        ],
    };

    res.json({
        success: true,
        data: letter,
    });
}));

export default router;