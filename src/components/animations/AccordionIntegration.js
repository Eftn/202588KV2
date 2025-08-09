import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import styled from 'styled-components';
import { Accordion, AccordionItem, CollapsibleSection } from './AccordionAnimation';
import { useAccordion } from './useAccordion';
import { FileText, AlertCircle, CheckCircle, Clock, TrendingUp, Users, Shield, Database } from 'lucide-react';
const Container = styled.div `
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
`;
const DashboardGrid = styled.div `
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  
  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
`;
const Panel = styled.div `
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  padding: 24px;
`;
const PanelHeader = styled.div `
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
`;
const PanelTitle = styled.h2 `
  font-size: 20px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
`;
const MetricCard = styled.div `
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
`;
const MetricHeader = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
`;
const MetricLabel = styled.span `
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const MetricValue = styled.span `
  font-size: 24px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
`;
const StatusBadge = styled.span `
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  background: ${({ theme, $status }) => {
    switch ($status) {
        case 'success': return `${theme.colors.successGreen}20`;
        case 'warning': return `${theme.colors.warningOrange}20`;
        case 'error': return `${theme.colors.errorRed}20`;
        default: return `${theme.colors.infoBlue}20`;
    }
}};
  color: ${({ theme, $status }) => {
    switch ($status) {
        case 'success': return theme.colors.successGreen;
        case 'warning': return theme.colors.warningOrange;
        case 'error': return theme.colors.errorRed;
        default: return theme.colors.infoBlue;
    }
}};
`;
const DetailsList = styled.ul `
  list-style: none;
  padding: 0;
  margin: 0;
`;
const DetailsItem = styled.li `
  padding: 8px 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  
  &:last-child {
    border-bottom: none;
  }
`;
const Label = styled.span `
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
  margin-right: 8px;
`;
const Value = styled.span `
  color: ${({ theme }) => theme.colors.textSecondary};
`;
// Example integration for Claims Processing Dashboard
export const ClaimsProcessingAccordion = () => {
    const { expandedItems, toggle } = useAccordion({
        allowMultiple: true,
        defaultExpanded: [0]
    });
    const claimQueues = [
        {
            title: 'High Priority Claims',
            count: 24,
            status: 'error',
            details: {
                'Average Age': '3.2 days',
                'Total Value': '$1.2M',
                'Denial Risk': 'High',
                'SLA Status': 'At Risk'
            }
        },
        {
            title: 'Standard Processing',
            count: 156,
            status: 'success',
            details: {
                'Average Age': '1.8 days',
                'Total Value': '$4.5M',
                'Denial Risk': 'Low',
                'SLA Status': 'On Track'
            }
        },
        {
            title: 'Pending Documentation',
            count: 42,
            status: 'warning',
            details: {
                'Average Age': '5.1 days',
                'Total Value': '$890K',
                'Denial Risk': 'Medium',
                'SLA Status': 'Warning'
            }
        }
    ];
    return (_jsxs(Panel, { children: [_jsxs(PanelHeader, { children: [_jsx(FileText, { size: 24, color: "#0066CC" }), _jsx(PanelTitle, { children: "Claim Queues" })] }), _jsx(Accordion, { allowMultiple: true, defaultExpanded: [0], children: claimQueues.map((queue, index) => (_jsxs(AccordionItem, { title: queue.title, subtitle: `${queue.count} claims`, icon: "chevron", children: [_jsx(MetricCard, { children: _jsxs(MetricHeader, { children: [_jsx(MetricLabel, { children: "Queue Status" }), _jsxs(StatusBadge, { "$status": queue.status, children: [queue.status === 'error' && _jsx(AlertCircle, { size: 12 }), queue.status === 'success' && _jsx(CheckCircle, { size: 12 }), queue.status === 'warning' && _jsx(Clock, { size: 12 }), queue.status.toUpperCase()] })] }) }), _jsx(DetailsList, { children: Object.entries(queue.details).map(([key, value]) => (_jsxs(DetailsItem, { children: [_jsxs(Label, { children: [key, ":"] }), _jsx(Value, { children: value })] }, key))) })] }, index))) })] }));
};
// Example integration for Analytics Dashboard
export const AnalyticsAccordion = () => {
    const performanceMetrics = [
        {
            category: 'Denial Analytics',
            icon: _jsx(TrendingUp, { size: 20 }),
            metrics: [
                { label: 'Denial Rate', value: '12.3%', trend: '-2.1%' },
                { label: 'Appeal Success', value: '78%', trend: '+5.2%' },
                { label: 'Avg Resolution Time', value: '4.2 days', trend: '-0.8 days' }
            ]
        },
        {
            category: 'Agent Performance',
            icon: _jsx(Users, { size: 20 }),
            metrics: [
                { label: 'Claims/Hour', value: '8.4', trend: '+0.6' },
                { label: 'Accuracy Rate', value: '96.2%', trend: '+1.1%' },
                { label: 'SLA Compliance', value: '94%', trend: '-0.5%' }
            ]
        },
        {
            category: 'Financial Impact',
            icon: _jsx(Database, { size: 20 }),
            metrics: [
                { label: 'Revenue Recovery', value: '$2.4M', trend: '+$340K' },
                { label: 'Cost Savings', value: '$890K', trend: '+$120K' },
                { label: 'ROI', value: '312%', trend: '+24%' }
            ]
        }
    ];
    return (_jsxs(Panel, { children: [_jsxs(PanelHeader, { children: [_jsx(TrendingUp, { size: 24, color: "#0066CC" }), _jsx(PanelTitle, { children: "Performance Analytics" })] }), performanceMetrics.map((category, index) => (_jsx(CollapsibleSection, { title: category.category, defaultExpanded: index === 0, children: _jsx("div", { style: { display: 'flex', flexDirection: 'column', gap: '12px' }, children: category.metrics.map((metric, idx) => (_jsxs(MetricCard, { children: [_jsxs(MetricHeader, { children: [_jsx(MetricLabel, { children: metric.label }), _jsx("span", { style: {
                                            color: metric.trend.startsWith('+') ? '#10B981' : '#EF4444',
                                            fontSize: '14px',
                                            fontWeight: 500
                                        }, children: metric.trend })] }), _jsx(MetricValue, { children: metric.value })] }, idx))) }) }, index)))] }));
};
// Example integration for Compliance Dashboard
export const ComplianceAccordion = () => {
    const auditCategories = [
        {
            title: 'HIPAA Compliance',
            status: 'success',
            lastAudit: '2024-01-15',
            findings: 0,
            items: [
                'Access Control: Compliant',
                'Encryption: Compliant',
                'Audit Logs: Compliant',
                'Data Retention: Compliant'
            ]
        },
        {
            title: 'SOC2 Requirements',
            status: 'warning',
            lastAudit: '2024-01-10',
            findings: 2,
            items: [
                'Security: Compliant',
                'Availability: Minor Issues',
                'Processing Integrity: Compliant',
                'Confidentiality: Review Required'
            ]
        },
        {
            title: 'State Regulations',
            status: 'success',
            lastAudit: '2024-01-20',
            findings: 0,
            items: [
                'California Privacy: Compliant',
                'Texas HB300: Compliant',
                'New York Shield Act: Compliant',
                'Illinois BIPA: Compliant'
            ]
        }
    ];
    return (_jsxs(Panel, { children: [_jsxs(PanelHeader, { children: [_jsx(Shield, { size: 24, color: "#0066CC" }), _jsx(PanelTitle, { children: "Compliance Status" })] }), _jsx(Accordion, { allowMultiple: false, defaultExpanded: [0], children: auditCategories.map((category, index) => (_jsxs(AccordionItem, { title: category.title, subtitle: `Last audit: ${category.lastAudit}`, icon: "chevron", children: [_jsx(MetricCard, { children: _jsxs(MetricHeader, { children: [_jsx(MetricLabel, { children: "Compliance Status" }), _jsxs(StatusBadge, { "$status": category.status, children: [category.status === 'success' && _jsx(CheckCircle, { size: 12 }), category.status === 'warning' && _jsx(AlertCircle, { size: 12 }), category.findings === 0 ? 'COMPLIANT' : `${category.findings} FINDINGS`] })] }) }), _jsx(DetailsList, { children: category.items.map((item, idx) => (_jsx(DetailsItem, { children: _jsx(Value, { children: item }) }, idx))) })] }, index))) })] }));
};
// Main integration demo
const AccordionIntegration = () => {
    return (_jsxs(Container, { children: [_jsx("h1", { style: { marginBottom: 32 }, children: "Accordion Integration Examples" }), _jsxs(DashboardGrid, { children: [_jsx(ClaimsProcessingAccordion, {}), _jsx(AnalyticsAccordion, {}), _jsx(ComplianceAccordion, {}), _jsxs(Panel, { children: [_jsxs(PanelHeader, { children: [_jsx(AlertCircle, { size: 24, color: "#0066CC" }), _jsx(PanelTitle, { children: "System Alerts" })] }), _jsx(CollapsibleSection, { title: "Critical Alerts (3)", defaultExpanded: true, children: _jsxs(DetailsList, { children: [_jsxs(DetailsItem, { children: [_jsxs(StatusBadge, { "$status": "error", children: [_jsx(AlertCircle, { size: 12 }), "HIGH"] }), _jsx(Value, { style: { marginLeft: 8 }, children: "Denial rate exceeding threshold in Region 3" })] }), _jsxs(DetailsItem, { children: [_jsxs(StatusBadge, { "$status": "error", children: [_jsx(AlertCircle, { size: 12 }), "HIGH"] }), _jsx(Value, { style: { marginLeft: 8 }, children: "SLA breach risk for priority claims" })] }), _jsxs(DetailsItem, { children: [_jsxs(StatusBadge, { "$status": "warning", children: [_jsx(Clock, { size: 12 }), "MEDIUM"] }), _jsx(Value, { style: { marginLeft: 8 }, children: "Unusual pattern detected in claim submissions" })] })] }) }), _jsx(CollapsibleSection, { title: "Informational (5)", children: _jsxs(DetailsList, { children: [_jsxs(DetailsItem, { children: [_jsx(StatusBadge, { "$status": "info", children: "INFO" }), _jsx(Value, { style: { marginLeft: 8 }, children: "System maintenance scheduled for Sunday 2 AM" })] }), _jsxs(DetailsItem, { children: [_jsx(StatusBadge, { "$status": "info", children: "INFO" }), _jsx(Value, { style: { marginLeft: 8 }, children: "New payer requirements effective next month" })] })] }) })] })] })] }));
};
export default AccordionIntegration;
