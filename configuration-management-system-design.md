# ClaimIQ Configuration Management System Design

## Executive Summary

This document presents a comprehensive design for ClaimIQ's Configuration Management System, enabling dynamic platform transformation by eliminating hard-coded data. The system provides hierarchical, role-based, and environment-specific configurations with real-time updates, version control, and seamless integration with the Agent Orchestration Infrastructure.

## 1. System Architecture Overview

### 1.1 High-Level Architecture

```mermaid
graph TB
    subgraph Configuration Sources
        UI[Configuration UI]
        API[REST API]
        CLI[CLI Tool]
        GIT[Git Repository]
    end
    
    subgraph Configuration Service
        CS[Config Server]
        CV[Config Validator]
        CE[Config Engine]
        CC[Config Cache]
        CD[Config Distributor]
    end
    
    subgraph Storage Layer
        PG[(PostgreSQL)]
        RD[(Redis Cache)]
        S3[(S3 Backup)]
    end
    
    subgraph Consumers
        AG[Agents]
        WF[Workflows]
        SV[Services]
        UI2[UI Components]
    end
    
    UI --> CS
    API --> CS
    CLI --> CS
    GIT --> CS
    
    CS --> CV
    CS --> CE
    CE --> CC
    CE --> CD
    
    CS --> PG
    CC --> RD
    CS --> S3
    
    CD --> AG
    CD --> WF
    CD --> SV
    CD --> UI2
```

### 1.2 Core Components

```typescript
interface ConfigurationService {
  // Core functionality
  engine: ConfigurationEngine;
  validator: ConfigurationValidator;
  storage: ConfigurationStorage;
  cache: ConfigurationCache;
  distributor: ConfigurationDistributor;
  
  // Supporting services
  versionControl: VersionControlService;
  auditLogger: AuditService;
  encryptionService: EncryptionService;
  notificationService: NotificationService;
}
```

## 2. Configuration Schema Architecture

### 2.1 Hierarchical Configuration Structure

```yaml
# Root Configuration Schema
configuration:
  version: "1.0.0"
  metadata:
    created_at: "2025-01-01T00:00:00Z"
    created_by: "system"
    description: "Root configuration for ClaimIQ platform"
  
  # Global configurations
  global:
    platform:
      name: "ClaimIQ"
      version: "2.0.0"
      features:
        ai_agents: true
        real_time_processing: true
        multi_tenancy: true
    
    api:
      base_url: "${ENV_API_URL}"
      timeout: 30000
      retry_config:
        max_attempts: 3
        backoff_multiplier: 2
    
    security:
      encryption:
        algorithm: "AES-256-GCM"
        key_rotation_days: 90
      authentication:
        jwt_expiry: "24h"
        mfa_required: true
  
  # Organization-specific overrides
  organizations:
    - id: "org_001"
      name: "Healthcare Corp"
      overrides:
        api:
          timeout: 60000  # Longer timeout for this org
        features:
          custom_workflows: true
          advanced_analytics: true
  
  # Environment-specific configurations
  environments:
    development:
      api:
        base_url: "http://localhost:3001"
        debug_mode: true
      features:
        hot_reload: true
        mock_data: true
    
    staging:
      api:
        base_url: "https://staging-api.claimiq.com"
        debug_mode: false
      features:
        hot_reload: false
        mock_data: false
    
    production:
      api:
        base_url: "https://api.claimiq.com"
        debug_mode: false
      features:
        hot_reload: false
        mock_data: false
  
  # Role-based configurations
  roles:
    executive:
      dashboards:
        default: "revenue-intelligence"
        available: ["revenue-intelligence", "analytics", "reports"]
      features:
        export_data: true
        modify_workflows: false
    
    analyst:
      dashboards:
        default: "claims-trends"
        available: ["claims-trends", "ai-control", "analytics"]
      features:
        export_data: true
        modify_workflows: true
  
  # Agent-specific configurations
  agents:
    claim_validator:
      enabled: true
      version: "2.1.0"
      parameters:
        confidence_threshold: 0.85
        max_processing_time: 5000
        retry_attempts: 3
      resources:
        cpu: "1000m"
        memory: "2Gi"
    
    fraud_detector:
      enabled: true
      version: "1.8.0"
      parameters:
        sensitivity: "high"
        ml_model: "fraud_detection_v3"
        batch_size: 100
  
  # Feature flags
  feature_flags:
    new_ui_design:
      enabled: false
      rollout_percentage: 0
      target_groups: ["beta_testers"]
    
    ai_recommendations:
      enabled: true
      rollout_percentage: 100
      config:
        min_confidence: 0.7
        max_suggestions: 5
```

