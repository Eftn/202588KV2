import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting database seed...');

    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await prisma.auditLog.deleteMany();
    await prisma.agentMetric.deleteMany();
    await prisma.agentExecution.deleteMany();
    await prisma.document.deleteMany();
    await prisma.claimNote.deleteMany();
    await prisma.claimStatusHistory.deleteMany();
    await prisma.appeal.deleteMany();
    await prisma.claim.deleteMany();
    await prisma.agent.deleteMany();
    await prisma.patient.deleteMany();
    await prisma.provider.deleteMany();
    await prisma.payer.deleteMany();
    await prisma.session.deleteMany();
    await prisma.user.deleteMany();

    // Create Users
    console.log('👤 Creating users...');
    const hashedPassword = await bcrypt.hash('demo123', 10);

    const users = await Promise.all([
        prisma.user.create({
            data: {
                email: 'admin@claimiq.com',
                password: hashedPassword,
                name: 'Admin User',
                role: 'ADMIN',
            },
        }),
        prisma.user.create({
            data: {
                email: 'manager@claimiq.com',
                password: hashedPassword,
                name: 'Sarah Johnson',
                role: 'MANAGER',
            },
        }),
        prisma.user.create({
            data: {
                email: 'user@claimiq.com',
                password: hashedPassword,
                name: 'John Smith',
                role: 'USER',
            },
        }),
        prisma.user.create({
            data: {
                email: 'demo@claimiq.com',
                password: hashedPassword,
                name: 'Demo User',
                role: 'USER',
            },
        }),
    ]);

    // Create Payers
    console.log('🏢 Creating payers...');
    const payers = await Promise.all([
        prisma.payer.create({
            data: {
                payerCode: 'BCBS',
                name: 'Blue Cross Blue Shield',
                address: '225 North Michigan Avenue',
                city: 'Chicago',
                state: 'IL',
                zipCode: '60601',
                phone: '1-800-262-2583',
                email: 'claims@bcbs.com',
            },
        }),
        prisma.payer.create({
            data: {
                payerCode: 'AETNA',
                name: 'Aetna',
                address: '151 Farmington Avenue',
                city: 'Hartford',
                state: 'CT',
                zipCode: '06156',
                phone: '1-800-872-3862',
                email: 'claims@aetna.com',
            },
        }),
        prisma.payer.create({
            data: {
                payerCode: 'UHC',
                name: 'United Healthcare',
                address: '9900 Bren Road East',
                city: 'Minnetonka',
                state: 'MN',
                zipCode: '55343',
                phone: '1-877-842-3210',
                email: 'claims@uhc.com',
            },
        }),
        prisma.payer.create({
            data: {
                payerCode: 'CIGNA',
                name: 'Cigna',
                address: '900 Cottage Grove Road',
                city: 'Bloomfield',
                state: 'CT',
                zipCode: '06002',
                phone: '1-800-244-6224',
                email: 'claims@cigna.com',
            },
        }),
        prisma.payer.create({
            data: {
                payerCode: 'HUMANA',
                name: 'Humana',
                address: '500 West Main Street',
                city: 'Louisville',
                state: 'KY',
                zipCode: '40202',
                phone: '1-800-486-2620',
                email: 'claims@humana.com',
            },
        }),
    ]);

    // Create Providers
    console.log('👨‍⚕️ Creating providers...');
    const providers = await Promise.all([
        prisma.provider.create({
            data: {
                providerNumber: 'PRV-001',
                name: 'St. Mary\'s Hospital',
                npi: '1234567890',
                taxId: '12-3456789',
                specialty: 'General Hospital',
                address: '123 Medical Center Dr',
                city: 'Chicago',
                state: 'IL',
                zipCode: '60601',
                phone: '312-555-0100',
                email: 'billing@stmarys.com',
            },
        }),
        prisma.provider.create({
            data: {
                providerNumber: 'PRV-002',
                name: 'Chicago Medical Group',
                npi: '0987654321',
                taxId: '98-7654321',
                specialty: 'Multi-Specialty',
                address: '456 Healthcare Blvd',
                city: 'Chicago',
                state: 'IL',
                zipCode: '60602',
                phone: '312-555-0200',
                email: 'claims@chicagomedical.com',
            },
        }),
        prisma.provider.create({
            data: {
                providerNumber: 'PRV-003',
                name: 'Dr. Emily Chen',
                npi: '1122334455',
                taxId: '11-2233445',
                specialty: 'Cardiology',
                address: '789 Heart Center Way',
                city: 'Evanston',
                state: 'IL',
                zipCode: '60201',
                phone: '847-555-0300',
                email: 'dr.chen@heartcare.com',
            },
        }),
        prisma.provider.create({
            data: {
                providerNumber: 'PRV-004',
                name: 'Northwestern Medicine',
                npi: '5544332211',
                taxId: '55-4433221',
                specialty: 'Academic Medical Center',
                address: '251 E Huron St',
                city: 'Chicago',
                state: 'IL',
                zipCode: '60611',
                phone: '312-555-0400',
                email: 'billing@nm.org',
            },
        }),
        prisma.provider.create({
            data: {
                providerNumber: 'PRV-005',
                name: 'Rush University Medical Center',
                npi: '6677889900',
                taxId: '66-7788990',
                specialty: 'Academic Medical Center',
                address: '1653 W Congress Pkwy',
                city: 'Chicago',
                state: 'IL',
                zipCode: '60612',
                phone: '312-555-0500',
                email: 'claims@rush.edu',
            },
        }),
    ]);

    // Create Patients
    console.log('👥 Creating patients...');
    const patients: any[] = [];
    const firstNames = ['James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda', 'William', 'Elizabeth'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];

    for (let i = 0; i < 100; i++) {
        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];

        patients.push(await prisma.patient.create({
            data: {
                patientNumber: `PT-${String(i + 1).padStart(5, '0')}`,
                firstName,
                lastName,
                dateOfBirth: new Date(1940 + Math.floor(Math.random() * 60), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28)),
                gender: Math.random() > 0.5 ? 'MALE' : 'FEMALE',
                email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@email.com`,
                phone: `312-555-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
                address: `${Math.floor(Math.random() * 9999)} ${['Main', 'Oak', 'Elm', 'Park', 'Lake'][Math.floor(Math.random() * 5)]} St`,
                city: 'Chicago',
                state: 'IL',
                zipCode: `606${String(Math.floor(Math.random() * 100)).padStart(2, '0')}`,
            },
        }));
    }

    // Create AI Agents
    console.log('🤖 Creating AI agents...');
    const agents = await Promise.all([
        prisma.agent.create({
            data: {
                name: 'ClaimIQ Score Generator',
                type: 'ML_PREDICTOR',
                description: 'Analyzes claims to predict approval likelihood and generate optimization scores',
                version: '2.1.0',
                status: 'IDLE',
                successRate: 94.5,
                avgRunTime: 2.3,
                config: {
                    model: 'xgboost-v2',
                    threshold: 0.85,
                    features: ['diagnosis_code', 'procedure_code', 'provider_history', 'payer_patterns'],
                },
            },
        }),
        prisma.agent.create({
            data: {
                name: 'Denial Pattern Analyzer',
                type: 'FRAUD_DETECTOR',
                description: 'Identifies patterns in claim denials to prevent future rejections',
                version: '1.8.0',
                status: 'IDLE',
                successRate: 91.2,
                avgRunTime: 3.7,
                config: {
                    algorithm: 'pattern-matching',
                    sensitivity: 'high',
                    lookback_days: 90,
                },
            },
        }),
        prisma.agent.create({
            data: {
                name: 'Appeal Success Predictor',
                type: 'APPEAL_ANALYZER',
                description: 'Predicts appeal success rates and suggests optimal strategies',
                version: '1.5.0',
                status: 'IDLE',
                successRate: 88.7,
                avgRunTime: 1.9,
                config: {
                    model: 'neural-network',
                    confidence_threshold: 0.75,
                },
            },
        }),
        prisma.agent.create({
            data: {
                name: 'Smart Claim Processor',
                type: 'CLAIM_PROCESSOR',
                description: 'Automatically processes and validates claims based on rules',
                version: '3.0.0',
                status: 'IDLE',
                successRate: 96.3,
                avgRunTime: 1.2,
                config: {
                    auto_approve_threshold: 0.95,
                    validation_rules: ['eligibility', 'authorization', 'coding'],
                },
            },
        }),
        prisma.agent.create({
            data: {
                name: 'Compliance Guardian',
                type: 'RULE_ENGINE',
                description: 'Ensures all claims meet regulatory compliance requirements',
                version: '2.0.0',
                status: 'IDLE',
                successRate: 99.1,
                avgRunTime: 0.8,
                config: {
                    regulations: ['HIPAA', 'CMS', 'State'],
                    audit_level: 'comprehensive',
                },
            },
        }),
    ]);

    // Create Claims
    console.log('📄 Creating claims...');
    const claimStatuses = ['PENDING', 'PROCESSING', 'APPROVED', 'DENIED', 'PARTIAL', 'HOLD'];
    const claimTypes = ['PROFESSIONAL', 'INSTITUTIONAL', 'DENTAL'];
    const priorities = ['URGENT', 'HIGH', 'NORMAL', 'LOW'];
    const riskLevels = ['HIGH', 'MEDIUM', 'LOW'];
    const denialCodes = ['197', '50', '96', '109', '16', '18', '11', '252'];
    const denialReasons = [
        'Medical Necessity',
        'Prior Authorization Required',
        'Out of Network',
        'Invalid Coding',
        'Duplicate Claim',
        'Timely Filing',
        'Benefit Maximum Reached',
        'Experimental Treatment',
    ];

    const claims: any[] = [];
    for (let i = 0; i < 500; i++) {
        const status = claimStatuses[Math.floor(Math.random() * claimStatuses.length)];
        const billedAmount = Math.floor(Math.random() * 50000) + 1000;
        const allowedAmount = status === 'DENIED' ? null : billedAmount * (0.6 + Math.random() * 0.3);
        const paidAmount = status === 'APPROVED' && allowedAmount ? allowedAmount * (0.8 + Math.random() * 0.2) : null;

        const claim = await prisma.claim.create({
            data: {
                claimNumber: `CLM-${String(i + 1).padStart(6, '0')}`,
                patientId: patients[Math.floor(Math.random() * patients.length)].id,
                providerId: providers[Math.floor(Math.random() * providers.length)].id,
                payerId: payers[Math.floor(Math.random() * payers.length)].id,
                dateOfService: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000),
                dateSubmitted: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
                claimType: claimTypes[Math.floor(Math.random() * claimTypes.length)] as any,
                status: status as any,
                priority: priorities[Math.floor(Math.random() * priorities.length)] as any,
                billedAmount,
                allowedAmount,
                paidAmount,
                denialCode: status === 'DENIED' ? denialCodes[Math.floor(Math.random() * denialCodes.length)] : null,
                denialReason: status === 'DENIED' ? denialReasons[Math.floor(Math.random() * denialReasons.length)] : null,
                aiScore: Math.floor(Math.random() * 40) + 60,
                riskLevel: riskLevels[Math.floor(Math.random() * riskLevels.length)] as any,
                createdById: users[Math.floor(Math.random() * users.length)].id,
                assignedToId: users[Math.floor(Math.random() * users.length)].id,
            },
        });

        claims.push(claim);

        // Add some notes to random claims
        if (Math.random() > 0.7) {
            await prisma.claimNote.create({
                data: {
                    claimId: claim.id,
                    note: 'Reviewed documentation, appears to meet medical necessity criteria.',
                    createdBy: users[Math.floor(Math.random() * users.length)].id,
                },
            });
        }
    }

    // Create Appeals
    console.log('⚖️ Creating appeals...');
    const appealStatuses = ['DRAFT', 'PENDING', 'IN_REVIEW', 'APPROVED', 'DENIED'];
    const appealOutcomes = ['APPROVED', 'DENIED', 'PARTIAL'];

    const deniedClaims = claims.filter(c => c.status === 'DENIED');
    for (let i = 0; i < Math.min(100, deniedClaims.length); i++) {
        const status = appealStatuses[Math.floor(Math.random() * appealStatuses.length)];
        const hasOutcome = ['APPROVED', 'DENIED'].includes(status);

        await prisma.appeal.create({
            data: {
                appealNumber: `APL-${String(i + 1).padStart(6, '0')}`,
                claimId: deniedClaims[i].id,
                status: status as any,
                priority: priorities[Math.floor(Math.random() * priorities.length)] as any,
                appealReason: `Requesting reconsideration of denial for ${deniedClaims[i].denialReason}. Additional documentation provided.`,
                supportingDocs: ['medical_records.pdf', 'physician_notes.pdf'],
                submittedDate: status !== 'DRAFT' ? new Date(Date.now() - Math.random() * 20 * 24 * 60 * 60 * 1000) : null,
                outcome: hasOutcome ? appealOutcomes[Math.floor(Math.random() * appealOutcomes.length)] as any : null,
                outcomeReason: hasOutcome ? 'After review of additional documentation, claim meets criteria.' : null,
                successScore: Math.floor(Math.random() * 40) + 60,
                createdById: users[Math.floor(Math.random() * users.length)].id,
                assignedToId: users[Math.floor(Math.random() * users.length)].id,
            },
        });
    }

    // Create Agent Executions
    console.log('⚡ Creating agent executions...');
    for (const agent of agents) {
        for (let i = 0; i < 20; i++) {
            const startedAt = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000);
            const duration = Math.floor(Math.random() * 5000) + 1000;
            const status = Math.random() > 0.1 ? 'COMPLETED' : 'FAILED';

            await prisma.agentExecution.create({
                data: {
                    agentId: agent.id,
                    status: status as any,
                    startedAt,
                    completedAt: new Date(startedAt.getTime() + duration),
                    duration,
                    input: { claimIds: claims.slice(0, 10).map(c => c.id) },
                    output: status === 'COMPLETED' ? { processed: 10, insights: ['Pattern detected'] } : null,
                    error: status === 'FAILED' ? 'Processing timeout' : null,
                },
            });

            // Add metrics
            await prisma.agentMetric.create({
                data: {
                    agentId: agent.id,
                    metricType: 'execution_time',
                    value: duration / 1000,
                    timestamp: startedAt,
                },
            });
        }
    }

    // Create Dashboard Metrics
    console.log('📊 Creating dashboard metrics...');
    const metricTypes = ['claims_processed', 'denial_rate', 'appeal_success', 'avg_processing_time'];
    const periods = ['daily', 'weekly', 'monthly'];

    for (const metricType of metricTypes) {
        for (const period of periods) {
            for (let i = 0; i < 30; i++) {
                const date = new Date();
                date.setDate(date.getDate() - i);

                await prisma.dashboardMetric.create({
                    data: {
                        metricType,
                        value: Math.random() * 100,
                        previousValue: Math.random() * 100,
                        change: (Math.random() - 0.5) * 20,
                        changePercent: (Math.random() - 0.5) * 10,
                        period,
                        date,
                    },
                });
            }
        }
    }

    console.log('✅ Seed completed successfully!');
    console.log(`
    Created:
    - ${users.length} users
    - ${payers.length} payers
    - ${providers.length} providers
    - ${patients.length} patients
    - ${agents.length} AI agents
    - ${claims.length} claims
    - ${(await prisma.appeal.count())} appeals
    - ${(await prisma.agentExecution.count())} agent executions
    - ${(await prisma.dashboardMetric.count())} dashboard metrics
  `);
}

main()
    .catch((e) => {
        console.error('❌ Seed failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });