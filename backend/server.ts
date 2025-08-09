import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: ['http://localhost:5173', 'http://localhost:3000'],
        credentials: true
    }
});

// Middleware
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// JWT Secret (in production, use environment variable)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// In-memory data stores (replace with database in production)
const claims = new Map();
const appeals = new Map();
const agents = new Map();
const auditLogs = new Map();

// Initialize demo data
initializeDemoData();

// Authentication middleware
const authenticateToken = (req: Request, res: Response, next: NextFunction): void => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        res.sendStatus(401);
        return;
    }

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
        if (err) {
            res.sendStatus(403);
            return;
        }
        (req as any).user = user;
        next();
    });
};

// Logging middleware
app.use((req: Request, _res: Response, next: NextFunction) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

// ==================== AUTH ENDPOINTS ====================

app.post('/api/auth/login', async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body;

    // Demo credentials
    if (email === 'demo@claimiq.com' && password === 'demo123') {
        const token = jwt.sign(
            { id: 'demo-user', email, role: 'executive' },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            token,
            user: {
                id: 'demo-user',
                email,
                name: 'Demo User',
                role: 'executive'
            }
        });
        return;
    }

    res.status(401).json({ success: false, message: 'Invalid credentials' });
});

app.post('/api/auth/logout', (_req: Request, res: Response) => {
    res.json({ success: true });
});

app.get('/api/auth/me', authenticateToken, (req: Request, res: Response) => {
    res.json({ user: (req as any).user });
});

// ==================== DASHBOARD ENDPOINTS ====================

app.get('/api/dashboard/executive/metrics', authenticateToken, (_req: Request, res: Response) => {
    res.json({
        totalSavings: 2800000,
        roi: 287,
        activeAgents: 52,
        todaysImpact: 57000,
        claimsProcessed: 37,
        aiAccuracy: 96.8,
        savingsGenerated: 'Savings Generated',
        claimsCount: 'Since yesterday',
        performanceStatus: 'Current performance'
    });
});

app.get('/api/dashboard/alerts', authenticateToken, (_req: Request, res: Response) => {
    res.json([
        {
            id: 1,
            severity: 'critical',
            title: 'High-Value Claims Pending Review',
            description: '12 claims worth $2.3M require immediate attention',
            action: 'Review Claims',
            claims: '12 claims',
            timestamp: new Date().toISOString()
        },
        {
            id: 2,
            severity: 'warning',
            title: 'Appeal Success Rate Above Target',
            description: 'Current rate: 91.2% (Target: 85%) - Expand template usage',
            action: 'View Appeals',
            claims: '47 claims',
            timestamp: new Date().toISOString()
        },
        {
            id: 3,
            severity: 'info',
            title: 'AI Agent Performance Anomaly',
            description: 'DiagnosisPro accuracy dropped 3% - Investigation recommended',
            action: 'Check Agent',
            claims: '8 claims',
            timestamp: new Date().toISOString()
        }
    ]);
});

app.get('/api/dashboard/insights', authenticateToken, (_req: Request, res: Response) => {
    res.json([
        {
            id: 1,
            title: 'Revenue Optimization',
            icon: 'chart-line',
            color: '#3B82F6',
            metric: '$2.4M',
            description: 'Potential monthly savings identified through denial pattern analysis',
            action: 'View Analysis'
        },
        {
            id: 2,
            title: 'Process Efficiency',
            icon: 'clock',
            color: '#10B981',
            metric: '72%',
            description: 'Reduction in appeal processing time with AI assistance',
            action: 'Optimize Workflow'
        },
        {
            id: 3,
            title: 'AI Performance',
            icon: 'robot',
            color: '#8B5CF6',
            metric: '94.3%',
            description: 'Overall AI accuracy across all agents and use cases',
            action: 'View Dashboard'
        }
    ]);
});

// ==================== CLAIMS ENDPOINTS ====================

