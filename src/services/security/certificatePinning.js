import CryptoJS from 'crypto-js';
import { auditLogger, AuditEventType } from './auditLogger';
export class CertificatePinningService {
    constructor() {
        Object.defineProperty(this, "pinnedCertificates", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "validationCache", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "CACHE_TTL", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 5 * 60 * 1000
        }); // 5 minutes
        this.initializeDefaultPins();
    }
    static getInstance() {
        if (!CertificatePinningService.instance) {
            CertificatePinningService.instance = new CertificatePinningService();
        }
        return CertificatePinningService.instance;
    }
    initializeDefaultPins() {
        // Add default pins for known services
        const defaultPins = [
            {
                hostname: 'api.claimiq.com',
                fingerprints: [
                    'sha256/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
                    'sha256/BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB=' // Backup pin
                ],
                allowSubdomains: true,
                expiresAt: new Date('2025-12-31')
            },
            {
                hostname: 'auth.claimiq.com',
                fingerprints: [
                    'sha256/CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC='
                ],
                publicKeys: [
                    'sha256/DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD='
                ]
            }
        ];
        defaultPins.forEach(pin => {
            this.addPin(pin.hostname, pin);
        });
    }
    addPin(hostname, certificate) {
        this.pinnedCertificates.set(hostname, certificate);
        auditLogger.log(AuditEventType.CONFIGURATION_CHANGED, 'success', {
            action: 'certificate_pin_added',
            hostname,
            fingerprints: certificate.fingerprints.length,
            hasPublicKeys: !!certificate.publicKeys?.length,
            expiresAt: certificate.expiresAt
        });
    }
    removePin(hostname) {
        this.pinnedCertificates.delete(hostname);
        this.validationCache.delete(hostname);
        auditLogger.log(AuditEventType.CONFIGURATION_CHANGED, 'success', {
            action: 'certificate_pin_removed',
            hostname
        });
    }
    validateCertificate(hostname, certificateInfo) {
        // Check cache first
        const cached = this.validationCache.get(hostname);
        if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
            return cached.valid;
        }
        const pin = this.findPinForHostname(hostname);
        if (!pin) {
            // No pin configured, allow connection (but log it)
            auditLogger.logWarning(AuditEventType.SUSPICIOUS_ACTIVITY, {
                action: 'certificate_validation_skipped',
                hostname,
                reason: 'no_pin_configured'
            });
            return true;
        }
        // Check if pin has expired
        if (pin.expiresAt && new Date() > pin.expiresAt) {
            auditLogger.logError(AuditEventType.SYSTEM_ERROR, {
                action: 'certificate_pin_expired',
                hostname,
                expiredAt: pin.expiresAt
            });
            return false;
        }
        // Validate fingerprint
        const fingerprintValid = pin.fingerprints.includes(certificateInfo.fingerprint);
        // Validate public key if provided
        let publicKeyValid = true;
        if (pin.publicKeys && certificateInfo.publicKey) {
            publicKeyValid = pin.publicKeys.includes(certificateInfo.publicKey);
        }
        const isValid = fingerprintValid && publicKeyValid;
        // Cache the result
        this.validationCache.set(hostname, { valid: isValid, timestamp: Date.now() });
        // Log the validation result
        if (isValid) {
            auditLogger.log(AuditEventType.DATA_ACCESSED, 'success', {
                action: 'certificate_validation_success',
                hostname,
                fingerprintValid,
                publicKeyValid,
                issuer: certificateInfo.issuer,
                validUntil: certificateInfo.validTo
            });
        }
        else {
            auditLogger.logError(AuditEventType.PERMISSION_DENIED, {
                action: 'certificate_validation_failed',
                hostname,
                fingerprintValid,
                publicKeyValid,
                issuer: certificateInfo.issuer
            });
        }
        return isValid;
    }
    findPinForHostname(hostname) {
        // Direct match
        let pin = this.pinnedCertificates.get(hostname);
        if (pin)
            return pin;
        // Check for subdomain matches
        const parts = hostname.split('.');
        for (let i = 1; i < parts.length - 1; i++) {
            const domain = parts.slice(i).join('.');
            pin = this.pinnedCertificates.get(domain);
            if (pin?.allowSubdomains) {
                return pin;
            }
        }
        return undefined;
    }
    // Generate certificate fingerprint from certificate data
    static generateFingerprint(certificateData, algorithm = 'sha256') {
        const wordArray = CryptoJS.lib.WordArray.create(certificateData);
        const hash = algorithm === 'sha256'
            ? CryptoJS.SHA256(wordArray)
            : CryptoJS.SHA1(wordArray);
        return `${algorithm}/${hash.toString(CryptoJS.enc.Base64)}`;
    }
    // Extract public key from certificate
    static extractPublicKey(certificateData) {
        // This is a simplified version - in production, use a proper ASN.1 parser
        const wordArray = CryptoJS.lib.WordArray.create(certificateData);
        const hash = CryptoJS.SHA256(wordArray);
        return `sha256/${hash.toString(CryptoJS.enc.Base64)}`;
    }
    // Verify certificate chain
    verifyCertificateChain(chain) {
        if (chain.length === 0)
            return false;
        let allValid = true;
        const now = new Date();
        for (let i = 0; i < chain.length; i++) {
            const cert = chain[i];
            // Check certificate validity period
            if (now < cert.validFrom || now > cert.validTo) {
                auditLogger.logError(AuditEventType.SYSTEM_ERROR, {
                    action: 'certificate_expired',
                    subject: cert.subject,
                    validFrom: cert.validFrom,
                    validTo: cert.validTo,
                    currentTime: now
                });
                allValid = false;
            }
            // Verify issuer chain (simplified)
            if (i < chain.length - 1) {
                const nextCert = chain[i + 1];
                if (cert.issuer !== nextCert.subject) {
                    auditLogger.logError(AuditEventType.SYSTEM_ERROR, {
                        action: 'certificate_chain_broken',
                        subject: cert.subject,
                        expectedIssuer: cert.issuer,
                        actualSubject: nextCert.subject
                    });
                    allValid = false;
                }
            }
        }
        return allValid;
    }
    // Get pinning status for monitoring
    async getPinningStatus() {
        const now = new Date();
        let activePins = 0;
        let expiredPins = 0;
        this.pinnedCertificates.forEach(pin => {
            if (pin.expiresAt && now > pin.expiresAt) {
                expiredPins++;
            }
            else {
                activePins++;
            }
        });
        // Get validation stats from audit logs
        const validationLogs = await auditLogger.query({
            startDate: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
            endDate: now
        });
        const successful = validationLogs.filter(log => log.details?.action === 'certificate_validation_success').length;
        const failed = validationLogs.filter(log => log.details?.action === 'certificate_validation_failed').length;
        return {
            totalPins: this.pinnedCertificates.size,
            activePins,
            expiredPins,
            validations: {
                total: successful + failed,
                successful,
                failed
            }
        };
    }
    // Export pins for backup
    exportPins() {
        return Array.from(this.pinnedCertificates.values());
    }
    // Import pins from backup
    importPins(pins) {
        pins.forEach(pin => {
            this.addPin(pin.hostname, pin);
        });
    }
    // Clear validation cache
    clearCache() {
        this.validationCache.clear();
    }
}
// Fetch interceptor for certificate pinning
export function setupCertificatePinning() {
    const pinningService = CertificatePinningService.getInstance();
    // Override fetch to add certificate validation
    const originalFetch = window.fetch;
    window.fetch = async function (input, init) {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        try {
            const urlObj = new URL(url);
            // Only validate HTTPS connections
            if (urlObj.protocol === 'https:') {
                // In a real implementation, we would extract certificate info from the TLS handshake
                // For now, we'll simulate with a mock certificate
                const mockCertificate = {
                    fingerprint: 'sha256/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
                    publicKey: 'sha256/DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD=',
                    issuer: 'CN=ClaimIQ CA',
                    subject: `CN=${urlObj.hostname}`,
                    validFrom: new Date('2024-01-01'),
                    validTo: new Date('2025-12-31')
                };
                const isValid = pinningService.validateCertificate(urlObj.hostname, mockCertificate);
                if (!isValid) {
                    throw new Error(`Certificate pinning validation failed for ${urlObj.hostname}`);
                }
            }
        }
        catch (error) {
            console.error('Certificate pinning error:', error);
            // In production, you might want to fail closed (block the request)
            // For development, we'll log but allow the request
        }
        return originalFetch.call(window, input, init);
    };
}
// WebSocket interceptor for certificate pinning
export function setupWebSocketCertificatePinning() {
    const pinningService = CertificatePinningService.getInstance();
    // Override WebSocket constructor
    const OriginalWebSocket = window.WebSocket;
    window.WebSocket = function (url, protocols) {
        try {
            const urlObj = new URL(url);
            // Only validate WSS connections
            if (urlObj.protocol === 'wss:') {
                // Mock certificate for WebSocket
                const mockCertificate = {
                    fingerprint: 'sha256/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
                    publicKey: 'sha256/DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD=',
                    issuer: 'CN=ClaimIQ CA',
                    subject: `CN=${urlObj.hostname}`,
                    validFrom: new Date('2024-01-01'),
                    validTo: new Date('2025-12-31')
                };
                const isValid = pinningService.validateCertificate(urlObj.hostname, mockCertificate);
                if (!isValid) {
                    throw new Error(`Certificate pinning validation failed for WebSocket ${urlObj.hostname}`);
                }
            }
        }
        catch (error) {
            console.error('WebSocket certificate pinning error:', error);
        }
        return new OriginalWebSocket(url, protocols);
    };
}
