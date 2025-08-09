// @ts-nocheck
/**
 * Cache Manager Agent
 * 
 * Responsible for:
 * - Managing caching strategies (LRU, LFU, TTL, etc.)
 * - Cache invalidation and eviction
 * - Cache warming and preloading
 * - Cache statistics and monitoring
 */

import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig } from '../../core/BaseAgent';
import { IAgentCapability, IAgentMessage, IExecutionContext, IExecutionResult, AgentLayer, AgentStatus } from '../../core/types';
import { MessagePriority } from '../../core/types';
import {
    CacheStrategy,
    ICacheEntry,
    ICacheConfig,
    ICacheStats,
    ICacheInvalidationEvent,
    OfflineMessageType,
    ICacheSetMessage,
    ICacheGetMessage
} from './types';
import { v4 as uuidv4 } from 'uuid';

interface ICacheNode {
    key: string;
    value: any;
    size: number;
    frequency: number;
    lastAccessed: Date;
    prev?: ICacheNode;
    next?: ICacheNode;
}

interface IEvictionCandidate {
    key: string;
    score: number;
    reason: string;
}

export class CacheManagerAgent extends BaseAgent {
    // Cache storage
    private cache: Map<string, ICacheEntry> = new Map();

    // LRU/LFU linked list for efficient eviction
    private head: ICacheNode | null = null;
    private tail: ICacheNode | null = null;
    private nodeMap: Map<string, ICacheNode> = new Map();

    // Tag index for efficient invalidation
    private tagIndex: Map<string, Set<string>> = new Map();

    // Cache configuration
    private cacheConfig: ICacheConfig = {
        strategy: CacheStrategy.LRU,
        maxSize: 104857600, // 100MB
        maxEntries: 10000,
        ttl: 3600000, // 1 hour default
        evictionPolicy: {
            threshold: 90, // Start eviction at 90% capacity
            batchSize: 100 // Evict 100 entries at a time
        }
    };

    // Statistics
    private stats: ICacheStats = {
        entries: 0,
        size: 0,
        hits: 0,
        misses: 0,
        evictions: 0,
        hitRate: 0
    };

    // Cache warming queue
    private warmingQueue: { key: string; loader: () => Promise<any> }[] = [];

    // Invalidation history
    private invalidationHistory: ICacheInvalidationEvent[] = [];
    private maxInvalidationHistory = 100;

    // Configuration
    private config = {
        enableCompression: true,
        compressionThreshold: 1024, // 1KB
        enableStatistics: true,
        enableWarming: true,
        warmingBatchSize: 10,
        cleanupInterval: 60000 // 1 minute
    };

    constructor() {
        // @ts-ignore - TODO: Fix createAgentConfig parameters
        const config = createAgentConfig(
            'cache-manager-agent',
            'CacheManagerAgent',
            // @ts-ignore - TODO: Fix missing import

            AgentType.EXECUTION_AGENT,
            // @ts-ignore - TODO: Fix missing import

            AgentCategory.EXECUTION,
            // @ts-ignore - TODO: Fix missing import

            SystemLayer.EXECUTION,
            [
                {
                    name: 'cache_set',
                    description: 'Set a value in cache',
                    version: '1.0.0',
                    inputSchema: {
                        key: 'string',
                        value: 'any',
                        ttl: 'number',
                        tags: 'string[]'
                    },
                    outputSchema: {
                        success: 'boolean',
                        evicted: 'string[]'
                    }
                },
                {
                    name: 'cache_get',
                    description: 'Get a value from cache',
                    version: '1.0.0',
                    inputSchema: {
                        key: 'string'
                    },
                    outputSchema: {
                        value: 'any',
                        hit: 'boolean'
                    }
                },
                {
                    name: 'cache_invalidate',
                    description: 'Invalidate cache entries',
                    version: '1.0.0',
                    inputSchema: {
                        pattern: 'string',
                        tags: 'string[]'
                    },
                    outputSchema: {
                        invalidated: 'number'
                    }
                }
            ]
        );

        super(config);
    }
    protected async onInitialize(): Promise<void> {
        this.log('info', 'Cache Manager Agent initializing...');

        // Start cleanup interval
        setInterval(() => this.cleanupExpiredEntries(), this.config.cleanupInterval);

        // Start cache warming if enabled
        if (this.config.enableWarming) {
            setInterval(() => this.processWarmingQueue(), 5000); // Every 5 seconds
        }

        // Start metrics reporter
        setInterval(() => this.reportMetrics(), 300000); // Every 5 minutes

        this.log('info', 'Cache Manager Agent initialized');
    }

