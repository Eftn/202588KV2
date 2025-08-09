// WebSocket Manager
// Handles WebSocket connections, reconnection, and message routing

import { EventEmitter } from '../../utils/EventEmitter';
import { eventTracker } from '../events/globalEventTracker';

interface WebSocketConfig {
  url: string;
  protocols?: string[];
  reconnect: boolean;
  reconnectInterval: number;
  reconnectMaxAttempts: number;
  heartbeatInterval: number;
  messageTimeout: number;
  binaryType?: 'blob' | 'arraybuffer';
}

interface WebSocketMessage {
  id: string;
  type: string;
  channel?: string;
  data: any;
  timestamp: number;
  correlationId?: string;
}

interface WebSocketSubscription {
  id: string;
  channel: string;
  handler: (data: any) => void;
  options?: {
    once?: boolean;
    filter?: (data: any) => boolean;
  };
}

interface ConnectionState {
  status: 'connecting' | 'connected' | 'disconnected' | 'reconnecting' | 'error';
  lastConnected?: Date;
  lastDisconnected?: Date;
  reconnectAttempts: number;
  error?: Error;
}

class WebSocketManager extends EventEmitter {
  private static instance: WebSocketManager;
  private socket: WebSocket | null = null;
  private config: WebSocketConfig;
  private subscriptions: Map<string, WebSocketSubscription[]> = new Map();
  private pendingMessages: WebSocketMessage[] = [];
  private messageHandlers: Map<string, (response: any) => void> = new Map();
  private heartbeatTimer: any;
  private reconnectTimer: any;
  private connectionState: ConnectionState = {
    status: 'disconnected',
    reconnectAttempts: 0
  };

  private constructor() {
    super();
    this.config = {
      url: this.getWebSocketUrl(),
      reconnect: true,
      reconnectInterval: 5000,
      reconnectMaxAttempts: 10,
      heartbeatInterval: 30000,
      messageTimeout: 30000,
      binaryType: 'arraybuffer'
    };
  }

  static getInstance(): WebSocketManager {
    if (!WebSocketManager.instance) {
      WebSocketManager.instance = new WebSocketManager();
    }
    return WebSocketManager.instance;
  }

  /**
   * Connect to WebSocket server
   */
  connect(config?: Partial<WebSocketConfig>): Promise<void> {
    if (config) {
      this.config = { ...this.config, ...config };
    }

    return new Promise((resolve, reject) => {
      if (this.socket?.readyState === WebSocket.OPEN) {
        resolve();
        return;
      }

      this.updateConnectionState({ status: 'connecting' });

      try {
        this.socket = new WebSocket(this.config.url, this.config.protocols);
        
        if (this.config.binaryType) {
          this.socket.binaryType = this.config.binaryType;
        }

        this.socket.onopen = () => {
          this.handleOpen();
          resolve();
        };

        this.socket.onclose = (event) => {
          this.handleClose(event);
        };

        this.socket.onerror = (error) => {
          this.handleError(error);
          reject(error);
        };

        this.socket.onmessage = (event) => {
          this.handleMessage(event);
        };
      } catch (error) {
        this.handleError(error);
        reject(error);
      }
    });
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    this.config.reconnect = false;
    
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }

    if (this.socket) {
      this.socket.close(1000, 'Client disconnect');
      this.socket = null;
    }

