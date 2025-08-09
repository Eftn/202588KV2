import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../server';
import { AppError, asyncHandler } from '../middleware/error.middleware';
import { requireRole } from '../middleware/auth.middleware';
import { trackEntityChange } from '../middleware/audit.middleware';
import { socketEmitter } from '../websocket/socket.handler';

const router = Router();

// Validation schemas
const createClaimSchema = z.object({
    patientId: z.string(),
    providerId: z.string(),
    payerId: z.string(),
    dateOfService: z.string().datetime(),
    claimType: z.enum(['PROFESSIONAL', 'INSTITUTIONAL', 'DENTAL']),
    billedAmount: z.number().positive(),
    priority: z.enum(['URGENT', 'HIGH', 'NORMAL', 'LOW']).optional(),
});

const updateClaimSchema = z.object({
    status: z.enum(['PENDING', 'PROCESSING', 'APPROVED', 'DENIED', 'PARTIAL', 'HOLD', 'CLOSED']).optional(),
    priority: z.enum(['URGENT', 'HIGH', 'NORMAL', 'LOW']).optional(),
    allowedAmount: z.number().positive().optional(),
    paidAmount: z.number().positive().optional(),
    adjustmentAmount: z.number().optional(),
    denialCode: z.string().optional(),
    denialReason: z.string().optional(),
    assignedToId: z.string().optional(),
    aiScore: z.number().min(0).max(100).optional(),
    riskLevel: z.enum(['HIGH', 'MEDIUM', 'LOW']).optional(),
});