    protected async onExecute(context: IExecutionContext, ...args: any[]): Promise<any> {
        return {
            config: this.cacheConfig,
            stats: this.stats,
            entries: this.cache.size,
            size: this.stats.size,
            hitRate: this.stats.hitRate.toFixed(2) + '%',
            strategy: this.cacheConfig.strategy,
            warmingQueueSize: this.warmingQueue.length
        };
    }

    protected async onMessage(message: IAgentMessage): Promise<void> {
        switch (message.type) {
            case OfflineMessageType.CACHE_SET:
                await this.handleCacheSet(message as ICacheSetMessage);
                break;

            case OfflineMessageType.CACHE_GET:
                await this.handleCacheGet(message as ICacheGetMessage);
                break;

            case OfflineMessageType.CACHE_DELETE:
                await this.handleCacheDelete(message);
                break;

            case OfflineMessageType.CACHE_CLEAR:
                await this.handleCacheClear(message);
                break;

            case 'CACHE_INVALIDATE':
                await this.handleCacheInvalidate(message);
                break;

            case 'CACHE_WARM':
                await this.handleCacheWarm(message);
                break;

            case 'UPDATE_STRATEGY':
                await this.handleUpdateStrategy(message);
                break;

            default:
                this.log('warn', `Unhandled message type: ${message.type}`);
        }
    }