### 2.2 Configuration Schema Definition

```typescript
// JSON Schema for configuration validation
const configurationSchema = {
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["version", "metadata", "global"],
  "properties": {
    "version": {
      "type": "string",
      "pattern": "^\\d+\\.\\d+\\.\\d+$"
    },
    "metadata": {
      "type": "object",
      "required": ["created_at", "created_by"],
      "properties": {
        "created_at": { "type": "string", "format": "date-time" },
        "created_by": { "type": "string" },
        "description": { "type": "string" }
      }
    },
    "global": {
      "type": "object",
      "properties": {
        "platform": { "$ref": "#/definitions/platformConfig" },
        "api": { "$ref": "#/definitions/apiConfig" },
        "security": { "$ref": "#/definitions/securityConfig" }
      }
    },
    "organizations": {
      "type": "array",
      "items": { "$ref": "#/definitions/organizationConfig" }
    },
    "environments": {
      "type": "object",
      "patternProperties": {
        "^(development|staging|production|custom_.+)$": {
          "$ref": "#/definitions/environmentConfig"
        }
      }
    },
    "roles": {
      "type": "object",
      "additionalProperties": { "$ref": "#/definitions/roleConfig" }
    },
    "agents": {
      "type": "object",
      "additionalProperties": { "$ref": "#/definitions/agentConfig" }
    },
    "feature_flags": {
      "type": "object",
      "additionalProperties": { "$ref": "#/definitions/featureFlagConfig" }
    }
  }
};
```

## 3. Configuration Storage & Versioning

### 3.1 Database Schema

```sql
-- Main configuration table
CREATE TABLE configurations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(500) NOT NULL,
    value JSONB NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    environment VARCHAR(50),
    organization_id VARCHAR(100),
    role VARCHAR(100),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_by VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    UNIQUE(key, environment, organization_id, role, version)
);

-- Configuration history for versioning
CREATE TABLE configuration_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    configuration_id UUID REFERENCES configurations(id),
    key VARCHAR(500) NOT NULL,
    value JSONB NOT NULL,
    version INTEGER NOT NULL,
    change_type VARCHAR(50) NOT NULL, -- 'CREATE', 'UPDATE', 'DELETE'
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    changed_by VARCHAR(255) NOT NULL,
    change_reason TEXT,
    rollback_from_version INTEGER,
    diff JSONB -- Stores the diff between versions
);

-- Feature flags table
CREATE TABLE feature_flags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    enabled BOOLEAN DEFAULT false,
    rollout_percentage INTEGER DEFAULT 0,
    target_groups TEXT[],
    conditions JSONB DEFAULT '{}',
    config JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP
);

-- Configuration dependencies
CREATE TABLE configuration_dependencies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_config_id UUID REFERENCES configurations(id),
    dependent_config_id UUID REFERENCES configurations(id),
    dependency_type VARCHAR(50), -- 'REQUIRES', 'CONFLICTS', 'OVERRIDES'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(source_config_id, dependent_config_id)
);

-- Audit trail
CREATE TABLE configuration_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50) NOT NULL,
    resource_id VARCHAR(255) NOT NULL,
    actor VARCHAR(255) NOT NULL,
    actor_type VARCHAR(50) NOT NULL, -- 'USER', 'SYSTEM', 'API'
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address INET,
    user_agent TEXT,
    changes JSONB,
    result VARCHAR(50), -- 'SUCCESS', 'FAILURE'
    error_message TEXT
);

-- Indexes for performance
CREATE INDEX idx_configurations_key ON configurations(key);
CREATE INDEX idx_configurations_env_org ON configurations(environment, organization_id);
CREATE INDEX idx_configurations_active ON configurations(is_active);
CREATE INDEX idx_configuration_history_config_id ON configuration_history(configuration_id);
CREATE INDEX idx_feature_flags_enabled ON feature_flags(enabled);
CREATE INDEX idx_audit_log_timestamp ON configuration_audit_log(timestamp);
CREATE INDEX idx_audit_log_actor ON configuration_audit_log(actor);
```

### 3.2 Version Control Implementation

