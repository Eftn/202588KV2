// SAML Service Provider Implementation
// Supports SAML 2.0 authentication for enterprise SSO
class SAMLService {
    constructor() {
        Object.defineProperty(this, "configs", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "pendingRequests", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "REQUEST_EXPIRY", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 300000
        }); // 5 minutes
        this.initializeConfigs();
        this.cleanupExpiredRequests();
    }
    static getInstance() {
        if (!SAMLService.instance) {
            SAMLService.instance = new SAMLService();
        }
        return SAMLService.instance;
    }
    /**
     * Initialize SAML configurations
     */
    initializeConfigs() {
        // Default SAML configuration
        this.configs.set('default', {
            entityId: process.env.VITE_SAML_ENTITY_ID || `${window.location.origin}/saml/metadata`,
            assertionConsumerServiceUrl: `${window.location.origin}/saml/acs`,
            singleLogoutServiceUrl: `${window.location.origin}/saml/sls`,
            x509cert: process.env.VITE_SAML_CERT || '',
            privateKey: process.env.VITE_SAML_PRIVATE_KEY,
            identityProviderUrl: process.env.VITE_SAML_IDP_URL || '',
            identityProviderSingleLogoutUrl: process.env.VITE_SAML_IDP_SLO_URL,
            identityProviderCertificate: process.env.VITE_SAML_IDP_CERT || '',
            signatureAlgorithm: 'sha256',
            digestAlgorithm: 'sha256',
            wantAssertionsSigned: true,
            wantAssertionsEncrypted: false,
            authnRequestsSigned: true,
            wantMessagesSigned: true,
            nameIdFormat: 'urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress',
            attributeMapping: {
                email: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress',
                name: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name',
                firstName: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname',
                lastName: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname',
                groups: 'http://schemas.xmlsoap.org/claims/Group'
            }
        });
    }
    /**
     * Generate SAML authentication request
     */
    generateAuthRequest(configName = 'default', relayState) {
        const config = this.configs.get(configName);
        if (!config) {
            throw new Error(`SAML configuration '${configName}' not found`);
        }
        const requestId = this.generateId();
        const issueInstant = new Date().toISOString();
        // Create SAML request
        const samlRequest = {
            id: requestId,
            issueInstant,
            destination: config.identityProviderUrl,
            assertionConsumerServiceURL: config.assertionConsumerServiceUrl,
            issuer: config.entityId,
            nameIDFormat: config.nameIdFormat
        };
        // Store request for validation
        this.pendingRequests.set(requestId, {
            timestamp: Date.now(),
            relayState
        });
        // Build XML
        const requestXml = this.buildAuthRequestXml(samlRequest, config);
        // Sign if required
        const signedXml = config.authnRequestsSigned
            ? this.signXml(requestXml, config)
            : requestXml;
        // Encode and build URL
        const encodedRequest = this.encodeRequest(signedXml);
        const url = this.buildRedirectUrl(config.identityProviderUrl, encodedRequest, relayState);
        return { url, request: signedXml };
    }
    /**
     * Process SAML response
     */
    async processSAMLResponse(samlResponse, configName = 'default') {
        const config = this.configs.get(configName);
        if (!config) {
            throw new Error(`SAML configuration '${configName}' not found`);
        }
        // Decode response
        const decodedResponse = this.decodeResponse(samlResponse);
        // Parse XML
        const response = this.parseResponse(decodedResponse);
        // Validate response
        await this.validateResponse(response, config);
        // Extract user data
        const user = this.extractUserData(response, config);
        // Clean up pending request
        if (response.inResponseTo) {
            this.pendingRequests.delete(response.inResponseTo);
        }
        return user;
    }
    /**
     * Generate logout request
     */
    generateLogoutRequest(nameId, sessionIndex, configName = 'default') {
        const config = this.configs.get(configName);
        if (!config || !config.identityProviderSingleLogoutUrl) {
            throw new Error('SAML logout not configured');
        }
        const requestId = this.generateId();
        const issueInstant = new Date().toISOString();
        // Build logout request XML
        const logoutXml = this.buildLogoutRequestXml({
            id: requestId,
            issueInstant,
            destination: config.identityProviderSingleLogoutUrl,
            issuer: config.entityId,
            nameId,
            nameIdFormat: config.nameIdFormat,
            sessionIndex
        });
        // Sign if required
        const signedXml = config.wantMessagesSigned
            ? this.signXml(logoutXml, config)
            : logoutXml;
        // Encode and build URL
        const encodedRequest = this.encodeRequest(signedXml);
        const url = this.buildRedirectUrl(config.identityProviderSingleLogoutUrl, encodedRequest);
        return { url, request: signedXml };
    }
    /**
     * Process logout response
     */
    async processLogoutResponse(samlResponse, configName = 'default') {
        const config = this.configs.get(configName);
        if (!config) {
            throw new Error(`SAML configuration '${configName}' not found`);
        }
        // Decode and parse response
        const decodedResponse = this.decodeResponse(samlResponse);
        const response = this.parseLogoutResponse(decodedResponse);
        // Validate signature if required
        if (config.wantMessagesSigned) {
            await this.validateSignature(decodedResponse, config);
        }
        // Check status
        return response.status.statusCode === 'urn:oasis:names:tc:SAML:2.0:status:Success';
    }
    /**
     * Get service provider metadata
     */
    getMetadata(configName = 'default') {
        const config = this.configs.get(configName);
        if (!config) {
            throw new Error(`SAML configuration '${configName}' not found`);
        }
        return `<?xml version="1.0"?>
<EntityDescriptor xmlns="urn:oasis:names:tc:SAML:2.0:metadata"
                  entityID="${config.entityId}">
  <SPSSODescriptor AuthnRequestsSigned="${config.authnRequestsSigned}"
                   WantAssertionsSigned="${config.wantAssertionsSigned}"
                   protocolSupportEnumeration="urn:oasis:names:tc:SAML:2.0:protocol">
    ${config.x509cert ? `
    <KeyDescriptor use="signing">
      <KeyInfo xmlns="http://www.w3.org/2000/09/xmldsig#">
        <X509Data>
          <X509Certificate>${config.x509cert}</X509Certificate>
        </X509Data>
      </KeyInfo>
    </KeyDescriptor>` : ''}
    <NameIDFormat>${config.nameIdFormat}</NameIDFormat>
    <AssertionConsumerService Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST"
                              Location="${config.assertionConsumerServiceUrl}"
                              index="1" />
    ${config.singleLogoutServiceUrl ? `
    <SingleLogoutService Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-Redirect"
                         Location="${config.singleLogoutServiceUrl}" />` : ''}
  </SPSSODescriptor>
</EntityDescriptor>`;
    }
    /**
     * Add or update SAML configuration
     */
    addConfiguration(name, config) {
        const existingConfig = this.configs.get('default');
        this.configs.set(name, {
            ...existingConfig,
            ...config
        });
    }
    /**
     * Private helper methods
     */
    buildAuthRequestXml(request, config) {
        return `<samlp:AuthnRequest
  xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol"
  xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion"
  ID="${request.id}"
  Version="2.0"
  IssueInstant="${request.issueInstant}"
  Destination="${request.destination}"
  AssertionConsumerServiceURL="${request.assertionConsumerServiceURL}">
  <saml:Issuer>${request.issuer}</saml:Issuer>
  <samlp:NameIDPolicy Format="${request.nameIDFormat}" AllowCreate="true"/>
  ${request.requestedAuthnContext ? `
  <samlp:RequestedAuthnContext Comparison="${request.requestedAuthnContext.comparison}">
    ${request.requestedAuthnContext.authnContextClassRef.map(ref => `<saml:AuthnContextClassRef>${ref}</saml:AuthnContextClassRef>`).join('\n    ')}
  </samlp:RequestedAuthnContext>` : ''}
</samlp:AuthnRequest>`;
    }
    buildLogoutRequestXml(params) {
        return `<samlp:LogoutRequest
  xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol"
  xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion"
  ID="${params.id}"
  Version="2.0"
  IssueInstant="${params.issueInstant}"
  Destination="${params.destination}">
  <saml:Issuer>${params.issuer}</saml:Issuer>
  <saml:NameID Format="${params.nameIdFormat}">${params.nameId}</saml:NameID>
  ${params.sessionIndex ? `<samlp:SessionIndex>${params.sessionIndex}</samlp:SessionIndex>` : ''}
</samlp:LogoutRequest>`;
    }
    signXml(xml, config) {
        // In production, use a proper XML signature library
        // This is a placeholder
        console.warn('XML signing not implemented - using unsigned XML');
        return xml;
    }
    encodeRequest(xml) {
        // Deflate and base64 encode
        const encoder = new TextEncoder();
        const data = encoder.encode(xml);
        // In production, would use pako or similar for deflate
        return btoa(String.fromCharCode(...data));
    }
    decodeResponse(encoded) {
        // Base64 decode (and inflate if needed)
        return atob(encoded);
    }
    buildRedirectUrl(destination, encodedRequest, relayState) {
        const params = new URLSearchParams({
            SAMLRequest: encodedRequest
        });
        if (relayState) {
            params.append('RelayState', relayState);
        }
        return `${destination}?${params.toString()}`;
    }
    parseResponse(xml) {
        // In production, use a proper XML parser
        // This is a simplified version
        const parser = new DOMParser();
        const doc = parser.parseFromString(xml, 'text/xml');
        // Extract basic response data
        const response = {
            id: doc.documentElement.getAttribute('ID') || '',
            inResponseTo: doc.documentElement.getAttribute('InResponseTo') || undefined,
            issueInstant: doc.documentElement.getAttribute('IssueInstant') || '',
            destination: doc.documentElement.getAttribute('Destination') || '',
            issuer: doc.querySelector('Issuer')?.textContent || '',
            status: {
                statusCode: doc.querySelector('StatusCode')?.getAttribute('Value') || '',
                statusMessage: doc.querySelector('StatusMessage')?.textContent || undefined
            }
        };
        // Extract assertion if present
        const assertion = doc.querySelector('Assertion');
        if (assertion) {
            response.assertion = this.parseAssertion(assertion);
        }
        return response;
    }
    parseAssertion(assertion) {
        const nameId = assertion.querySelector('NameID');
        const attributes = {};
        // Parse attributes
        assertion.querySelectorAll('Attribute').forEach(attr => {
            const name = attr.getAttribute('Name') || '';
            const values = Array.from(attr.querySelectorAll('AttributeValue'))
                .map(v => v.textContent);
            attributes[name] = values.length === 1 ? values[0] : values;
        });
        return {
            id: assertion.getAttribute('ID') || '',
            issueInstant: assertion.getAttribute('IssueInstant') || '',
            subject: {
                nameId: nameId?.textContent || '',
                nameIdFormat: nameId?.getAttribute('Format') || ''
            },
            attributes,
            authnStatement: {
                authnInstant: assertion.querySelector('AuthnStatement')?.getAttribute('AuthnInstant') || '',
                sessionIndex: assertion.querySelector('AuthnStatement')?.getAttribute('SessionIndex') || undefined,
                authnContext: {
                    authnContextClassRef: assertion.querySelector('AuthnContextClassRef')?.textContent || ''
                }
            }
        };
    }
    parseLogoutResponse(xml) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(xml, 'text/xml');
        return {
            status: {
                statusCode: doc.querySelector('StatusCode')?.getAttribute('Value') || '',
                statusMessage: doc.querySelector('StatusMessage')?.textContent || undefined
            }
        };
    }
    async validateResponse(response, config) {
        // Check status
        if (response.status.statusCode !== 'urn:oasis:names:tc:SAML:2.0:status:Success') {
            throw new Error(`SAML authentication failed: ${response.status.statusMessage || response.status.statusCode}`);
        }
        // Check if we have an assertion
        if (!response.assertion) {
            throw new Error('No assertion found in SAML response');
        }
        // Validate InResponseTo if present
        if (response.inResponseTo) {
            const pendingRequest = this.pendingRequests.get(response.inResponseTo);
            if (!pendingRequest) {
                throw new Error('Invalid InResponseTo value');
            }
            // Check expiry
            if (Date.now() - pendingRequest.timestamp > this.REQUEST_EXPIRY) {
                throw new Error('SAML request expired');
            }
        }
        // Validate assertion conditions
        if (response.assertion.conditions) {
            const now = new Date();
            if (response.assertion.conditions.notBefore) {
                const notBefore = new Date(response.assertion.conditions.notBefore);
                if (now < notBefore) {
                    throw new Error('Assertion not yet valid');
                }
            }
            if (response.assertion.conditions.notOnOrAfter) {
                const notOnOrAfter = new Date(response.assertion.conditions.notOnOrAfter);
                if (now >= notOnOrAfter) {
                    throw new Error('Assertion expired');
                }
            }
            // Check audience restriction
            if (response.assertion.conditions.audienceRestriction) {
                if (!response.assertion.conditions.audienceRestriction.includes(config.entityId)) {
                    throw new Error('Invalid audience');
                }
            }
        }
        // Validate signature if required
        if (config.wantAssertionsSigned) {
            // In production, validate XML signature
            console.warn('Signature validation not implemented');
        }
    }
    async validateSignature(xml, config) {
        // In production, use a proper XML signature validation library
        console.warn('Signature validation not implemented');
    }
    extractUserData(response, config) {
        if (!response.assertion) {
            throw new Error('No assertion found');
        }
        const assertion = response.assertion;
        const mappedAttributes = {};
        // Map attributes using configuration
        if (config.attributeMapping) {
            Object.entries(config.attributeMapping).forEach(([key, samlAttribute]) => {
                if (assertion.attributes[samlAttribute]) {
                    mappedAttributes[key] = assertion.attributes[samlAttribute];
                }
            });
        }
        return {
            id: assertion.subject.nameId,
            email: mappedAttributes.email || assertion.subject.nameId,
            name: mappedAttributes.name || mappedAttributes.email || assertion.subject.nameId,
            attributes: {
                ...assertion.attributes,
                ...mappedAttributes
            },
            sessionIndex: assertion.authnStatement?.sessionIndex,
            nameId: assertion.subject.nameId,
            nameIdFormat: assertion.subject.nameIdFormat
        };
    }
    generateId() {
        return `_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    cleanupExpiredRequests() {
        setInterval(() => {
            const now = Date.now();
            for (const [id, request] of this.pendingRequests.entries()) {
                if (now - request.timestamp > this.REQUEST_EXPIRY) {
                    this.pendingRequests.delete(id);
                }
            }
        }, 60000); // Run every minute
    }
}
// Export singleton instance
export const samlService = SAMLService.getInstance();
