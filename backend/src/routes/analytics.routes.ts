import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../server';
import { asyncHandler } from '../middleware/error.middleware';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Query schemas
const heatmapQuerySchema = z.object({
    type: z.enum(['denial', 'compliance', 'appeals', 'performance']),
    period: z.enum(['7d', '30d', '90d', '1y']).default('30d'),
    groupBy: z.enum(['payer', 'provider', 'procedure', 'diagnosis']).optional(),
});

const trendsQuerySchema = z.object({
    metric: z.enum(['claims', 'denials', 'appeals', 'revenue']),
    period: z.enum(['7d', '30d', '90d', '1y']).default('30d'),
    interval: z.enum(['day', 'week', 'month']).default('day'),
});

// Apply authentication to all routes
router.use(authMiddleware);

// Helper function to get date range
const getDateRange = (period: string) => {
    const now = new Date();
    const start = new Date();

    switch (period) {
        case '7d':
            start.setDate(now.getDate() - 7);
            break;
        case '30d':
            start.setDate(now.getDate() - 30);
            break;
        case '90d':
            start.setDate(now.getDate() - 90);
            break;
        case '1y':
            start.setFullYear(now.getFullYear() - 1);
            break;
    }

    return { start, end: now };
};

// GET /api/analytics/heatmap
router.get('/heatmap', asyncHandler(async (req, res) => {
    const { type, period } = heatmapQuerySchema.parse(req.query);
    const { start, end } = getDateRange(period);

    let data: any[] = [];

    switch (type) {
        case 'denial':
            const denialData = await prisma.claim.groupBy({
                by: ['denialReason', 'payerId'],
                where: {
                    createdAt: {
                        gte: start,
                        lte: end,
                    },
                    denialReason: { not: null },
                },
                _count: {
                    id: true,
                },
                _sum: {
                    billedAmount: true,
                },
            });

            // Get payer names
            const payerIds = [...new Set(denialData.map(d => d.payerId))];
            const payers = await prisma.payer.findMany({
                where: { id: { in: payerIds } },
                select: { id: true, name: true },
            });
            const payerMap = new Map(payers.map(p => [p.id, p.name]));

            data = denialData.map(item => ({
                category: item.denialReason,
                subcategory: payerMap.get(item.payerId) || 'Unknown',
                value: item._count.id,
                amount: item._sum.billedAmount || 0,
            }));
            break;

        case 'compliance':
            const complianceData = await prisma.auditLog.groupBy({
                by: ['action', 'entityType'],
                where: {
                    createdAt: {
                        gte: start,
                        lte: end,
                    },
                },
                _count: {
                    id: true,
                },
            });

            data = complianceData.map(item => ({
                category: item.entityType,
                subcategory: item.action,
                value: item._count.id,
            }));
            break;

        case 'appeals':
            const appealsData = await prisma.appeal.groupBy({
                by: ['status', 'priority'],
                where: {
                    createdAt: {
                        gte: start,
                        lte: end,
                    },
                },
                _count: {
                    id: true,
                },
            });

            data = appealsData.map(item => ({
                category: item.status,
                subcategory: item.priority,
                value: item._count.id,
            }));
            break;

        case 'performance':
            // For now, return mock performance data
            data = [
                { category: 'CLAIM_PROCESSOR', subcategory: 'Agent 1', value: 150, efficiency: 92 },
                { category: 'APPEAL_HANDLER', subcategory: 'Agent 2', value: 75, efficiency: 88 },
                { category: 'AUDIT_REVIEWER', subcategory: 'Agent 3', value: 200, efficiency: 95 },
            ];
            break;
    }

    res.json({
        type,
        period,
        data,
        generated: new Date().toISOString(),
    });
}));

