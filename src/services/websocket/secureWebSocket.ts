import io from 'socket.io-client';
import type { Socket } from 'socket.io-client';
import { encryptionService } from '../encryption/encryptionService';
import { auditLogger, AuditEventType } from '../security/auditLogger';
import { sessionManager } from '../auth/sessionManager';

export interface SecureWebSocketConfig {
  url: string;
  namespace?: string;
  autoConnect?: boolean;
  reconnection?: boolean;
  reconnectionAttempts?: number;
  reconnectionDelay?: number;
  timeout?: number;
  encrypt?: boolean;
  compress?: boolean;
  auth?: Record<string, any>;
  onConnect?: () => void;
  onDisconnect?: (reason: string) => void;
  onError?: (error: Error) => void;
  onReconnect?: (attemptNumber: number) => void;
}

export interface SecureMessage {
  id: string;
  type: string;
  payload: any;
  timestamp: number;
  encrypted?: boolean;
  compressed?: boolean;
  signature?: string;
}

interface MessageHandler {
  event: string;
  handler: (data: any) => void;
  options?: {
    once?: boolean;
    decrypt?: boolean;
    validate?: boolean;
  };
}

class SecureWebSocket {
  private socket: any | null = null;
  private config: SecureWebSocketConfig;
  private messageHandlers: Map<string, MessageHandler[]> = new Map();
  private pendingMessages: SecureMessage[] = [];
  private connectionAttempts = 0;
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private messageQueue: Map<string, SecureMessage> = new Map();
  private encryptionKey: string | null = null;

