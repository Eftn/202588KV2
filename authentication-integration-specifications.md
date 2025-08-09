# Authentication & SSO Integration Specifications

## 1. OAuth 2.0 Implementation

### OAuth Flow Architecture
```mermaid
sequenceDiagram
    participant User
    participant ClaimIQ
    participant AuthServer
    participant Provider
    
    User->>ClaimIQ: Click "Login with Provider"
    ClaimIQ->>Provider: Redirect to OAuth Provider
    Provider->>User: Show login page
    User->>Provider: Enter credentials
    Provider->>ClaimIQ: Redirect with auth code
    ClaimIQ->>AuthServer: Exchange code for tokens
    AuthServer->>Provider: Validate code
    Provider->>AuthServer: Return tokens
    AuthServer->>ClaimIQ: Return JWT + refresh token
    ClaimIQ->>User: Redirect to dashboard
```

### OAuth Configuration
```typescript
interface OAuthConfig {
  provider: 'google' | 'microsoft' | 'okta' | 'auth0';
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  scope: string[];
  authorizationUrl: string;
  tokenUrl: string;
  userInfoUrl: string;
}

// OAuth Provider Configurations
const oauthProviders: Record<string, OAuthConfig> = {
  google: {
    provider: 'google',
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    redirectUri: `${process.env.APP_URL}/auth/callback/google`,
    scope: ['openid', 'profile', 'email'],
    authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    userInfoUrl: 'https://www.googleapis.com/oauth2/v2/userinfo'
  },
  microsoft: {
    provider: 'microsoft',
    clientId: process.env.MICROSOFT_CLIENT_ID,
    clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
    redirectUri: `${process.env.APP_URL}/auth/callback/microsoft`,
    scope: ['openid', 'profile', 'email', 'User.Read'],
    authorizationUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
    tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
    userInfoUrl: 'https://graph.microsoft.com/v1.0/me'
  },
  okta: {
    provider: 'okta',
    clientId: process.env.OKTA_CLIENT_ID,
    clientSecret: process.env.OKTA_CLIENT_SECRET,
    redirectUri: `${process.env.APP_URL}/auth/callback/okta`,
    scope: ['openid', 'profile', 'email'],
    authorizationUrl: `${process.env.OKTA_DOMAIN}/oauth2/v1/authorize`,
    tokenUrl: `${process.env.OKTA_DOMAIN}/oauth2/v1/token`,
    userInfoUrl: `${process.env.OKTA_DOMAIN}/oauth2/v1/userinfo`
  }
};
```

### OAuth Service Implementation
```typescript
class OAuthService {
  private providers: Map<string, OAuthConfig>;
  
  constructor() {
    this.providers = new Map(Object.entries(oauthProviders));
  }
  
  // Generate OAuth authorization URL
  getAuthorizationUrl(provider: string, state: string): string {
    const config = this.providers.get(provider);
    if (!config) throw new Error(`Unknown OAuth provider: ${provider}`);
    
    const params = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: config.redirectUri,
      response_type: 'code',
      scope: config.scope.join(' '),
      state,
      access_type: 'offline', // For refresh tokens
      prompt: 'consent'
    });
    
    return `${config.authorizationUrl}?${params}`;
  }
  
  // Exchange authorization code for tokens
  async exchangeCodeForTokens(
    provider: string,
    code: string
  ): Promise<OAuthTokens> {
    const config = this.providers.get(provider);
    if (!config) throw new Error(`Unknown OAuth provider: ${provider}`);
    
    const response = await fetch(config.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: config.redirectUri,
        client_id: config.clientId,
        client_secret: config.clientSecret
      })
    });
    
    if (!response.ok) {
      throw new Error('Failed to exchange code for tokens');
    }
    
    return response.json();
  }
  
  // Get user info from OAuth provider
  async getUserInfo(provider: string, accessToken: string): Promise<OAuthUser> {
    const config = this.providers.get(provider);
    if (!config) throw new Error(`Unknown OAuth provider: ${provider}`);
    
    const response = await fetch(config.userInfoUrl, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch user info');
    }
    
    const data = await response.json();
    
    // Normalize user data across providers
    return this.normalizeUserData(provider, data);
  }
  
  private normalizeUserData(provider: string, data: any): OAuthUser {
    switch (provider) {
      case 'google':
        return {
          id: data.id,
          email: data.email,
          name: data.name,
          picture: data.picture,
          provider
        };
      case 'microsoft':
        return {
          id: data.id,
          email: data.mail || data.userPrincipalName,
          name: data.displayName,
          picture: null,
          provider
        };
      case 'okta':
        return {
          id: data.sub,
          email: data.email,
          name: data.name,
          picture: data.picture,
          provider
        };
      default:
        throw new Error(`Unknown provider: ${provider}`);
    }
  }
}
```