// GET /api/analytics/trends
router.get('/trends', asyncHandler(async (req, res) => {
    const { metric, period, interval } = trendsQuerySchema.parse(req.query);
    const { start, end } = getDateRange(period);

    let trendData: any[] = [];

    switch (metric) {
        case 'claims':
            const claimsData = await prisma.$queryRaw`
        SELECT
          DATE_TRUNC(${interval}, "createdAt") as date,
          COUNT(*) as value,
          SUM("billedAmount") as amount,
          AVG("billedAmount") as avgAmount
        FROM "Claim"
        WHERE "createdAt" >= ${start} AND "createdAt" <= ${end}
        GROUP BY DATE_TRUNC(${interval}, "createdAt")
        ORDER BY date ASC
      `;

            trendData = (claimsData as any[]).map(row => ({
                date: row.date,
                value: Number(row.value),
                amount: Number(row.amount),
                avgAmount: Number(row.avgamount),
            }));
            break;

        case 'denials':
            const denialsData = await prisma.$queryRaw`
        SELECT
          DATE_TRUNC(${interval}, "createdAt") as date,
          COUNT(*) as value,
          SUM("billedAmount") as amount
        FROM "Claim"
        WHERE "createdAt" >= ${start} AND "createdAt" <= ${end}
          AND status = 'DENIED'
        GROUP BY DATE_TRUNC(${interval}, "createdAt")
        ORDER BY date ASC
      `;

            trendData = (denialsData as any[]).map(row => ({
                date: row.date,
                value: Number(row.value),
                amount: Number(row.amount),
            }));
            break;

        case 'appeals':
            const appealsData = await prisma.$queryRaw`
        SELECT
          DATE_TRUNC(${interval}, "createdAt") as date,
          COUNT(*) as value,
          COUNT(CASE WHEN status = 'APPROVED' THEN 1 END) as approved,
          COUNT(CASE WHEN status = 'DENIED' THEN 1 END) as denied
        FROM "Appeal"
        WHERE "createdAt" >= ${start} AND "createdAt" <= ${end}
        GROUP BY DATE_TRUNC(${interval}, "createdAt")
        ORDER BY date ASC
      `;

            trendData = (appealsData as any[]).map(row => ({
                date: row.date,
                value: Number(row.value),
                approved: Number(row.approved),
                denied: Number(row.denied),
                successRate: row.value > 0 ? (row.approved / row.value) * 100 : 0,
            }));
            break;

        case 'revenue':
            const revenueData = await prisma.$queryRaw`
        SELECT
          DATE_TRUNC(${interval}, "createdAt") as date,
          SUM("billedAmount") as billed,
          SUM("allowedAmount") as allowed,
          SUM("paidAmount") as paid,
          SUM("adjustmentAmount") as adjusted
        FROM "Claim"
        WHERE "createdAt" >= ${start} AND "createdAt" <= ${end}
        GROUP BY DATE_TRUNC(${interval}, "createdAt")
        ORDER BY date ASC
      `;

            trendData = (revenueData as any[]).map(row => ({
                date: row.date,
                billed: Number(row.billed),
                allowed: Number(row.allowed),
                paid: Number(row.paid),
                adjusted: Number(row.adjusted),
                netRevenue: Number(row.paid) - Number(row.adjusted),
            }));
            break;
    }

    res.json({
        metric,
        period,
        interval,
        data: trendData,
        generated: new Date().toISOString(),
    });
}));

