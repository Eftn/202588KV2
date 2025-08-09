import React from 'react';
import styled from 'styled-components';
import { Accordion, AccordionItem, CollapsibleSection } from './AccordionAnimation';
import { useAccordion } from './useAccordion';
import { 
  FileText, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  TrendingUp,
  Users,
  Shield,
  Database
} from 'lucide-react';

const Container = styled.div`
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
`;

const DashboardGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  
  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
`;

const Panel = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  padding: 24px;
`;

const PanelHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
`;

const PanelTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
`;

const MetricCard = styled.div`
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
`;

const MetricHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
`;

const MetricLabel = styled.span`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const MetricValue = styled.span`
  font-size: 24px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
`;

const StatusBadge = styled.span<{ $status: 'success' | 'warning' | 'error' | 'info' }>`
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

const DetailsList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const DetailsItem = styled.li`
  padding: 8px 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  
  &:last-child {
    border-bottom: none;
  }
`;

const Label = styled.span`
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
  margin-right: 8px;
`;

const Value = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
`;

// Example integration for Claims Processing Dashboard
export const ClaimsProcessingAccordion: React.FC = () => {
  const { expandedItems, toggle } = useAccordion({
    allowMultiple: true,
    defaultExpanded: [0]
  });

  const claimQueues = [
    {
      title: 'High Priority Claims',
      count: 24,
      status: 'error' as const,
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
      status: 'success' as const,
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
      status: 'warning' as const,
      details: {
        'Average Age': '5.1 days',
        'Total Value': '$890K',
        'Denial Risk': 'Medium',
        'SLA Status': 'Warning'
      }
    }
  ];

  return (
    <Panel>
      <PanelHeader>
        <FileText size={24} color="#0066CC" />
        <PanelTitle>Claim Queues</PanelTitle>
      </PanelHeader>
      
      <Accordion allowMultiple={true} defaultExpanded={[0]}>
        {claimQueues.map((queue, index) => (
          <AccordionItem
            key={index}
            title={queue.title}
            subtitle={`${queue.count} claims`}
            icon="chevron"
          >
            <MetricCard>
              <MetricHeader>
                <MetricLabel>Queue Status</MetricLabel>
                <StatusBadge $status={queue.status}>
                  {queue.status === 'error' && <AlertCircle size={12} />}
                  {queue.status === 'success' && <CheckCircle size={12} />}
                  {queue.status === 'warning' && <Clock size={12} />}
                  {queue.status.toUpperCase()}
                </StatusBadge>
              </MetricHeader>
            </MetricCard>
            
            <DetailsList>
              {Object.entries(queue.details).map(([key, value]) => (
                <DetailsItem key={key}>
                  <Label>{key}:</Label>
                  <Value>{value}</Value>
                </DetailsItem>
              ))}
            </DetailsList>
          </AccordionItem>
        ))}
      </Accordion>
    </Panel>
  );
};

// Example integration for Analytics Dashboard
export const AnalyticsAccordion: React.FC = () => {
  const performanceMetrics = [
    {
      category: 'Denial Analytics',
      icon: <TrendingUp size={20} />,
      metrics: [
        { label: 'Denial Rate', value: '12.3%', trend: '-2.1%' },
        { label: 'Appeal Success', value: '78%', trend: '+5.2%' },
        { label: 'Avg Resolution Time', value: '4.2 days', trend: '-0.8 days' }
      ]
    },
    {
      category: 'Agent Performance',
      icon: <Users size={20} />,
      metrics: [
        { label: 'Claims/Hour', value: '8.4', trend: '+0.6' },
        { label: 'Accuracy Rate', value: '96.2%', trend: '+1.1%' },
        { label: 'SLA Compliance', value: '94%', trend: '-0.5%' }
      ]
    },
    {
      category: 'Financial Impact',
      icon: <Database size={20} />,
      metrics: [
        { label: 'Revenue Recovery', value: '$2.4M', trend: '+$340K' },
        { label: 'Cost Savings', value: '$890K', trend: '+$120K' },
        { label: 'ROI', value: '312%', trend: '+24%' }
      ]
    }
  ];

  return (
    <Panel>
      <PanelHeader>
        <TrendingUp size={24} color="#0066CC" />
        <PanelTitle>Performance Analytics</PanelTitle>
      </PanelHeader>
      
      {performanceMetrics.map((category, index) => (
        <CollapsibleSection
          key={index}
          title={category.category}
          defaultExpanded={index === 0}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {category.metrics.map((metric, idx) => (
              <MetricCard key={idx}>
                <MetricHeader>
                  <MetricLabel>{metric.label}</MetricLabel>
                  <span style={{ 
                    color: metric.trend.startsWith('+') ? '#10B981' : '#EF4444',
                    fontSize: '14px',
                    fontWeight: 500
                  }}>
                    {metric.trend}
                  </span>
                </MetricHeader>
                <MetricValue>{metric.value}</MetricValue>
              </MetricCard>
            ))}
          </div>
        </CollapsibleSection>
      ))}
    </Panel>
  );
};