app.get('/api/claims', authenticateToken, (req: Request, res: Response) => {
    const { status, search, denialReason, payer, page = 1, limit = 20 } = req.query;

    let filteredClaims = Array.from(claims.values());

    // Apply filters
    if (status) {
        filteredClaims = filteredClaims.filter(c => c.status === status);
    }
    if (denialReason) {
        filteredClaims = filteredClaims.filter(c => c.denialReason === denialReason);
    }
    if (payer) {
        filteredClaims = filteredClaims.filter(c => c.payer.name === payer);
    }
    if (search) {
        const searchLower = String(search).toLowerCase();
        filteredClaims = filteredClaims.filter(c =>
            c.id.toLowerCase().includes(searchLower) ||
            c.patient.firstName.toLowerCase().includes(searchLower) ||
            c.patient.lastName.toLowerCase().includes(searchLower)
        );
    }

    // Pagination
    const startIndex = (Number(page) - 1) * Number(limit);
    const endIndex = startIndex + Number(limit);
    const paginatedClaims = filteredClaims.slice(startIndex, endIndex);

    res.json({
        data: paginatedClaims,
        pagination: {
            total: filteredClaims.length,
            page: Number(page),
            pages: Math.ceil(filteredClaims.length / Number(limit)),
            limit: Number(limit)
        }
    });
});

app.get('/api/claims/:id/details', authenticateToken, (req: Request, res: Response) => {
    const claim = claims.get(req.params.id);
    if (!claim) {
        return res.status(404).json({ error: 'Claim not found' });
    }

    // Add additional details
    const detailedClaim = {
        ...claim,
        history: [
            { date: new Date().toISOString(), action: 'Claim submitted', user: 'System' },
            { date: new Date().toISOString(), action: 'Initial review completed', user: 'AI Agent' },
            { date: new Date().toISOString(), action: 'Viewed by user', user: (req as any).user.email }
        ],
        documents: [
            { id: '1', name: 'Medical Records.pdf', size: '2.3MB', uploadedAt: new Date().toISOString() },
            { id: '2', name: 'Prior Authorization.pdf', size: '1.1MB', uploadedAt: new Date().toISOString() }
        ]
    };

    return res.json(detailedClaim);
});

app.get('/api/claims/:id/ai-recommendations', authenticateToken, (req: Request, res: Response) => {
    const claim = claims.get(req.params.id);
    if (!claim) {
        return res.status(404).json({ error: 'Claim not found' });
    }

    return res.json([
        {
            title: 'Appeal Recommended',
            description: 'Based on similar claims with this denial code, appeal has 78% success rate',
            impact: '$' + claim.billedAmount * 0.78,
            confidence: 78,
            actions: ['Generate Appeal Letter', 'Review Similar Cases', 'Contact Provider']
        },
        {
            title: 'Documentation Missing',
            description: 'Medical necessity documentation could strengthen the claim',
            impact: 'Increase approval chance by 15%',
            confidence: 92,
            actions: ['Request Records', 'Contact Provider', 'Update Claim']
        },
        {
            title: 'Coding Optimization',
            description: 'Alternative coding may bypass denial reason',
            impact: 'Full payment possible',
            confidence: 65,
            actions: ['Review Coding', 'Consult Specialist', 'Resubmit Claim']
        }
    ]);
});

app.post('/api/claims/:id/actions/:action', authenticateToken, async (req: Request, res: Response) => {
    const { id, action } = req.params;
    const claim = claims.get(id);

    if (!claim) {
        return res.status(404).json({ error: 'Claim not found' });
    }

    // Log the action
    const auditEntry = {
        id: uuidv4(),
        timestamp: new Date().toISOString(),
        user: (req as any).user.email,
        action: action,
        resource: `Claim ${id}`,
        type: 'action',
        details: req.body
    };

    auditLogs.set(auditEntry.id, auditEntry);

    // Process the action
    switch (action) {
        case 'approve':
            claim.status = 'APPROVED';
            claim.paidAmount = claim.allowedAmount || claim.billedAmount * 0.8;
            break;
        case 'deny':
            claim.status = 'DENIED';
            break;
        case 'request-info':
            claim.status = 'PENDING';
            break;
        case 'escalate':
            claim.priority = 'urgent';
            break;
        case 'generate-appeal':
            // Create appeal
            const appeal = {
                id: `APL-${Date.now()}`,
                claimId: id,
                status: 'DRAFT',
                createdAt: new Date().toISOString(),
                amount: claim.billedAmount - claim.paidAmount
            };
            appeals.set(appeal.id, appeal);
            break;
    }

    claims.set(id, claim);

    // Emit real-time update
    io.emit('claim:updated', { claimId: id, status: claim.status });

    return res.json({
        success: true,
        message: `Action ${action} completed successfully`,
        claim: claim
    });
});