  constructor(config: SecureWebSocketConfig) {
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
  async connect(): Promise<void> {
    if (this.socket?.connected) {
      console.warn('WebSocket already connected');
      return;
    }

    try {
      // Get session token for authentication
      const session = await (sessionManager as any).getCurrentSession();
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

      await auditLogger.log(
        AuditEventType.SERVICE_STARTED,
        'success',
        {
          service: 'WebSocket',
          url: this.config.url,
          encrypted: this.config.encrypt
        }
      );
    } catch (error) {
      console.error('WebSocket connection failed:', error);
      await auditLogger.log(
        AuditEventType.SYSTEM_ERROR,
        'failure',
        {
          service: 'WebSocket',
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      );
      throw error;
    }
  }

  // Disconnect from WebSocket server
  async disconnect(): Promise<void> {
    if (!this.socket) return;

    this.stopHeartbeat();
    this.socket.disconnect();
    this.socket = null;

    await auditLogger.log(
      AuditEventType.SERVICE_STOPPED,
      'success',
      { service: 'WebSocket' }
    );
  }

  // Send encrypted message
  async send(event: string, data: any, options?: {
    encrypt?: boolean;
    compress?: boolean;
    acknowledge?: boolean;
    timeout?: number;
  }): Promise<void> {
    if (!this.socket?.connected) {
      throw new Error('WebSocket not connected');
    }

    const message: SecureMessage = {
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
        const encrypted = await encryptionService.encrypt(
          JSON.stringify(message.payload),
          this.encryptionKey
        );
        message.payload = encrypted;
      }

      // Sign message for integrity
      message.signature = await this.signMessage(message);

      // Send with acknowledgment if requested
      if (options?.acknowledge) {
        await this.sendWithAck(event, message, options.timeout);
      } else {
        this.socket.emit(event, message);
      }

      // Store in queue for potential retry
      this.messageQueue.set(message.id, message);
      setTimeout(() => this.messageQueue.delete(message.id), 60000); // Clean up after 1 minute

    } catch (error) {
      console.error('Failed to send message:', error);
      throw error;
    }
  }

  // Send message with acknowledgment
  private sendWithAck(event: string, message: SecureMessage, timeout?: number): Promise<void> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error('Message acknowledgment timeout'));
      }, timeout || 5000);

      this.socket!.emit(event, message, (response: any) => {
        clearTimeout(timer);
        if (response.error) {
          reject(new Error(response.error));
        } else {
          resolve();
        }
      });
    });
  }

  // Subscribe to events
  on(event: string, handler: (data: any) => void, options?: MessageHandler['options']): () => void {
    const messageHandler: MessageHandler = { event, handler, options };
    
    if (!this.messageHandlers.has(event)) {
      this.messageHandlers.set(event, []);
      
      // Set up socket listener
      this.socket?.on(event, async (message: SecureMessage) => {
        await this.handleIncomingMessage(event, message);
      });
    }

    this.messageHandlers.get(event)!.push(messageHandler);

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
  private async handleIncomingMessage(event: string, message: SecureMessage): Promise<void> {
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
        const decrypted = await encryptionService.decrypt(
          message.payload,
          this.encryptionKey
        );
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
        } catch (error) {
          console.error(`Handler error for event ${event}:`, error);
        }
      }
    } catch (error) {
      console.error('Failed to handle incoming message:', error);
    }
  }

  // Remove event listener
  off(event: string, handler?: (data: any) => void): void {
    if (!handler) {
      // Remove all handlers for the event
      this.messageHandlers.delete(event);
      this.socket?.off(event);
    } else {
      // Remove specific handler
      const handlers = this.messageHandlers.get(event);
      if (handlers) {
        const filtered = handlers.filter(h => h.handler !== handler);
        if (filtered.length === 0) {
          this.messageHandlers.delete(event);
          this.socket?.off(event);
        } else {
          this.messageHandlers.set(event, filtered);
        }
      }
    }
  }

  // Setup socket event handlers
  private setupEventHandlers(): void {
    if (!this.socket) return;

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
    this.socket.on('encryption:rotate', async (newKey: string) => {
      await this.rotateEncryptionKey(newKey);
    });
  }

  // Initialize encryption
  private async initializeEncryption(): Promise<void> {
    // Generate session-specific encryption key
    this.encryptionKey = encryptionService.generateToken(32);
    
    // Exchange keys with server (simplified - in production use proper key exchange)
    // This would typically involve RSA key exchange or Diffie-Hellman
  }

  // Rotate encryption key
  private async rotateEncryptionKey(newKey: string): Promise<void> {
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
        } catch (error) {
          console.error('Failed to rotate encryption for message:', id, error);
        }
      }
    }

    await auditLogger.log(
      AuditEventType.ENCRYPTION_KEY_ROTATED,
      'success',
      { service: 'WebSocket' }
    );
  }

  // Sign message for integrity
  private async signMessage(message: SecureMessage): Promise<string> {
    const dataToSign = JSON.stringify({
      id: message.id,
      type: message.type,
      timestamp: message.timestamp
    });
    return encryptionService.hash(dataToSign);
  }

  // Verify message signature
  private async verifyMessage(message: SecureMessage): Promise<boolean> {
    if (!message.signature) return false;
    
    const dataToVerify = JSON.stringify({
      id: message.id,
      type: message.type,
      timestamp: message.timestamp
    });
    const expectedSignature = encryptionService.hash(dataToVerify);
    
    return message.signature === expectedSignature;
  }

  // Process pending messages after reconnection
  private processPendingMessages(): void {
    while (this.pendingMessages.length > 0) {
      const message = this.pendingMessages.shift()!;
      this.send(message.type, message.payload).catch(error => {
        console.error('Failed to send pending message:', error);
      });
    }
  }

  // Heartbeat to keep connection alive
  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      if (this.socket?.connected) {
        this.socket.emit('ping', { timestamp: Date.now() });
      }
    }, 30000); // Every 30 seconds
  }

  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  // Generate unique message ID
  private generateMessageId(): string {
    return `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Get connection status
  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  // Get socket ID
  getSocketId(): string | undefined {
    return this.socket?.id;
  }

  // Emit raw event (bypass encryption)
  emitRaw(event: string, data: any): void {
    if (!this.socket?.connected) {
      throw new Error('WebSocket not connected');
    }
    this.socket.emit(event, data);
  }

  // Request-response pattern
  async request<T = any>(event: string, data: any, timeout = 5000): Promise<T> {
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
            } else {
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
  async broadcast(room: string, event: string, data: any): Promise<void> {
    await this.send('broadcast', {
      room,
      event,
      data
    });
  }

  // Join room
  async joinRoom(room: string): Promise<void> {
    await this.send('join', { room });
  }

  // Leave room
  async leaveRoom(room: string): Promise<void> {
    await this.send('leave', { room });
  }
}

// Factory function to create secure WebSocket instances
export function createSecureWebSocket(config: SecureWebSocketConfig): SecureWebSocket {
  return new SecureWebSocket(config);
}

// Export types and class
export { SecureWebSocket };