// Example integration for Compliance Dashboard
export const ComplianceAccordion: React.FC = () => {
  const auditCategories = [
    {
      title: 'HIPAA Compliance',
      status: 'success' as const,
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
      status: 'warning' as const,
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
      status: 'success' as const,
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

  return (
    <Panel>
      <PanelHeader>
        <Shield size={24} color="#0066CC" />
        <PanelTitle>Compliance Status</PanelTitle>
      </PanelHeader>
      
      <Accordion allowMultiple={false} defaultExpanded={[0]}>
        {auditCategories.map((category, index) => (
          <AccordionItem
            key={index}
            title={category.title}
            subtitle={`Last audit: ${category.lastAudit}`}
            icon="chevron"
          >
            <MetricCard>
              <MetricHeader>
                <MetricLabel>Compliance Status</MetricLabel>
                <StatusBadge $status={category.status}>
                  {category.status === 'success' && <CheckCircle size={12} />}
                  {category.status === 'warning' && <AlertCircle size={12} />}
                  {category.findings === 0 ? 'COMPLIANT' : `${category.findings} FINDINGS`}
                </StatusBadge>
              </MetricHeader>
            </MetricCard>
            
            <DetailsList>
              {category.items.map((item, idx) => (
                <DetailsItem key={idx}>
                  <Value>{item}</Value>
                </DetailsItem>
              ))}
            </DetailsList>
          </AccordionItem>
        ))}
      </Accordion>
    </Panel>
  );
};

// Main integration demo
const AccordionIntegration: React.FC = () => {
  return (
    <Container>
      <h1 style={{ marginBottom: 32 }}>Accordion Integration Examples</h1>
      
      <DashboardGrid>
        <ClaimsProcessingAccordion />
        <AnalyticsAccordion />
        <ComplianceAccordion />
        
        <Panel>
          <PanelHeader>
            <AlertCircle size={24} color="#0066CC" />
            <PanelTitle>System Alerts</PanelTitle>
          </PanelHeader>
          
          <CollapsibleSection title="Critical Alerts (3)" defaultExpanded={true}>
            <DetailsList>
              <DetailsItem>
                <StatusBadge $status="error">
                  <AlertCircle size={12} />
                  HIGH
                </StatusBadge>
                <Value style={{ marginLeft: 8 }}>
                  Denial rate exceeding threshold in Region 3
                </Value>
              </DetailsItem>
              <DetailsItem>
                <StatusBadge $status="error">
                  <AlertCircle size={12} />
                  HIGH
                </StatusBadge>
                <Value style={{ marginLeft: 8 }}>
                  SLA breach risk for priority claims
                </Value>
              </DetailsItem>
              <DetailsItem>
                <StatusBadge $status="warning">
                  <Clock size={12} />
                  MEDIUM
                </StatusBadge>
                <Value style={{ marginLeft: 8 }}>
                  Unusual pattern detected in claim submissions
                </Value>
              </DetailsItem>
            </DetailsList>
          </CollapsibleSection>
          
          <CollapsibleSection title="Informational (5)">
            <DetailsList>
              <DetailsItem>
                <StatusBadge $status="info">
                  INFO
                </StatusBadge>
                <Value style={{ marginLeft: 8 }}>
                  System maintenance scheduled for Sunday 2 AM
                </Value>
              </DetailsItem>
              <DetailsItem>
                <StatusBadge $status="info">
                  INFO
                </StatusBadge>
                <Value style={{ marginLeft: 8 }}>
                  New payer requirements effective next month
                </Value>
              </DetailsItem>
            </DetailsList>
          </CollapsibleSection>
        </Panel>
      </DashboardGrid>
    </Container>
  );
};

export default AccordionIntegration;