```typescript
interface VersionControl {
  // Version management
  createVersion(config: Configuration): Promise<ConfigVersion>;
  getVersion(key: string, version: number): Promise<Configuration>;
  listVersions(key: string): Promise<ConfigVersion[]>;
  
  // Rollback functionality
  rollback(key: string, targetVersion: number): Promise<Configuration>;
  rollbackWithValidation(key: string, targetVersion: number): Promise<RollbackResult>;
  
  // Diff and merge
  diff(v1: Configuration, v2: Configuration): Promise<ConfigDiff>;
  merge(base: Configuration, changes: ConfigChange[]): Promise<Configuration>;
  
  // Branching (for testing)
  createBranch(name: string, baseVersion?: number): Promise<ConfigBranch>;
  mergeBranch(branchName: string, strategy: MergeStrategy): Promise<MergeResult>;
}

class ConfigurationVersionControl implements VersionControl {
  async createVersion(config: Configuration): Promise<ConfigVersion> {
    const version = await this.getNextVersion(config.key);
    
    // Store in history
    await this.db.query(`
      INSERT INTO configuration_history 
      (configuration_id, key, value, version, change_type, changed_by, diff)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `, [config.id, config.key, config.value, version, 'UPDATE', config.updatedBy, this.calculateDiff(config)]);
    
    // Update main configuration
    await this.db.query(`
      UPDATE configurations 
      SET version = $1, value = $2, updated_at = NOW(), updated_by = $3
      WHERE id = $4
    `, [version, config.value, config.updatedBy, config.id]);
    
    return { version, timestamp: new Date(), id: config.id };
  }
  
  async rollback(key: string, targetVersion: number): Promise<Configuration> {
    // Validate target version exists
    const historicalConfig = await this.getVersion(key, targetVersion);
    if (!historicalConfig) {
      throw new Error(`Version ${targetVersion} not found for key ${key}`);
    }
    
    // Create new version with historical value
    const newVersion = await this.createVersion({
      ...historicalConfig,
      rollbackFromVersion: targetVersion
    });
    
    // Emit rollback event
    await this.eventBus.emit('config:rollback', {
      key,
      fromVersion: await this.getCurrentVersion(key),
      toVersion: targetVersion,
      newVersion: newVersion.version
    });
    
    return historicalConfig;
  }
}
```

## 4. Dynamic Configuration Engine

### 4.1 Hot Reload Architecture

```typescript
interface ConfigurationEngine {
  // Core engine functionality
  load(key: string, context: ConfigContext): Promise<Configuration>;
  reload(key: string): Promise<void>;
  watch(key: string, callback: ConfigChangeCallback): Subscription;
  
  // Batch operations
  loadBatch(keys: string[], context: ConfigContext): Promise<Map<string, Configuration>>;
  reloadAll(): Promise<void>;
  
  // Context resolution
  resolveValue(value: any, context: ConfigContext): Promise<any>;
  interpolateVariables(config: Configuration): Promise<Configuration>;
}

class DynamicConfigurationEngine implements ConfigurationEngine {
  private cache: ConfigurationCache;
  private watchers: Map<string, Set<ConfigChangeCallback>>;
  private reloadDebouncer: Debouncer;
  
  constructor(
    private storage: ConfigurationStorage,
    private validator: ConfigurationValidator,
    private distributor: ConfigurationDistributor
  ) {
    this.cache = new RedisConfigCache();
    this.watchers = new Map();
    this.reloadDebouncer = new Debouncer(100); // 100ms debounce
  }
  
  async load(key: string, context: ConfigContext): Promise<Configuration> {
    // Check cache first
    const cacheKey = this.buildCacheKey(key, context);
    const cached = await this.cache.get(cacheKey);
    if (cached && !this.isExpired(cached)) {
      return cached;
    }
    
    // Load from storage with context resolution
    const config = await this.loadWithContext(key, context);
    
    // Validate configuration
    await this.validator.validate(config);
    
    // Cache the result
    await this.cache.set(cacheKey, config, this.getCacheTTL(config));
    
    return config;
  }
  
  async reload(key: string): Promise<void> {
    // Debounce rapid reloads
    await this.reloadDebouncer.debounce(key, async () => {
      // Clear cache
      await this.cache.invalidate(key);
      
      // Reload all contexts
      const contexts = await this.getActiveContexts(key);
      for (const context of contexts) {
        const config = await this.load(key, context);
        
        // Notify watchers
        const callbacks = this.watchers.get(key) || new Set();
        for (const callback of callbacks) {
          callback(config, context);
        }
      }
      
      // Distribute updates
      await this.distributor.distribute(key, contexts);
    });
  }
  
  private async loadWithContext(key: string, context: ConfigContext): Promise<Configuration> {
    // Load base configuration
    let config = await this.storage.get(key);
    
    // Apply environment overrides
    if (context.environment) {
      const envConfig = await this.storage.get(`${key}.env.${context.environment}`);
      config = this.mergeConfigs(config, envConfig);
    }
    
    // Apply organization overrides
    if (context.organizationId) {
      const orgConfig = await this.storage.get(`${key}.org.${context.organizationId}`);
      config = this.mergeConfigs(config, orgConfig);
    }
    
    // Apply role overrides
    if (context.role) {
      const roleConfig = await this.storage.get(`${key}.role.${context.role}`);
      config = this.mergeConfigs(config, roleConfig);
    }
    
    // Resolve variables and references
    config = await this.resolveValue(config.value, context);
    
    return config;
  }
}
```

