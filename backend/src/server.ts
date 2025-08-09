import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import rateLimit from 'express-rate-limit';
import { PrismaClient } from '@prisma/client';
import { createClient } from 'redis';

// Load environment variables
dotenv.config();

// Import routes
import authRoutes from './routes/auth.routes';
import claimsRoutes from './routes/claims.routes';
import appealsRoutes from './routes/appeals.routes';
import analyticsRoutes from './routes/analytics.routes';
import agentsRoutes from './routes/agents.routes';
import dashboardRoutes from './routes/dashboard.routes';
import usecasesRoutes from './routes/usecases.routes';

// Import middleware
import { errorHandler } from './middleware/error.middleware';
import { authMiddleware } from './middleware/auth.middleware';
import { auditMiddleware } from './middleware/audit.middleware';

// Import WebSocket handlers
import { initializeWebSocket, setSocketEmitter } from './websocket/socket.handler';

// Initialize Prisma Client
export const prisma = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

// Initialize Redis Client
export const redis = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
});

// Initialize Express app
const app: Application = express();
const httpServer = createServer(app);

// Initialize Socket.IO
const io = new Server(httpServer, {
    cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:5173',
        credentials: true,
    },
});

// Middleware
app.use(helmet());
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Rate limiting
const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
    message: 'Too many requests from this IP, please try again later.',
});

app.use('/api', limiter);

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV,
    });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/claims', authMiddleware, auditMiddleware, claimsRoutes);
app.use('/api/appeals', authMiddleware, auditMiddleware, appealsRoutes);
app.use('/api/analytics', authMiddleware, analyticsRoutes);
app.use('/api/agents', authMiddleware, agentsRoutes);
app.use('/api/dashboard', authMiddleware, dashboardRoutes);
app.use('/api/usecases', authMiddleware, usecasesRoutes);

// 404 handler
app.use((req: Request, res: Response) => {
    res.status(404).json({
        error: 'Not Found',
        message: `Cannot ${req.method} ${req.path}`,
    });
});

// Error handling middleware
app.use(errorHandler);

// Initialize WebSocket
const socketEmitter = initializeWebSocket(io);
setSocketEmitter(socketEmitter);

// Connect to Redis
redis.on('error', (err: Error) => console.error('Redis Client Error', err));
redis.on('connect', () => console.log('✅ Connected to Redis'));

// Start server
const PORT = process.env.PORT || 3001;

async function startServer() {
    try {
        // Connect to Redis
        await redis.connect();

        // Test database connection
        await prisma.$connect();
        console.log('✅ Connected to PostgreSQL database');

        // Start HTTP server
        httpServer.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
            console.log(`📝 Environment: ${process.env.NODE_ENV}`);
            console.log(`🔌 WebSocket server ready`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
    console.log('SIGTERM received, shutting down gracefully...');

    httpServer.close(() => {
        console.log('HTTP server closed');
    });

    await prisma.$disconnect();
    await redis.quit();

    process.exit(0);
});

// Start the server
startServer();

export { app, io };