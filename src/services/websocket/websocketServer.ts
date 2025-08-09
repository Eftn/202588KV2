// WebSocket Server with Event Handling (Enhanced version)
// This builds upon the existing websocketService.ts with server-side capabilities

// Types
export interface WebSocketMessage {
  id: string;
  type: 'event' | 'command' | 'query' | 'response' | 'broadcast';
  channel?: string;
  event?: string;
  data?: any;
  timestamp: Date;
  userId?: string;
  correlationId?: string;
}

export interface WebSocketClient {
  id: string;
  userId?: string;
  roles?: string[];
  subscriptions: Set<string>;
  metadata: Record<string, any>;
  lastActivity: Date;
  connectionTime: Date;
}

export interface EventHandler {
  event: string;
  handler: (message: WebSocketMessage, client: WebSocketClient) => void | Promise<void>;
  options?: {
    requireAuth?: boolean;
    requiredRoles?: string[];
    rateLimit?: {
      maxRequests: number;
      windowMs: number;
    };
  };
}

export interface Channel {
  name: string;
  subscribers: Set<string>;
  options?: {
    persistent?: boolean;
    maxHistory?: number;
    requireAuth?: boolean;
    allowedRoles?: string[];
  };
  history: WebSocketMessage[];
}

// WebSocket Server Implementation
export class WebSocketServer {
  private static instance: WebSocketServer;
  private clients: Map<string, WebSocketClient> = new Map();
  private channels: Map<string, Channel> = new Map();
  private eventHandlers: Map<string, EventHandler[]> = new Map();
  private messageQueue: WebSocketMessage[] = [];
  private rateLimits: Map<string, RateLimitInfo> = new Map();
  private heartbeatInterval: any;
  
  private constructor() {
    this.initializeDefaultChannels();
    this.registerDefaultHandlers();
    this.startHeartbeat();
  }
  
  static getInstance(): WebSocketServer {
    if (!WebSocketServer.instance) {
      WebSocketServer.instance = new WebSocketServer();
    }
    return WebSocketServer.instance;
  }
  
  // Client Management
  addClient(clientId: string, metadata?: Partial<WebSocketClient>): WebSocketClient {
    const client: WebSocketClient = {
      id: clientId,
      userId: metadata?.userId,
      roles: metadata?.roles || [],
      subscriptions: new Set(),
      metadata: metadata?.metadata || {},
      lastActivity: new Date(),
      connectionTime: new Date()
    };
    
    this.clients.set(clientId, client);
    
    // Auto-subscribe to default channels
    this.subscribe(clientId, 'system');
    if (client.userId) {
      this.subscribe(clientId, `user:${client.userId}`);
    }
    
    // Broadcast connection event
    this.broadcast('system', {
      type: 'event',
      event: 'client.connected',
      data: { clientId, userId: client.userId }
    });
    
    return client;
  }
  
  removeClient(clientId: string): void {
    const client = this.clients.get(clientId);
    if (!client) return;
    
    // Unsubscribe from all channels
    for (const channel of client.subscriptions) {
      this.unsubscribe(clientId, channel);
    }
    
    this.clients.delete(clientId);
    
    // Broadcast disconnection event
    this.broadcast('system', {
      type: 'event',
      event: 'client.disconnected',
      data: { clientId, userId: client.userId }
    });
  }
  
  getClient(clientId: string): WebSocketClient | null {
    return this.clients.get(clientId) || null;
  }
  
  getClients(filter?: {
    userId?: string;
    role?: string;
    channel?: string;
  }): WebSocketClient[] {
    let clients = Array.from(this.clients.values());
    
    if (filter) {
      if (filter.userId) {
        clients = clients.filter(c => c.userId === filter.userId);
      }
      if (filter.role) {
        clients = clients.filter(c => c.roles?.includes(filter.role));
      }
      if (filter.channel) {
        clients = clients.filter(c => c.subscriptions.has(filter.channel));
      }
    }
    
    return clients;
  }
  
  // Channel Management
  createChannel(name: string, options?: Channel['options']): Channel {
    if (this.channels.has(name)) {
      throw new Error(`Channel ${name} already exists`);
    }
    
    const channel: Channel = {
      name,
      subscribers: new Set(),
      options,
      history: []
    };
    
    this.channels.set(name, channel);
    return channel;
  }
  
