import io from 'socket.io-client';
import { encryptionService } from '../encryption/encryptionService';
import { auditLogger, AuditEventType } from '../security/auditLogger';
import { sessionManager } from '../auth/sessionManager';
class SecureWebSocket {
    constructor(config) {
        Object.defineProperty(this, "socket", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "config", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "messageHandlers", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "pendingMessages", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "connectionAttempts", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "heartbeatInterval", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "messageQueue", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "encryptionKey", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        this.config = {
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
            timeout: 20000,
            encrypt: true,
            compress: true,
            autoConnect: true,
            ...config
        };
        if (this.config.autoConnect) {
            this.connect();
        }
    }
    // Connect to WebSocket server
    async connect() {
        if (this.socket?.connected) {
            console.warn('WebSocket already connected');
            return;
        }
        try {
            // Get session token for authentication
            const session = await sessionManager.getCurrentSession();
            if (!session) {
                throw new Error('No active session found');
            }
            // Initialize encryption key
            if (this.config.encrypt) {
                await this.initializeEncryption();
            }
            // Create socket connection
            this.socket = io(this.config.url + (this.config.namespace || ''), {
                reconnection: this.config.reconnection,
                reconnectionAttempts: this.config.reconnectionAttempts,
                reconnectionDelay: this.config.reconnectionDelay,
                timeout: this.config.timeout,
                auth: {
                    ...this.config.auth,
                    sessionId: session.id,
                    userId: session.userId,
                    userRole: session.userRole
                },
                transports: ['websocket', 'polling']
            });
            this.setupEventHandlers();
            this.startHeartbeat();
            await auditLogger.log(AuditEventType.SERVICE_STARTED, 'success', {
                service: 'WebSocket',
                url: this.config.url,
                encrypted: this.config.encrypt
            });
        }
        catch (error) {
            console.error('WebSocket connection failed:', error);
            await auditLogger.log(AuditEventType.SYSTEM_ERROR, 'failure', {
                service: 'WebSocket',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
            throw error;
        }
    }
    // Disconnect from WebSocket server
    async disconnect() {
        if (!this.socket)
            return;
        this.stopHeartbeat();
        this.socket.disconnect();
        this.socket = null;
        await auditLogger.log(AuditEventType.SERVICE_STOPPED, 'success', { service: 'WebSocket' });
    }
    // Send encrypted message
    async send(event, data, options) {
        if (!this.socket?.connected) {
            throw new Error('WebSocket not connected');
        }
        const message = {
            id: this.generateMessageId(),
            type: event,
            payload: data,
            timestamp: Date.now(),
            encrypted: options?.encrypt ?? this.config.encrypt,
            compressed: options?.compress ?? this.config.compress
        };
        try {
            // Encrypt payload if required
            if (message.encrypted && this.encryptionKey) {
                const encrypted = await encryptionService.encrypt(JSON.stringify(message.payload), this.encryptionKey);
                message.payload = encrypted;
            }
            // Sign message for integrity
            message.signature = await this.signMessage(message);
            // Send with acknowledgment if requested
            if (options?.acknowledge) {
                await this.sendWithAck(event, message, options.timeout);
            }
            else {
                this.socket.emit(event, message);
            }
            // Store in queue for potential retry
            this.messageQueue.set(message.id, message);
            setTimeout(() => this.messageQueue.delete(message.id), 60000); // Clean up after 1 minute
        }
        catch (error) {
            console.error('Failed to send message:', error);
            throw error;
        }
    }
    // Send message with acknowledgment
    sendWithAck(event, message, timeout) {
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                reject(new Error('Message acknowledgment timeout'));
            }, timeout || 5000);
            this.socket.emit(event, message, (response) => {
                clearTimeout(timer);
                if (response.error) {
                    reject(new Error(response.error));
                }
                else {
                    resolve();
                }
            });
        });
    }
    // Subscribe to events
    on(event, handler, options) {
        const messageHandler = { event, handler, options };
        if (!this.messageHandlers.has(event)) {
            this.messageHandlers.set(event, []);
            // Set up socket listener
            this.socket?.on(event, async (message) => {
                await this.handleIncomingMessage(event, message);
            });
        }
        this.messageHandlers.get(event).push(messageHandler);
        // Return unsubscribe function
        return () => {
            const handlers = this.messageHandlers.get(event);
            if (handlers) {
                const index = handlers.indexOf(messageHandler);
                if (index > -1) {
                    handlers.splice(index, 1);
                }
                if (handlers.length === 0) {
                    this.messageHandlers.delete(event);
                    this.socket?.off(event);
                }
            }
        };
    }
    // Handle incoming messages
    async handleIncomingMessage(event, message) {
        try {
            // Validate message signature
            if (message.signature) {
                const isValid = await this.verifyMessage(message);
                if (!isValid) {
                    console.error('Invalid message signature');
                    return;
                }
            }
            // Decrypt if necessary
            let payload = message.payload;
            if (message.encrypted && this.encryptionKey) {
                const decrypted = await encryptionService.decrypt(message.payload, this.encryptionKey);
                payload = JSON.parse(decrypted);
            }
            // Call handlers
            const handlers = this.messageHandlers.get(event) || [];
            for (const handler of handlers) {
                try {
                    handler.handler(payload);
                    if (handler.options?.once) {
                        this.off(event, handler.handler);
                    }
                }
                catch (error) {
                    console.error(`Handler error for event ${event}:`, error);
                }
            }
        }
        catch (error) {
            console.error('Failed to handle incoming message:', error);
        }
    }
    // Remove event listener
    off(event, handler) {
        if (!handler) {
            // Remove all handlers for the event
            this.messageHandlers.delete(event);
            this.socket?.off(event);
        }
        else {
            // Remove specific handler
            const handlers = this.messageHandlers.get(event);
            if (handlers) {
                const filtered = handlers.filter(h => h.handler !== handler);
                if (filtered.length === 0) {
                    this.messageHandlers.delete(event);
                    this.socket?.off(event);
                }
                else {
                    this.messageHandlers.set(event, filtered);
                }
            }
        }
    }
    // Setup socket event handlers
    setupEventHandlers() {
        if (!this.socket)
            return;
        this.socket.on('connect', () => {
            console.log('WebSocket connected');
            this.connectionAttempts = 0;
            this.processPendingMessages();
            this.config.onConnect?.();
        });
        this.socket.on('disconnect', (reason) => {
            console.log('WebSocket disconnected:', reason);
            this.config.onDisconnect?.(reason);
        });
        this.socket.on('error', (error) => {
            console.error('WebSocket error:', error);
            this.config.onError?.(error);
        });
        this.socket.on('reconnect', (attemptNumber) => {
            console.log('WebSocket reconnected after', attemptNumber, 'attempts');
            this.config.onReconnect?.(attemptNumber);
        });
        this.socket.on('reconnect_attempt', () => {
            this.connectionAttempts++;
        });
        // Handle server-side encryption key rotation
        this.socket.on('encryption:rotate', async (newKey) => {
            await this.rotateEncryptionKey(newKey);
        });
    }
    // Initialize encryption
    async initializeEncryption() {
        // Generate session-specific encryption key
        this.encryptionKey = encryptionService.generateToken(32);
        // Exchange keys with server (simplified - in production use proper key exchange)
        // This would typically involve RSA key exchange or Diffie-Hellman
    }
    // Rotate encryption key
    async rotateEncryptionKey(newKey) {
        const oldKey = this.encryptionKey;
        this.encryptionKey = newKey;
        // Re-encrypt pending messages with new key
        for (const [id, message] of this.messageQueue) {
            if (message.encrypted && oldKey) {
                try {
                    // Decrypt with old key
                    const decrypted = await encryptionService.decrypt(message.payload, oldKey);
                    // Re-encrypt with new key
                    const reencrypted = await encryptionService.encrypt(decrypted, newKey);
                    message.payload = reencrypted;
                }
                catch (error) {
                    console.error('Failed to rotate encryption for message:', id, error);
                }
            }
        }
        await auditLogger.log(AuditEventType.ENCRYPTION_KEY_ROTATED, 'success', { service: 'WebSocket' });
    }
    // Sign message for integrity
    async signMessage(message) {
        const dataToSign = JSON.stringify({
            id: message.id,
            type: message.type,
            timestamp: message.timestamp
        });
        return encryptionService.hash(dataToSign);
    }
    // Verify message signature
    async verifyMessage(message) {
        if (!message.signature)
            return false;
        const dataToVerify = JSON.stringify({
            id: message.id,
            type: message.type,
            timestamp: message.timestamp
        });
        const expectedSignature = encryptionService.hash(dataToVerify);
        return message.signature === expectedSignature;
    }
    // Process pending messages after reconnection
    processPendingMessages() {
        while (this.pendingMessages.length > 0) {
            const message = this.pendingMessages.shift();
            this.send(message.type, message.payload).catch(error => {
                console.error('Failed to send pending message:', error);
            });
        }
    }
    // Heartbeat to keep connection alive
    startHeartbeat() {
        this.heartbeatInterval = setInterval(() => {
            if (this.socket?.connected) {
                this.socket.emit('ping', { timestamp: Date.now() });
            }
        }, 30000); // Every 30 seconds
    }
    stopHeartbeat() {
        if (this.heartbeatInterval) {
            clearInterval(this.heartbeatInterval);
            this.heartbeatInterval = null;
        }
    }
    // Generate unique message ID
    generateMessageId() {
        return `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    // Get connection status
    isConnected() {
        return this.socket?.connected || false;
    }
    // Get socket ID
    getSocketId() {
        return this.socket?.id;
    }
    // Emit raw event (bypass encryption)
    emitRaw(event, data) {
        if (!this.socket?.connected) {
            throw new Error('WebSocket not connected');
        }
        this.socket.emit(event, data);
    }
    // Request-response pattern
    async request(event, data, timeout = 5000) {
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                reject(new Error(`Request timeout for event: ${event}`));
            }, timeout);
            this.send(event, data, { acknowledge: true, timeout })
                .then(() => {
                // Set up one-time response listener
                const responseEvent = `${event}:response`;
                const cleanup = this.on(responseEvent, (response) => {
                    clearTimeout(timer);
                    cleanup();
                    if (response.error) {
                        reject(new Error(response.error));
                    }
                    else {
                        resolve(response.data);
                    }
                }, { once: true });
            })
                .catch(error => {
                clearTimeout(timer);
                reject(error);
            });
        });
    }
    // Broadcast to room
    async broadcast(room, event, data) {
        await this.send('broadcast', {
            room,
            event,
            data
        });
    }
    // Join room
    async joinRoom(room) {
        await this.send('join', { room });
    }
    // Leave room
    async leaveRoom(room) {
        await this.send('leave', { room });
    }
}
// Factory function to create secure WebSocket instances
export function createSecureWebSocket(config) {
    return new SecureWebSocket(config);
}
// Export types and class
export { SecureWebSocket };
