// SAML Service Provider Implementation
// Supports SAML 2.0 authentication for enterprise SSO

interface SAMLConfig {
  entityId: string;
  assertionConsumerServiceUrl: string;
  singleLogoutServiceUrl?: string;
  x509cert: string;
  privateKey?: string;
  identityProviderUrl: string;
  identityProviderSingleLogoutUrl?: string;
  identityProviderCertificate: string;
  signatureAlgorithm: 'sha1' | 'sha256' | 'sha512';
  digestAlgorithm: 'sha1' | 'sha256' | 'sha512';
  wantAssertionsSigned: boolean;
  wantAssertionsEncrypted: boolean;
  authnRequestsSigned: boolean;
  wantMessagesSigned: boolean;
  nameIdFormat: string;
  allowUnencrypted?: boolean;
  attributeMapping?: Record<string, string>;
}

interface SAMLRequest {
  id: string;
  issueInstant: string;
  destination: string;
  assertionConsumerServiceURL: string;
  issuer: string;
  nameIDFormat: string;
  requestedAuthnContext?: {
    comparison: string;
    authnContextClassRef: string[];
  };
}

interface SAMLResponse {
  id: string;
  inResponseTo?: string;
  issueInstant: string;
  destination: string;
  issuer: string;
  status: {
    statusCode: string;
    statusMessage?: string;
  };
  assertion?: SAMLAssertion;
}

interface SAMLAssertion {
  id: string;
  issueInstant: string;
  subject: {
    nameId: string;
    nameIdFormat: string;
    confirmationMethod?: string;
    confirmationData?: {
      inResponseTo?: string;
      notOnOrAfter?: string;
      recipient?: string;
    };
  };
  conditions?: {
    notBefore?: string;
    notOnOrAfter?: string;
    audienceRestriction?: string[];
  };
  attributes: Record<string, any>;
  authnStatement?: {
    authnInstant: string;
    sessionIndex?: string;
    authnContext: {
      authnContextClassRef: string;
    };
  };
}

interface SAMLUser {
  id: string;
  email: string;
  name: string;
  attributes: Record<string, any>;
  sessionIndex?: string;
  nameId: string;
  nameIdFormat: string;
}

class SAMLService {
  private static instance: SAMLService;
  private configs: Map<string, SAMLConfig> = new Map();
  private pendingRequests: Map<string, { timestamp: number; relayState?: string }> = new Map();
  private readonly REQUEST_EXPIRY = 300000; // 5 minutes

  private constructor() {
    this.initializeConfigs();
    this.cleanupExpiredRequests();
  }

  static getInstance(): SAMLService {
    if (!SAMLService.instance) {
      SAMLService.instance = new SAMLService();
    }
    return SAMLService.instance;
  }

  /**
   * Initialize SAML configurations
   */
  private initializeConfigs(): void {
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
  generateAuthRequest(
    configName: string = 'default',
    relayState?: string
  ): { url: string; request: string } {
    const config = this.configs.get(configName);
    if (!config) {
      throw new Error(`SAML configuration '${configName}' not found`);
    }

    const requestId = this.generateId();
    const issueInstant = new Date().toISOString();

    // Create SAML request
    const samlRequest: SAMLRequest = {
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
    const url = this.buildRedirectUrl(
      config.identityProviderUrl,
      encodedRequest,
      relayState
    );

    return { url, request: signedXml };
  }

  /**
   * Process SAML response
   */
  async processSAMLResponse(
    samlResponse: string,
    configName: string = 'default'
  ): Promise<SAMLUser> {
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
  generateLogoutRequest(
    nameId: string,
    sessionIndex?: string,
    configName: string = 'default'
  ): { url: string; request: string } {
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
    const url = this.buildRedirectUrl(
      config.identityProviderSingleLogoutUrl,
      encodedRequest
    );

    return { url, request: signedXml };
  }

  /**
   * Process logout response
   */
  async processLogoutResponse(
    samlResponse: string,
    configName: string = 'default'
  ): Promise<boolean> {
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
  getMetadata(configName: string = 'default'): string {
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
  addConfiguration(name: string, config: Partial<SAMLConfig>): void {
    const existingConfig = this.configs.get('default');
    this.configs.set(name, {
      ...existingConfig!,
      ...config
    });
  }

  /**
   * Private helper methods
   */
  private buildAuthRequestXml(request: SAMLRequest, config: SAMLConfig): string {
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
    ${request.requestedAuthnContext.authnContextClassRef.map(ref =>
      `<saml:AuthnContextClassRef>${ref}</saml:AuthnContextClassRef>`
    ).join('\n    ')}
  </samlp:RequestedAuthnContext>` : ''}
</samlp:AuthnRequest>`;
  }

  private buildLogoutRequestXml(params: {
    id: string;
    issueInstant: string;
    destination: string;
    issuer: string;
    nameId: string;
    nameIdFormat: string;
    sessionIndex?: string;
  }): string {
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

  private signXml(xml: string, config: SAMLConfig): string {
    // In production, use a proper XML signature library
    // This is a placeholder
    console.warn('XML signing not implemented - using unsigned XML');
    return xml;
  }

  private encodeRequest(xml: string): string {
    // Deflate and base64 encode
    const encoder = new TextEncoder();
    const data = encoder.encode(xml);
    // In production, would use pako or similar for deflate
    return btoa(String.fromCharCode(...data));
  }

  private decodeResponse(encoded: string): string {
    // Base64 decode (and inflate if needed)
    return atob(encoded);
  }

  private buildRedirectUrl(
    destination: string,
    encodedRequest: string,
    relayState?: string
  ): string {
    const params = new URLSearchParams({
      SAMLRequest: encodedRequest
    });

    if (relayState) {
      params.append('RelayState', relayState);
    }

    return `${destination}?${params.toString()}`;
  }

  private parseResponse(xml: string): SAMLResponse {
    // In production, use a proper XML parser
    // This is a simplified version
    const parser = new DOMParser();
    const doc = parser.parseFromString(xml, 'text/xml');

    // Extract basic response data
    const response: SAMLResponse = {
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

  private parseAssertion(assertion: Element): SAMLAssertion {
    const nameId = assertion.querySelector('NameID');
    const attributes: Record<string, any> = {};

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

  private parseLogoutResponse(xml: string): {
    status: { statusCode: string; statusMessage?: string };
  } {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xml, 'text/xml');

    return {
      status: {
        statusCode: doc.querySelector('StatusCode')?.getAttribute('Value') || '',
        statusMessage: doc.querySelector('StatusMessage')?.textContent || undefined
      }
    };
  }

  private async validateResponse(
    response: SAMLResponse,
    config: SAMLConfig
  ): Promise<void> {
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

  private async validateSignature(xml: string, config: SAMLConfig): Promise<void> {
    // In production, use a proper XML signature validation library
    console.warn('Signature validation not implemented');
  }

  private extractUserData(response: SAMLResponse, config: SAMLConfig): SAMLUser {
    if (!response.assertion) {
      throw new Error('No assertion found');
    }

    const assertion = response.assertion;
    const mappedAttributes: Record<string, any> = {};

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

  private generateId(): string {
    return `_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private cleanupExpiredRequests(): void {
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

// Export types
export type { SAMLConfig, SAMLUser, SAMLResponse };