app.patch('/api/claims/:id', authenticateToken, (req: Request, res: Response) => {
    const claim = claims.get(req.params.id);
    if (!claim) {
        return res.status(404).json({ error: 'Claim not found' });
    }

    // Update claim with provided fields
    Object.assign(claim, req.body);
    claims.set(req.params.id, claim);

    // Log the update
    const auditEntry = {
        id: uuidv4(),
        timestamp: new Date().toISOString(),
        user: (req as any).user.email,
        action: 'Updated claim',
        resource: `Claim ${req.params.id}`,
        type: 'modification',
        details: req.body
    };

    auditLogs.set(auditEntry.id, auditEntry);

    // Emit real-time update
    io.emit('claim:updated', { claimId: req.params.id, changes: req.body });

    return res.json({
        success: true,
        data: claim,
        message: 'Claim updated successfully'
    });
});

app.get('/api/claims/:id/audit', authenticateToken, (req: Request, res: Response) => {
    const claimAuditLogs = Array.from(auditLogs.values())
        .filter(log => log.resource === `Claim ${req.params.id}`)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    res.json({
        history: claimAuditLogs
    });
});

app.post('/api/claims/:id/audit', authenticateToken, (req: Request, res: Response) => {
    const auditEntry = {
        id: uuidv4(),
        timestamp: new Date().toISOString(),
        user: (req as any).user.email,
        resource: `Claim ${req.params.id}`,
        ...req.body
    };

    auditLogs.set(auditEntry.id, auditEntry);

    res.json({
        success: true,
        entry: auditEntry
    });
});

// ==================== ANALYTICS ENDPOINTS ====================

app.get('/api/analytics/heatmap/:type', authenticateToken, (req: Request, res: Response) => {
    const { type } = req.params;

    const categories = {
        denial: ['Medical Necessity', 'Prior Auth', 'Out of Network', 'Invalid Code', 'Timely Filing', 'Duplicate Claim'],
        compliance: ['HIPAA', 'CMS', 'State Regs', 'Internal', 'Audit', 'Documentation'],
        appeals: ['Auto Generated', 'Manual Review', 'Complex Cases', 'Expedited', 'Standard', 'Urgent'],
        performance: ['Speed', 'Accuracy', 'Volume', 'Quality', 'Efficiency', 'Compliance']
    };

    const payers = ['Blue Cross', 'Aetna', 'Cigna', 'United Health', 'Humana', 'Kaiser'];

    const data: any[] = [];
    const cats = categories[type as keyof typeof categories] || categories.denial;

    payers.forEach(payer => {
        cats.forEach(category => {
            const baseValue = Math.floor(Math.random() * 80) + 20;
            data.push({
                category: category,
                subcategory: payer,
                value: baseValue,
                count: Math.floor(Math.random() * 200) + 50,
                details: {
                    totalClaims: Math.floor(Math.random() * 500) + 100,
                    deniedClaims: Math.floor(Math.random() * 200) + 50,
                    appealedClaims: Math.floor(Math.random() * 100) + 20,
                    successRate: Math.floor(Math.random() * 40) + 60
                }
            });
        });
    });

    res.json(data);
});

app.get('/api/analytics/performance', authenticateToken, (_req: Request, res: Response) => {
    res.json({
        claimsProcessed: 1247,
        avgProcessingTime: 2.4,
        successRate: 87.3,
        revenueRecovered: 4200000,
        trends: {
            claims: '+12.5%',
            time: '-18%',
            success: '+3.2%',
            revenue: '+24.7%'
        }
    });
});

// ==================== AI AGENTS ENDPOINTS ====================

app.get('/api/agents', authenticateToken, (_req: Request, res: Response) => {
    const agentsList = Array.from(agents.values());
    res.json(agentsList);
});