  deleteChannel(name: string): void {
    const channel = this.channels.get(name);
    if (!channel) return;
    
    // Unsubscribe all clients
    for (const clientId of channel.subscribers) {
      const client = this.clients.get(clientId);
      if (client) {
        client.subscriptions.delete(name);
      }
    }
    
    this.channels.delete(name);
  }
  
  subscribe(clientId: string, channelName: string): void {
    const client = this.clients.get(clientId);
    const channel = this.channels.get(channelName);
    
    if (!client) {
      throw new Error(`Client ${clientId} not found`);
    }
    
    if (!channel) {
      this.createChannel(channelName);
    }
    
    const targetChannel = this.channels.get(channelName)!;
    
    // Check permissions
    if (targetChannel.options?.requireAuth && !client.userId) {
      throw new Error('Authentication required for this channel');
    }
    
    if (targetChannel.options?.allowedRoles) {
      const hasRole = targetChannel.options.allowedRoles.some(role => 
        client.roles?.includes(role)
      );
      if (!hasRole) {
        throw new Error('Insufficient permissions for this channel');
      }
    }
    
    client.subscriptions.add(channelName);
    targetChannel.subscribers.add(clientId);
    
    // Send channel history if available
    if (targetChannel.history.length > 0) {
      const historyMessage: WebSocketMessage = {
        id: this.generateId(),
        type: 'event',
        event: 'channel.history',
        channel: channelName,
        data: targetChannel.history,
        timestamp: new Date()
      };
      
      this.sendToClient(clientId, historyMessage);
    }
  }
  
  unsubscribe(clientId: string, channelName: string): void {
    const client = this.clients.get(clientId);
    const channel = this.channels.get(channelName);
    
    if (client) {
      client.subscriptions.delete(channelName);
    }
    
    if (channel) {
      channel.subscribers.delete(clientId);
    }
  }
  
  // Message Handling
  async handleMessage(clientId: string, message: WebSocketMessage): Promise<void> {
    const client = this.clients.get(clientId);
    if (!client) {
      throw new Error(`Client ${clientId} not found`);
    }
    
    // Update activity
    client.lastActivity = new Date();
    
    // Check rate limits
    if (!this.checkRateLimit(clientId, message)) {
      this.sendToClient(clientId, {
        id: this.generateId(),
        type: 'response',
        event: 'error.rate_limit',
        correlationId: message.id,
        data: { error: 'Rate limit exceeded' },
        timestamp: new Date()
      });
      return;
    }
    
    // Process message based on type
    switch (message.type) {
      case 'event':
        await this.handleEvent(client, message);
        break;
      case 'command':
        await this.handleCommand(client, message);
        break;
      case 'query':
        await this.handleQuery(client, message);
        break;
      case 'broadcast':
        await this.handleBroadcast(client, message);
        break;
    }
  }
  
  private async handleEvent(client: WebSocketClient, message: WebSocketMessage): Promise<void> {
    const handlers = this.eventHandlers.get(message.event || '') || [];
    
    for (const handler of handlers) {
      // Check permissions
      if (handler.options?.requireAuth && !client.userId) {
        continue;
      }
      
      if (handler.options?.requiredRoles) {
        const hasRole = handler.options.requiredRoles.some(role => 
          client.roles?.includes(role)
        );
        if (!hasRole) continue;
      }
      
      try {
        await handler.handler(message, client);
      } catch (error) {
        console.error(`Error handling event ${message.event}:`, error);
        
        this.sendToClient(client.id, {
          id: this.generateId(),
          type: 'response',
          event: 'error.handler',
          correlationId: message.id,
          data: { 
            error: error instanceof Error ? error.message : 'Unknown error',
            event: message.event
          },
          timestamp: new Date()
        });
      }
    }
  }
  
