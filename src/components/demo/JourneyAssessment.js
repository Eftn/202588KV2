import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FiCheck, FiX, FiAlertCircle } from 'react-icons/fi';
const AssessmentContainer = styled.div `
  padding: 32px;
  max-width: 1200px;
  margin: 0 auto;
`;
const JourneyCard = styled(motion.div) `
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
  border: 1px solid ${props => props.theme.colors.border};
`;
const JourneyHeader = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;
const JourneyTitle = styled.h2 `
  font-size: 24px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;
const StatusBadge = styled.div `
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  background: ${props => {
    switch (props.$status) {
        case 'working': return props.theme.colors.success + '20';
        case 'partial': return props.theme.colors.warning + '20';
        case 'broken': return props.theme.colors.errorRed + '20';
    }
}};
  color: ${props => {
    switch (props.$status) {
        case 'working': return props.theme.colors.success;
        case 'partial': return props.theme.colors.warning;
        case 'broken': return props.theme.colors.errorRed;
    }
}};
`;
const StepList = styled.div `
  display: flex;
  flex-direction: column;
  gap: 12px;
`;
const Step = styled.div `
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  background: ${props => props.theme.colors.background};
  border-radius: 8px;
  border: 1px solid ${props => {
    switch (props.$status) {
        case 'success': return props.theme.colors.success + '30';
        case 'warning': return props.theme.colors.warning + '30';
        case 'error': return props.theme.colors.errorRed + '30';
    }
}};
`;
const StepIcon = styled.div `
  color: ${props => {
    switch (props.$status) {
        case 'success': return props.theme.colors.success;
        case 'warning': return props.theme.colors.warning;
        case 'error': return props.theme.colors.errorRed;
    }
}};
  font-size: 20px;
  margin-top: 2px;
`;
const StepContent = styled.div `
  flex: 1;
`;
const StepTitle = styled.div `
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`;
const StepDescription = styled.div `
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
`;
const FixRequired = styled.div `
  margin-top: 8px;
  padding: 8px 12px;
  background: ${props => props.theme.colors.errorRed}10;
  border-radius: 6px;
  font-size: 13px;
  color: ${props => props.theme.colors.errorRed};