const claimFiltersSchema = z.object({
    status: z.enum(['PENDING', 'PROCESSING', 'APPROVED', 'DENIED', 'PARTIAL', 'HOLD', 'CLOSED']).optional(),
    priority: z.enum(['URGENT', 'HIGH', 'NORMAL', 'LOW']).optional(),
    riskLevel: z.enum(['HIGH', 'MEDIUM', 'LOW']).optional(),
    patientId: z.string().optional(),
    providerId: z.string().optional(),
    payerId: z.string().optional(),
    dateFrom: z.string().datetime().optional(),
    dateTo: z.string().datetime().optional(),
    search: z.string().optional(),
    page: z.number().positive().default(1),
    limit: z.number().positive().max(100).default(20),
    sortBy: z.string().optional(),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// GET /api/claims
router.get('/', asyncHandler(async (req, res) => {
    const filters = claimFiltersSchema.parse(req.query);

    const where: any = {};

    if (filters.status) where.status = filters.status;
    if (filters.priority) where.priority = filters.priority;
    if (filters.riskLevel) where.riskLevel = filters.riskLevel;
    if (filters.patientId) where.patientId = filters.patientId;
    if (filters.providerId) where.providerId = filters.providerId;
    if (filters.payerId) where.payerId = filters.payerId;

    if (filters.dateFrom || filters.dateTo) {
        where.dateOfService = {};
        if (filters.dateFrom) where.dateOfService.gte = new Date(filters.dateFrom);
        if (filters.dateTo) where.dateOfService.lte = new Date(filters.dateTo);
    }

    if (filters.search) {
        where.OR = [
            { claimNumber: { contains: filters.search, mode: 'insensitive' } },
            { patient: { firstName: { contains: filters.search, mode: 'insensitive' } } },
            { patient: { lastName: { contains: filters.search, mode: 'insensitive' } } },
            { provider: { name: { contains: filters.search, mode: 'insensitive' } } },
        ];
    }

    const [claims, total] = await Promise.all([
        prisma.claim.findMany({
            where,
            include: {
                patient: {
                    select: {
                        id: true,
                        patientNumber: true,
                        firstName: true,
                        lastName: true,
                    },
                },
                provider: {
                    select: {
                        id: true,
                        providerNumber: true,
                        name: true,
                        specialty: true,
                    },
                },
                payer: {
                    select: {
                        id: true,
                        payerCode: true,
                        name: true,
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
                        appeals: true,
                        documents: true,
                        notes: true,
                    },
                },
            },
            skip: (filters.page - 1) * filters.limit,
            take: filters.limit,
            orderBy: filters.sortBy
                ? { [filters.sortBy]: filters.sortOrder }
                : { createdAt: 'desc' },
        }),
        prisma.claim.count({ where }),
    ]);

    res.json({
        success: true,
        data: claims,
        pagination: {
            page: filters.page,
            limit: filters.limit,
            total,
            pages: Math.ceil(total / filters.limit),
        },
    });
}));

// GET /api/claims/:id
router.get('/:id', asyncHandler(async (req, res) => {
    const claim = await prisma.claim.findUnique({
        where: { id: req.params.id },
        include: {
            patient: true,
            provider: true,
            payer: true,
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
            notes: {
                orderBy: { createdAt: 'desc' },
            },
            statusHistory: {
                orderBy: { changedAt: 'desc' },
            },
            appeals: {
                include: {
                    createdBy: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
            },
            auditLogs: {
                orderBy: { createdAt: 'desc' },
                take: 10,
            },
        },
    });

    if (!claim) {
        throw new AppError('Claim not found', 404);
    }

    res.json({
        success: true,
        data: claim,
    });
}));

// POST /api/claims
router.post('/', requireRole('USER', 'MANAGER', 'ADMIN'), asyncHandler(async (req, res) => {
    const validatedData = createClaimSchema.parse(req.body);

    // Generate claim number
    const claimCount = await prisma.claim.count();
    const claimNumber = `CLM-${String(claimCount + 1).padStart(6, '0')}`;

    const claim = await prisma.claim.create({
        data: {
            claimNumber,
            patientId: validatedData.patientId,
            providerId: validatedData.providerId,
            payerId: validatedData.payerId,
            claimType: validatedData.claimType,
            billedAmount: validatedData.billedAmount,
            priority: validatedData.priority,
            dateOfService: new Date(validatedData.dateOfService),
            createdById: req.user!.id,
            assignedToId: req.user!.id,
        },
        include: {
            patient: true,
            provider: true,
            payer: true,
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
        socketEmitter.broadcast('claim:created', claim);
    }

    res.status(201).json({
        success: true,
        data: claim,
    });
}));

// PUT /api/claims/:id
router.put('/:id', requireRole('USER', 'MANAGER', 'ADMIN'), trackEntityChange('claim'), asyncHandler(async (req, res) => {
    const validatedData = updateClaimSchema.parse(req.body);

    // Get current claim
    const currentClaim = await prisma.claim.findUnique({
        where: { id: req.params.id },
    });

    if (!currentClaim) {
        throw new AppError('Claim not found', 404);
    }

    // Track status change
    if (validatedData.status && validatedData.status !== currentClaim.status) {
        await prisma.claimStatusHistory.create({
            data: {
                claimId: req.params.id,
                fromStatus: currentClaim.status,
                toStatus: validatedData.status,
                changedBy: req.user!.id,
            },
        });
    }

    // Update claim
    const claim = await prisma.claim.update({
        where: { id: req.params.id },
        data: validatedData,
        include: {
            patient: true,
            provider: true,
            payer: true,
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
        socketEmitter.emitClaimUpdate(claim.id, claim);
    }

    res.json({
        success: true,
        data: claim,
    });
}));

// DELETE /api/claims/:id
router.delete('/:id', requireRole('ADMIN'), asyncHandler(async (req, res) => {
    const claim = await prisma.claim.findUnique({
        where: { id: req.params.id },
    });

    if (!claim) {
        throw new AppError('Claim not found', 404);
    }

    // Soft delete by updating status
    await prisma.claim.update({
        where: { id: req.params.id },
        data: { status: 'CLOSED' },
    });

    // Emit real-time update
    if (socketEmitter) {
        socketEmitter.emitClaimUpdate(claim.id, { id: claim.id, status: 'CLOSED' });
    }

    res.json({
        success: true,
        message: 'Claim closed successfully',
    });
}));

// POST /api/claims/:id/notes
router.post('/:id/notes', requireRole('USER', 'MANAGER', 'ADMIN'), asyncHandler(async (req, res) => {
    const { note } = req.body;

    if (!note || typeof note !== 'string') {
        throw new AppError('Note is required', 400);
    }

    const claim = await prisma.claim.findUnique({
        where: { id: req.params.id },
    });

    if (!claim) {
        throw new AppError('Claim not found', 404);
    }

    const claimNote = await prisma.claimNote.create({
        data: {
            claimId: req.params.id,
            note,
            createdBy: req.user!.id,
        },
    });

    // Emit real-time update
    if (socketEmitter) {
        socketEmitter.emitClaimUpdate(claim.id, { noteAdded: claimNote });
    }

    res.status(201).json({
        success: true,
        data: claimNote,
    });
}));

// GET /api/claims/analytics/summary
router.get('/analytics/summary', asyncHandler(async (_req, res) => {
    const [
        totalClaims,
        pendingClaims,
        approvedClaims,
        deniedClaims,
        totalBilled,
        totalPaid,
        avgProcessingTime,
    ] = await Promise.all([
        prisma.claim.count(),
        prisma.claim.count({ where: { status: 'PENDING' } }),
        prisma.claim.count({ where: { status: 'APPROVED' } }),
        prisma.claim.count({ where: { status: 'DENIED' } }),
        prisma.claim.aggregate({
            _sum: { billedAmount: true },
        }),
        prisma.claim.aggregate({
            _sum: { paidAmount: true },
            where: { paidAmount: { not: null } },
        }),
        // This would need a more complex query in real implementation
        Promise.resolve(2.4),
    ]);

    res.json({
        success: true,
        data: {
            totalClaims,
            pendingClaims,
            approvedClaims,
            deniedClaims,
            totalBilled: totalBilled._sum.billedAmount || 0,
            totalPaid: totalPaid._sum.paidAmount || 0,
            avgProcessingTime,
            approvalRate: totalClaims > 0 ? (approvedClaims / totalClaims) * 100 : 0,
            denialRate: totalClaims > 0 ? (deniedClaims / totalClaims) * 100 : 0,
        },
    });
}));

export default router;