// GET /api/analytics/kpis
router.get('/kpis', asyncHandler(async (req, res) => {
    const { period = '30d' } = req.query;
    const { start, end } = getDateRange(period as string);

    const [
        totalClaims,
        deniedClaims,
        totalRevenue,
        avgProcessingTime,
        appealSuccessRate,
    ] = await Promise.all([
        prisma.claim.count({
            where: {
                createdAt: { gte: start, lte: end },
            },
        }),
        prisma.claim.count({
            where: {
                createdAt: { gte: start, lte: end },
                status: 'DENIED',
            },
        }),
        prisma.claim.aggregate({
            where: {
                createdAt: { gte: start, lte: end },
            },
            _sum: {
                paidAmount: true,
            },
        }),
        // This would need actual processing time calculation
        Promise.resolve(2.4),
        prisma.appeal.count({
            where: {
                createdAt: { gte: start, lte: end },
                status: 'APPROVED',
            },
        }).then(async approved => {
            const total = await prisma.appeal.count({
                where: {
                    createdAt: { gte: start, lte: end },
                },
            });
            return total > 0 ? (approved / total) * 100 : 0;
        }),
    ]);

    res.json({
        period,
        kpis: {
            totalClaims,
            denialRate: totalClaims > 0 ? (deniedClaims / totalClaims) * 100 : 0,
            totalRevenue: totalRevenue._sum.paidAmount || 0,
            avgProcessingTime,
            appealSuccessRate,
        },
        generated: new Date().toISOString(),
    });
}));

// GET /api/analytics/denial-patterns
router.get('/denial-patterns', asyncHandler(async (req, res) => {
    const { period = '30d' } = req.query;
    const { start, end } = getDateRange(period as string);

    const patterns = await prisma.claim.groupBy({
        by: ['denialCode', 'denialReason', 'payerId'],
        where: {
            createdAt: {
                gte: start,
                lte: end,
            },
            denialCode: { not: null },
        },
        _count: {
            id: true,
        },
        _sum: {
            billedAmount: true,
        },
        orderBy: {
            _count: {
                id: 'desc',
            },
        },
        take: 20,
    });

    // Get payer names
    const payerIds = [...new Set(patterns.map(p => p.payerId))];
    const payers = await prisma.payer.findMany({
        where: { id: { in: payerIds } },
        select: { id: true, name: true },
    });
    const payerMap = new Map(payers.map(p => [p.id, p.name]));

    // Calculate appeal success rates for these denial codes
    const denialCodes = [...new Set(patterns.map(p => p.denialCode))];
    const appealSuccess = await prisma.appeal.groupBy({
        by: ['status'],
        where: {
            claim: {
                denialCode: { in: denialCodes as string[] },
            },
        },
        _count: {
            id: true,
        },
    });

    const totalAppeals = appealSuccess.reduce((sum, item) => sum + item._count.id, 0);
    const successfulAppeals = appealSuccess.find(item => item.status === 'APPROVED')?._count.id || 0;
    const appealSuccessRate = totalAppeals > 0 ? (successfulAppeals / totalAppeals) * 100 : 0;

    const formattedPatterns = patterns.map(pattern => ({
        denialCode: pattern.denialCode,
        denialReason: pattern.denialReason,
        payer: payerMap.get(pattern.payerId) || 'Unknown',
        count: pattern._count.id,
        totalAmount: pattern._sum.billedAmount || 0,
        appealSuccessRate,
    }));

    res.json({
        period,
        patterns: formattedPatterns,
        summary: {
            totalPatterns: patterns.length,
            totalDenials: patterns.reduce((sum, p) => sum + p._count.id, 0),
            totalAmount: patterns.reduce((sum, p) => sum + Number(p._sum.billedAmount || 0), 0),
            avgAppealSuccessRate: appealSuccessRate,
        },
        generated: new Date().toISOString(),
    });
}));

