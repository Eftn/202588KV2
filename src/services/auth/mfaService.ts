// Multi-Factor Authentication Service
// Supports TOTP (Time-based One-Time Password) and SMS verification

interface MFAMethod {
  id: string;
  type: 'totp' | 'sms' | 'email' | 'backup_codes';
  name: string;
  enabled: boolean;
  verified: boolean;
  createdAt: Date;
  lastUsedAt?: Date;
  metadata?: Record<string, any>;
}

interface TOTPSetup {
  secret: string;
  qrCode: string;
  manualEntryKey: string;
  backupCodes: string[];
}

interface MFAChallenge {
  id: string;
  userId: string;
  method: MFAMethod;
  createdAt: Date;
  expiresAt: Date;
  attempts: number;
  maxAttempts: number;
  verified: boolean;
  metadata?: Record<string, any>;
}

interface MFAVerification {
  challengeId: string;
  code: string;
  trustDevice?: boolean;
}

interface TrustedDevice {
  id: string;
  userId: string;
  deviceFingerprint: string;
  name: string;
  lastUsedAt: Date;
  expiresAt: Date;
}

class MFAService {
  private static instance: MFAService;
  private userMethods: Map<string, MFAMethod[]> = new Map();
  private activeChallenges: Map<string, MFAChallenge> = new Map();
  private trustedDevices: Map<string, TrustedDevice[]> = new Map();
  private readonly TOTP_WINDOW = 1; // Allow 1 time step before/after
  private readonly CHALLENGE_EXPIRY = 300000; // 5 minutes
  private readonly MAX_ATTEMPTS = 3;
  private readonly BACKUP_CODE_LENGTH = 8;
  private readonly BACKUP_CODE_COUNT = 10;
  private readonly DEVICE_TRUST_DURATION = 30 * 24 * 60 * 60 * 1000; // 30 days

  private constructor() {
    this.cleanupExpiredChallenges();
  }

  static getInstance(): MFAService {
    if (!MFAService.instance) {
      MFAService.instance = new MFAService();
    }
    return MFAService.instance;
  }

  /**
   * Setup TOTP for a user
   */
  async setupTOTP(userId: string, appName: string = 'ClaimIQ'): Promise<TOTPSetup> {
    // Generate secret
    const secret = this.generateTOTPSecret();
    
    // Generate QR code URL
    const otpauth = `otpauth://totp/${appName}:${userId}?secret=${secret}&issuer=${appName}`;
    const qrCode = await this.generateQRCode(otpauth);
    
    // Generate backup codes
    const backupCodes = this.generateBackupCodes();

    // Store method (not enabled until verified)
    const method: MFAMethod = {
      id: this.generateId(),
      type: 'totp',
      name: 'Authenticator App',
      enabled: false,
      verified: false,
      createdAt: new Date(),
      metadata: {
        secret,
        backupCodes: this.hashBackupCodes(backupCodes)
      }
    };

    this.addMethod(userId, method);

    return {
      secret,
      qrCode,
      manualEntryKey: this.formatSecret(secret),
      backupCodes
    };
  }

  /**
   * Verify TOTP setup
   */
  async verifyTOTPSetup(userId: string, code: string): Promise<boolean> {
    const methods = this.getUserMethods(userId);
    const totpMethod = methods.find(m => m.type === 'totp' && !m.verified);
    
    if (!totpMethod || !totpMethod.metadata?.secret) {
      throw new Error('No pending TOTP setup found');
    }

    // Verify code
    const isValid = this.verifyTOTPCode(code, totpMethod.metadata.secret);
    
    if (isValid) {
      // Enable and verify the method
      totpMethod.enabled = true;
      totpMethod.verified = true;
      return true;
    }

    return false;
  }

  /**
   * Setup SMS verification
   */
  async setupSMS(userId: string, phoneNumber: string): Promise<void> {
    // Validate phone number
    const formattedPhone = this.formatPhoneNumber(phoneNumber);
    
    // Send verification code
    const verificationCode = this.generateNumericCode(6);
    await this.sendSMS(formattedPhone, `Your ClaimIQ verification code is: ${verificationCode}`);

    // Store method (not enabled until verified)
    const method: MFAMethod = {
      id: this.generateId(),
      type: 'sms',
      name: `SMS (${this.maskPhoneNumber(formattedPhone)})`,
      enabled: false,
      verified: false,
      createdAt: new Date(),
      metadata: {
        phoneNumber: formattedPhone,
        verificationCode,
        verificationExpiry: Date.now() + 600000 // 10 minutes
      }
    };

    this.addMethod(userId, method);
  }

  /**
   * Verify SMS setup
   */
  async verifySMSSetup(userId: string, code: string): Promise<boolean> {
    const methods = this.getUserMethods(userId);
    const smsMethod = methods.find(m => m.type === 'sms' && !m.verified);
    
    if (!smsMethod || !smsMethod.metadata) {
      throw new Error('No pending SMS setup found');
    }

    // Check expiry
    if (Date.now() > smsMethod.metadata.verificationExpiry) {
      throw new Error('Verification code expired');
    }

    // Verify code
    if (code === smsMethod.metadata.verificationCode) {
      // Enable and verify the method
      smsMethod.enabled = true;
      smsMethod.verified = true;
      delete smsMethod.metadata.verificationCode;
      delete smsMethod.metadata.verificationExpiry;
      return true;
    }

    return false;
  }

  /**
   * Create MFA challenge
   */
  async createChallenge(
    userId: string,
    methodId?: string
  ): Promise<MFAChallenge> {
    const methods = this.getEnabledMethods(userId);
    
    if (methods.length === 0) {
      throw new Error('No MFA methods enabled');
    }

    // Select method
    const method = methodId 
      ? methods.find(m => m.id === methodId)
      : methods[0]; // Default to first method

    if (!method) {
      throw new Error('MFA method not found');
    }

    // Create challenge
    const challenge: MFAChallenge = {
      id: this.generateId(),
      userId,
      method,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + this.CHALLENGE_EXPIRY),
      attempts: 0,
      maxAttempts: this.MAX_ATTEMPTS,
      verified: false
    };

    // Send code for SMS/email methods
    if (method.type === 'sms') {
      const code = this.generateNumericCode(6);
      challenge.metadata = { code };
      await this.sendSMS(
        method.metadata!.phoneNumber,
        `Your ClaimIQ verification code is: ${code}`
      );
    }

    this.activeChallenges.set(challenge.id, challenge);
    