### 4.2 Configuration Validation Framework

```typescript
interface ConfigurationValidator {
  validate(config: Configuration): Promise<ValidationResult>;
  validateSchema(value: any, schema: JsonSchema): Promise<ValidationResult>;
  registerCustomValidator(type: string, validator: CustomValidator): void;
}

class ConfigValidator implements ConfigurationValidator {
  private schemaValidator: Ajv;
  private customValidators: Map<string, CustomValidator>;
  
  constructor() {
    this.schemaValidator = new Ajv({ 
      allErrors: true,
      validateFormats: true
    });
    this.customValidators = new Map();
    
    // Register built-in validators
    this.registerBuiltInValidators();
  }
  
  async validate(config: Configuration): Promise<ValidationResult> {
    const errors: ValidationError[] = [];
    
    // Schema validation
    if (config.schema) {
      const schemaResult = await this.validateSchema(config.value, config.schema);
      errors.push(...schemaResult.errors);
    }
    
    // Type-specific validation
    if (config.type && this.customValidators.has(config.type)) {
      const validator = this.customValidators.get(config.type)!;
      const customResult = await validator.validate(config.value, config);
      errors.push(...customResult.errors);
    }
    
    // Cross-field validation
    const crossFieldErrors = await this.validateCrossFields(config);
    errors.push(...crossFieldErrors);
    
    // Dependency validation
    const dependencyErrors = await this.validateDependencies(config);
    errors.push(...dependencyErrors);
    
    return {
      valid: errors.length === 0,
      errors,
      warnings: await this.checkWarnings(config)
    };
  }
  
  private registerBuiltInValidators() {
    // URL validator
    this.registerCustomValidator('url', {
      validate: async (value: string) => {
        try {
          new URL(value);
          return { valid: true, errors: [] };
        } catch {
          return { 
            valid: false, 
            errors: [{ path: '', message: 'Invalid URL format' }] 
          };
        }
      }
    });
    
    // Cron expression validator
    this.registerCustomValidator('cron', {
      validate: async (value: string) => {
        const cronRegex = /^(\*|([0-9]|1[0-9]|2[0-9]|3[0-9]|4[0-9]|5[0-9])|\*\/([0-9]|1[0-9]|2[0-9]|3[0-9]|4[0-9]|5[0-9])) (\*|([0-9]|1[0-9]|2[0-3])|\*\/([0-9]|1[0-9]|2[0-3])) (\*|([1-9]|1[0-9]|2[0-9]|3[0-1])|\*\/([1-9]|1[0-9]|2[0-9]|3[0-1])) (\*|([1-9]|1[0-2])|\*\/([1-9]|1[0-2])) (\*|([0-6])|\*\/([0-6]))$/;
        
        return {
          valid: cronRegex.test(value),
          errors: cronRegex.test(value) ? [] : [{ path: '', message: 'Invalid cron expression' }]
        };
      }
    });
  }
}
```

## 5. Configuration Distribution

### 5.1 Real-time Distribution via WebSocket