## 2. SAML 2.0 Implementation

### SAML Configuration
```typescript
interface SAMLConfig {
  entryPoint: string;
  issuer: string;
  cert: string;
  privateCert?: string;
  callbackUrl: string;
  identifierFormat?: string;
  attributeMapping: {
    email: string;
    name: string;
    groups?: string;
    department?: string;
  };
}

// SAML Service Provider Configuration
const samlConfig: SAMLConfig = {
  entryPoint: process.env.SAML_ENTRY_POINT,
  issuer: process.env.SAML_ISSUER || 'claimiq-dashboard',
  cert: process.env.SAML_CERT,
  privateCert: process.env.SAML_PRIVATE_CERT,
  callbackUrl: `${process.env.APP_URL}/auth/saml/callback`,
  identifierFormat: 'urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress',
  attributeMapping: {
    email: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress',
    name: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name',
    groups: 'http://schemas.xmlsoap.org/claims/Group',
    department: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/department'
  }
};
```

### SAML Service Implementation
```typescript
import { SAML } from '@node-saml/node-saml';

class SAMLService {
  private saml: SAML;
  
  constructor(config: SAMLConfig) {
    this.saml = new SAML({
      entryPoint: config.entryPoint,
      issuer: config.issuer,
      cert: config.cert,
      privateKey: config.privateCert,
      callbackUrl: config.callbackUrl,
      identifierFormat: config.identifierFormat,
      wantAssertionsSigned: true,
      signatureAlgorithm: 'sha256'
    });
  }
  
  // Generate SAML login URL
  async getLoginUrl(): Promise<string> {
    return new Promise((resolve, reject) => {
      this.saml.getAuthorizeUrl({}, (err, url) => {
        if (err) reject(err);
        else resolve(url);
      });
    });
  }
  
  // Validate SAML response
  async validateResponse(samlResponse: string): Promise<SAMLUser> {
    return new Promise((resolve, reject) => {
      this.saml.validatePostResponse({ SAMLResponse: samlResponse }, (err, profile) => {
        if (err) reject(err);
        else resolve(this.mapSAMLProfile(profile));
      });
    });
  }
  
  // Generate SAML metadata
  generateMetadata(): string {
    return this.saml.generateServiceProviderMetadata();
  }
  
  private mapSAMLProfile(profile: any): SAMLUser {
    const { attributeMapping } = samlConfig;
    
    return {
      id: profile.nameID,
      email: profile[attributeMapping.email],
      name: profile[attributeMapping.name],
      groups: profile[attributeMapping.groups] || [],
      department: profile[attributeMapping.department],
      sessionIndex: profile.sessionIndex,
      nameIDFormat: profile.nameIDFormat
    };
  }
}
```

## 3. Multi-Factor Authentication (MFA)

### MFA Configuration
```typescript
interface MFAConfig {
  enabled: boolean;
  providers: MFAProvider[];
  backupCodes: {
    count: number;
    length: number;
  };
  trustDevice: {
    enabled: boolean;
    duration: number; // days
  };
}

interface MFAProvider {
  type: 'totp' | 'sms' | 'email' | 'push';
  enabled: boolean;
  config?: any;
}

const mfaConfig: MFAConfig = {
  enabled: true,
  providers: [
    {
      type: 'totp',
      enabled: true,
      config: {
        issuer: 'ClaimIQ',
        algorithm: 'SHA256',
        digits: 6,
        period: 30
      }
    },
    {
      type: 'sms',
      enabled: true,
      config: {
        provider: 'twilio',
        from: process.env.TWILIO_PHONE_NUMBER
      }
    },
    {
      type: 'email',
      enabled: true,
      config: {
        from: 'noreply@claimiq.com',
        subject: 'Your ClaimIQ verification code'
      }
    }
  ],
  backupCodes: {
    count: 10,
    length: 8
  },
  trustDevice: {
    enabled: true,
    duration: 30
  }
};
```

