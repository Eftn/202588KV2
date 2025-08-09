import { Request, Response, NextFunction } from 'express';
import { prisma } from '../server';

export const auditMiddleware = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    // Store the original send function
    const originalSend = res.send;

    // Override the send function
    res.send = function (data: any) {
        // Restore original send
        res.send = originalSend;

        // Log the audit entry asynchronously
        if (req.user && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
            // Extract entity information from the URL
            const pathParts = req.path.split('/');
            const entityType = pathParts[2]; // Assuming /api/[entity]/...
            const entityId = pathParts[3] || 'new';

            // Create audit log entry
            prisma.auditLog.create({
                data: {
                    userId: req.user.id,
                    action: `${req.method} ${req.path}`,
                    entityType: entityType || 'unknown',
                    entityId: entityId,
                    ipAddress: req.ip || req.connection.remoteAddress || 'unknown',
                    userAgent: req.headers['user-agent'] || 'unknown',
                    // Store request body for POST/PUT/PATCH
                    newValues: ['POST', 'PUT', 'PATCH'].includes(req.method) ? req.body : null,
                },
            }).catch((error: Error) => {
                console.error('Failed to create audit log:', error);
            });
        }

        // Call the original send function
        return originalSend.call(this, data);
    };

    next();
};

// Middleware to track specific entity changes
export const trackEntityChange = (entityType: string) => {
    return async (req: Request, _res: Response, next: NextFunction) => {
        if (!req.user || !['PUT', 'PATCH'].includes(req.method)) {
            return next();
        }

        const entityId = req.params.id;
        if (!entityId) {
            return next();
        }

        try {
            // Store the old values before the update
            let oldValues: any = null;

            switch (entityType) {
                case 'claim':
                    oldValues = await prisma.claim.findUnique({
                        where: { id: entityId },
                    });
                    break;
                case 'appeal':
                    oldValues = await prisma.appeal.findUnique({
                        where: { id: entityId },
                    });
                    break;
                // Add more entity types as needed
            }

            // Attach old values to request for later use
            (req as any).oldValues = oldValues;
        } catch (error) {
            console.error('Failed to fetch old values for audit:', error);
        }

        next();
    };
};