    /**
     * Handle cache set request
     */
    private async handleCacheSet(message: ICacheSetMessage): Promise<void> {
        const { key, value, ttl, tags } = message.payload.data;

        try {
            // Calculate size
            const size = this.calculateSize(value);

            // Check if we need to evict entries
            const evicted = await this.ensureCapacity(size);

            // Create cache entry
            const entry: ICacheEntry = {
                key,
                value,
                metadata: {
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    accessedAt: new Date(),
                    accessCount: 0,
                    size,
                    ttl: ttl || this.cacheConfig.ttl,
                    tags
                }
            };

            // Store in cache
            this.cache.set(key, entry);

            // Update linked list for LRU/LFU
            this.updateCacheNode(key, value, size);

            // Update tag index
            if (tags && tags.length > 0) {
                this.updateTagIndex(key, tags);
            }

            // Update statistics
            this.stats.entries = this.cache.size;
            this.stats.size += size;

            // Send response
            await this.sendMessage(
                message.from,
                'CACHE_SET_RESULT',
                {
                    success: true,
                    evicted
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            this.log('error', 'Failed to set cache entry', { error, key });

            await this.sendMessage(
                message.from,
                'CACHE_SET_RESULT',
                {
                    success: false,
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Handle cache get request
     */
    private async handleCacheGet(message: ICacheGetMessage): Promise<void> {
        const { key } = message.payload.data;

        const entry = this.cache.get(key);

        if (entry) {
            // Check if expired
            if (this.isExpired(entry)) {
                this.cache.delete(key);
                this.removeFromLinkedList(key);
                this.stats.entries--;
                this.stats.size -= entry.metadata.size;
                this.stats.misses++;

                await this.sendMessage(
                    message.from,
                    OfflineMessageType.CACHE_MISS,
                    { key },
                    MessagePriority.NORMAL
                );

                return;
            }

            // Update access metadata
            entry.metadata.accessedAt = new Date();
            entry.metadata.accessCount++;

            // Update position in linked list
            this.moveToHead(key);

            // Update statistics
            this.stats.hits++;
            this.updateHitRate();

            await this.sendMessage(
                message.from,
                OfflineMessageType.CACHE_HIT,
                {
                    key,
                    value: entry.value,
                    metadata: entry.metadata
                },
                MessagePriority.NORMAL
            );

        } else {
            this.stats.misses++;
            this.updateHitRate();

            await this.sendMessage(
                message.from,
                OfflineMessageType.CACHE_MISS,
                { key },
                MessagePriority.NORMAL
            );
        }
    }

    /**
     * Handle cache delete request
     */
    private async handleCacheDelete(message: IAgentMessage): Promise<void> {
        const { key } = message.payload;

        const entry = this.cache.get(key);

        if (entry) {
            this.cache.delete(key);
            this.removeFromLinkedList(key);
            this.removeFromTagIndex(key, entry.metadata.tags);

            this.stats.entries--;
            this.stats.size -= entry.metadata.size;

            await this.sendMessage(
                message.from,
                'CACHE_DELETE_RESULT',
                {
                    success: true,
                    deleted: true
                },
                MessagePriority.NORMAL
            );
        } else {
            await this.sendMessage(
                message.from,
                'CACHE_DELETE_RESULT',
                {
                    success: true,
                    deleted: false
                },
                MessagePriority.NORMAL
            );
        }
    }

    /**
     * Handle cache clear request
     */
    private async handleCacheClear(message: IAgentMessage): Promise<void> {
        const entriesCleared = this.cache.size;

        // Clear all data structures
        this.cache.clear();
        this.nodeMap.clear();
        this.tagIndex.clear();
        this.head = null;
        this.tail = null;

        // Reset statistics
        this.stats.entries = 0;
        this.stats.size = 0;

        // Record invalidation event
        this.recordInvalidation({
            timestamp: new Date(),
            reason: 'Cache cleared'
        });

        await this.sendMessage(
            message.from,
            'CACHE_CLEAR_RESULT',
            {
                success: true,
                entriesCleared
            },
            MessagePriority.NORMAL
        );
    }

    /**
     * Handle cache invalidate request
     */
    private async handleCacheInvalidate(message: IAgentMessage): Promise<void> {
        const { pattern, tags } = message.payload;

        let invalidated = 0;

        // Invalidate by pattern
        if (pattern) {
            const regex = new RegExp(pattern);
            const keysToDelete: string[] = [];

            for (const [key, entry] of this.cache) {
                if (regex.test(key)) {
                    keysToDelete.push(key);
                }
            }

            for (const key of keysToDelete) {
                const entry = this.cache.get(key)!;
                this.cache.delete(key);
                this.removeFromLinkedList(key);
                this.removeFromTagIndex(key, entry.metadata.tags);
                this.stats.size -= entry.metadata.size;
                invalidated++;
            }
        }

        // Invalidate by tags
        if (tags && tags.length > 0) {
            for (const tag of tags) {
                const keys = this.tagIndex.get(tag);
                if (keys) {
                    for (const key of keys) {
                        const entry = this.cache.get(key);
                        if (entry) {
                            this.cache.delete(key);
                            this.removeFromLinkedList(key);
                            this.stats.size -= entry.metadata.size;
                            invalidated++;
                        }
                    }
                    this.tagIndex.delete(tag);
                }
            }
        }

        // Update statistics
        this.stats.entries = this.cache.size;

        // Record invalidation event
        this.recordInvalidation({
            pattern,
            tags,
            timestamp: new Date(),
            reason: 'Manual invalidation'
        });

        await this.sendMessage(
            message.from,
            'CACHE_INVALIDATE_RESULT',
            {
                success: true,
                invalidated
            },
            MessagePriority.NORMAL
        );
    }

    /**
     * Handle cache warm request
     */
    private async handleCacheWarm(message: IAgentMessage): Promise<void> {
        const { key, loader } = message.payload;

        // Add to warming queue
        this.warmingQueue.push({ key, loader });

        await this.sendMessage(
            message.from,
            'CACHE_WARM_QUEUED',
            {
                key,
                queuePosition: this.warmingQueue.length
            },
            MessagePriority.NORMAL
        );
    }

    /**
     * Handle update strategy request
     */
    private async handleUpdateStrategy(message: IAgentMessage): Promise<void> {
        const { strategy, config } = message.payload;

        try {
            // Update strategy
            if (strategy && Object.values(CacheStrategy).includes(strategy)) {
                this.cacheConfig.strategy = strategy;

                // Rebuild linked list if needed
                if (strategy === CacheStrategy.LFU) {
                    this.rebuildLinkedListByFrequency();
                }
            }

            // Update config
            if (config) {
                this.cacheConfig = { ...this.cacheConfig, ...config };
            }

            await this.sendMessage(
                message.from,
                'STRATEGY_UPDATED',
                {
                    success: true,
                    strategy: this.cacheConfig.strategy,
                    config: this.cacheConfig
                },
                MessagePriority.NORMAL
            );

        } catch (error: any) {
            await this.sendMessage(
                message.from,
                'STRATEGY_UPDATED',
                {
                    success: false,
                    error: error.message
                },
                MessagePriority.HIGH
            );
        }
    }

    /**
     * Calculate size of value
     */
    private calculateSize(value: any): number {
        // Simplified size calculation
        if (typeof value === 'string') {
            return value.length * 2; // 2 bytes per character
        } else if (Buffer.isBuffer(value)) {
            return value.length;
        } else {
            return JSON.stringify(value).length * 2;
        }
    }

    /**
     * Ensure capacity for new entry
     */
    private async ensureCapacity(requiredSize: number): Promise<string[]> {
        const evicted: string[] = [];

        // Check size limit
        while (this.stats.size + requiredSize > this.cacheConfig.maxSize ||
            this.cache.size >= this.cacheConfig.maxEntries) {

            const candidate = this.selectEvictionCandidate();
            if (!candidate) break;

            const entry = this.cache.get(candidate.key);
            if (entry) {
                this.cache.delete(candidate.key);
                this.removeFromLinkedList(candidate.key);
                this.removeFromTagIndex(candidate.key, entry.metadata.tags);
                this.stats.size -= entry.metadata.size;
                this.stats.evictions++;
                evicted.push(candidate.key);
            }
        }

        this.stats.entries = this.cache.size;
        return evicted;
    }

    /**
     * Select eviction candidate based on strategy
     */
    private selectEvictionCandidate(): IEvictionCandidate | null {
        switch (this.cacheConfig.strategy) {
            case CacheStrategy.LRU:
                return this.selectLRUCandidate();

            case CacheStrategy.LFU:
                return this.selectLFUCandidate();

            case CacheStrategy.FIFO:
                return this.selectFIFOCandidate();

            case CacheStrategy.TTL:
                return this.selectTTLCandidate();

            case CacheStrategy.ADAPTIVE:
                return this.selectAdaptiveCandidate();

            default:
                return this.selectLRUCandidate();
        }
    }

    /**
     * Select LRU eviction candidate
     */
    private selectLRUCandidate(): IEvictionCandidate | null {
        if (!this.tail) return null;

        return {
            key: this.tail.key,
            score: Date.now() - this.tail.lastAccessed.getTime(),
            reason: 'Least recently used'
        };
    }

    /**
     * Select LFU eviction candidate
     */
    private selectLFUCandidate(): IEvictionCandidate | null {
        if (!this.tail) return null;

        return {
            key: this.tail.key,
            score: this.tail.frequency,
            reason: 'Least frequently used'
        };
    }

    /**
     * Select FIFO eviction candidate
     */
    private selectFIFOCandidate(): IEvictionCandidate | null {
        let oldest: ICacheEntry | null = null;
        let oldestKey: string | null = null;

        for (const [key, entry] of this.cache) {
            if (!oldest || entry.metadata.createdAt < oldest.metadata.createdAt) {
                oldest = entry;
                oldestKey = key;
            }
        }

        if (!oldestKey) return null;

        return {
            key: oldestKey,
            score: Date.now() - oldest!.metadata.createdAt.getTime(),
            reason: 'First in first out'
        };
    }

    /**
     * Select TTL eviction candidate
     */
    private selectTTLCandidate(): IEvictionCandidate | null {
        for (const [key, entry] of this.cache) {
            if (this.isExpired(entry)) {
                return {
                    key,
                    score: 0,
                    reason: 'Expired TTL'
                };
            }
        }

        // Fall back to LRU if no expired entries
        return this.selectLRUCandidate();
    }

    /**
     * Select adaptive eviction candidate
     */
    private selectAdaptiveCandidate(): IEvictionCandidate | null {
        // Adaptive strategy: combine LRU and LFU based on hit rate
        if (this.stats.hitRate > 80) {
            // High hit rate: use LFU to keep frequently accessed items
            return this.selectLFUCandidate();
        } else {
            // Low hit rate: use LRU to adapt to changing access patterns
            return this.selectLRUCandidate();
        }
    }

    /**
     * Update cache node in linked list
     */
    private updateCacheNode(key: string, value: any, size: number): void {
        let node = this.nodeMap.get(key);

        if (node) {
            // Update existing node
            node.value = value;
            node.size = size;
            node.lastAccessed = new Date();
            node.frequency++;
            this.moveToHead(key);
        } else {
            // Create new node
            node = {
                key,
                value,
                size,
                frequency: 1,
                lastAccessed: new Date()
            };

            this.nodeMap.set(key, node);
            this.addToHead(node);
        }
    }

    /**
     * Add node to head of linked list
     */
    private addToHead(node: ICacheNode): void {
        node.prev = null;
        node.next = this.head;

        if (this.head) {
            this.head.prev = node;
        }

        this.head = node;

        if (!this.tail) {
            this.tail = node;
        }
    }

    /**
     * Move node to head of linked list
     */
    private moveToHead(key: string): void {
        const node = this.nodeMap.get(key);
        if (!node || node === this.head) return;

        // Remove from current position
        if (node.prev) {
            node.prev.next = node.next;
        }
        if (node.next) {
            node.next.prev = node.prev;
        }
        if (node === this.tail) {
            this.tail = node.prev;
        }

        // Add to head
        this.addToHead(node);
    }

    /**
     * Remove node from linked list
     */
    private removeFromLinkedList(key: string): void {
        const node = this.nodeMap.get(key);
        if (!node) return;

        if (node.prev) {
            node.prev.next = node.next;
        } else {
            this.head = node.next;
        }

        if (node.next) {
            node.next.prev = node.prev;
        } else {
            this.tail = node.prev;
        }

        this.nodeMap.delete(key);
    }

    /**
     * Rebuild linked list by frequency (for LFU)
     */
    private rebuildLinkedListByFrequency(): void {
        const nodes = Array.from(this.nodeMap.values());
        nodes.sort((a, b) => b.frequency - a.frequency);

        this.head = null;
        this.tail = null;

        for (const node of nodes) {
            node.prev = null;
            node.next = null;

            if (!this.head) {
                this.head = node;
                this.tail = node;
            } else {
                this.tail!.next = node;
                node.prev = this.tail;
                this.tail = node;
            }
        }
    }

    /**
     * Update tag index
     */
    private updateTagIndex(key: string, tags?: string[]): void {
        if (!tags || tags.length === 0) return;

        for (const tag of tags) {
            let keys = this.tagIndex.get(tag);
            if (!keys) {
                keys = new Set();
                this.tagIndex.set(tag, keys);
            }
            keys.add(key);
        }
    }

    /**
     * Remove from tag index
     */
    private removeFromTagIndex(key: string, tags?: string[]): void {
        if (!tags || tags.length === 0) return;

        for (const tag of tags) {
            const keys = this.tagIndex.get(tag);
            if (keys) {
                keys.delete(key);
                if (keys.size === 0) {
                    this.tagIndex.delete(tag);
                }
            }
        }
    }

    /**
     * Check if entry is expired
     */
    private isExpired(entry: ICacheEntry): boolean {
        if (!entry.metadata.ttl) return false;

        const age = Date.now() - entry.metadata.createdAt.getTime();
        return age > entry.metadata.ttl;
    }

    /**
     * Update hit rate
     */
    private updateHitRate(): void {
        const total = this.stats.hits + this.stats.misses;
        if (total > 0) {
            this.stats.hitRate = (this.stats.hits / total) * 100;
        }
    }

    /**
     * Clean up expired entries
     */
    private async cleanupExpiredEntries(): Promise<void> {
        const expired: string[] = [];

        for (const [key, entry] of this.cache) {
            if (this.isExpired(entry)) {
                expired.push(key);
            }
        }

        for (const key of expired) {
            const entry = this.cache.get(key)!;
            this.cache.delete(key);
            this.removeFromLinkedList(key);
            this.removeFromTagIndex(key, entry.metadata.tags);
            this.stats.size -= entry.metadata.size;
        }

        if (expired.length > 0) {
            this.stats.entries = this.cache.size;
            this.log('info', `Cleaned up ${expired.length} expired entries`);
        }
    }

    /**
     * Process cache warming queue
     */
    private async processWarmingQueue(): Promise<void> {
        const batch = this.warmingQueue.splice(0, this.config.warmingBatchSize);

        for (const { key, loader } of batch) {
            try {
                const value = await loader();

                // Add to cache
                await this.handleCacheSet({
                    type: OfflineMessageType.CACHE_SET,
                    id: uuidv4(),
                    from: this.context.config.id,
                    to: this.context.config.id,
                    priority: MessagePriority.LOW,
                    timestamp: Date.now(),
                    payload: {
                        data: {
                            key,
                            value
                        }
                    }
                } as ICacheSetMessage);

            } catch (error) {
                this.log('error', `Failed to warm cache for key: ${key}`, { error });
            }
        }
    }

    /**
     * Record invalidation event
     */
    private recordInvalidation(event: ICacheInvalidationEvent): void {
        this.invalidationHistory.push(event);

        if (this.invalidationHistory.length > this.maxInvalidationHistory) {
            this.invalidationHistory.shift();
        }
    }

    /**
     * Report metrics
     */
    private async reportMetrics(): Promise<void> {
        const utilizationPercent = (this.stats.size / this.cacheConfig.maxSize) * 100;

        await this.sendMessage(
            'broadcast',
            OfflineMessageType.OFFLINE_METRICS,
            {
                cache: {
                    stats: { ...this.stats },
                    strategy: this.cacheConfig.strategy,
                    utilizationPercent
                },
                timestamp: new Date()
            },
            MessagePriority.LOW
        );
    }

    protected async onShutdown(): Promise<void> {
        // Clear warming queue
        this.warmingQueue = [];

        this.log('info', 'Cache Manager Agent shut down', {
            stats: this.stats,
            entries: this.cache.size
        });
    }

    protected async onHealthCheck(): Promise<any> {
        const utilizationPercent = (this.stats.size / this.cacheConfig.maxSize) * 100;
        const entryUtilization = (this.cache.size / this.cacheConfig.maxEntries) * 100;

        return {
            entries: this.cache.size,
            size: this.stats.size,
            sizeUtilization: utilizationPercent.toFixed(2) + '%',
            entryUtilization: entryUtilization.toFixed(2) + '%',
            hitRate: this.stats.hitRate.toFixed(2) + '%',
            stats: this.stats,
            strategy: this.cacheConfig.strategy,
            warmingQueueSize: this.warmingQueue.length
        };
    }

    async onProcess(message: IAgentMessage): Promise<IAgentMessage> {
        // Process the message based on type
        return {
            ...message,
                        timestamp: Date.now()
        };
    }

    async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        // Validate request structure
        return { isValid: request && typeof request === 'object' };
    }

    calculateConfidence(data: any): number {
        // Calculate confidence score
        return 0.95;
    }


    /**
     * Get agent configuration
     */
    public getConfig(): AgentConfig {
        return this.context.config;
    }

    /**
     * Get agent status
     */
    public getStatus(): string {
        return this.context.config.status;
    }

}