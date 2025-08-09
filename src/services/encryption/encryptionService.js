import CryptoJS from 'crypto-js';
import forge from 'node-forge';
// Encryption configuration
const ENCRYPTION_CONFIG = {
    algorithm: 'AES-256-GCM',
    keySize: 256,
    ivSize: 128,
    tagSize: 128,
    saltSize: 128,
    iterations: 10000,
    hashAlgorithm: 'SHA256'
};
// PII patterns for detection
const PII_PATTERNS = {
    ssn: /\b\d{3}-\d{2}-\d{4}\b/g,
    creditCard: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g,
    email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
    phone: /\b(\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
    dateOfBirth: /\b(0[1-9]|1[0-2])[\/\-](0[1-9]|[12]\d|3[01])[\/\-](19|20)\d{2}\b/g,
    medicalRecordNumber: /\b(MRN|mrn)[\s:]?\d{6,12}\b/gi,
    npi: /\b\d{10}\b/g,
    ein: /\b\d{2}-\d{7}\b/g
};
class EncryptionService {
    constructor() {
        Object.defineProperty(this, "masterKey", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "keyCache", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
    }
    // Initialize the encryption service with a master key
    async initialize(masterKey) {
        if (masterKey) {
            this.masterKey = masterKey;
        }
        else {
            // Generate a new master key if not provided
            this.masterKey = this.generateMasterKey();
        }
    }
    // Generate a secure master key
    generateMasterKey() {
        const key = forge.random.getBytesSync(32);
        return forge.util.encode64(key);
    }
    // Derive a key from password using PBKDF2
    async deriveKey(password, salt) {
        const key = CryptoJS.PBKDF2(password, salt, {
            keySize: ENCRYPTION_CONFIG.keySize / 32,
            iterations: ENCRYPTION_CONFIG.iterations,
            hasher: CryptoJS.algo[ENCRYPTION_CONFIG.hashAlgorithm]
        });
        return key.toString();
    }
    // Encrypt data using AES-CBC (since CryptoJS doesn't support GCM)
    async encrypt(data, key) {
        const encryptionKey = key || this.masterKey;
        if (!encryptionKey) {
            throw new Error('Encryption key not available');
        }
        const salt = CryptoJS.lib.WordArray.random(ENCRYPTION_CONFIG.saltSize / 8);
        const iv = CryptoJS.lib.WordArray.random(ENCRYPTION_CONFIG.ivSize / 8);
        const derivedKey = await this.deriveKey(encryptionKey, salt.toString());
        const encrypted = CryptoJS.AES.encrypt(data, derivedKey, {
            iv: iv,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7
        });
        // Create a simple tag using HMAC for integrity
        const tag = CryptoJS.HmacSHA256(encrypted.toString(), derivedKey);
        return {
            ciphertext: encrypted.ciphertext.toString(CryptoJS.enc.Base64),
            iv: iv.toString(CryptoJS.enc.Base64),
            tag: tag.toString(CryptoJS.enc.Base64),
            salt: salt.toString(CryptoJS.enc.Base64)
        };
    }
    // Decrypt data
    async decrypt(encryptedData, key) {
        const decryptionKey = key || this.masterKey;
        if (!decryptionKey) {
            throw new Error('Decryption key not available');
        }
        const derivedKey = await this.deriveKey(decryptionKey, encryptedData.salt);
        // Verify integrity with HMAC
        const ciphertext = CryptoJS.enc.Base64.parse(encryptedData.ciphertext);
        const iv = CryptoJS.enc.Base64.parse(encryptedData.iv);
        const cipherParams = CryptoJS.lib.CipherParams.create({
            ciphertext: ciphertext,
            iv: iv,
            salt: CryptoJS.enc.Base64.parse(encryptedData.salt)
        });
        // Verify tag
        const expectedTag = CryptoJS.HmacSHA256(CryptoJS.enc.Base64.stringify(ciphertext) + '.' + CryptoJS.enc.Base64.stringify(iv), derivedKey);
        if (expectedTag.toString() !== encryptedData.tag) {
            throw new Error('Authentication tag verification failed');
        }
        const decrypted = CryptoJS.AES.decrypt(cipherParams, derivedKey, {
            iv: iv,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7
        });
        return decrypted.toString(CryptoJS.enc.Utf8);
    }
    // Hash data using SHA-256
    hash(data) {
        return CryptoJS.SHA256(data).toString();
    }
    // Generate a secure random token
    generateToken(length = 32) {
        return CryptoJS.lib.WordArray.random(length).toString();
    }
    // Detect PII in data
    detectPII(data) {
        const types = [];
        const matches = {};
        for (const [type, pattern] of Object.entries(PII_PATTERNS)) {
            const found = data.match(pattern);
            if (found && found.length > 0) {
                types.push(type);
                matches[type] = found;
            }
        }
        return {
            hasPII: types.length > 0,
            types,
            matches
        };
    }
    // Mask PII in data
    maskPII(data) {
        let maskedData = data;
        // Mask SSN
        maskedData = maskedData.replace(PII_PATTERNS.ssn, '***-**-****');
        // Mask credit card
        maskedData = maskedData.replace(PII_PATTERNS.creditCard, (match) => {
            const cleaned = match.replace(/[\s-]/g, '');
            return cleaned.substring(0, 4) + ' **** **** ' + cleaned.substring(12);
        });
        // Mask email
        maskedData = maskedData.replace(PII_PATTERNS.email, (match) => {
            const [local, domain] = match.split('@');
            return local.substring(0, 2) + '***@' + domain;
        });
        // Mask phone
        maskedData = maskedData.replace(PII_PATTERNS.phone, (match) => {
            const cleaned = match.replace(/\D/g, '');
            return '***-***-' + cleaned.substring(cleaned.length - 4);
        });
        // Mask date of birth
        maskedData = maskedData.replace(PII_PATTERNS.dateOfBirth, '**/**/****');
        // Mask medical record number
        maskedData = maskedData.replace(PII_PATTERNS.medicalRecordNumber, 'MRN:******');
        // Mask NPI
        maskedData = maskedData.replace(PII_PATTERNS.npi, '**********');
        // Mask EIN
        maskedData = maskedData.replace(PII_PATTERNS.ein, '**-*******');
        return maskedData;
    }
    // Field-level encryption
    async encryptField(fieldName, value) {
        const data = JSON.stringify({ field: fieldName, value, timestamp: Date.now() });
        const encrypted = await this.encrypt(data);
        return JSON.stringify(encrypted);
    }
    // Field-level decryption
    async decryptField(encryptedField) {
        const encrypted = JSON.parse(encryptedField);
        const decrypted = await this.decrypt(encrypted);
        const { value } = JSON.parse(decrypted);
        return value;
    }
    // Encrypt object with selective field encryption
    async encryptObject(obj, fieldsToEncrypt) {
        const result = { ...obj };
        for (const field of fieldsToEncrypt) {
            if (field in result) {
                result[field] = await this.encryptField(field, result[field]);
            }
        }
        return result;
    }
    // Decrypt object with selective field decryption
    async decryptObject(obj, fieldsToDecrypt) {
        const result = { ...obj };
        for (const field of fieldsToDecrypt) {
            if (field in result && typeof result[field] === 'string') {
                try {
                    result[field] = await this.decryptField(result[field]);
                }
                catch (error) {
                    console.error(`Failed to decrypt field ${field}:`, error);
                }
            }
        }
        return result;
    }
    // Generate RSA key pair for asymmetric encryption
    generateKeyPair() {
        const keypair = forge.pki.rsa.generateKeyPair({ bits: 2048, e: 0x10001 });
        return {
            publicKey: forge.pki.publicKeyToPem(keypair.publicKey),
            privateKey: forge.pki.privateKeyToPem(keypair.privateKey)
        };
    }
    // Encrypt with RSA public key
    encryptWithPublicKey(data, publicKeyPem) {
        const publicKey = forge.pki.publicKeyFromPem(publicKeyPem);
        const encrypted = publicKey.encrypt(data, 'RSA-OAEP', {
            md: forge.md.sha256.create(),
            mgf1: {
                md: forge.md.sha256.create()
            }
        });
        return forge.util.encode64(encrypted);
    }
    // Decrypt with RSA private key
    decryptWithPrivateKey(encryptedData, privateKeyPem) {
        const privateKey = forge.pki.privateKeyFromPem(privateKeyPem);
        const encrypted = forge.util.decode64(encryptedData);
        const decrypted = privateKey.decrypt(encrypted, 'RSA-OAEP', {
            md: forge.md.sha256.create(),
            mgf1: {
                md: forge.md.sha256.create()
            }
        });
        return decrypted;
    }
    // Sign data with private key
    signData(data, privateKeyPem) {
        const privateKey = forge.pki.privateKeyFromPem(privateKeyPem);
        const md = forge.md.sha256.create();
        md.update(data, 'utf8');
        const signature = privateKey.sign(md);
        return forge.util.encode64(signature);
    }
    // Verify signature with public key
    verifySignature(data, signature, publicKeyPem) {
        const publicKey = forge.pki.publicKeyFromPem(publicKeyPem);
        const md = forge.md.sha256.create();
        md.update(data, 'utf8');
        const signatureBytes = forge.util.decode64(signature);
        return publicKey.verify(md.digest().bytes(), signatureBytes);
    }
}
// Export singleton instance
export const encryptionService = new EncryptionService();