### MFA Service Implementation
```typescript
import * as speakeasy from 'speakeasy';
import * as QRCode from 'qrcode';
import { randomBytes } from 'crypto';

class MFAService {
  // Generate TOTP secret
  generateTOTPSecret(userId: string): TOTPSecret {
    const secret = speakeasy.generateSecret({
      name: `ClaimIQ (${userId})`,
      issuer: 'ClaimIQ',
      length: 32
    });
    
    return {
      secret: secret.base32,
      url: secret.otpauth_url,
      qr: null // Will be generated separately
    };
  }
  
  // Generate QR code for TOTP
  async generateQRCode(otpauthUrl: string): Promise<string> {
    return QRCode.toDataURL(otpauthUrl);
  }
  
  // Verify TOTP token
  verifyTOTPToken(secret: string, token: string): boolean {
    return speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
      window: 2 // Allow 2 time steps for clock drift
    });
  }
  
  // Generate backup codes
  generateBackupCodes(count: number, length: number): string[] {
    const codes: string[] = [];
    
    for (let i = 0; i < count; i++) {
      const code = randomBytes(length / 2).toString('hex').toUpperCase();
      codes.push(code);
    }
    
    return codes;
  }
  
  // Send SMS verification
  async sendSMSVerification(phoneNumber: string, code: string): Promise<void> {
    // Implementation depends on SMS provider (Twilio, AWS SNS, etc.)
    const twilioClient = new Twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    
    await twilioClient.messages.create({
      body: `Your ClaimIQ verification code is: ${code}`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phoneNumber
    });
  }
  
  // Generate device trust token
  generateDeviceTrustToken(userId: string, deviceId: string): string {
    const payload = {
      userId,
      deviceId,
      trustedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + mfaConfig.trustDevice.duration * 24 * 60 * 60 * 1000).toISOString()
    };
    
    return jwt.sign(payload, process.env.DEVICE_TRUST_SECRET);
  }
}
```

## 4. Session Management

### Session Configuration
```typescript
interface SessionConfig {
  secret: string;
  name: string;
  cookie: {
    httpOnly: boolean;
    secure: boolean;
    sameSite: 'strict' | 'lax' | 'none';
    maxAge: number;
    domain?: string;
  };
  rolling: boolean;
  resave: boolean;
  saveUninitialized: boolean;
  timeout: {
    idle: number; // minutes
    absolute: number; // minutes
    warning: number; // minutes before timeout
  };
}

const sessionConfig: SessionConfig = {
  secret: process.env.SESSION_SECRET,
  name: 'claimiq.sid',
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    domain: process.env.COOKIE_DOMAIN
  },
  rolling: true,
  resave: false,
  saveUninitialized: false,
  timeout: {
    idle: 30, // 30 minutes
    absolute: 480, // 8 hours
    warning: 5 // 5 minutes before timeout
  }
};
```

### Session Manager Implementation
```typescript
class SessionManager {
  private sessions: Map<string, Session> = new Map();
  private config: SessionConfig;
  
  constructor(config: SessionConfig) {
    this.config = config;
    this.startCleanupInterval();
  }
  
  // Create new session
  createSession(userId: string, metadata?: any): Session {
    const sessionId = this.generateSessionId();
    const now = new Date();
    
    const session: Session = {
      id: sessionId,
      userId,
      createdAt: now,
      lastActivity: now,
      expiresAt: new Date(now.getTime() + this.config.timeout.absolute * 60 * 1000),
      metadata: {
        ...metadata,
        userAgent: metadata?.userAgent,
        ipAddress: metadata?.ipAddress,
        deviceId: metadata?.deviceId
      }
    };
    
    this.sessions.set(sessionId, session);
    return session;
  }
  
  // Update session activity
  touchSession(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (!session) return;
    
    const now = new Date();
    const idleTimeout = this.config.timeout.idle * 60 * 1000;
    
    // Check if session is still within idle timeout
    if (now.getTime() - session.lastActivity.getTime() < idleTimeout) {
      session.lastActivity = now;
    } else {
      // Session expired due to inactivity
      this.destroySession(sessionId);
    }
  }
  
  // Check if session needs timeout warning
  shouldWarnTimeout(sessionId: string): boolean {
    const session = this.sessions.get(sessionId);
    if (!session) return false;
    
    const now = new Date();
    const warningTime = this.config.timeout.warning * 60 * 1000;
    const timeUntilTimeout = session.expiresAt.getTime() - now.getTime();
    
    return timeUntilTimeout <= warningTime && timeUntilTimeout > 0;
  }
  
  // Destroy session
  destroySession(sessionId: string): void {
    this.sessions.delete(sessionId);
  }
  
  // Cleanup expired sessions
  private startCleanupInterval(): void {
    setInterval(() => {
      const now = new Date();
      
      for (const [sessionId, session] of this.sessions) {
        if (now > session.expiresAt) {
          this.destroySession(sessionId);
        }
      }
    }, 60 * 1000); // Run every minute
  }
  
  private generateSessionId(): string {
    return randomBytes(32).toString('hex');
  }
}
```

## 5. React Authentication Components

