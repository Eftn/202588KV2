# Data Encryption & Security Specifications

## 1. Encryption Architecture Overview

### Multi-Layer Encryption Strategy
```mermaid
graph TB
    subgraph "Client Side"
        UI[UI Layer]
        CE[Client Encryption]
        LS[Local Storage]
        IDB[IndexedDB]
    end
    
    subgraph "Transport Layer"
        TLS[TLS 1.3]
        E2E[End-to-End Encryption]
    end
    
    subgraph "Server Side"
        API[API Gateway]
        SE[Server Encryption]
        DB[Database]
        KMS[Key Management]
    end
    
    UI --> CE
    CE --> LS
    CE --> IDB
    CE --> TLS
    TLS --> API
    API --> SE
    SE --> DB
    KMS --> CE
    KMS --> SE
```

## 2. Client-Side Encryption

### Encryption Service Implementation
```typescript
import CryptoJS from 'crypto-js';
import { subtle } from 'crypto';

export class EncryptionService {
  private static instance: EncryptionService;
  private masterKey: CryptoKey | null = null;
  private derivedKeys: Map<string, CryptoKey> = new Map();
  
  static getInstance() {
    if (!this.instance) {
      this.instance = new EncryptionService();
    }
    return this.instance;
  }
  
  async initialize(userPassword?: string) {
    // Generate or derive master key
    if (userPassword) {
      this.masterKey = await this.deriveKeyFromPassword(userPassword);
    } else {
      this.masterKey = await this.generateMasterKey();
    }
    
    // Store encrypted master key in secure storage
    await this.secureMasterKey();
  }
  
  private async deriveKeyFromPassword(password: string): Promise<CryptoKey> {
    const encoder = new TextEncoder();
    const salt = await this.getSalt();
    
    const keyMaterial = await subtle.importKey(
      'raw',
      encoder.encode(password),
      'PBKDF2',
      false,
      ['deriveBits', 'deriveKey']
    );
    
    return subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt,
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt']
    );
  }
  
  async encryptData(data: any, context: string = 'default'): Promise<EncryptedData> {
    const key = await this.getContextKey(context);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encoder = new TextEncoder();
    
    const encrypted = await subtle.encrypt(
      {
        name: 'AES-GCM',
        iv
      },
      key,
      encoder.encode(JSON.stringify(data))
    );
    
    return {
      data: this.arrayBufferToBase64(encrypted),
      iv: this.arrayBufferToBase64(iv),
      context,
      algorithm: 'AES-GCM',
      timestamp: Date.now()
    };
  }
  
  async decryptData(encryptedData: EncryptedData): Promise<any> {
    const key = await this.getContextKey(encryptedData.context);
    const decoder = new TextDecoder();
    
    const decrypted = await subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: this.base64ToArrayBuffer(encryptedData.iv)
      },
      key,
      this.base64ToArrayBuffer(encryptedData.data)
    );
    
    return JSON.parse(decoder.decode(decrypted));
  }
  
  // Field-level encryption for sensitive data
  async encryptField(value: string, fieldType: FieldType): Promise<string> {
    const config = this.getFieldEncryptionConfig(fieldType);
    
    if (config.format === 'preserving') {
      return this.formatPreservingEncrypt(value, config);
    } else {
      const encrypted = await this.encryptData(value, `field:${fieldType}`);
      return `enc:${btoa(JSON.stringify(encrypted))}`;
    }
  }
}

interface EncryptedData {
  data: string;
  iv: string;
  context: string;
  algorithm: string;
  timestamp: number;
}

enum FieldType {
  SSN = 'ssn',
  CREDIT_CARD = 'credit_card',
  PHONE = 'phone',
  EMAIL = 'email',
  MEDICAL_RECORD = 'medical_record',
  NPI = 'npi'
}
```

## 3. Secure Storage Wrapper

### Encrypted Storage Implementation
```typescript
export class SecureStorage {
  private encryption: EncryptionService;
  
  constructor() {
    this.encryption = EncryptionService.getInstance();
  }
  
  async setItem(key: string, value: any, options?: StorageOptions) {
    const encrypted = await this.encryption.encryptData(value, key);
    const storageKey = this.hashKey(key);
    
    if (options?.storage === 'indexeddb') {
      await this.saveToIndexedDB(storageKey, encrypted);
    } else {
      localStorage.setItem(storageKey, JSON.stringify(encrypted));
    }
    
    // Audit log
    this.auditAccess('write', key);
  }
  
  async getItem(key: string, options?: StorageOptions): Promise<any> {
    const storageKey = this.hashKey(key);
    let encrypted: EncryptedData;
    
    if (options?.storage === 'indexeddb') {
      encrypted = await this.getFromIndexedDB(storageKey);
    } else {
      const stored = localStorage.getItem(storageKey);
      if (!stored) return null;
      encrypted = JSON.parse(stored);
    }
    
    // Verify integrity
    if (!this.verifyIntegrity(encrypted)) {
      throw new Error('Data integrity check failed');
    }
    
    // Audit log
    this.auditAccess('read', key);
    
    return this.encryption.decryptData(encrypted);
  }
  
  private hashKey(key: string): string {
    return CryptoJS.SHA256(key).toString();
  }
  
  private verifyIntegrity(data: EncryptedData): boolean {
    // Implement HMAC verification
    return true; // Simplified
  }
  
  private auditAccess(action: string, key: string) {
    const audit = {
      action,
      key: this.hashKey(key),
      timestamp: Date.now(),
      user: this.getCurrentUser()
    };
    
    // Send to audit service
    this.sendAuditLog(audit);
  }
}
```

