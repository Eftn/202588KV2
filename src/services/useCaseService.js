import useUseCaseStore from '../state/useCaseStore';
import api from './api';
import io from 'socket.io-client';
import { agentExecutionService } from './agentExecutionService';
import { mockApi } from './mockApiService';
// Mock data for the 5 use cases
export const mockUseCases = [
    {
        id: 'score-generator',
        title: 'ClaimIQ Score Generator',
        description: 'Generate claim scores and insights based on historical data and patterns.',
        status: 'idle'
    },
    {
        id: 'coding-accuracy',
        title: 'Coding Accuracy Reviewer',
        description: 'Review and validate coding accuracy to prevent denials and optimize reimbursement.',
        status: 'idle'
    },
    {
        id: 'eligibility-analyzer',
        title: 'Eligibility Analyzer',
        description: 'Analyze patient eligibility across multiple payers and identify coverage gaps.',
        status: 'idle'
    },
    {
        id: 'appeal-drafter',
        title: 'Appeal Auto-Drafter',
        description: 'Automatically generate appeal letters with supporting documentation and rationale.',
        status: 'idle'
    },
    {
        id: 'review-report',
        title: 'Final Review Report Agent',
        description: 'Generate comprehensive review reports with actionable insights and recommendations.',
        status: 'idle'
    }
];
// Mock agents for each use case
export const mockAgents = [
    // ClaimIQ Score Generator Agents
    {
        id: 'data-collector',
        name: 'Data Collector Agent',
        description: 'Collects and preprocesses claim data from multiple sources',
        status: 'idle',
        useCaseId: 'score-generator'
    },
    {
        id: 'pattern-analyzer',
        name: 'Pattern Analyzer Agent',
        description: 'Analyzes patterns and trends in claim data',
        status: 'idle',
        useCaseId: 'score-generator'
    },
    {
        id: 'score-calculator',
        name: 'Score Calculator Agent',
        description: 'Calculates claim scores based on multiple factors',
        status: 'idle',
        useCaseId: 'score-generator'
    },
    // Coding Accuracy Reviewer Agents
    {
        id: 'code-validator',
        name: 'Code Validator Agent',
        description: 'Validates coding accuracy against industry standards',
        status: 'idle',
        useCaseId: 'coding-accuracy'
    },
    {
        id: 'documentation-analyzer',
        name: 'Documentation Analyzer Agent',
        description: 'Analyzes documentation for completeness and accuracy',
        status: 'idle',
        useCaseId: 'coding-accuracy'
    },
    {
        id: 'recommendation-generator',
        name: 'Recommendation Generator Agent',
        description: 'Generates recommendations for coding improvements',
        status: 'idle',
        useCaseId: 'coding-accuracy'
    },
    // Eligibility Analyzer Agents
    {
        id: 'coverage-checker',
        name: 'Coverage Checker Agent',
        description: 'Checks patient coverage across multiple payers',
        status: 'idle',
        useCaseId: 'eligibility-analyzer'
    },
    {
        id: 'benefit-analyzer',
        name: 'Benefit Analyzer Agent',
        description: 'Analyzes benefits and identifies coverage gaps',
        status: 'idle',
        useCaseId: 'eligibility-analyzer'
    },
    {
        id: 'eligibility-reporter',
        name: 'Eligibility Reporter Agent',
        description: 'Generates eligibility reports with actionable insights',
        status: 'idle',
        useCaseId: 'eligibility-analyzer'
    },
    // Appeal Auto-Drafter Agents
    {
        id: 'denial-analyzer',
        name: 'Denial Analyzer Agent',
        description: 'Analyzes denial reasons and identifies appeal opportunities',
        status: 'idle',
        useCaseId: 'appeal-drafter'
    },
    {
        id: 'evidence-collector',
        name: 'Evidence Collector Agent',
        description: 'Collects supporting evidence for appeals',
        status: 'idle',
        useCaseId: 'appeal-drafter'
    },
    {
        id: 'letter-generator',
        name: 'Letter Generator Agent',
        description: 'Generates appeal letters with supporting documentation',
        status: 'idle',
        useCaseId: 'appeal-drafter'
    },
    // Final Review Report Agent Agents
    {
        id: 'data-aggregator',
        name: 'Data Aggregator Agent',
        description: 'Aggregates data from multiple sources for review',
        status: 'idle',
        useCaseId: 'review-report'
    },
    {
        id: 'insight-generator',
        name: 'Insight Generator Agent',
        description: 'Generates insights based on aggregated data',
        status: 'idle',
        useCaseId: 'review-report'
    },
    {
        id: 'report-compiler',
        name: 'Report Compiler Agent',
        description: 'Compiles final review report with insights and recommendations',
        status: 'idle',
        useCaseId: 'review-report'
    }
];
// Mock agent logs
const mockAgentLogs = {
    'data-collector': [
        'Initializing data collection process...',
        'Connecting to claims database...',
        'Retrieving claims data for the last 90 days...',
        'Found 1,247 claims for analysis...',
        'Preprocessing claims data...',
        'Data collection and preprocessing complete.'
    ],
    'pattern-analyzer': [
        'Initializing pattern analysis...',
        'Analyzing claim patterns by payer...',
        'Identifying denial trends...',
        'Calculating denial rates by procedure code...',
        'Identifying high-risk claim patterns...',
        'Pattern analysis complete.'
    ],
    'score-calculator': [
        'Initializing score calculation...',
        'Applying risk scoring algorithm...',
        'Calculating claim scores based on multiple factors...',
        'Normalizing scores across payers...',
        'Generating score distribution report...',
        'Score calculation complete.'
    ]
};
// Mock report data for each use case
const generateMockReport = (useCaseId) => {
    switch (useCaseId) {
        case 'score-generator':
            return {
                title: 'ClaimIQ Score Analysis Report',
                summary: 'This report provides an analysis of claim scores across all payers, identifying high-risk claims and patterns that may lead to denials.',
                details: [
                    {
                        section: 'Score Distribution',
                        content: 'Analysis shows that 15% of claims are high-risk (score > 80), 35% are medium-risk (score 40-80), and 50% are low-risk (score < 40). High-risk claims are concentrated in cardiology and orthopedic procedures.'
                    },
                    {
                        section: 'Payer Analysis',
                        content: 'BlueCross shows the highest average risk score (62), followed by Aetna (54) and UnitedHealthcare (48). Medicare claims have the lowest average risk score (35).'
                    },
                    {
                        section: 'Procedure Code Analysis',
                        content: 'Procedure codes 99214, 27447, and 33533 have the highest risk scores and denial rates. These should be prioritized for review and intervention.'
                    }
                ],
                metrics: [
                    {
                        name: 'Average Risk Score',
                        value: 47,
                        change: '-3',
                        trend: 'down'
                    },
                    {
                        name: 'High-Risk Claims',
                        value: '15%',
                        change: '-2%',
                        trend: 'down'
                    },
                    {
                        name: 'Potential Revenue at Risk',
                        value: '$1.2M',
                        change: '-$200K',
                        trend: 'down'
                    },
                    {
                        name: 'Denial Prediction Accuracy',
                        value: '87%',
                        change: '+2%',
                        trend: 'up'
                    }
                ],
                recommendations: [
                    'Implement focused review for cardiology and orthopedic claims before submission',
                    'Enhance documentation for procedure codes 99214, 27447, and 33533',
                    'Conduct targeted training for coders handling BlueCross claims',
                    'Implement automated pre-submission validation for high-risk claims'
                ],
                timestamp: new Date().toISOString(),
                useCaseId: 'score-generator'
            };
        case 'coding-accuracy':
            return {
                title: 'Coding Accuracy Review Report',
                summary: 'This report analyzes coding accuracy across all departments, identifying areas for improvement and potential training opportunities.',
                details: [
                    {
                        section: 'Accuracy Analysis',
                        content: 'Overall coding accuracy is 92%, with cardiology (88%) and orthopedics (89%) showing the lowest accuracy rates. Pediatrics has the highest accuracy at 96%.'
                    },
                    {
                        section: 'Common Errors',
                        content: 'The most common errors include missing modifiers (35% of errors), incorrect procedure codes (28%), and insufficient documentation (22%).'
                    },
                    {
                        section: 'Coder Performance',
                        content: 'Coder performance varies significantly, with accuracy rates ranging from 85% to 98%. Three coders are performing below the target accuracy rate of 90%.'
                    }
                ],
                metrics: [
                    {
                        name: 'Overall Accuracy',
                        value: '92%',
                        change: '+1%',
                        trend: 'up'
                    },
                    {
                        name: 'Error Rate',
                        value: '8%',
                        change: '-1%',
                        trend: 'down'
                    },
                    {
                        name: 'Denial Rate',
                        value: '5.2%',
                        change: '-0.8%',
                        trend: 'down'
                    },
                    {
                        name: 'Revenue Impact',
                        value: '$850K',
                        change: '+$120K',
                        trend: 'up'
                    }
                ],
                recommendations: [
                    'Implement targeted training for cardiology and orthopedic coders',
                    'Develop a modifier checklist to reduce missing modifier errors',
                    'Implement peer review for coders with accuracy rates below 90%',
                    'Enhance documentation templates for commonly miscoded procedures'
                ],
                timestamp: new Date().toISOString(),
                useCaseId: 'coding-accuracy'
            };
        case 'eligibility-analyzer':
            return {
                title: 'Patient Eligibility Analysis Report',
                summary: 'This report analyzes patient eligibility across all payers, identifying coverage gaps and opportunities for improved verification processes.',
                details: [
                    {
                        section: 'Eligibility Verification',
                        content: 'Eligibility verification is performed for 94% of patients prior to service, but only 78% are verified within 48 hours of appointment. This leads to increased denial risk.'
                    },
                    {
                        section: 'Coverage Gaps',
                        content: '12% of patients have coverage gaps or limitations that are not identified during initial verification. These gaps are primarily related to procedure-specific exclusions and prior authorization requirements.'
                    },
                    {
                        section: 'Payer Analysis',
                        content: 'Medicaid plans show the highest rate of eligibility-related denials (8.2%), followed by marketplace plans (6.5%) and commercial plans (3.8%).'
                    }
                ],
                metrics: [
                    {
                        name: 'Verification Rate',
                        value: '94%',
                        change: '+2%',
                        trend: 'up'
                    },
                    {
                        name: 'Coverage Gap Rate',
                        value: '12%',
                        change: '-1%',
                        trend: 'down'
                    },
                    {
                        name: 'Eligibility Denials',
                        value: '5.4%',
                        change: '-0.7%',
                        trend: 'down'
                    },
                    {
                        name: 'Revenue Impact',
                        value: '$620K',
                        change: '+$85K',
                        trend: 'up'
                    }
                ],
                recommendations: [
                    'Implement real-time eligibility verification for all appointments',
                    'Enhance verification process to include procedure-specific coverage checks',
                    'Develop patient-facing coverage verification tool',
                    'Implement automated re-verification 48 hours before appointment'
                ],
                timestamp: new Date().toISOString(),
                useCaseId: 'eligibility-analyzer'
            };
        case 'appeal-drafter':
            return {
                title: 'Appeal Strategy and Performance Report',
                summary: 'This report analyzes appeal performance and provides strategies for improving appeal success rates across all payers.',
                details: [
                    {
                        section: 'Appeal Volume',
                        content: 'Appeal volume has increased by 12% over the past quarter, with the highest volume in radiology (28%), followed by surgery (22%) and cardiology (18%).'
                    },
                    {
                        section: 'Success Rates',
                        content: 'Overall appeal success rate is 62%, with significant variation by payer. Medicare appeals have the highest success rate (78%), while Cigna has the lowest (48%).'
                    },
                    {
                        section: 'Denial Reasons',
                        content: 'The most common denial reasons being appealed are medical necessity (42%), coding errors (28%), and eligibility issues (18%). Medical necessity appeals have the lowest success rate at 54%.'
                    }
                ],
                metrics: [
                    {
                        name: 'Appeal Volume',
                        value: '845',
                        change: '+12%',
                        trend: 'up'
                    },
                    {
                        name: 'Success Rate',
                        value: '62%',
                        change: '+4%',
                        trend: 'up'
                    },
                    {
                        name: 'Average Resolution Time',
                        value: '32 days',
                        change: '-5 days',
                        trend: 'down'
                    },
                    {
                        name: 'Revenue Recovered',
                        value: '$1.4M',
                        change: '+$320K',
                        trend: 'up'
                    }
                ],
                recommendations: [
                    'Enhance medical necessity appeals with more detailed clinical documentation',
                    'Develop payer-specific appeal templates for major payers',
                    'Implement peer review for appeals before submission',
                    'Establish dedicated appeal team for high-dollar claims'
                ],
                timestamp: new Date().toISOString(),
                useCaseId: 'appeal-drafter'
            };
        case 'review-report':
            return {
                title: 'Comprehensive Revenue Cycle Performance Report',
                summary: 'This report provides a comprehensive analysis of revenue cycle performance, identifying key areas for improvement and optimization.',
                details: [
                    {
                        section: 'Overall Performance',
                        content: 'Revenue cycle performance has improved by 8% over the past quarter, with notable improvements in clean claim rate (+5%) and reduction in denial rate (-2.3%).'
                    },
                    {
                        section: 'Key Challenges',
                        content: 'Key challenges include prior authorization delays (affecting 15% of claims), documentation gaps (affecting 12% of claims), and coding accuracy in specialty areas (particularly cardiology and orthopedics).'
                    },
                    {
                        section: 'Financial Impact',
                        content: 'Revenue cycle improvements have resulted in $2.1M in additional revenue over the past quarter, primarily through reduced denials ($1.2M) and accelerated payments ($900K).'
                    }
                ],
                metrics: [
                    {
                        name: 'Clean Claim Rate',
                        value: '92%',
                        change: '+5%',
                        trend: 'up'
                    },
                    {
                        name: 'Denial Rate',
                        value: '6.8%',
                        change: '-2.3%',
                        trend: 'down'
                    },
                    {
                        name: 'Days in A/R',
                        value: '32',
                        change: '-4',
                        trend: 'down'
                    },
                    {
                        name: 'Net Collection Rate',
                        value: '96.5%',
                        change: '+1.8%',
                        trend: 'up'
                    }
                ],
                recommendations: [
                    'Implement automated prior authorization tracking and follow-up',
                    'Enhance documentation templates for high-risk procedures',
                    'Develop specialty-specific coding guidelines for cardiology and orthopedics',
                    'Implement predictive analytics for denial prevention'
                ],
                timestamp: new Date().toISOString(),
                useCaseId: 'review-report'
            };
        default:
            return {
                title: 'Report',
                summary: 'Report summary',
                details: [
                    {
                        section: 'Section 1',
                        content: 'Content for section 1'
                    }
                ],
                timestamp: new Date().toISOString(),
                useCaseId
            };
    }
};
// Socket instance
let socket = null;
// Initialize socket connection
const initializeSocket = () => {
    if (!socket) {
        socket = io(import.meta.env.VITE_API_URL || 'http://localhost:3001');
        // Listen for use case updates
        socket.on('usecase:status', (data) => {
            const { useCases } = useUseCaseStore.getState();
            const useCase = useCases.find(uc => uc.id === data.useCaseId);
            if (useCase) {
                useCase.status = data.status;
                if (data.progress !== undefined) {
                    useCase.progress = data.progress;
                }
                useUseCaseStore.setState({ useCases: [...useCases] });
            }
        });
        socket.on('usecase:progress', (data) => {
            const { updateUseCaseProgress } = useUseCaseStore.getState();
            updateUseCaseProgress(data.useCaseId, data.progress);
        });
        socket.on('usecase:report', (data) => {
            const { addReport } = useUseCaseStore.getState();
            addReport(data.report);
        });
        // Listen for agent updates
        socket.on('agent:status', (data) => {
            const { agents } = useUseCaseStore.getState();
            const agent = agents.find(a => a.id === data.agentId);
            if (agent) {
                agent.status = data.status;
                if (data.progress !== undefined) {
                    agent.progress = data.progress;
                }
                useUseCaseStore.setState({ agents: [...agents] });
            }
        });
        socket.on('agent:progress', (data) => {
            const { updateAgentProgress } = useUseCaseStore.getState();
            updateAgentProgress(data.agentId, data.progress);
        });
        socket.on('agent:log', (data) => {
            const { addAgentLog } = useUseCaseStore.getState();
            addAgentLog(data.agentId, data.log);
        });
    }
    return socket;
};
// Initialize the store with data from API
export const initializeMockData = async () => {
    try {
        const { initializeUseCases, initializeAgents } = useUseCaseStore.getState();
        // Fetch use cases from API
        const response = await api.get('/api/usecases');
        const useCases = response.data || mockUseCases;
        initializeUseCases(useCases);
        // Initialize agents with mock data for now
        initializeAgents(mockAgents);
        // Initialize socket connection
        initializeSocket();
    }
    catch (error) {
        console.error('Failed to fetch use cases, using mock data:', error);
        const { initializeUseCases, initializeAgents } = useUseCaseStore.getState();
        initializeUseCases(mockUseCases);
        initializeAgents(mockAgents);
    }
};
// Run a use case via API
export const runUseCase = async (useCaseId) => {
    try {
        // Get the socket instance
        const socket = initializeSocket();
        // Get agents for this use case from mockApi
        const agents = await mockApi.getAgentsByUseCase(useCaseId);
        // Initialize agents in the store
        const { startUseCase, completeUseCase, failUseCase, updateUseCaseProgress, initializeAgents, startAgent, completeAgent, updateAgentProgress, addAgentLog, addReport } = useUseCaseStore.getState();
        // Start the use case
        startUseCase(useCaseId);
        // Initialize agents for this use case
        initializeAgents(agents);
        // Try to call the API endpoint first
        try {
            const response = await api.post(`/api/usecases/${useCaseId}/execute`);
            if (response.data && response.data.success) {
                return { success: true, executionId: response.data.executionId };
            }
        }
        catch (apiError) {
            console.log('API call failed, falling back to mock execution');
        }
        // Fallback to mock execution with agent service
        const executionId = await agentExecutionService.startExecution({
            agentId: agents[0]?.id || useCaseId,
            useCaseId,
            parameters: {}
        });
        // Subscribe to execution updates
        const unsubscribe = agentExecutionService.subscribeToExecution(executionId, (update) => {
            // Update store
            updateUseCaseProgress(useCaseId, update.progress);
            if (update.log) {
                addAgentLog(agents[0]?.id || useCaseId, update.log);
            }
            // Handle completion
            if (update.status === 'completed') {
                // Generate report
                const report = generateMockReport(useCaseId);
                addReport(report);
                // Complete the use case
                completeUseCase(useCaseId, update.result);
                // Unsubscribe
                unsubscribe();
            }
            else if (update.status === 'error') {
                failUseCase(useCaseId, update.error || 'Execution failed');
                unsubscribe();
            }
        });
        // Start agents in the store
        for (const agent of agents) {
            startAgent(agent.id);
        }
        return { success: true, executionId };
    }
    catch (error) {
        console.error('Failed to execute use case:', error);
        const { failUseCase } = useUseCaseStore.getState();
        failUseCase(useCaseId, error.message || 'Failed to execute use case');
        throw error;
    }
};
// Get use case status from API
export const getUseCaseStatus = async (useCaseId) => {
    try {
        const response = await api.get(`/api/usecases/${useCaseId}/status`);
        return response.data;
    }
    catch (error) {
        console.error('Failed to get use case status:', error);
        return null;
    }
};
// Get agents for a use case from API
export const getUseCaseAgents = async (useCaseId) => {
    try {
        // Use mockApi to get agents
        const agents = await mockApi.getAgentsByUseCase(useCaseId);
        return agents;
    }
    catch (error) {
        console.error('Failed to get use case agents:', error);
        return mockAgents.filter(agent => agent.useCaseId === useCaseId);
    }
};
// Disconnect socket when needed
export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};
// Export service functions
const useCaseService = {
    initializeMockData,
    runUseCase,
    getUseCaseStatus,
    getUseCaseAgents,
    disconnectSocket
};
export default useCaseService;
