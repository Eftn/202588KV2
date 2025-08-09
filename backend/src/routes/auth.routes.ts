import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../server';
import { AppError, asyncHandler } from '../middleware/error.middleware';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Validation schemas
const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
});

const registerSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    name: z.string().min(2),
    role: z.enum(['USER', 'MANAGER', 'ADMIN']).optional(),
});

const changePasswordSchema = z.object({
    currentPassword: z.string(),
    newPassword: z.string().min(6),
});

// Generate JWT token
const generateToken = (userId: string, email: string, role: string): string => {
    const payload = { userId, email, role };
    const secret = process.env.JWT_SECRET || 'your-secret-key';
    const options: any = { expiresIn: process.env.JWT_EXPIRES_IN || '7d' };

    return jwt.sign(payload, secret, options);
};

// POST /api/auth/register
router.post('/register', asyncHandler(async (req, res) => {
    const validatedData = registerSchema.parse(req.body);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
        where: { email: validatedData.email },
    });

    if (existingUser) {
        throw new AppError('User already exists', 400);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(validatedData.password, 10);

    // Create user
    const user = await prisma.user.create({
        data: {
            email: validatedData.email,
            password: hashedPassword,
            name: validatedData.name,
            role: validatedData.role || 'USER',
        },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
        },
    });

    // Generate token
    const token = generateToken(user.id, user.email, user.role);

    // Create session
    await prisma.session.create({
        data: {
            token,
            userId: user.id,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        },
    });

    res.status(201).json({
        success: true,
        token,
        user,
    });
}));

// POST /api/auth/login
router.post('/login', asyncHandler(async (req, res) => {
    const validatedData = loginSchema.parse(req.body);

    // Find user
    const user = await prisma.user.findUnique({
        where: { email: validatedData.email },
    });

    if (!user || !user.isActive) {
        throw new AppError('Invalid credentials', 401);
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(validatedData.password, user.password);
    if (!isPasswordValid) {
        throw new AppError('Invalid credentials', 401);
    }

    // Update last login
    await prisma.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() },
    });

    // Generate token
    const token = generateToken(user.id, user.email, user.role);

    // Create session
    await prisma.session.create({
        data: {
            token,
            userId: user.id,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        },
    });

    res.json({
        success: true,
        token,
        user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
        },
    });
}));

// POST /api/auth/logout
router.post('/logout', authMiddleware, asyncHandler(async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (token) {
        // Delete session
        await prisma.session.deleteMany({
            where: { token },
        });
    }

    res.json({
        success: true,
        message: 'Logged out successfully',
    });
}));

// GET /api/auth/me
router.get('/me', authMiddleware, asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            createdAt: true,
            lastLogin: true,
        },
    });

    if (!user) {
        throw new AppError('User not found', 404);
    }

    res.json({
        success: true,
        user,
    });
}));

// POST /api/auth/change-password
router.post('/change-password', authMiddleware, asyncHandler(async (req, res) => {
    const validatedData = changePasswordSchema.parse(req.body);

    // Get user with password
    const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
    });

    if (!user) {
        throw new AppError('User not found', 404);
    }

    // Check current password
    const isPasswordValid = await bcrypt.compare(validatedData.currentPassword, user.password);
    if (!isPasswordValid) {
        throw new AppError('Current password is incorrect', 401);
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(validatedData.newPassword, 10);

    // Update password
    await prisma.user.update({
        where: { id: user.id },
        data: { password: hashedPassword },
    });

    // Invalidate all sessions except current
    const currentToken = req.headers.authorization?.split(' ')[1];
    await prisma.session.deleteMany({
        where: {
            userId: user.id,
            NOT: { token: currentToken },
        },
    });

    res.json({
        success: true,
        message: 'Password changed successfully',
    });
}));

// POST /api/auth/refresh
router.post('/refresh', authMiddleware, asyncHandler(async (req, res) => {
    const oldToken = req.headers.authorization?.split(' ')[1];

    if (!oldToken) {
        throw new AppError('No token provided', 401);
    }

    // Delete old session
    await prisma.session.deleteMany({
        where: { token: oldToken },
    });

    // Generate new token
    const token = generateToken(req.user!.id, req.user!.email, req.user!.role);

    // Create new session
    await prisma.session.create({
        data: {
            token,
            userId: req.user!.id,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        },
    });

    res.json({
        success: true,
        token,
    });
}));

export default router;