## 4. Secure State Management

### Encrypted Zustand Store
```typescript
export function createSecureStore<T>(
  name: string,
  initialState: T,
  sensitiveFields: (keyof T)[]
) {
  const secureStorage = new SecureStorage();
  
  return create<T>()(
    subscribeWithSelector(
      (set, get) => ({
        ...initialState,
        
        // Override set to encrypt sensitive fields
        set: async (partial: Partial<T>) => {
          const encrypted: any = {};
          
          for (const [key, value] of Object.entries(partial)) {
            if (sensitiveFields.includes(key as keyof T)) {
              encrypted[key] = await secureStorage.encryptField(
                value,
                this.getFieldType(key)
              );
            } else {
              encrypted[key] = value;
            }
          }
          
          set(encrypted);
          
          // Persist encrypted state
          await secureStorage.setItem(`store:${name}`, get());
        },
        
        // Decrypt on retrieval
        get: async () => {
          const state = get();
          const decrypted: any = {};
          
          for (const [key, value] of Object.entries(state)) {
            if (sensitiveFields.includes(key as keyof T)) {
              decrypted[key] = await secureStorage.decryptField(value);
            } else {
              decrypted[key] = value;
            }
          }
          
          return decrypted as T;
        }
      })
    )
  );
}
```

## 5. Secure Communication

### End-to-End Encryption for WebSocket
```typescript
export class SecureWebSocket {
  private ws: WebSocket;
  private encryption: EncryptionService;
  private sessionKey: CryptoKey | null = null;
  
  constructor(url: string) {
    this.encryption = EncryptionService.getInstance();
    this.ws = new WebSocket(url);
    this.setupSecureChannel();
  }
  
  private async setupSecureChannel() {
    // Perform key exchange
    const keyPair = await this.generateKeyPair();
    
    this.ws.onopen = async () => {
      // Send public key to server
      this.ws.send(JSON.stringify({
        type: 'KEY_EXCHANGE',
        publicKey: await this.exportPublicKey(keyPair.publicKey)
      }));
    };
    
    this.ws.onmessage = async (event) => {
      const message = JSON.parse(event.data);
      
      if (message.type === 'KEY_EXCHANGE_RESPONSE') {
        // Derive session key
        this.sessionKey = await this.deriveSessionKey(
          keyPair.privateKey,
          message.serverPublicKey
        );
      } else if (message.encrypted) {
        // Decrypt message
        const decrypted = await this.decryptMessage(message);
        this.handleDecryptedMessage(decrypted);
      }
    };
  }
  
  async send(data: any) {
    if (!this.sessionKey) {
      throw new Error('Secure channel not established');
    }
    
    const encrypted = await this.encryptMessage(data);
    this.ws.send(JSON.stringify({
      encrypted: true,
      payload: encrypted
    }));
  }
  
  private async encryptMessage(data: any): Promise<EncryptedMessage> {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encoder = new TextEncoder();
    
    const encrypted = await subtle.encrypt(
      {
        name: 'AES-GCM',
        iv
      },
      this.sessionKey!,
      encoder.encode(JSON.stringify(data))
    );
    
    return {
      data: this.arrayBufferToBase64(encrypted),
      iv: this.arrayBufferToBase64(iv),
      timestamp: Date.now()
    };
  }
}
```

## 6. Sensitive Data Handling

### PII Detection and Protection
```typescript
export class PIIProtection {
  private patterns = {
    ssn: /\b\d{3}-\d{2}-\d{4}\b/,
    creditCard: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/,
    email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/,
    phone: /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/,
    medicalRecord: /\b[A-Z]{2}\d{6,10}\b/,
    npi: /\b\d{10}\b/
  };
  
  async protectPII(data: any): Promise<any> {
    if (typeof data === 'string') {
      return this.protectString(data);
    } else if (typeof data === 'object') {
      return this.protectObject(data);
    }
    return data;
  }
  
  private async protectString(str: string): Promise<string> {
    let protected = str;
    
    for (const [type, pattern] of Object.entries(this.patterns)) {
      protected = await this.replacePattern(protected, pattern, type);
    }
    
    return protected;
  }
  
  private async replacePattern(
    str: string,
    pattern: RegExp,
    type: string
  ): Promise<string> {
    const matches = str.match(new RegExp(pattern, 'g'));
    if (!matches) return str;
    
    let result = str;
    for (const match of matches) {
      const encrypted = await EncryptionService.getInstance()
        .encryptField(match, type as FieldType);
      const masked = this.maskValue(match, type);
      
      // Store mapping for decryption
      await this.storePIIMapping(masked, encrypted);
      
      result = result.replace(match, masked);
    }
    
    return result;
  }
  
  private maskValue(value: string, type: string): string {
    switch (type) {
      case 'ssn':
        return `XXX-XX-${value.slice(-4)}`;
      case 'creditCard':
        return `****-****-****-${value.slice(-4)}`;
      case 'email':
        const [user, domain] = value.split('@');
        return `${user[0]}***@${domain}`;
      case 'phone':
        return `XXX-XXX-${value.slice(-4)}`;
      default:
        return '***PROTECTED***';
    }
  }
}
```