    this.updateConnectionState({ status: 'disconnected' });
  }

  /**
   * Send message through WebSocket
   */
  send(message: Omit<WebSocketMessage, 'id' | 'timestamp'>): Promise<any> {
    return new Promise((resolve, reject) => {
      const fullMessage: WebSocketMessage = {
        ...message,
        id: this.generateMessageId(),
        timestamp: Date.now()
      };

      // Set timeout for response
      const timeout = setTimeout(() => {
        this.messageHandlers.delete(fullMessage.id);
        reject(new Error('Message timeout'));
      }, this.config.messageTimeout);

      // Store handler for response
      this.messageHandlers.set(fullMessage.id, (response) => {
        clearTimeout(timeout);
        this.messageHandlers.delete(fullMessage.id);
        
        if (response.error) {
          reject(new Error(response.error));
        } else {
          resolve(response.data);
        }
      });

      // Send or queue message
      if (this.isConnected()) {
        this.sendMessage(fullMessage);
      } else {
        this.pendingMessages.push(fullMessage);
        
        // Try to connect if not already trying
        if (this.connectionState.status === 'disconnected') {
          this.connect().catch(console.error);
        }
      }
    });
  }

  /**
   * Subscribe to a channel
   */
  subscribe(
    channel: string,
    handler: (data: any) => void,
    options?: WebSocketSubscription['options']
  ): () => void {
    const subscription: WebSocketSubscription = {
      id: this.generateSubscriptionId(),
      channel,
      handler,
      options
    };

    const channelSubs = this.subscriptions.get(channel) || [];
    channelSubs.push(subscription);
    this.subscriptions.set(channel, channelSubs);

    // Send subscription message if connected
    if (this.isConnected()) {
      this.sendMessage({
        id: this.generateMessageId(),
        type: 'subscribe',
        channel,
        data: {},
        timestamp: Date.now()
      });
    }

    // Return unsubscribe function
    return () => {
      this.unsubscribe(channel, subscription.id);
    };
  }

  /**
   * Unsubscribe from a channel
   */
  private unsubscribe(channel: string, subscriptionId: string): void {
    const channelSubs = this.subscriptions.get(channel);
    if (!channelSubs) return;

    const filtered = channelSubs.filter(sub => sub.id !== subscriptionId);
    
    if (filtered.length === 0) {
      this.subscriptions.delete(channel);
      
      // Send unsubscribe message if connected
      if (this.isConnected()) {
        this.sendMessage({
          id: this.generateMessageId(),
          type: 'unsubscribe',
          channel,
          data: {},
          timestamp: Date.now()
        });
      }
    } else {
      this.subscriptions.set(channel, filtered);
    }
  }

  /**
   * Request-response pattern
   */
  async request(type: string, data: any, options?: {
    timeout?: number;
    channel?: string;
  }): Promise<any> {
    const message: Omit<WebSocketMessage, 'id' | 'timestamp'> = {
      type,
      data,
      channel: options?.channel
    };

    return this.send(message);
  }

  /**
   * Broadcast to all connected clients
   */
  broadcast(channel: string, data: any): void {
    if (!this.isConnected()) {
      console.warn('Cannot broadcast: WebSocket not connected');
      return;
    }

    this.sendMessage({
      id: this.generateMessageId(),
      type: 'broadcast',
      channel,
      data,
      timestamp: Date.now()
    });
  }

  /**
   * Get connection state
   */
  getConnectionState(): ConnectionState {
    return { ...this.connectionState };
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.socket?.readyState === WebSocket.OPEN;
  }

  /**
   * Private methods
   */
  private handleOpen(): void {
    console.log('WebSocket connected');
    
    this.updateConnectionState({
      status: 'connected',
      lastConnected: new Date(),
      reconnectAttempts: 0
    });

    // Start heartbeat
    this.startHeartbeat();

    // Resubscribe to channels
    this.resubscribeChannels();

    // Send pending messages
    this.flushPendingMessages();

    // Emit connected event
    this.emit('connected');

    // Track connection
    eventTracker.track('websocket_connected', {
      type: 'custom',
      category: 'system',
      metadata: {
        url: this.config.url,
        reconnectAttempts: this.connectionState.reconnectAttempts
      }
    });
  }

  private handleClose(event: CloseEvent): void {
    console.log('WebSocket closed:', event.code, event.reason);
    
    this.updateConnectionState({
      status: 'disconnected',
      lastDisconnected: new Date()
    });

    // Stop heartbeat
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }

    // Emit disconnected event
    this.emit('disconnected', event);

    // Track disconnection
    eventTracker.track('websocket_disconnected', {
      type: 'custom',
      category: 'system',
      metadata: {
        code: event.code,
        reason: event.reason,
        wasClean: event.wasClean
      }
    });

    // Attempt reconnection if enabled
    if (this.config.reconnect && event.code !== 1000) {
      this.scheduleReconnect();
    }
  }

  private handleError(error: any): void {
    console.error('WebSocket error:', error);
    
    this.updateConnectionState({
      status: 'error',
      error: error instanceof Error ? error : new Error('WebSocket error')
    });

    // Emit error event
    this.emit('error', error);

    // Track error
    eventTracker.track('websocket_error', {
      type: 'error',
      category: 'system',
      metadata: {
        error: error.message || 'Unknown error'
      }
    });
  }

  private handleMessage(event: MessageEvent): void {
    try {
      let message: WebSocketMessage;
      
      if (typeof event.data === 'string') {
        message = JSON.parse(event.data);
      } else {
        // Handle binary data
        message = this.decodeBinaryMessage(event.data);
      }

      // Handle response to request
      if (message.correlationId && this.messageHandlers.has(message.correlationId)) {
        const handler = this.messageHandlers.get(message.correlationId);
        handler!(message);
        return;
      }

      // Handle channel message
      if (message.channel) {
        this.handleChannelMessage(message);
        return;
      }

      // Handle system messages
      switch (message.type) {
        case 'ping':
          this.handlePing();
          break;
        case 'error':
          this.handleErrorMessage(message);
          break;
        default:
          // Emit generic message event
          this.emit('message', message);
      }
    } catch (error) {
      console.error('Failed to handle WebSocket message:', error);
    }
  }

  private handleChannelMessage(message: WebSocketMessage): void {
    const subscriptions = this.subscriptions.get(message.channel || '');
    if (!subscriptions) return;

    // Process subscriptions
    const toRemove: string[] = [];
    
    subscriptions.forEach(sub => {
      // Apply filter if present
      if (sub.options?.filter && !sub.options.filter(message.data)) {
        return;
      }

      // Call handler
      try {
        sub.handler(message.data);
      } catch (error) {
        console.error('Subscription handler error:', error);
      }

      // Remove if once
      if (sub.options?.once) {
        toRemove.push(sub.id);
      }
    });

    // Remove one-time subscriptions
    toRemove.forEach(id => {
      this.unsubscribe(message.channel!, id);
    });
  }

  private handlePing(): void {
    this.sendMessage({
      id: this.generateMessageId(),
      type: 'pong',
      data: {},
      timestamp: Date.now()
    });
  }

  private handleErrorMessage(message: WebSocketMessage): void {
    console.error('WebSocket error message:', message.data);
    this.emit('error', new Error(message.data.message || 'Server error'));
  }

  private sendMessage(message: WebSocketMessage): void {
    if (!this.isConnected()) {
      throw new Error('WebSocket not connected');
    }

    const data = JSON.stringify(message);
    this.socket!.send(data);

    // Track message
    eventTracker.track('websocket_message_sent', {
      type: 'custom',
      category: 'system',
      metadata: {
        messageType: message.type,
        channel: message.channel,
        size: data.length
      }
    });
  }

  private startHeartbeat(): void {
    this.heartbeatTimer = setInterval(() => {
      if (this.isConnected()) {
        this.sendMessage({
          id: this.generateMessageId(),
          type: 'ping',
          data: {},
          timestamp: Date.now()
        });
      }
    }, this.config.heartbeatInterval);
  }

  private scheduleReconnect(): void {
    if (this.connectionState.reconnectAttempts >= this.config.reconnectMaxAttempts) {
      console.error('Max reconnection attempts reached');
      this.updateConnectionState({ status: 'error' });
      this.emit('reconnectFailed');
      return;
    }

    const delay = this.getReconnectDelay();
    
    this.updateConnectionState({
      status: 'reconnecting',
      reconnectAttempts: this.connectionState.reconnectAttempts + 1
    });

    console.log(`Reconnecting in ${delay}ms (attempt ${this.connectionState.reconnectAttempts})`);

    this.reconnectTimer = setTimeout(() => {
      this.connect().catch(error => {
        console.error('Reconnection failed:', error);
        this.scheduleReconnect();
      });
    }, delay);
  }

  private getReconnectDelay(): number {
    // Exponential backoff with jitter
    const baseDelay = this.config.reconnectInterval;
    const exponentialDelay = baseDelay * Math.pow(2, this.connectionState.reconnectAttempts - 1);
    const maxDelay = baseDelay * 10;
    const delay = Math.min(exponentialDelay, maxDelay);
    const jitter = delay * 0.1 * Math.random();
    
    return delay + jitter;
  }

  private resubscribeChannels(): void {
    for (const channel of this.subscriptions.keys()) {
      this.sendMessage({
        id: this.generateMessageId(),
        type: 'subscribe',
        channel,
        data: {},
        timestamp: Date.now()
      });
    }
  }

  private flushPendingMessages(): void {
    const messages = [...this.pendingMessages];
    this.pendingMessages = [];

    messages.forEach(message => {
      try {
        this.sendMessage(message);
      } catch (error) {
        console.error('Failed to send pending message:', error);
        // Re-queue if send fails
        this.pendingMessages.push(message);
      }
    });
  }

  private updateConnectionState(updates: Partial<ConnectionState>): void {
    this.connectionState = { ...this.connectionState, ...updates };
    this.emit('stateChange', this.connectionState);
  }

  private decodeBinaryMessage(data: ArrayBuffer | Blob): WebSocketMessage {
    // Placeholder for binary message decoding
    // In production, would use proper binary protocol (e.g., Protocol Buffers)
    return {
      id: this.generateMessageId(),
      type: 'binary',
      data: data,
      timestamp: Date.now()
    };
  }

  private getWebSocketUrl(): string {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = process.env.VITE_WS_HOST || window.location.host;
    const path = process.env.VITE_WS_PATH || '/ws';
    
    return `${protocol}//${host}${path}`;
  }

  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateSubscriptionId(): string {
    return `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Export singleton instance
export const wsManager = WebSocketManager.getInstance();

// Export types
export type { WebSocketMessage, WebSocketSubscription, ConnectionState };