`;
export const JourneyAssessment = () => {
    const journeys = [
        {
            id: 'executive',
            title: '1️⃣ Executive Journey',
            status: 'working',
            steps: [
                {
                    title: 'Navigate to /dashboard/executive',
                    description: 'Route is accessible and loads Executive Dashboard',
                    status: 'success',
                    fix: null
                },
                {
                    title: 'View KPIs and recovery trends',
                    description: 'Dashboard shows metrics, AI accuracy, and savings data',
                    status: 'success',
                    fix: null
                },
                {
                    title: 'Click Denials Heatmap',
                    description: 'Interactive heatmap component is displayed with payer/state data',
                    status: 'success',
                    fix: null
                },
                {
                    title: 'Click BCBS-TX cell → opens /analytics/denial-detail',
                    description: 'Clicking heatmap cell navigates to denial detail view with context',
                    status: 'success',
                    fix: null
                },
                {
                    title: 'Export PDF and Share with Team',
                    description: 'Export and Share buttons are functional in denial detail view',
                    status: 'success',
                    fix: null
                }
            ]
        },
        {
            id: 'rcm',
            title: '2️⃣ RCM Analyst Journey',
            status: 'partial',
            steps: [
                {
                    title: 'Navigate to /dashboard/rcm',
                    description: 'Route is accessible and loads Claims Processing dashboard',
                    status: 'success',
                    fix: null
                },
                {
                    title: 'Toggle to Denied Only',
                    description: 'Filter buttons work to show only denied claims',
                    status: 'success',
                    fix: null
                },
                {
                    title: 'Click a claim card',
                    description: 'Claim details modal opens with full information',
                    status: 'success',
                    fix: null
                },
                {
                    title: 'Click Fix via Agent',
                    description: 'AI agent correction functionality is not implemented',
                    status: 'error',
                    fix: 'Need to add "Fix via Agent" button in ClaimDetailsModal that triggers AI correction'
                }
            ]
        },
        {
            id: 'appeals',
            title: '3️⃣ Appeals Nurse Journey',
            status: 'partial',
            steps: [
                {
                    title: 'Go to /dashboard/appeals',
                    description: 'Route is accessible and loads Appeals Management dashboard',
                    status: 'success',
                    fix: null
                },
                {
                    title: 'Select a flagged claim',
                    description: 'Can click on appeal rows to select them',
                    status: 'success',
                    fix: null
                },
                {
                    title: 'Click View Draft',
                    description: 'Draft preview functionality is not implemented',
                    status: 'error',
                    fix: 'Need to add AppealLetterEditor component with draft preview'
                },
                {
                    title: 'Make minor edit → Click Certify & Submit',
                    description: 'NPI certification modal exists but submit flow incomplete',
                    status: 'warning',
                    fix: 'Need to complete the appeal submission workflow after NPI verification'
                },
                {
                    title: 'Click Appeals History',
                    description: 'Appeals history view is not implemented',
                    status: 'error',
                    fix: 'Need to add appeals history tab or modal'
                }
            ]
        },
        {
            id: 'compliance',
            title: '4️⃣ Compliance Officer Journey',
            status: 'partial',
            steps: [
                {
                    title: 'Open /dashboard/compliance → Filter by State: TX',
                    description: 'Route works and state filter dropdown is functional',
                    status: 'success',
                    fix: null
                },
                {
                    title: 'Review claim action history',
                    description: 'Audit trail table shows events but lacks claim-specific filtering',
                    status: 'warning',
                    fix: 'Need to add claim ID filtering to audit trail'
                },
                {
                    title: 'Export to XLSX',
                    description: 'Export button exists but only exports to JSON',
                    status: 'warning',
                    fix: 'Need to integrate ExportButton component with XLSX support'
                },
                {
                    title: 'Click Flag for Review',
                    description: 'Flag for review functionality is not implemented',
                    status: 'error',
                    fix: 'Need to add flag/escalation actions to audit events'
                }
            ]
        },
        {
            id: 'admin',
            title: '5️⃣ Admin Configurator Journey',
            status: 'partial',
            steps: [
                {
                    title: 'Go to /dashboard/admin',
                    description: 'Route is accessible and loads Admin Dashboard',
                    status: 'success',
                    fix: null
                },
                {
                    title: 'Click Agent Management',
                    description: 'AI Agents tab shows agent configuration options',
                    status: 'success',
                    fix: null
                },
                {
                    title: 'Assign agents to teams',
                    description: 'Can assign agents to workflows but not specific teams',
                    status: 'warning',
                    fix: 'Need to add team assignment functionality'
                },
                {
                    title: 'Open Rules Engine → Edit logic',
                    description: 'Rules engine tab exists with basic editing',
                    status: 'success',
                    fix: null
                },
                {
                    title: 'View Change History Log',
                    description: 'Change history/audit log is not implemented',
                    status: 'error',
                    fix: 'Need to add configuration change history tracking'
                }
            ]
        }
    ];
    const getStepIcon = (status) => {
        switch (status) {
            case 'success': return _jsx(FiCheck, {});
            case 'warning': return _jsx(FiAlertCircle, {});
            case 'error': return _jsx(FiX, {});
        }
    };
    return (_jsxs(AssessmentContainer, { children: [_jsx("h1", { style: { marginBottom: '32px' }, children: "User Journey Assessment" }), journeys.map((journey, index) => (_jsxs(JourneyCard, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: index * 0.1 }, children: [_jsxs(JourneyHeader, { children: [_jsx(JourneyTitle, { children: journey.title }), _jsx(StatusBadge, { "$status": journey.status, children: journey.status === 'working' ? 'Fully Working' :
                                    journey.status === 'partial' ? 'Partially Working' : 'Needs Fixes' })] }), _jsx(StepList, { children: journey.steps.map((step, stepIndex) => (_jsxs(Step, { "$status": step.status, children: [_jsx(StepIcon, { "$status": step.status, children: getStepIcon(step.status) }), _jsxs(StepContent, { children: [_jsx(StepTitle, { children: step.title }), _jsx(StepDescription, { children: step.description }), step.fix && (_jsxs(FixRequired, { children: [_jsx("strong", { children: "Fix Required:" }), " ", step.fix] }))] })] }, stepIndex))) })] }, journey.id))), _jsxs(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { delay: 0.5 }, style: {
                    marginTop: '32px',
                    padding: '24px',
                    background: '#f0f9ff',
                    borderRadius: '12px',
                    border: '1px solid #0284c7'
                }, children: [_jsx("h3", { style: { marginBottom: '16px', color: '#0c4a6e' }, children: "Summary of Required Fixes" }), _jsxs("ol", { style: { marginLeft: '20px', color: '#075985' }, children: [_jsxs("li", { children: [_jsx("strong", { children: "RCM Journey:" }), " Add \"Fix via Agent\" button in ClaimDetailsModal"] }), _jsxs("li", { children: [_jsx("strong", { children: "Appeals Journey:" }), " Implement AppealLetterEditor with draft preview"] }), _jsxs("li", { children: [_jsx("strong", { children: "Appeals Journey:" }), " Complete appeal submission workflow"] }), _jsxs("li", { children: [_jsx("strong", { children: "Appeals Journey:" }), " Add appeals history view"] }), _jsxs("li", { children: [_jsx("strong", { children: "Compliance Journey:" }), " Add claim-specific filtering to audit trail"] }), _jsxs("li", { children: [_jsx("strong", { children: "Compliance Journey:" }), " Integrate proper XLSX export functionality"] }), _jsxs("li", { children: [_jsx("strong", { children: "Compliance Journey:" }), " Add flag/escalation actions to audit events"] }), _jsxs("li", { children: [_jsx("strong", { children: "Admin Journey:" }), " Add team assignment for agents"] }), _jsxs("li", { children: [_jsx("strong", { children: "Admin Journey:" }), " Implement configuration change history"] })] })] })] }));
};
export default JourneyAssessment;