    return {
      ...challenge,
      method: this.sanitizeMethod(method) // Remove sensitive data
    };
  }

  /**
   * Verify MFA challenge
   */
  async verifyChallenge(verification: MFAVerification): Promise<{
    success: boolean;
    trustToken?: string;
  }> {
    const challenge = this.activeChallenges.get(verification.challengeId);
    
    if (!challenge) {
      throw new Error('Challenge not found');
    }

    // Check expiry
    if (new Date() > challenge.expiresAt) {
      this.activeChallenges.delete(verification.challengeId);
      throw new Error('Challenge expired');
    }

    // Check attempts
    if (challenge.attempts >= challenge.maxAttempts) {
      this.activeChallenges.delete(verification.challengeId);
      throw new Error('Maximum attempts exceeded');
    }

    challenge.attempts++;

    // Verify based on method type
    let isValid = false;
    
    switch (challenge.method.type) {
      case 'totp':
        isValid = this.verifyTOTPCode(
          verification.code,
          challenge.method.metadata!.secret
        );
        break;
        
      case 'sms':
        isValid = verification.code === challenge.metadata?.code;
        break;
        
      case 'backup_codes':
        isValid = this.verifyBackupCode(
          verification.code,
          challenge.method.metadata!.backupCodes
        );
        break;
    }

    if (isValid) {
      challenge.verified = true;
      challenge.method.lastUsedAt = new Date();
      this.activeChallenges.delete(verification.challengeId);

      // Generate trust token if requested
      let trustToken: string | undefined;
      if (verification.trustDevice) {
        trustToken = this.createTrustedDevice(challenge.userId);
      }

      return { success: true, trustToken };
    }

    return { success: false };
  }

  /**
   * Check if device is trusted
   */
  isDeviceTrusted(userId: string, deviceFingerprint: string): boolean {
    const devices = this.trustedDevices.get(userId) || [];
    const device = devices.find(d => d.deviceFingerprint === deviceFingerprint);
    
    if (!device) return false;
    
    // Check expiry
    if (new Date() > device.expiresAt) {
      this.removeTrustedDevice(userId, device.id);
      return false;
    }

    // Update last used
    device.lastUsedAt = new Date();
    return true;
  }

  /**
   * Get user's MFA methods
   */
  getUserMethods(userId: string): MFAMethod[] {
    return this.userMethods.get(userId) || [];
  }

  /**
   * Get enabled MFA methods
   */
  getEnabledMethods(userId: string): MFAMethod[] {
    return this.getUserMethods(userId).filter(m => m.enabled && m.verified);
  }

  /**
   * Disable MFA method
   */
  disableMethod(userId: string, methodId: string): boolean {
    const methods = this.getUserMethods(userId);
    const method = methods.find(m => m.id === methodId);
    
    if (!method) return false;
    
    // Ensure at least one method remains enabled
    const enabledMethods = methods.filter(m => m.enabled && m.id !== methodId);
    if (enabledMethods.length === 0) {
      throw new Error('Cannot disable last MFA method');
    }

    method.enabled = false;
    return true;
  }

  /**
   * Generate recovery codes
   */
  generateRecoveryCodes(userId: string): string[] {
    const codes = this.generateBackupCodes();
    
    // Store as a backup method
    const method: MFAMethod = {
      id: this.generateId(),
      type: 'backup_codes',
      name: 'Recovery Codes',
      enabled: true,
      verified: true,
      createdAt: new Date(),
      metadata: {
        backupCodes: this.hashBackupCodes(codes),
        usedCodes: []
      }
    };

    this.addMethod(userId, method);
    
    return codes;
  }

  /**
   * Private helper methods
   */
  private generateTOTPSecret(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let secret = '';
    for (let i = 0; i < 32; i++) {
      secret += chars[Math.floor(Math.random() * chars.length)];
    }
    return secret;
  }

  private formatSecret(secret: string): string {
    // Format as groups of 4 characters
    return secret.match(/.{1,4}/g)?.join(' ') || secret;
  }

  private async generateQRCode(data: string): Promise<string> {
    // In production, use a QR code library
    // For now, return a placeholder
    return `data:image/svg+xml;base64,${btoa(`
      <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" fill="white"/>
        <text x="100" y="100" text-anchor="middle" font-family="Arial" font-size="14">
          QR Code Placeholder
        </text>
      </svg>
    `)}`;
  }

  private verifyTOTPCode(code: string, secret: string): boolean {
    // In production, use a proper TOTP library (e.g., otplib)
    // This is a simplified verification
    const time = Math.floor(Date.now() / 1000 / 30); // 30-second window
    
    for (let i = -this.TOTP_WINDOW; i <= this.TOTP_WINDOW; i++) {
      const expectedCode = this.generateTOTPCode(secret, time + i);
      if (code === expectedCode) {
        return true;
      }
    }
    
    return false;
  }

  private generateTOTPCode(secret: string, time: number): string {
    // Simplified TOTP generation - in production use proper HMAC-SHA1
    const hash = this.simpleHash(`${secret}${time}`);
    return String(hash % 1000000).padStart(6, '0');
  }

  private simpleHash(input: string): number {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      const char = input.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  private generateBackupCodes(): string[] {
    const codes: string[] = [];
    for (let i = 0; i < this.BACKUP_CODE_COUNT; i++) {
      codes.push(this.generateAlphanumericCode(this.BACKUP_CODE_LENGTH));
    }
    return codes;
  }

  private hashBackupCodes(codes: string[]): string[] {
    // In production, use bcrypt or similar
    return codes.map(code => btoa(code));
  }

  private verifyBackupCode(code: string, hashedCodes: string[]): boolean {
    const hashedInput = btoa(code);
    const index = hashedCodes.indexOf(hashedInput);
    
    if (index !== -1) {
      // Mark as used
      hashedCodes.splice(index, 1);
      return true;
    }
    
    return false;
  }

  private generateNumericCode(length: number): string {
    let code = '';
    for (let i = 0; i < length; i++) {
      code += Math.floor(Math.random() * 10);
    }
    return code;
  }

  private generateAlphanumericCode(length: number): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < length; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  }

  private formatPhoneNumber(phone: string): string {
    // Remove all non-digits
    const digits = phone.replace(/\D/g, '');
    
    // Add country code if missing (assuming US)
    if (digits.length === 10) {
      return `+1${digits}`;
    }
    
    return `+${digits}`;
  }

  private maskPhoneNumber(phone: string): string {
    // Show last 4 digits only
    return `***-***-${phone.slice(-4)}`;
  }

  private async sendSMS(phoneNumber: string, message: string): Promise<void> {
    // In production, integrate with SMS provider (Twilio, AWS SNS, etc.)
    console.log(`Sending SMS to ${phoneNumber}: ${message}`);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  private addMethod(userId: string, method: MFAMethod): void {
    const methods = this.userMethods.get(userId) || [];
    methods.push(method);
    this.userMethods.set(userId, methods);
  }

  private sanitizeMethod(method: MFAMethod): MFAMethod {
    // Remove sensitive data before sending to client
    const sanitized = { ...method };
    delete sanitized.metadata?.secret;
    delete sanitized.metadata?.backupCodes;
    delete sanitized.metadata?.verificationCode;
    return sanitized;
  }

  private createTrustedDevice(userId: string): string {
    const device: TrustedDevice = {
      id: this.generateId(),
      userId,
      deviceFingerprint: this.generateDeviceFingerprint(),
      name: this.getDeviceName(),
      lastUsedAt: new Date(),
      expiresAt: new Date(Date.now() + this.DEVICE_TRUST_DURATION)
    };

    const devices = this.trustedDevices.get(userId) || [];
    devices.push(device);
    this.trustedDevices.set(userId, devices);

    // Return trust token
    return btoa(JSON.stringify({
      deviceId: device.id,
      userId,
      fingerprint: device.deviceFingerprint,
      expires: device.expiresAt.getTime()
    }));
  }

  private generateDeviceFingerprint(): string {
    // In production, use a proper device fingerprinting library
    const ua = navigator.userAgent;
    const screen = `${window.screen.width}x${window.screen.height}`;
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    
    return btoa(`${ua}|${screen}|${timezone}`);
  }

  private getDeviceName(): string {
    const ua = navigator.userAgent;
    
    if (/iPhone/.test(ua)) return 'iPhone';
    if (/iPad/.test(ua)) return 'iPad';
    if (/Android/.test(ua)) return 'Android Device';
    if (/Windows/.test(ua)) return 'Windows PC';
    if (/Mac/.test(ua)) return 'Mac';
    
    return 'Unknown Device';
  }

  private removeTrustedDevice(userId: string, deviceId: string): void {
    const devices = this.trustedDevices.get(userId) || [];
    const filtered = devices.filter(d => d.id !== deviceId);
    this.trustedDevices.set(userId, filtered);
  }

  private cleanupExpiredChallenges(): void {
    setInterval(() => {
      const now = new Date();
      for (const [id, challenge] of this.activeChallenges.entries()) {
        if (now > challenge.expiresAt) {
          this.activeChallenges.delete(id);
        }
      }
    }, 60000); // Run every minute
  }

  private generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Export singleton instance
export const mfaService = MFAService.getInstance();

// Export types
export type { MFAMethod, TOTPSetup, MFAChallenge, MFAVerification, TrustedDevice };