## 7. Key Management

### Secure Key Management System
```typescript
export class KeyManagementService {
  private keys: Map<string, CryptoKey> = new Map();
  private keyRotationInterval = 30 * 24 * 60 * 60 * 1000; // 30 days
  
  async rotateKeys() {
    const now = Date.now();
    
    for (const [keyId, metadata] of this.getKeyMetadata()) {
      if (now - metadata.created > this.keyRotationInterval) {
        await this.rotateKey(keyId);
      }
    }
  }
  
  private async rotateKey(keyId: string) {
    // Generate new key
    const newKey = await this.generateKey();
    
    // Re-encrypt data with new key
    await this.reencryptData(keyId, newKey);
    
    // Update key store
    this.keys.set(keyId, newKey);
    
    // Archive old key
    await this.archiveKey(keyId);
  }
  
  async generateKey(): Promise<CryptoKey> {
    return subtle.generateKey(
      {
        name: 'AES-GCM',
        length: 256
      },
      true,
      ['encrypt', 'decrypt']
    );
  }
  
  async exportKey(key: CryptoKey): Promise<string> {
    const exported = await subtle.exportKey('jwk', key);
    return btoa(JSON.stringify(exported));
  }
  
  async importKey(keyData: string): Promise<CryptoKey> {
    const jwk = JSON.parse(atob(keyData));
    return subtle.importKey(
      'jwk',
      jwk,
      {
        name: 'AES-GCM',
        length: 256
      },
      true,
      ['encrypt', 'decrypt']
    );
  }
}
```

## 8. Secure Component Wrappers

### Protected Component HOC
```typescript
export function withDataProtection<P>(
  Component: React.ComponentType<P>,
  config: ProtectionConfig
) {
  return function ProtectedComponent(props: P) {
    const [protectedProps, setProtectedProps] = useState<P | null>(null);
    const piiProtection = new PIIProtection();
    
    useEffect(() => {
      const protectProps = async () => {
        const protected: any = {};
        
        for (const [key, value] of Object.entries(props as any)) {
          if (config.sensitiveProps.includes(key)) {
            protected[key] = await piiProtection.protectPII(value);
          } else {
            protected[key] = value;
          }
        }
        
        setProtectedProps(protected as P);
      };
      
      protectProps();
    }, [props]);
    
    if (!protectedProps) {
      return <LoadingSpinner />;
    }
    
    return (
      <ErrorBoundary fallback={<SecureErrorFallback />}>
        <Component {...protectedProps} />
      </ErrorBoundary>
    );
  };
}
```

## 9. Audit & Compliance

### Security Audit Logger
```typescript
export class SecurityAuditLogger {
  private auditQueue: AuditEvent[] = [];
  
  logDataAccess(event: DataAccessEvent) {
    this.queueAuditEvent({
      type: 'DATA_ACCESS',
      timestamp: Date.now(),
      userId: this.getCurrentUserId(),
      action: event.action,
      resource: this.hashResource(event.resource),
      result: event.result,
      metadata: {
        ip: this.getClientIP(),
        userAgent: navigator.userAgent,
        sessionId: this.getSessionId()
      }
    });
  }
  
  logEncryptionEvent(event: EncryptionEvent) {
    this.queueAuditEvent({
      type: 'ENCRYPTION',
      timestamp: Date.now(),
      operation: event.operation,
      algorithm: event.algorithm,
      keyId: this.hashKeyId(event.keyId),
      success: event.success
    });
  }
  
  private queueAuditEvent(event: AuditEvent) {
    this.auditQueue.push(event);
    
    if (this.auditQueue.length >= 10) {
      this.flushAuditQueue();
    }
  }
  
  private async flushAuditQueue() {
    const events = [...this.auditQueue];
    this.auditQueue = [];
    
    // Encrypt audit logs
    const encrypted = await EncryptionService.getInstance()
      .encryptData(events, 'audit');
    
    // Send to secure audit service
    await this.sendToAuditService(encrypted);
  }
}
```

## 10. Implementation Checklist

### Security Implementation Tasks:
1. [ ] Install crypto libraries (crypto-js, node-forge)
2. [ ] Implement encryption service core
3. [ ] Create secure storage wrapper
4. [ ] Build encrypted state management
5. [ ] Implement PII detection and masking
6. [ ] Create key management service
7. [ ] Build secure WebSocket wrapper
8. [ ] Implement field-level encryption
9. [ ] Create security audit logger
10. [ ] Build encrypted backup system
11. [ ] Implement secure session management
12. [ ] Add certificate pinning
13. [ ] Create security monitoring dashboard
14. [ ] Implement data retention policies
15. [ ] Add compliance reporting tools