### Auth Context Provider
```typescript
interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  loginWithOAuth: (provider: string) => void;
  loginWithSAML: () => void;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  setupMFA: (type: MFAType) => Promise<void>;
  verifyMFA: (code: string) => Promise<void>;
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mfaRequired, setMfaRequired] = useState(false);
  
  // Check authentication status on mount
  useEffect(() => {
    checkAuthStatus();
  }, []);
  
  // Setup session timeout warning
  useEffect(() => {
    if (!user) return;
    
    const warningTimer = setInterval(() => {
      checkSessionTimeout();
    }, 60 * 1000); // Check every minute
    
    return () => clearInterval(warningTimer);
  }, [user]);
  
  const checkAuthStatus = async () => {
    try {
      const response = await api.get('/auth/status');
      if (response.data.authenticated) {
        setUser(response.data.user);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const login = async (credentials: LoginCredentials) => {
    try {
      const response = await api.post('/auth/login', credentials);
      
      if (response.data.mfaRequired) {
        setMfaRequired(true);
        return;
      }
      
      setUser(response.data.user);
      localStorage.setItem('token', response.data.token);
      
      // Redirect to intended page or dashboard
      const intended = sessionStorage.getItem('intendedUrl') || '/dashboard';
      window.location.href = intended;
    } catch (error) {
      throw new Error('Login failed');
    }
  };
  
  const loginWithOAuth = (provider: string) => {
    // Store current URL for redirect after login
    sessionStorage.setItem('intendedUrl', window.location.pathname);
    
    // Redirect to OAuth provider
    window.location.href = `/api/auth/oauth/${provider}`;
  };
  
  const loginWithSAML = () => {
    sessionStorage.setItem('intendedUrl', window.location.pathname);
    window.location.href = '/api/auth/saml/login';
  };
  
  const logout = async () => {
    try {
      await api.post('/auth/logout');
      setUser(null);
      localStorage.removeItem('token');
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };
  
  const value: AuthContextValue = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    loginWithOAuth,
    loginWithSAML,
    logout,
    refreshToken,
    setupMFA,
    verifyMFA
  };
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
```

### Protected Route Component
```typescript
interface ProtectedRouteProps {
  children: ReactNode;
  requiredRoles?: string[];
  requiredPermissions?: string[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRoles = [],
  requiredPermissions = []
}) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  
  if (isLoading) {
    return <LoadingScreen />;
  }
  
  if (!isAuthenticated) {
    // Store intended destination
    sessionStorage.setItem('intendedUrl', location.pathname);
    return <Navigate to="/login" replace />;
  }
  
  // Check role-based access
  if (requiredRoles.length > 0) {
    const hasRequiredRole = requiredRoles.some(role => 
      user?.roles?.includes(role)
    );
    
    if (!hasRequiredRole) {
      return <AccessDenied />;
    }
  }
  
  // Check permission-based access
  if (requiredPermissions.length > 0) {
    const hasRequiredPermission = requiredPermissions.every(permission =>
      user?.permissions?.includes(permission)
    );
    
    if (!hasRequiredPermission) {
      return <AccessDenied />;
    }
  }
  
  return <>{children}</>;
};
```

### Login Page Component
```typescript
export const LoginPage: React.FC = () => {
  const { login, loginWithOAuth, loginWithSAML } = useAuth();
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      await login(credentials);
    } catch (err) {
      setError('Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <LoginContainer>
      <LoginCard>
        <Logo src="/logo.svg" alt="ClaimIQ" />
        <Title>Sign in to ClaimIQ</Title>
        
        <Form onSubmit={handleSubmit}>
          <Input
            type="email"
            placeholder="Email address"
            value={credentials.email}
            onChange={(e) => setCredentials({ ...credentials, email: e.target.value })}
            required
          />
          
          <Input
            type="password"
            placeholder="Password"
            value={credentials.password}
            onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
            required
          />
          
          {error && <ErrorMessage>{error}</ErrorMessage>}
          
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Signing in...' : 'Sign in'}
          </Button>
        </Form>
        
        <Divider>or</Divider>
        
        <SSOButtons>
          <SSOButton onClick={() => loginWithOAuth('google')}>
            <GoogleIcon /> Sign in with Google
          </SSOButton>
          
          <SSOButton onClick={() => loginWithOAuth('microsoft')}>
            <MicrosoftIcon /> Sign in with Microsoft
          </SSOButton>
          
          <SSOButton onClick={loginWithSAML}>
            <SAMLIcon /> Sign in with SSO
          </SSOButton>
        </SSOButtons>
        
        <Links>
          <Link to="/forgot-password">Forgot password?</Link>
          <Link to="/contact">Contact support</Link>
        </Links>
      </LoginCard>
    </LoginContainer>
  );
};
```

## 6. Security Headers & CORS Configuration

```typescript
// Security headers middleware
export const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https:",
    "connect-src 'self' wss: https://api.claimiq.com"
  ].join('; ')
};

// CORS configuration
export const corsOptions = {
  origin: (origin: string, callback: Function) => {
    const allowedOrigins = [
      process.env.APP_URL,
      'http://localhost:3000',
      'http://localhost:5173'
    ];
    
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
  exposedHeaders: ['X-Total-Count', 'X-Page-Count']
};