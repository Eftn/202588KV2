// API Service Layer for ClaimIQ
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
// Helper function to handle API responses with retry logic
async function handleResponse(response) {
    if (!response.ok) {
        const error = await response.text();
        throw new Error(error || `HTTP error! status: ${response.status}`);
    }
    return response.json();
}
// Retry configuration
const RETRY_CONFIG = {
    maxRetries: 3,
    retryDelay: 1000,
    backoffMultiplier: 2,
    alternativeEndpoints: [
        'http://localhost:3001/api',
        'http://localhost:3002/api',
        'http://localhost:8080/api',
        'https://api.claimiq.com'
    ]
};
// Helper function to retry API calls with alternative endpoints
async function retryWithAlternatives(endpoint, options, currentRetry = 0, baseUrlIndex = 0) {
    const baseUrl = baseUrlIndex < RETRY_CONFIG.alternativeEndpoints.length
        ? RETRY_CONFIG.alternativeEndpoints[baseUrlIndex]
        : API_BASE_URL;
    try {
        console.log(`[API] Attempting request to ${baseUrl}${endpoint} (attempt ${currentRetry + 1})`);
        const response = await fetch(`${baseUrl}${endpoint}`, options);
        return handleResponse(response);
    }
    catch (error) {
        console.error(`[API] Request failed to ${baseUrl}${endpoint}:`, error);
        // Try next alternative endpoint
        if (baseUrlIndex < RETRY_CONFIG.alternativeEndpoints.length - 1) {
            console.log(`[API] Trying alternative endpoint ${baseUrlIndex + 1}`);
            return retryWithAlternatives(endpoint, options, 0, baseUrlIndex + 1);
        }
        // Retry with same endpoint
        if (currentRetry < RETRY_CONFIG.maxRetries) {
            const delay = RETRY_CONFIG.retryDelay * Math.pow(RETRY_CONFIG.backoffMultiplier, currentRetry);
            console.log(`[API] Retrying after ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
            return retryWithAlternatives(endpoint, options, currentRetry + 1, baseUrlIndex);
        }
        throw error;
    }
}
// Helper function to get auth headers
function getAuthHeaders() {
    const token = localStorage.getItem('authToken');
    return {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` })
    };
}
// Generic HTTP methods with retry logic
export const httpClient = {
    async get(endpoint, options) {
        const requestOptions = {
            ...options,
            method: 'GET',
            headers: {
                ...getAuthHeaders(),
                ...options?.headers
            }
        };
        return retryWithAlternatives(endpoint, requestOptions);
    },
    async post(endpoint, data, options) {
        const requestOptions = {
            ...options,
            method: 'POST',
            headers: {
                ...getAuthHeaders(),
                ...options?.headers
            },
            body: data ? JSON.stringify(data) : undefined
        };
        return retryWithAlternatives(endpoint, requestOptions);
    },
    async patch(endpoint, data, options) {
        const requestOptions = {
            ...options,
            method: 'PATCH',
            headers: {
                ...getAuthHeaders(),
                ...options?.headers
            },
            body: data ? JSON.stringify(data) : undefined
        };
        return retryWithAlternatives(endpoint, requestOptions);
    },
    async delete(endpoint, options) {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            method: 'DELETE',
            headers: {
                ...getAuthHeaders(),
                ...options?.headers
            }
        });
        return handleResponse(response);
    }
};
// Authentication API
export const authAPI = {
    async login(email, password) {
        // For demo purposes, handle demo credentials locally
        if (email === 'demo@claimiq.com' && password === 'demo123') {
            return {
                success: true,
                token: 'demo-token-123',
                user: {
                    id: 'demo-user',
                    email: 'demo@claimiq.com',
                    name: 'Demo User',
                    role: 'executive'
                }
            };
        }
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        return handleResponse(response);
    },
    async logout() {
        const response = await fetch(`${API_BASE_URL}/auth/logout`, {
            method: 'POST',
            headers: getAuthHeaders()
        });
        return handleResponse(response);
    },
    async getCurrentUser() {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
            headers: getAuthHeaders()
        });
        return handleResponse(response);
    }
};
// Import mock API for fallback
import { mockApi } from './mockApiService';
// Dashboard API
export const dashboardAPI = {
    async getExecutiveMetrics() {
        console.log('[API] getExecutiveMetrics called');
        try {
            return await httpClient.get('/dashboard/executive/metrics');
        }
        catch (error) {
            console.log('[API] Falling back to mock data for executive metrics');
            return await mockApi.getExecutiveMetrics();
        }
    },
    async getAlerts() {
        try {
            return await httpClient.get('/dashboard/alerts');
        }
        catch (error) {
            console.log('[API] Falling back to mock data for alerts');
            return await mockApi.getAlerts();
        }
    },
    async getInsights() {
        try {
            return await httpClient.get('/dashboard/insights');
        }
        catch (error) {
            console.log('[API] Falling back to mock data for insights');
            return await mockApi.getInsights();
        }
    },
    async getRevenueTrends() {
        try {
            return await httpClient.get('/dashboard/revenue-trends');
        }
        catch (error) {
            console.log('[API] Falling back to mock data for revenue trends');
            return await mockApi.getRevenueTrends();
        }
    },
    async getPriorityAlerts() {
        try {
            return await httpClient.get('/dashboard/priority-alerts');
        }
        catch (error) {
            console.log('[API] Falling back to mock data for priority alerts');
            return await mockApi.getPriorityAlerts();
        }
    },
    async getAISummary() {
        try {
            return await httpClient.get('/dashboard/ai-summary');
        }
        catch (error) {
            console.log('[API] Falling back to mock data for AI summary');
            return await mockApi.getAISummary();
        }
    }
};
// Agents API
export const agentsAPI = {
    async getUseCases() {
        try {
            return await httpClient.get('/agents/use-cases');
        }
        catch (error) {
            console.log('[API] Falling back to mock data for use cases');
            return await mockApi.getUseCases();
        }
    }
};
// Analytics API
export const analyticsAPI = {
    async getHeatmapData(type) {
        console.log('[API] getHeatmapData called for type:', type);
        return httpClient.get(`/analytics/heatmap/${type}`);
    },
    async getPerformanceMetrics(period = '7d') {
        console.log('[API] getPerformanceMetrics called for period:', period);
        return httpClient.get(`/analytics/performance?period=${period}`);
    }
};
// Claims API
export const claimsAPI = {
    async getClaims(filters) {
        console.log('[API] getClaims called with filters:', filters);
        const queryParams = new URLSearchParams(filters).toString();
        return httpClient.get(`/claims?${queryParams}`);
    },
    async updateClaim(id, updates) {
        return httpClient.patch(`/claims/${id}`, updates);
    },
    async patch(url, data) {
        return httpClient.patch(url, data);
    },
    // New methods for claim actions
    async viewClaim(id) {
        return httpClient.get(`/claims/${id}/details`);
    },
    async getAIRecommendations(id) {
        return httpClient.get(`/claims/${id}/ai-recommendations`);
    },
    async auditClaim(id, auditData) {
        return httpClient.post(`/claims/${id}/audit`, auditData);
    },
    async processClaimAction(id, action, data) {
        return httpClient.post(`/claims/${id}/actions/${action}`, data);
    },
    async analyzeClaimIssues(id) {
        return httpClient.get(`/claims/${id}/analyze-issues`);
    },
    async getAIFixes(id, analysis) {
        return httpClient.post(`/claims/${id}/ai-fixes`, { analysis });
    },
    async applyAIFixes(id, fixes) {
        return httpClient.post(`/claims/${id}/apply-fixes`, { fixes });
    }
};
// Appeals API
export const appealsAPI = {
    async getAppeals(filters) {
        const queryParams = new URLSearchParams(filters).toString();
        return httpClient.get(`/appeals?${queryParams}`);
    },
    async createAppeal(appealData) {
        return httpClient.post('/appeals', appealData);
    },
    async updateAppeal(id, updates) {
        return httpClient.patch(`/appeals/${id}`, updates);
    },
    async saveDraft(id, data) {
        return httpClient.patch(`/appeals/${id}/draft`, data);
    },
    async submitAppeal(id, data) {
        return httpClient.post(`/appeals/${id}/submit`, data);
    },
    async downloadPDF(id, data) {
        const response = await fetch(`${API_BASE_URL}/appeals/${id}/pdf`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data)
        });
        if (!response.ok)
            throw new Error('Failed to generate PDF');
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `appeal-${id}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        return { success: true };
    },
    async enhanceWithAI(id, data) {
        return httpClient.post(`/appeals/${id}/enhance-ai`, data);
    }
};
// AI Insights API
export const aiInsightsAPI = {
    async getRecommendations() {
        return httpClient.get('/ai/recommendations');
    },
    async getPredictions() {
        return httpClient.get('/ai/predictions');
    }
};
// Helper function to generate demo heatmap data
function generateDemoHeatmapData(type) {
    const categories = {
        denial: ['Medical Necessity', 'Prior Auth', 'Out of Network', 'Invalid Code', 'Timely Filing', 'Duplicate Claim'],
        compliance: ['HIPAA', 'CMS', 'State Regs', 'Internal', 'Audit', 'Documentation'],
        appeals: ['Auto Generated', 'Manual Review', 'Complex Cases', 'Expedited', 'Standard', 'Urgent'],
        performance: ['Speed', 'Accuracy', 'Volume', 'Quality', 'Efficiency', 'Compliance']
    };
    const payers = ['Blue Cross', 'Aetna', 'Cigna', 'United Health', 'Humana', 'Kaiser'];
    const data = [];
    const cats = categories[type] || categories.denial;
    // Generate data for payer/denial reason matrix
    payers.forEach(payer => {
        cats.forEach(category => {
            const baseValue = Math.floor(Math.random() * 80) + 20;
            data.push({
                category: category,
                subcategory: payer,
                value: baseValue,
                count: Math.floor(Math.random() * 200) + 50,
                // Additional data for drill-down
                details: {
                    totalClaims: Math.floor(Math.random() * 500) + 100,
                    deniedClaims: Math.floor(Math.random() * 200) + 50,
                    appealedClaims: Math.floor(Math.random() * 100) + 20,
                    successRate: Math.floor(Math.random() * 40) + 60
                }
            });
        });
    });
    console.log('[API] Generated heatmap data format:', data[0]); // Log first item to verify format
    return data;
}
// Helper function to generate demo claims
function generateDemoClaims(filters) {
    const statuses = ['PENDING', 'PROCESSING', 'APPROVED', 'DENIED', 'PARTIAL', 'HOLD'];
    const priorities = ['urgent', 'high', 'normal', 'low'];
    const riskLevels = ['HIGH', 'MEDIUM', 'LOW'];
    const denialReasons = ['Medical Necessity', 'Prior Auth', 'Out of Network', 'Invalid Code', 'Timely Filing', 'Duplicate Claim'];
    const payers = ['Blue Cross', 'Aetna', 'Cigna', 'United Health', 'Humana'];
    const claims = [];
    // Generate more claims to have enough after filtering
    for (let i = 0; i < 100; i++) {
        const payerName = payers[i % 5];
        const denialReason = denialReasons[Math.floor(Math.random() * denialReasons.length)];
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        const claim = {
            id: `CLM-${Math.floor(Math.random() * 10000)}`,
            claimNumber: `CLM-${Math.floor(Math.random() * 10000)}`,
            patient: {
                firstName: `John${i}`,
                lastName: `Doe${i}`,
                id: `PAT-${i}`
            },
            provider: {
                name: `Provider ${i % 5 + 1}`,
                id: `PROV-${i % 5 + 1}`
            },
            payer: {
                name: payerName,
                id: `PAY-${i % 5 + 1}`
            },
            claimType: ['professional', 'institutional', 'dental'][i % 3],
            status: status,
            billedAmount: Math.floor(Math.random() * 50000) + 1000,
            paidAmount: Math.floor(Math.random() * 30000),
            dateSubmitted: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
            priority: priorities[Math.floor(Math.random() * priorities.length)],
            riskLevel: riskLevels[Math.floor(Math.random() * riskLevels.length)],
            aiScore: Math.floor(Math.random() * 40) + 60,
            denialReason: status === 'DENIED' ? denialReason : null,
            denialCode: status === 'DENIED' ? `D${Math.floor(Math.random() * 300)}` : null
        };
        claims.push(claim);
    }
    // Apply filters if provided
    let filteredClaims = claims;
    if (filters?.denialReason) {
        console.log('[API] Filtering by denial reason:', filters.denialReason);
        filteredClaims = filteredClaims.filter(claim => claim.denialReason === filters.denialReason);
    }
    if (filters?.payer) {
        console.log('[API] Filtering by payer:', filters.payer);
        filteredClaims = filteredClaims.filter(claim => claim.payer.name === filters.payer);
    }
    if (filters?.status) {
        console.log('[API] Filtering by status:', filters.status);
        filteredClaims = filteredClaims.filter(claim => claim.status.toLowerCase() === filters.status.toLowerCase());
    }
    // Return only the first 20 claims after filtering
    return filteredClaims.slice(0, 20);
}
// Helper function to generate demo appeals
function generateDemoAppeals() {
    const statuses = ['pending', 'approved', 'denied', 'in_progress'];
    const appeals = [];
    for (let i = 0; i < 20; i++) {
        appeals.push({
            id: `appeal-${i + 1}`,
            claimId: `CLM-${Math.floor(Math.random() * 10000)}`,
            patientName: `Patient ${i + 1}`,
            amount: Math.floor(Math.random() * 50000) + 1000,
            status: statuses[Math.floor(Math.random() * statuses.length)],
            denialCode: `D${Math.floor(Math.random() * 300)}`,
            dateSubmitted: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
            priority: Math.random() > 0.7 ? 'high' : Math.random() > 0.4 ? 'medium' : 'low'
        });
    }
    return appeals;
}
// Helper function to generate geographic denials data
function generateGeographicDenialsData() {
    const states = [
        { id: 'CA', name: 'California' },
        { id: 'TX', name: 'Texas' },
        { id: 'FL', name: 'Florida' },
        { id: 'NY', name: 'New York' },
        { id: 'PA', name: 'Pennsylvania' },
        { id: 'IL', name: 'Illinois' },
        { id: 'OH', name: 'Ohio' },
        { id: 'GA', name: 'Georgia' },
        { id: 'NC', name: 'North Carolina' },
        { id: 'MI', name: 'Michigan' }
    ];
    const denialReasons = [
        'Missing Documentation',
        'Prior Authorization',
        'Medical Necessity',
        'Out of Network',
        'Coding Errors',
        'Timely Filing'
    ];
    const stateData = states.map(state => {
        const denialRate = Math.floor(Math.random() * 25) + 10;
        const totalClaims = Math.floor(Math.random() * 5000) + 1000;
        const deniedClaims = Math.floor(totalClaims * (denialRate / 100));
        // Generate top denial reasons for this state
        const topDenialReasons = denialReasons
            .slice(0, 5)
            .map((reason, index) => {
            const count = Math.floor(Math.random() * 200) + 50;
            return {
                reason,
                count,
                percentage: ((count / deniedClaims) * 100)
            };
        })
            .sort((a, b) => b.count - a.count);
        return {
            id: state.id,
            name: state.name,
            denialRate,
            revenue: Math.floor(Math.random() * 3000000) + 2000000,
            trend: (Math.random() * 10 - 5),
            severity: denialRate > 25 ? 'high' : denialRate > 15 ? 'medium' : 'low',
            deniedClaims,
            totalClaims,
            topDenialReasons
        };
    });
    return {
        period: '30d',
        states: stateData,
        summary: {
            totalStates: stateData.length,
            avgDenialRate: stateData.reduce((sum, s) => sum + s.denialRate, 0) / stateData.length,
            totalDeniedRevenue: stateData.reduce((sum, s) => sum + s.revenue, 0),
            highRiskStates: stateData.filter(s => s.severity === 'high').length
        },
        generated: new Date().toISOString()
    };
}
// WebSocket connection for real-time updates
export const websocketService = {
    socket: null,
    connect() {
        const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:3001';
        this.socket = new WebSocket(wsUrl);
        this.socket.onopen = () => {
            console.log('WebSocket connected');
            this.authenticate();
        };
        this.socket.onmessage = (event) => {
            const data = JSON.parse(event.data);
            this.handleMessage(data);
        };
        this.socket.onerror = (error) => {
            console.error('WebSocket error:', error);
        };
        this.socket.onclose = () => {
            console.log('WebSocket disconnected');
            // Attempt to reconnect after 5 seconds
            setTimeout(() => this.connect(), 5000);
        };
    },
    authenticate() {
        const token = localStorage.getItem('authToken');
        if (token && this.socket?.readyState === WebSocket.OPEN) {
            this.socket.send(JSON.stringify({
                type: 'auth',
                token
            }));
        }
    },
    subscribe(channel) {
        if (this.socket?.readyState === WebSocket.OPEN) {
            this.socket.send(JSON.stringify({
                type: 'subscribe',
                channel
            }));
        }
    },
    unsubscribe(channel) {
        if (this.socket?.readyState === WebSocket.OPEN) {
            this.socket.send(JSON.stringify({
                type: 'unsubscribe',
                channel
            }));
        }
    },
    handleMessage(data) {
        // Handle different message types
        switch (data.type) {
            case 'alert':
                // Dispatch alert to store
                break;
            case 'metric_update':
                // Update metrics in store
                break;
            case 'insight':
                // Add new insight
                break;
            default:
                console.log('Unknown message type:', data.type);
        }
    },
    disconnect() {
        if (this.socket) {
            this.socket.close();
            this.socket = null;
        }
    }
};
export default {
    auth: authAPI,
    dashboard: dashboardAPI,
    analytics: analyticsAPI,
    claims: claimsAPI,
    appeals: appealsAPI,
    aiInsights: aiInsightsAPI,
    agents: agentsAPI,
    websocket: websocketService,
    // Add patch method at the root level for backward compatibility
    patch: claimsAPI.patch,
    // Add generic HTTP methods
    get: httpClient.get,
    post: httpClient.post,
    delete: httpClient.delete
};