// GET /api/analytics/geographic-denials
router.get('/geographic-denials', asyncHandler(async (req, res) => {
    const { period = '30d' } = req.query;
    const { start, end } = getDateRange(period as string);

    // Get denial data grouped by state (using provider state as proxy)
    const denialsByState = await prisma.claim.groupBy({
        by: ['providerId'],
        where: {
            createdAt: {
                gte: start,
                lte: end,
            },
            status: 'DENIED',
        },
        _count: {
            id: true,
        },
        _sum: {
            billedAmount: true,
        },
    });

    // Get total claims by state for denial rate calculation
    const totalClaimsByState = await prisma.claim.groupBy({
        by: ['providerId'],
        where: {
            createdAt: {
                gte: start,
                lte: end,
            },
        },
        _count: {
            id: true,
        },
    });

    // Get provider details with state info
    const providerIds = [...new Set([
        ...denialsByState.map(d => d.providerId),
        ...totalClaimsByState.map(t => t.providerId)
    ])];

    const providers = await prisma.provider.findMany({
        where: { id: { in: providerIds } },
        select: { id: true, name: true, state: true },
    });

    const providerMap = new Map(providers.map(p => [p.id, p]));

    // Group by state
    const stateDataMap = new Map<string, {
        deniedClaims: number;
        totalClaims: number;
        deniedAmount: number;
        denialReasons: Map<string, number>;
    }>();

    // Process denial data
    denialsByState.forEach(item => {
        const provider = providerMap.get(item.providerId);
        if (!provider?.state) return;

        const state = provider.state;
        const existing = stateDataMap.get(state) || {
            deniedClaims: 0,
            totalClaims: 0,
            deniedAmount: 0,
            denialReasons: new Map(),
        };

        existing.deniedClaims += item._count.id;
        existing.deniedAmount += Number(item._sum.billedAmount || 0);
        stateDataMap.set(state, existing);
    });

    // Process total claims data
    totalClaimsByState.forEach(item => {
        const provider = providerMap.get(item.providerId);
        if (!provider?.state) return;

        const state = provider.state;
        const existing = stateDataMap.get(state) || {
            deniedClaims: 0,
            totalClaims: 0,
            deniedAmount: 0,
            denialReasons: new Map(),
        };

        existing.totalClaims += item._count.id;
        stateDataMap.set(state, existing);
    });

    // Get top denial reasons by state
    const denialReasonsByState = await prisma.claim.findMany({
        where: {
            createdAt: {
                gte: start,
                lte: end,
            },
            status: 'DENIED',
            denialReason: { not: null },
        },
        select: {
            providerId: true,
            denialReason: true,
        },
    });

    // Process denial reasons
    denialReasonsByState.forEach(claim => {
        const provider = providerMap.get(claim.providerId);
        if (!provider?.state || !claim.denialReason) return;

        const stateData = stateDataMap.get(provider.state);
        if (stateData) {
            const count = stateData.denialReasons.get(claim.denialReason) || 0;
            stateData.denialReasons.set(claim.denialReason, count + 1);
        }
    });

    // Format response
    const stateData = Array.from(stateDataMap.entries()).map(([state, data]) => {
        const denialRate = data.totalClaims > 0 ? (data.deniedClaims / data.totalClaims) * 100 : 0;

        // Get top 5 denial reasons
        const topReasons = Array.from(data.denialReasons.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([reason, count]) => ({
                reason,
                count,
                percentage: data.deniedClaims > 0 ? (count / data.deniedClaims) * 100 : 0,
            }));

        // Calculate trend (mock for now)
        const trend = Math.random() * 10 - 5; // Random trend between -5 and 5

        return {
            id: state,
            name: state, // In real app, would map to full state name
            denialRate: Math.round(denialRate * 10) / 10,
            revenue: data.deniedAmount,
            trend: Math.round(trend * 10) / 10,
            severity: denialRate > 25 ? 'high' : denialRate > 15 ? 'medium' : 'low',
            deniedClaims: data.deniedClaims,
            totalClaims: data.totalClaims,
            topDenialReasons: topReasons,
        };
    });

    // Sort by denial rate
    stateData.sort((a, b) => b.denialRate - a.denialRate);

    res.json({
        period,
        states: stateData,
        summary: {
            totalStates: stateData.length,
            avgDenialRate: stateData.length > 0
                ? stateData.reduce((sum, s) => sum + s.denialRate, 0) / stateData.length
                : 0,
            totalDeniedRevenue: stateData.reduce((sum, s) => sum + s.revenue, 0),
            highRiskStates: stateData.filter(s => s.severity === 'high').length,
        },
        generated: new Date().toISOString(),
    });
}));

export default router;