app.post('/api/agents/:id/execute', authenticateToken, async (req: Request, res: Response) => {
    const agent = agents.get(req.params.id);
    if (!agent) {
        return res.status(404).json({ error: 'Agent not found' });
    }

    // Update agent status
    agent.status = 'RUNNING';
    agent.lastRunAt = new Date().toISOString();
    agents.set(req.params.id, agent);

    // Emit status update
    io.emit('agent:status', { agentId: req.params.id, status: 'RUNNING' });

    // Simulate agent execution
    setTimeout(() => {
        agent.status = 'IDLE';
        agent.totalRuns = (agent.totalRuns || 0) + 1;
        agent.successRate = Math.min(100, (agent.successRate || 90) + Math.random() * 2);
        agents.set(req.params.id, agent);

        io.emit('agent:status', { agentId: req.params.id, status: 'IDLE' });
    }, 5000);

    return res.json({
        success: true,
        message: `Agent ${agent.name} started`,
        executionId: uuidv4()
    });
});

// ==================== APPEALS ENDPOINTS ====================

app.get('/api/appeals', authenticateToken, (req: Request, res: Response) => {
    const { status, search } = req.query;
    let appealsList = Array.from(appeals.values());

    if (status) {
        appealsList = appealsList.filter(a => a.status === status);
    }

    if (search) {
        const searchLower = String(search).toLowerCase();
        appealsList = appealsList.filter(a =>
            a.id.toLowerCase().includes(searchLower) ||
            a.claimId.toLowerCase().includes(searchLower)
        );
    }

    res.json({
        appeals: appealsList,
        total: appealsList.length,
        pending: appealsList.filter(a => a.status === 'PENDING').length,
        approved: appealsList.filter(a => a.status === 'APPROVED').length,
        denied: appealsList.filter(a => a.status === 'DENIED').length,
        inProgress: appealsList.filter(a => a.status === 'IN_REVIEW').length
    });
});