  private async handleCommand(client: WebSocketClient, message: WebSocketMessage): Promise<void> {
    // Command handling logic
    const response: WebSocketMessage = {
      id: this.generateId(),
      type: 'response',
      correlationId: message.id,
      timestamp: new Date()
    };
    
    switch (message.event) {
      case 'subscribe':
        try {
          this.subscribe(client.id, message.data.channel);
          response.event = 'subscribed';
          response.data = { channel: message.data.channel };
        } catch (error) {
          response.event = 'error';
          response.data = { error: error instanceof Error ? error.message : 'Subscribe failed' };
        }
        break;
        
      case 'unsubscribe':
        this.unsubscribe(client.id, message.data.channel);
        response.event = 'unsubscribed';
        response.data = { channel: message.data.channel };
        break;
        
      case 'list_channels':
        response.event = 'channels';
        response.data = Array.from(client.subscriptions);
        break;
        
      default:
        response.event = 'error';
        response.data = { error: 'Unknown command' };
    }
    
    this.sendToClient(client.id, response);
  }
  
  private async handleQuery(client: WebSocketClient, message: WebSocketMessage): Promise<void> {
    // Query handling logic
    const response: WebSocketMessage = {
      id: this.generateId(),
      type: 'response',
      correlationId: message.id,
      timestamp: new Date()
    };
    
    switch (message.event) {
      case 'status':
        response.event = 'status';
        response.data = {
          connected: true,
          clientId: client.id,
          userId: client.userId,
          subscriptions: Array.from(client.subscriptions),
          connectionTime: client.connectionTime,
          lastActivity: client.lastActivity
        };
        break;
        
      case 'stats':
        response.event = 'stats';
        response.data = this.getStats();
        break;
        
      default:
        response.event = 'error';
        response.data = { error: 'Unknown query' };
    }
    
    this.sendToClient(client.id, response);
  }
  
  private async handleBroadcast(client: WebSocketClient, message: WebSocketMessage): Promise<void> {
    // Check if client can broadcast to channel
    const channel = message.channel || 'general';
    
    if (!client.subscriptions.has(channel)) {
      this.sendToClient(client.id, {
        id: this.generateId(),
        type: 'response',
        event: 'error',
        correlationId: message.id,
        data: { error: 'Not subscribed to channel' },
        timestamp: new Date()
      });
      return;
    }
    
    // Broadcast message
    const broadcastMessage: Omit<WebSocketMessage, 'id' | 'timestamp'> = {
      ...message,
      userId: client.userId
    };
    this.broadcast(channel, broadcastMessage, client.id);
  }
  
