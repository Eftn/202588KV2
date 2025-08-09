import React from 'react';
import styled from 'styled-components';
import {
  Accordion,
  AccordionItem,
  CollapsibleSection,
  FAQAccordion,
  NestedAccordion
} from './AccordionAnimation';
import { FileText, Settings, Users, BarChart, Shield, Database } from 'lucide-react';

const DemoContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
`;

const Section = styled.section`
  margin-bottom: 60px;
`;

const Title = styled.h1`
  font-size: 32px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 16px;
`;

const Subtitle = styled.p`
  font-size: 18px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: 40px;
`;

const SectionTitle = styled.h2`
  font-size: 24px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 24px;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
`;

const Card = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  padding: 24px;
`;

const IconWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  color: ${({ theme }) => theme.colors.primary};
`;

const ContentBlock = styled.div`
  padding: 16px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border-radius: 8px;
  margin-bottom: 16px;
`;

const AccordionDemo: React.FC = () => {
  // FAQ data
  const faqItems = [
    {
      question: "What is ClaimIQ?",
      answer: "ClaimIQ is an enterprise-grade healthcare claims management platform that leverages AI to streamline claim processing, reduce denials, and improve operational efficiency."
    },
    {
      question: "How does the AI-powered denial prediction work?",
      answer: "Our AI models analyze historical claim data, payer patterns, and documentation quality to predict the likelihood of denial before submission, allowing proactive intervention."
    },
    {
      question: "Is ClaimIQ HIPAA compliant?",
      answer: "Yes, ClaimIQ is fully HIPAA compliant with enterprise-grade security features including end-to-end encryption, audit logging, and role-based access control."
    },
    {
      question: "Can ClaimIQ integrate with our existing systems?",
      answer: "ClaimIQ offers robust API integration capabilities and supports standard healthcare data formats including HL7, FHIR, and X12 EDI transactions."
    }
  ];

  // Nested data structure
  const nestedData = {
    title: "ClaimIQ Platform Architecture",
    children: [
      {
        title: "Frontend Layer",
        children: [
          {
            title: "React Components",
            content: <p>Modular, reusable UI components built with React and TypeScript</p>
          },
          {
            title: "State Management",
            content: <p>Zustand for efficient state management with persistence</p>
          },
          {
            title: "Animation System",
            content: <p>Framer Motion for smooth, accessible animations</p>
          }
        ]
      },
      {
        title: "Backend Services",
        children: [
          {
            title: "API Gateway",
            content: <p>RESTful APIs with GraphQL support for flexible data fetching</p>
          },
          {
            title: "ML Pipeline",
            content: <p>TensorFlow.js for real-time inference and model serving</p>
          },
          {
            title: "Data Layer",
            content: <p>PostgreSQL for structured data, Redis for caching</p>
          }
        ]
      },
      {
        title: "Security Infrastructure",
        children: [
          {
            title: "Authentication",
            content: <p>OAuth 2.0, SAML, and MFA support</p>
          },
          {
            title: "Encryption",
            content: <p>AES-256 encryption at rest and in transit</p>
          },
          {
            title: "Compliance",
            content: <p>HIPAA, SOC2, and GDPR compliant infrastructure</p>
          }
        ]
      }
    ]
  };

  return (
    <DemoContainer>
      <Section>
        <Title>Accordion Animation Components</Title>
        <Subtitle>
          Smooth, accessible accordion components with multiple styles and configurations
        </Subtitle>
      </Section>

      <Section>
        <SectionTitle>Basic Accordion Group</SectionTitle>
        <Accordion title="System Configuration" allowMultiple={true} defaultExpanded={[0]}>
          <AccordionItem
            title="General Settings"
            subtitle="Configure basic system parameters"
            icon="chevron"
          >
            <ContentBlock>
              <h4>Application Settings</h4>
              <p>Configure timezone, language, and regional preferences for your organization.</p>
            </ContentBlock>
            <ContentBlock>
              <h4>Notification Preferences</h4>
              <p>Set up email, SMS, and in-app notification settings for different event types.</p>
            </ContentBlock>
          </AccordionItem>

          <AccordionItem
            title="Security Configuration"
            subtitle="Manage security and compliance settings"
            icon="chevron"
          >
            <ContentBlock>
              <h4>Password Policy</h4>
              <p>Define password complexity requirements, expiration rules, and lockout policies.</p>
            </ContentBlock>
            <ContentBlock>
              <h4>Session Management</h4>
              <p>Configure session timeout, concurrent session limits, and device restrictions.</p>
            </ContentBlock>
          </AccordionItem>

          <AccordionItem
            title="Integration Settings"
            subtitle="Configure external system connections"
            icon="chevron"
          >
            <ContentBlock>
              <h4>API Endpoints</h4>
              <p>Manage API keys, webhooks, and external service configurations.</p>
            </ContentBlock>
            <ContentBlock>
              <h4>Data Sync</h4>
              <p>Set up automated data synchronization schedules and mapping rules.</p>
            </ContentBlock>
          </AccordionItem>
        </Accordion>
      </Section>

      <Section>
        <SectionTitle>Icon Variations</SectionTitle>
        <Grid>
          <Card>
            <IconWrapper>
              <FileText size={24} />
              <h3>Documentation</h3>
            </IconWrapper>
            <Accordion allowMultiple={false}>
              <AccordionItem title="Getting Started Guide" icon="plus">
                <p>Learn the basics of ClaimIQ with our comprehensive getting started guide.</p>
              </AccordionItem>
              <AccordionItem title="API Reference" icon="plus">
                <p>Detailed documentation of all available API endpoints and parameters.</p>
              </AccordionItem>
              <AccordionItem title="Best Practices" icon="plus">
                <p>Industry best practices for claims management and workflow optimization.</p>
              </AccordionItem>
            </Accordion>
          </Card>

          <Card>
            <IconWrapper>
              <Settings size={24} />
              <h3>Advanced Features</h3>
            </IconWrapper>
            <Accordion allowMultiple={true}>
              <AccordionItem title="ML Model Configuration" icon="arrow">
                <p>Configure machine learning models for denial prediction and anomaly detection.</p>
              </AccordionItem>
              <AccordionItem title="Custom Workflows" icon="arrow">
                <p>Design and implement custom claim processing workflows for your organization.</p>
              </AccordionItem>
              <AccordionItem title="Reporting Engine" icon="arrow">
                <p>Create custom reports and dashboards with our flexible reporting engine.</p>
              </AccordionItem>
            </Accordion>
          </Card>
        </Grid>
      </Section>

      <Section>
        <SectionTitle>FAQ Accordion</SectionTitle>
        <FAQAccordion items={faqItems} />
      </Section>

      <Section>
        <SectionTitle>Collapsible Sections</SectionTitle>
        <Grid>
          <Card>
            <h3 style={{ marginBottom: 20 }}>Quick Actions</h3>
            <CollapsibleSection title="Recent Claims" defaultExpanded={true}>
              <ContentBlock>
                <p>View and manage your most recent claim submissions.</p>
              </ContentBlock>
            </CollapsibleSection>
            <CollapsibleSection title="Pending Appeals">
              <ContentBlock>
                <p>Track appeals awaiting review or additional documentation.</p>
              </ContentBlock>
            </CollapsibleSection>
            <CollapsibleSection title="Analytics Summary">
              <ContentBlock>
                <p>Quick overview of key performance metrics and trends.</p>
              </ContentBlock>
            </CollapsibleSection>
          </Card>

          <Card>
            <h3 style={{ marginBottom: 20 }}>User Preferences</h3>
            <CollapsibleSection title="Display Settings">
              <ContentBlock>
                <p>Customize dashboard layout, theme, and display preferences.</p>
              </ContentBlock>
            </CollapsibleSection>
            <CollapsibleSection title="Notification Settings">
              <ContentBlock>
                <p>Manage how and when you receive system notifications.</p>
              </ContentBlock>
            </CollapsibleSection>
            <CollapsibleSection title="Privacy Options">
              <ContentBlock>
                <p>Control data sharing and privacy settings for your account.</p>
              </ContentBlock>
            </CollapsibleSection>
          </Card>
        </Grid>
      </Section>

      <Section>
        <SectionTitle>Nested Accordion</SectionTitle>
        <Card>
          <NestedAccordion data={nestedData} />
        </Card>
      </Section>

      <Section>
        <SectionTitle>Performance Features</SectionTitle>
        <Card>
          <h3 style={{ marginBottom: 20 }}>Accessibility & Performance</h3>
          <ul style={{ lineHeight: 1.8, color: '#666' }}>
            <li>Fully keyboard accessible with proper ARIA attributes</li>
            <li>Respects user's reduced motion preferences</li>
            <li>Smooth animations with hardware acceleration</li>
            <li>Lazy rendering of collapsed content for performance</li>
            <li>Touch-friendly with proper hit targets</li>
            <li>Screen reader announcements for state changes</li>
            <li>Customizable animation duration and easing</li>
            <li>Zero layout shift during expand/collapse</li>
          </ul>
        </Card>
      </Section>
    </DemoContainer>
  );
};

export default AccordionDemo;