app.post('/api/appeals', authenticateToken, (req: Request, res: Response) => {
    const appeal = {
        id: `APL-${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: 'DRAFT',
        ...req.body
    };

    appeals.set(appeal.id, appeal);

    res.json({
        success: true,
        appeal: appeal
    });
});

app.patch('/api/appeals/:id', authenticateToken, (req: Request, res: Response) => {
    const appeal = appeals.get(req.params.id);
    if (!appeal) {
        return res.status(404).json({ error: 'Appeal not found' });
    }

    Object.assign(appeal, req.body);
    appeals.set(req.params.id, appeal);

    return res.json({
        success: true,
        data: appeal,
        message: 'Appeal updated successfully'
    });
});

// ==================== COMPLIANCE ENDPOINTS ====================

app.get('/api/audit/events', authenticateToken, (req: Request, res: Response) => {
    const { search, type, severity } = req.query;
    let events = Array.from(auditLogs.values());

    if (search) {
        const searchLower = String(search).toLowerCase();
        events = events.filter(e =>
            e.user.toLowerCase().includes(searchLower) ||
            e.action.toLowerCase().includes(searchLower) ||
            e.resource.toLowerCase().includes(searchLower)
        );
    }

    if (type) {
        events = events.filter(e => e.type === type);
    }

    if (severity) {
        events = events.filter(e => e.severity === severity);
    }

    res.json(events.slice(0, 100)); // Limit to 100 most recent
});

// ==================== WEBSOCKET HANDLERS ====================

io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('subscribe', (channel: string) => {
        socket.join(channel);
        console.log(`Client ${socket.id} subscribed to ${channel}`);
    });

    socket.on('unsubscribe', (channel: string) => {
        socket.leave(channel);
        console.log(`Client ${socket.id} unsubscribed from ${channel}`);
    });

    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});

// ==================== HELPER FUNCTIONS ====================

function initializeDemoData() {
    // Initialize demo claims
    for (let i = 0; i < 100; i++) {
        const claimId = `CLM-${10000 + i}`;
        const claim = {
            id: claimId,
            claimNumber: claimId,
            patient: {
                id: `PAT-${i}`,
                firstName: ['John', 'Jane', 'Michael', 'Sarah', 'David'][i % 5],
                lastName: ['Smith', 'Johnson', 'Williams', 'Brown', 'Davis'][i % 5]
            },
            provider: {
                id: `PROV-${i % 10}`,
                name: `Provider ${i % 10 + 1}`,
                npi: `123456789${i % 10}`
            },
            payer: {
                id: `PAY-${i % 5}`,
                name: ['Blue Cross', 'Aetna', 'Cigna', 'United Health', 'Humana'][i % 5]
            },
            claimType: ['professional', 'institutional', 'dental'][i % 3],
            status: ['PENDING', 'PROCESSING', 'APPROVED', 'DENIED', 'PARTIAL', 'HOLD'][i % 6],
            billedAmount: Math.floor(Math.random() * 50000) + 1000,
            allowedAmount: 0,
            paidAmount: 0,
            dateSubmitted: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
            priority: ['urgent', 'high', 'normal', 'low'][Math.floor(Math.random() * 4)],
            riskLevel: ['HIGH', 'MEDIUM', 'LOW'][Math.floor(Math.random() * 3)],
            aiScore: Math.floor(Math.random() * 40) + 60,
            denialReason: ['Medical Necessity', 'Prior Auth', 'Out of Network', 'Invalid Code', 'Timely Filing'][Math.floor(Math.random() * 5)],
            denialCode: `D${Math.floor(Math.random() * 300)}`
        };

        if (claim.status === 'APPROVED' || claim.status === 'PARTIAL') {
            claim.allowedAmount = claim.billedAmount * 0.8;
            claim.paidAmount = claim.allowedAmount * (claim.status === 'PARTIAL' ? 0.5 : 1);
        }

        claims.set(claimId, claim);
    }

    // Initialize demo agents
    const agentTypes = [
        { id: 'agent-1', name: 'ClaimIQ Analyzer', type: 'ML_PREDICTOR', specialization: 'Risk Assessment' },
        { id: 'agent-2', name: 'Denial Predictor', type: 'ML_PREDICTOR', specialization: 'Denial Analysis' },
        { id: 'agent-3', name: 'Appeal Optimizer', type: 'APPEAL_ANALYZER', specialization: 'Appeal Strategy' },
        { id: 'agent-4', name: 'Fraud Detector', type: 'FRAUD_DETECTOR', specialization: 'Fraud Detection' },
        { id: 'agent-5', name: 'Compliance Monitor', type: 'RULE_ENGINE', specialization: 'Compliance Check' },
        { id: 'agent-6', name: 'Prior Auth Bot', type: 'CLAIM_PROCESSOR', specialization: 'Authorization' }
    ];

    agentTypes.forEach(agentType => {
        const agent = {
            ...agentType,
            status: ['IDLE', 'RUNNING', 'MAINTENANCE'][Math.floor(Math.random() * 3)],
            performance: Math.floor(Math.random() * 20) + 80,
            accuracy: Math.floor(Math.random() * 10) + 90,
            totalRuns: Math.floor(Math.random() * 1000),
            successRate: Math.floor(Math.random() * 10) + 90,
            avgRunTime: (Math.random() * 2 + 0.5).toFixed(1),
            lastRunAt: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString()
        };

        agents.set(agent.id, agent);
    });

    // Initialize demo appeals
    for (let i = 0; i < 20; i++) {
        const appealId = `APL-${20000 + i}`;
        const appeal = {
            id: appealId,
            claimId: `CLM-${10000 + Math.floor(Math.random() * 100)}`,
            status: ['PENDING', 'IN_REVIEW', 'APPROVED', 'DENIED', 'DRAFT'][i % 5],
            amount: Math.floor(Math.random() * 20000) + 1000,
            createdAt: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000).toISOString(),
            priority: ['high', 'medium', 'low'][Math.floor(Math.random() * 3)],
            denialCode: `D${Math.floor(Math.random() * 300)}`,
            successProbability: Math.floor(Math.random() * 40) + 60
        };

        appeals.set(appealId, appeal);
    }

    console.log('Demo data initialized:', {
        claims: claims.size,
        agents: agents.size,
        appeals: appeals.size
    });
}

// ==================== START SERVER ====================

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`WebSocket server ready`);
    console.log(`API endpoints available at http://localhost:${PORT}/api`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    httpServer.close(() => {
        console.log('HTTP server closed');
    });
});