  // Event Registration
  on(event: string, handler: EventHandler['handler'], options?: EventHandler['options']): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    
    this.eventHandlers.get(event)!.push({
      event,
      handler,
      options
    });
  }
  
  off(event: string, handler?: EventHandler['handler']): void {
    if (!handler) {
      this.eventHandlers.delete(event);
      return;
    }
    
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      const filtered = handlers.filter(h => h.handler !== handler);
      if (filtered.length > 0) {
        this.eventHandlers.set(event, filtered);
      } else {
        this.eventHandlers.delete(event);
      }
    }
  }
  
  // Broadcasting
  broadcast(channel: string, message: Omit<WebSocketMessage, 'id' | 'timestamp'>, excludeClient?: string): void {
    const targetChannel = this.channels.get(channel);
    if (!targetChannel) return;
    
    const fullMessage: WebSocketMessage = {
      ...message,
      id: this.generateId(),
      channel,
      timestamp: new Date()
    };
    
    // Add to channel history
    if (targetChannel.options?.persistent) {
      targetChannel.history.push(fullMessage);
      
      // Limit history size
      const maxHistory = targetChannel.options.maxHistory || 100;
      if (targetChannel.history.length > maxHistory) {
        targetChannel.history = targetChannel.history.slice(-maxHistory);
      }
    }
    
    // Send to all subscribers
    for (const clientId of targetChannel.subscribers) {
      if (clientId !== excludeClient) {
        this.sendToClient(clientId, fullMessage);
      }
    }
  }
  
  sendToClient(clientId: string, message: WebSocketMessage): void {
    // In a real implementation, this would send via actual WebSocket connection
    // For now, we'll add to message queue
    this.messageQueue.push({
      ...message,
      userId: clientId
    });
    
    // Simulate sending
    console.log(`Sending to client ${clientId}:`, message);
  }
  
  // Rate Limiting
  private checkRateLimit(clientId: string, message: WebSocketMessage): boolean {
    const key = `${clientId}:${message.event || 'default'}`;
    const now = Date.now();
    
    let limitInfo = this.rateLimits.get(key);
    if (!limitInfo) {
      limitInfo = {
        requests: [],
        windowMs: 60000, // 1 minute default
        maxRequests: 100 // 100 requests per minute default
      };
      this.rateLimits.set(key, limitInfo);
    }
    
    // Clean old requests
    limitInfo.requests = limitInfo.requests.filter(time => 
      now - time < limitInfo!.windowMs
    );
    
    // Check limit
    if (limitInfo.requests.length >= limitInfo.maxRequests) {
      return false;
    }
    
    limitInfo.requests.push(now);
    return true;
  }
  
  // Statistics
  getStats(): {
    clients: number;
    channels: number;
    messages: number;
    uptime: number;
    memory: {
      clients: number;
      channels: number;
      messages: number;
    };
  } {
    const clientCount = this.clients.size;
    const channelCount = this.channels.size;
    const messageCount = this.messageQueue.length;
    
    return {
      clients: clientCount,
      channels: channelCount,
      messages: messageCount,
      uptime: Date.now() - (this.constructor as any).startTime,
      memory: {
        clients: clientCount * 1024, // Approximate
        channels: channelCount * 512,
        messages: messageCount * 256
      }
    };
  }
  
  // Private Methods
  private initializeDefaultChannels(): void {
    // System channel for server events
    this.createChannel('system', {
      persistent: true,
      maxHistory: 1000
    });
    
    // General channel for public messages
    this.createChannel('general', {
      persistent: true,
      maxHistory: 100
    });
    
    // Notifications channel
    this.createChannel('notifications', {
      requireAuth: true,
      persistent: false
    });
  }
  
  private registerDefaultHandlers(): void {
    // Ping handler
    this.on('ping', (message, client) => {
      this.sendToClient(client.id, {
        id: this.generateId(),
        type: 'event',
        event: 'pong',
        correlationId: message.id,
        timestamp: new Date()
      });
    });
    
    // Echo handler (for testing)
    this.on('echo', (message, client) => {
      this.sendToClient(client.id, {
        ...message,
        id: this.generateId(),
        event: 'echo.response',
        correlationId: message.id,
        timestamp: new Date()
      });
    });
  }
  
  private startHeartbeat(): void {
    // Send heartbeat to all clients every 30 seconds
    this.heartbeatInterval = setInterval(() => {
      const heartbeat: WebSocketMessage = {
        id: this.generateId(),
        type: 'event',
        event: 'heartbeat',
        data: { timestamp: new Date() },
        timestamp: new Date()
      };
      
      for (const client of this.clients.values()) {
        // Check for inactive clients
        const inactiveTime = Date.now() - client.lastActivity.getTime();
        if (inactiveTime > 5 * 60 * 1000) { // 5 minutes
          this.removeClient(client.id);
        } else {
          this.sendToClient(client.id, heartbeat);
        }
      }
    }, 30000);
  }
  
  private generateId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Cleanup
  destroy(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }
    
    // Disconnect all clients
    for (const clientId of this.clients.keys()) {
      this.removeClient(clientId);
    }
    
    this.channels.clear();
    this.eventHandlers.clear();
    this.messageQueue = [];
  }
}

// Supporting Types
interface RateLimitInfo {
  requests: number[];
  windowMs: number;
  maxRequests: number;
}

// Static start time
(WebSocketServer as any).startTime = Date.now();

// Export singleton instance
export const wsServer = WebSocketServer.getInstance();

// Export helper functions
export const createWSChannel = (name: string, options?: Channel['options']) =>
  wsServer.createChannel(name, options);

export const broadcastMessage = (channel: string, message: any) =>
  wsServer.broadcast(channel, {
    type: 'event',
    event: 'message',
    data: message
  });

export const onWSEvent = (event: string, handler: EventHandler['handler'], options?: EventHandler['options']) =>
  wsServer.on(event, handler, options);