```typescript
interface ConfigurationDistributor {
  distribute(key: string, contexts: ConfigContext[]): Promise<void>;
  subscribe(pattern: string, handler: ConfigUpdateHandler): Subscription;
  broadcast(update: ConfigUpdate): Promise<void>;
}

class WebSocketConfigDistributor implements ConfigurationDistributor {
  private io: Server;
  private subscribers: Map<string, Set<Socket>>;
  private compressionService: CompressionService;
  
  constructor(server: HttpServer) {
    this.io = new Server(server, {
      cors: { origin: '*' },
      transports: ['websocket', 'polling']
    });
    
    this.subscribers = new Map();
    this.compressionService = new CompressionService();
    
    this.setupHandlers();
  }
  
  private setupHandlers() {
    this.io.on('connection', (socket) => {
      console.log(`Client connected: ${socket.id}`);
      
      // Handle subscription
      socket.on('subscribe', async (data: SubscribeRequest) => {
        const { patterns, context } = data;
        
        // Validate subscription request
        if (!await this.validateSubscription(socket, patterns, context)) {
          socket.emit('error', { message: 'Invalid subscription request' });
          return;
        }
        
        // Add to subscribers
        for (const pattern of patterns) {
          if (!this.subscribers.has(pattern)) {
            this.subscribers.set(pattern, new Set());
          }
          this.subscribers.get(pattern)!.add(socket);
          
          // Join room for efficient broadcasting
          socket.join(`config:${pattern}`);
        }
        
        // Send initial configuration
        await this.sendInitialConfigs(socket, patterns, context);
      });
      
      // Handle unsubscribe
      socket.on('unsubscribe', (patterns: string[]) => {
        for (const pattern of patterns) {
          this.subscribers.get(pattern)?.delete(socket);
          socket.leave(`config:${pattern}`);
        }
      });
      
      // Handle disconnect
      socket.on('disconnect', () => {
        // Remove from all subscriptions
        for (const [pattern, sockets] of this.subscribers) {
          sockets.delete(socket);
        }
      });
    });
  }
  
  async distribute(key: string, contexts: ConfigContext[]): Promise<void> {
    // Find matching subscribers
    const matchingPatterns = this.findMatchingPatterns(key);
    
    for (const pattern of matchingPatterns) {
      const room = `config:${pattern}`;
      
      // Prepare update for each context
      for (const context of contexts) {
        const config = await this.loadConfig(key, context);
        const update: ConfigUpdate = {
          key,
          value: config.value,
          version: config.version,
          context,
          timestamp: new Date().toISOString()
        };
        
        // Compress if large
        const payload = await this.preparePayload(update);
        
        // Emit to room with context filtering
        this.io.to(room).emit('config:update', payload);
      }
    }
  }
  
  private async preparePayload(update: ConfigUpdate): Promise<any> {
    const size = JSON.stringify(update).length;
    
    // Compress if larger than 10KB
    if (size > 10240) {
      return {
        compressed: true,
        data: await this.compressionService.compress(update),
        originalSize: size
      };
    }
    
    return update;
  }
}
```

### 5.2 Configuration Synchronization

```typescript
interface ConfigSyncService {
  sync(source: string, target: string): Promise<SyncResult>;
  syncBatch(configs: ConfigSyncRequest[]): Promise<BatchSyncResult>;
  resolveConflicts(conflicts: ConfigConflict[]): Promise<ConflictResolution[]>;
}

class ConfigurationSyncService implements ConfigSyncService {
  private syncQueue: Queue<SyncJob>;
  private conflictResolver: ConflictResolver;
  
  constructor(
    private storage: ConfigurationStorage,
    private validator: ConfigurationValidator
  ) {
    this.syncQueue = new Queue('config-sync', {
      concurrency: 10,
      retries: 3
    });
    
    this.conflictResolver = new ConflictResolver();
  }
  
  async sync(source: string, target: string): Promise<SyncResult> {
    const job = await this.syncQueue.add({
      type: 'sync',
      source,
      target,
      timestamp: new Date()
    });
    
    return this.executeSyncJob(job);
  }
  
  private async executeSyncJob(job: SyncJob): Promise<SyncResult> {
    const startTime = Date.now();
    const result: SyncResult = {
      success: false,
      itemsSynced: 0,
      conflicts: [],
      errors: []
    };
    
    try {
      // Load configurations from source
      const sourceConfigs = await this.storage.list({ 
        prefix: job.source,
        includeInactive: false 
      });
      
      // Process each configuration
      for (const config of sourceConfigs) {
        try {
          // Check for conflicts
          const targetKey = config.key.replace(job.source, job.target);
          const existingConfig = await this.storage.get(targetKey);
          
          if (existingConfig && existingConfig.version >= config.version) {
            result.conflicts.push({
              key: targetKey,
              sourceVersion: config.version,
              targetVersion: existingConfig.version,
              resolution: 'SKIP'
            });
            continue;
          }
          
          // Validate before sync
          const validation = await this.validator.validate(config);
          if (!validation.valid) {
            result.errors.push({
              key: config.key,
              errors: validation.errors
            });
            continue;
          }
          
          // Perform sync
          await this.storage.set(targetKey, {
            ...config,
            key: targetKey,
            syncedFrom: job.source,
            syncedAt: new Date()
          });
          
          result.itemsSynced++;
        } catch (error) {
          result.errors.push({
            key: config.key,
            error: error.message
          });
        }
      }
      
      result.success = result.errors.length === 0;
      result.duration = Date.now() - startTime;
      
      return result;
    } catch (error) {
      throw new Error(`Sync failed: ${error.message}`);
    }
  }
}
```

