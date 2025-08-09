// OAuth Provider Configuration and Implementation
// Supports Google, Microsoft, and Okta authentication
class OAuthService {
    constructor() {
        Object.defineProperty(this, "providers", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "states", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "STATE_EXPIRY", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 600000
        }); // 10 minutes
        this.initializeProviders();
        this.cleanupExpiredStates();
    }
    static getInstance() {
        if (!OAuthService.instance) {
            OAuthService.instance = new OAuthService();
        }
        return OAuthService.instance;
    }
    /**
     * Initialize OAuth providers
     */
    initializeProviders() {
        // Google OAuth Configuration
        this.providers.set('google', {
            name: 'Google',
            clientId: process.env.VITE_GOOGLE_CLIENT_ID || '',
            clientSecret: process.env.VITE_GOOGLE_CLIENT_SECRET,
            authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
            tokenUrl: 'https://oauth2.googleapis.com/token',
            userInfoUrl: 'https://www.googleapis.com/oauth2/v2/userinfo',
            scope: [
                'openid',
                'email',
                'profile'
            ],
            redirectUri: `${window.location.origin}/auth/callback/google`,
            responseType: 'code',
            grantType: 'authorization_code',
            additionalParams: {
                access_type: 'offline',
                prompt: 'consent'
            }
        });
        // Microsoft OAuth Configuration
        this.providers.set('microsoft', {
            name: 'Microsoft',
            clientId: process.env.VITE_MICROSOFT_CLIENT_ID || '',
            clientSecret: process.env.VITE_MICROSOFT_CLIENT_SECRET,
            authorizationUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
            tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
            userInfoUrl: 'https://graph.microsoft.com/v1.0/me',
            scope: [
                'openid',
                'email',
                'profile',
                'User.Read'
            ],
            redirectUri: `${window.location.origin}/auth/callback/microsoft`,
            responseType: 'code',
            grantType: 'authorization_code'
        });
        // Okta OAuth Configuration
        this.providers.set('okta', {
            name: 'Okta',
            clientId: process.env.VITE_OKTA_CLIENT_ID || '',
            clientSecret: process.env.VITE_OKTA_CLIENT_SECRET,
            authorizationUrl: `${process.env.VITE_OKTA_DOMAIN}/oauth2/default/v1/authorize`,
            tokenUrl: `${process.env.VITE_OKTA_DOMAIN}/oauth2/default/v1/token`,
            userInfoUrl: `${process.env.VITE_OKTA_DOMAIN}/oauth2/default/v1/userinfo`,
            scope: [
                'openid',
                'email',
                'profile'
            ],
            redirectUri: `${window.location.origin}/auth/callback/okta`,
            responseType: 'code',
            grantType: 'authorization_code'
        });
    }
    /**
     * Get authorization URL for a provider
     */
    async getAuthorizationUrl(provider, options = {}) {
        const config = this.providers.get(provider);
        if (!config) {
            throw new Error(`Unknown OAuth provider: ${provider}`);
        }
        // Generate state if not provided
        const state = options.state || this.generateState();
        const nonce = options.nonce || this.generateNonce();
        // PKCE support
        let codeChallenge;
        let codeVerifier;
        if (options.usePKCE) {
            codeVerifier = this.generateCodeVerifier();
            codeChallenge = await this.generateCodeChallenge(codeVerifier);
        }
        // Store state for verification
        this.states.set(state, {
            state,
            nonce,
            codeVerifier,
            redirectUrl: options.redirectUrl,
            timestamp: Date.now()
        });
        // Build authorization URL
        const params = new URLSearchParams({
            client_id: config.clientId,
            redirect_uri: config.redirectUri,
            response_type: config.responseType,
            scope: config.scope.join(' '),
            state,
            nonce
        });
        // Add PKCE parameters
        if (codeChallenge) {
            params.append('code_challenge', codeChallenge);
            params.append('code_challenge_method', 'S256');
        }
        // Add login hint if provided
        if (options.loginHint) {
            params.append('login_hint', options.loginHint);
        }
        // Add provider-specific parameters
        if (config.additionalParams) {
            Object.entries(config.additionalParams).forEach(([key, value]) => {
                params.append(key, value);
            });
        }
        return `${config.authorizationUrl}?${params.toString()}`;
    }
    /**
     * Handle OAuth callback
     */
    async handleCallback(provider, code, state) {
        const config = this.providers.get(provider);
        if (!config) {
            throw new Error(`Unknown OAuth provider: ${provider}`);
        }
        // Verify state
        const storedState = this.states.get(state);
        if (!storedState) {
            throw new Error('Invalid state parameter');
        }
        // Check state expiry
        if (Date.now() - storedState.timestamp > this.STATE_EXPIRY) {
            this.states.delete(state);
            throw new Error('State parameter expired');
        }
        try {
            // Exchange code for token
            const token = await this.exchangeCodeForToken(config, code, storedState.codeVerifier);
            // Get user info
            const user = await this.getUserInfo(config, token);
            // Clean up state
            this.states.delete(state);
            return {
                ...user,
                provider
            };
        }
        catch (error) {
            this.states.delete(state);
            throw error;
        }
    }
    /**
     * Exchange authorization code for token
     */
    async exchangeCodeForToken(config, code, codeVerifier) {
        const params = new URLSearchParams({
            grant_type: config.grantType,
            code,
            redirect_uri: config.redirectUri,
            client_id: config.clientId
        });
        // Add client secret if available (for server-side flow)
        if (config.clientSecret) {
            params.append('client_secret', config.clientSecret);
        }
        // Add PKCE verifier if used
        if (codeVerifier) {
            params.append('code_verifier', codeVerifier);
        }
        const response = await fetch(config.tokenUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: params.toString()
        });
        if (!response.ok) {
            const error = await response.text();
            throw new Error(`Token exchange failed: ${error}`);
        }
        const data = await response.json();
        return {
            accessToken: data.access_token,
            refreshToken: data.refresh_token,
            expiresIn: data.expires_in,
            tokenType: data.token_type,
            scope: data.scope,
            idToken: data.id_token
        };
    }
    /**
     * Get user info from provider
     */
    async getUserInfo(config, token) {
        const response = await fetch(config.userInfoUrl, {
            headers: {
                'Authorization': `${token.tokenType} ${token.accessToken}`
            }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch user info');
        }
        const data = await response.json();
        // Normalize user data based on provider
        switch (config.name.toLowerCase()) {
            case 'google':
                return {
                    id: data.id,
                    email: data.email,
                    name: data.name,
                    picture: data.picture,
                    provider: 'google',
                    providerData: data
                };
            case 'microsoft':
                return {
                    id: data.id,
                    email: data.mail || data.userPrincipalName,
                    name: data.displayName,
                    picture: undefined, // Would need additional Graph API call
                    provider: 'microsoft',
                    providerData: data
                };
            case 'okta':
                return {
                    id: data.sub,
                    email: data.email,
                    name: data.name,
                    picture: data.picture,
                    provider: 'okta',
                    providerData: data
                };
            default:
                return {
                    id: data.sub || data.id,
                    email: data.email,
                    name: data.name || data.displayName,
                    picture: data.picture,
                    provider: config.name,
                    providerData: data
                };
        }
    }
    /**
     * Refresh access token
     */
    async refreshToken(provider, refreshToken) {
        const config = this.providers.get(provider);
        if (!config) {
            throw new Error(`Unknown OAuth provider: ${provider}`);
        }
        const params = new URLSearchParams({
            grant_type: 'refresh_token',
            refresh_token: refreshToken,
            client_id: config.clientId
        });
        if (config.clientSecret) {
            params.append('client_secret', config.clientSecret);
        }
        const response = await fetch(config.tokenUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: params.toString()
        });
        if (!response.ok) {
            throw new Error('Token refresh failed');
        }
        const data = await response.json();
        return {
            accessToken: data.access_token,
            refreshToken: data.refresh_token || refreshToken,
            expiresIn: data.expires_in,
            tokenType: data.token_type,
            scope: data.scope
        };
    }
    /**
     * Revoke token
     */
    async revokeToken(provider, token, tokenType = 'access_token') {
        const config = this.providers.get(provider);
        if (!config) {
            throw new Error(`Unknown OAuth provider: ${provider}`);
        }
        // Build revocation URL (provider-specific)
        let revokeUrl;
        switch (provider) {
            case 'google':
                revokeUrl = `https://oauth2.googleapis.com/revoke?token=${token}`;
                break;
            case 'microsoft':
                // Microsoft doesn't support token revocation
                return;
            case 'okta':
                revokeUrl = `${process.env.VITE_OKTA_DOMAIN}/oauth2/default/v1/revoke`;
                break;
            default:
                throw new Error(`Token revocation not supported for ${provider}`);
        }
        // Revoke token
        const response = await fetch(revokeUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: new URLSearchParams({
                token,
                token_type_hint: tokenType,
                client_id: config.clientId
            }).toString()
        });
        if (!response.ok && response.status !== 200) {
            throw new Error('Token revocation failed');
        }
    }
    /**
     * Get available providers
     */
    getProviders() {
        return Array.from(this.providers.entries()).map(([id, config]) => ({
            id,
            name: config.name
        }));
    }
    /**
     * Validate ID token (for OpenID Connect)
     */
    async validateIdToken(provider, idToken, nonce) {
        // Decode JWT (without verification for now)
        const parts = idToken.split('.');
        if (parts.length !== 3) {
            throw new Error('Invalid ID token format');
        }
        const payload = JSON.parse(atob(parts[1]));
        // Basic validation
        const now = Math.floor(Date.now() / 1000);
        if (payload.exp && payload.exp < now) {
            throw new Error('ID token expired');
        }
        if (payload.iat && payload.iat > now + 300) {
            throw new Error('ID token issued in the future');
        }
        if (nonce && payload.nonce !== nonce) {
            throw new Error('Nonce mismatch');
        }
        // Provider-specific validation
        const config = this.providers.get(provider);
        if (config) {
            if (payload.aud !== config.clientId) {
                throw new Error('Invalid audience');
            }
        }
        return payload;
    }
    /**
     * Generate state parameter
     */
    generateState() {
        const array = new Uint8Array(32);
        crypto.getRandomValues(array);
        return btoa(String.fromCharCode(...array))
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=/g, '');
    }
    /**
     * Generate nonce
     */
    generateNonce() {
        return this.generateState();
    }
    /**
     * Generate PKCE code verifier
     */
    generateCodeVerifier() {
        const array = new Uint8Array(32);
        crypto.getRandomValues(array);
        return btoa(String.fromCharCode(...array))
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=/g, '');
    }
    /**
     * Generate PKCE code challenge
     */
    async generateCodeChallenge(verifier) {
        const encoder = new TextEncoder();
        const data = encoder.encode(verifier);
        const digest = await crypto.subtle.digest('SHA-256', data);
        return btoa(String.fromCharCode(...new Uint8Array(digest)))
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=/g, '');
    }
    /**
     * Clean up expired states
     */
    cleanupExpiredStates() {
        setInterval(() => {
            const now = Date.now();
            for (const [state, data] of this.states.entries()) {
                if (now - data.timestamp > this.STATE_EXPIRY) {
                    this.states.delete(state);
                }
            }
        }, 60000); // Run every minute
    }
}
// Export singleton instance
export const oauthService = OAuthService.getInstance();
