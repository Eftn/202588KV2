import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { prisma } from '../server';

interface SocketUser {
    id: string;
    email: string;
    role: string;
}

interface SocketWithUser extends Socket {
    user?: SocketUser;
}

export const initializeWebSocket = (io: Server) => {
    // Authentication middleware for WebSocket
    io.use(async (socket: SocketWithUser, next) => {
        try {
            const token = socket.handshake.auth.token;
            if (!token) {
                return next(new Error('Authentication required'));
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET || 'your-secret-key'
            ) as any;

            const user = await prisma.user.findUnique({
                where: { id: decoded.userId },
                select: {
                    id: true,
                    email: true,
                    role: true,
                    isActive: true,
                },
            });

            if (!user || !user.isActive) {
                return next(new Error('User not found or inactive'));
            }

            socket.user = {
                id: user.id,
                email: user.email,
                role: user.role,
            };

            next();
        } catch (error) {
            next(new Error('Authentication failed'));
        }
    });

    io.on('connection', (socket: SocketWithUser) => {
        console.log(`User ${socket.user?.email} connected`);

        // Join user-specific room
        if (socket.user) {
            socket.join(`user:${socket.user.id}`);
            socket.join(`role:${socket.user.role}`);
        }

        // Handle joining specific rooms
        socket.on('join:room', (room: string) => {
            socket.join(room);
            console.log(`User ${socket.user?.email} joined room: ${room}`);
        });

        // Handle leaving rooms
        socket.on('leave:room', (room: string) => {
            socket.leave(room);
            console.log(`User ${socket.user?.email} left room: ${room}`);
        });

        // Real-time claim updates
        socket.on('claim:subscribe', (claimId: string) => {
            socket.join(`claim:${claimId}`);
        });

        socket.on('claim:unsubscribe', (claimId: string) => {
            socket.leave(`claim:${claimId}`);
        });

        // Real-time appeal updates
        socket.on('appeal:subscribe', (appealId: string) => {
            socket.join(`appeal:${appealId}`);
        });

        socket.on('appeal:unsubscribe', (appealId: string) => {
            socket.leave(`appeal:${appealId}`);
        });

        // Real-time agent status updates
        socket.on('agent:subscribe', (agentId: string) => {
            socket.join(`agent:${agentId}`);
        });

        socket.on('agent:unsubscribe', (agentId: string) => {
            socket.leave(`agent:${agentId}`);
        });

        // Dashboard metrics subscription
        socket.on('dashboard:subscribe', (dashboardType: string) => {
            socket.join(`dashboard:${dashboardType}`);
        });

        socket.on('dashboard:unsubscribe', (dashboardType: string) => {
            socket.leave(`dashboard:${dashboardType}`);
        });

        // Handle disconnection
        socket.on('disconnect', () => {
            console.log(`User ${socket.user?.email} disconnected`);
        });
    });

    // Emit functions for server-side events
    return {
        // Emit claim update to specific claim room
        emitClaimUpdate: (claimId: string, data: any) => {
            io.to(`claim:${claimId}`).emit('claim:updated', data);
        },

        // Emit appeal update to specific appeal room
        emitAppealUpdate: (appealId: string, data: any) => {
            io.to(`appeal:${appealId}`).emit('appeal:updated', data);
        },

        // Emit agent status update
        emitAgentUpdate: (agentId: string, data: any) => {
            io.to(`agent:${agentId}`).emit('agent:updated', data);
        },

        // Emit dashboard metric update
        emitDashboardUpdate: (dashboardType: string, data: any) => {
            io.to(`dashboard:${dashboardType}`).emit('dashboard:updated', data);
        },

        // Emit notification to specific user
        emitUserNotification: (userId: string, notification: any) => {
            io.to(`user:${userId}`).emit('notification', notification);
        },

        // Emit alert to all users with specific role
        emitRoleAlert: (role: string, alert: any) => {
            io.to(`role:${role}`).emit('alert', alert);
        },

        // Broadcast to all connected users
        broadcast: (event: string, data: any) => {
            io.emit(event, data);
        },
    };
};

// Export event emitter instance
export let socketEmitter: ReturnType<typeof initializeWebSocket>;

export const setSocketEmitter = (emitter: ReturnType<typeof initializeWebSocket>) => {
    socketEmitter = emitter;
};