## 6. Performance Optimization

### 6.1 Cache Strategy

```typescript
interface ConfigurationCache {
  get(key: string): Promise<Configuration | null>;
  set(key: string, value: Configuration, ttl?: number): Promise<void>;
  invalidate(pattern: string): Promise<number>;
  preload(keys: string[]): Promise<void>;
}

class RedisConfigCache implements ConfigurationCache {
  private redis: Redis;
  private localCache: LRUCache<string, Configuration>;
  
  constructor(redisUrl: string) {
    this.redis = new Redis(redisUrl, {
      keyPrefix: 'config:',
      enableReadyCheck: true,
      maxRetriesPerRequest: 3
    });
    
    // Local L1 cache for hot configs
    this.localCache = new LRUCache({
      max: 1000,
      ttl: 60000, // 1 minute
      updateAgeOnGet: true
    });
  }
  
  async get(key: string): Promise<Configuration | null> {
    // Check L1 cache first
    const local = this.localCache.get(key);
    if (local) {
      return local;
    }
    
    // Check Redis
    const cached = await this.redis.get(key);
    if (cached) {
      const config = JSON.parse(cached);
      
      // Populate L1 cache
      this.localCache.set(key, config);
      
      return config;
    }
    
    return null;
  }
  
  async set(key: string, value: Configuration, ttl: number = 3600): Promise<void> {
    // Set in both caches
    this.localCache.set(key, value);
    
    await this.redis.setex(
      key,
      ttl,
      JSON.stringify(value)
    );
    
    // Publish cache update event for other instances
    await this.redis.publish('config:cache:update', JSON.stringify({ key, ttl }));
  }
  
  async invalidate(pattern: string): Promise<number> {
    // Clear from local cache
    let count = 0;
    for (const key of this.localCache.keys()) {
      if (key.match(pattern)) {
        this.localCache.delete(key);
        count++;
      }
    }
    
    // Clear from Redis using pattern
    const keys = await this.redis.keys(`config:${pattern}*`);
    if (keys.length > 0) {
      await this.redis.del(...keys);
      count += keys.length;
    }
    
    // Publish invalidation event
    await this.redis.publish('config:cache:invalidate', pattern);
    
    return count;
  }
  
  async preload(keys: string[]): Promise<void> {
    // Batch load from storage
    const pipeline = this.redis.pipeline();
    
    for (const key of keys) {
      pipeline.get(key);
    }
    
    const results = await pipeline.exec();
    
    // Populate local cache
    results?.forEach((result, index) => {
      if (result[1]) {
        const config = JSON.parse(result[1] as string);
        this.localCache.set(keys[index], config);
      }
    });
  }
}
```

### 6.2 Partial Loading and Compression

```typescript
interface PartialLoader {
  loadPartial(key: string, paths: string[]): Promise<Partial<Configuration>>;
  loadWithFilter(key: string, filter: ConfigFilter): Promise<Configuration>;
}

class OptimizedConfigLoader implements PartialLoader {
  private compressionService: CompressionService;
  
  constructor(
    private storage: ConfigurationStorage,
    private cache: ConfigurationCache
  ) {
    this.compressionService = new CompressionService();
  }
  
  async loadPartial(key: string, paths: string[]): Promise<Partial<Configuration>> {
    // Check if we can serve from cache
    const cached = await this.cache.get(`${key}:partial:${this.hashPaths(paths)}`);
    if (cached) {
      return cached;
    }
    
    // Load full configuration
    const fullConfig = await this.storage.get(key);
    
    // Extract requested paths
    const partial = this.extractPaths(fullConfig, paths);
    
    // Cache the partial result
    await this.cache.set(
      `${key}:partial:${this.hashPaths(paths)}`,
      partial,
      300 // 5 minutes TTL for partials
    );
    
    return partial;
  }
  
  private extractPaths(config